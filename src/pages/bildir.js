import {
  field,
  formError,
  honeypot,
  selectInput,
  textArea,
  textInput,
  todayIso,
  withBusy,
} from '../components/form.js';
import { pageHero } from '../components/hero.js';
import { icon } from '../components/icons.js';
import { errorState, loadingState } from '../components/states.js';
import { statusBadge } from '../components/statusBadge.js';
import { bildirimGonder, formatBildirimNo } from '../services/basvuru.service.js';
import { listEsya } from '../services/esya.service.js';
import { listKategori } from '../services/kategori.service.js';
import { listTeslimNoktasi } from '../services/teslimNoktasi.service.js';
import { listYer } from '../services/yer.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { formatDate, formatKayitNo } from '../utils/format.js';

// "Kayıp bildir" ve "Buldum" aynı başvuru akışını kullanır; farkları burada tanımlı.
const TURLER = {
  kayip: {
    title: 'Kayıp bildir',
    lead: 'Kaybettiğin eşyayı bildir. Görevli onayladıktan sonra "Aranıyor" listesine eklenir; eşyan bir teslim noktasına ulaşırsa seninle iletişime geçilir.',
    baslikLabel: 'Ne kaybettin?',
    yerLabel: 'Nerede kaybettin?',
    tarihLabel: 'Ne zaman kaybettin?',
    submit: 'Kayıp bildirimini gönder',
  },
  bulunan: {
    title: 'Buldum',
    lead: 'Bulduğun eşyayı önce en yakın teslim noktasına bırak, sonra bu formu doldur. Görevli eşyayı teslim aldığında listede yayınlanır.',
    baslikLabel: 'Ne buldun?',
    yerLabel: 'Nerede buldun?',
    tarihLabel: 'Ne zaman buldun?',
    submit: 'Bildirimi gönder',
  },
};

export const mountKayip = (root) => mount(root, 'kayip');
export const mountBuldum = (root) => mount(root, 'bulunan');

async function mount(root, tur) {
  const t = TURLER[tur];
  const body = h('div', { class: 'page-body' }, h('div', { class: 'box' }, loadingState()));
  root.replaceChildren(pageHero({ title: t.title, lead: t.lead }), body);

  const load = async () => {
    try {
      const [kategoriler, yerler, noktalar] = await Promise.all([
        listKategori(),
        listYer(),
        listTeslimNoktasi(),
      ]);
      if (!body.isConnected) return;
      body.replaceChildren(
        h(
          'div',
          { class: 'form-layout' },
          basvuruForm({ tur, t, kategoriler, yerler, noktalar, body }),
          sideInfo(tur, noktalar)
        )
      );
    } catch (error) {
      console.warn('[bildir]', error);
      if (body.isConnected) {
        body.replaceChildren(h('div', { class: 'box' }, errorState(toUserMessage(error), load)));
      }
    }
  };
  await load();
}

function basvuruForm({ tur, t, kategoriler, yerler, noktalar, body }) {
  const err = formError();
  const submit = h('button', { type: 'submit', class: 'button' }, t.submit);
  const kayip = tur === 'kayip';

  const form = h(
    'form',
    {
      class: 'box form',
      novalidate: true,
      'aria-label': t.title,
      onsubmit: async (e) => {
        e.preventDefault();
        err.clear();
        const d = Object.fromEntries(new FormData(form));
        if (d.web) return; // bot tuzağı
        const eksik = validate(d, kayip);
        if (eksik) return err.show(eksik);
        try {
          await withBusy(submit, 'Gönderiliyor…', async () => {
            const id = await bildirimGonder({ tur, ...d });
            body.replaceChildren(await successView({ tur, id, d }));
            body.scrollIntoView({ block: 'start' });
          });
        } catch (error) {
          console.warn('[bildir] gönder', error);
          err.show(toUserMessage(error));
        }
      },
    },
    err.el,
    field(
      'b-baslik',
      t.baslikLabel,
      textInput('b-baslik', 'baslik', { maxlength: '120', required: true }),
      'Kısa bir ad: "Siyah sırt çantası", "Mavi termos".'
    ),
    h(
      'div',
      { class: 'form-grid' },
      field(
        'b-kategori',
        'Kategori',
        selectInput(
          'b-kategori',
          'kategoriId',
          'Seç',
          kategoriler.map((k) => [k.id, k.ad]),
          { required: true }
        )
      ),
      field(
        'b-tarih',
        t.tarihLabel,
        h('input', {
          id: 'b-tarih',
          name: 'olayTarihi',
          type: 'date',
          class: 'input',
          max: todayIso(),
          value: todayIso(),
          required: true,
        })
      )
    ),
    field(
      'b-yer',
      t.yerLabel,
      selectInput(
        'b-yer',
        'yerId',
        'Seç',
        yerler.map((y) => [y.id, `${y.ad} · ${y.bina}`]),
        { required: true }
      )
    ),
    !kayip &&
      field(
        'b-nokta',
        'Hangi teslim noktasına bıraktın?',
        selectInput(
          'b-nokta',
          'noktaId',
          'Seç',
          noktalar.map((n) => [n.id, `${n.ad} (${n.calisma_saatleri})`]),
          { required: true }
        )
      ),
    field(
      'b-aciklama',
      'Açıklama (herkese görünür)',
      textArea('b-aciklama', 'aciklama', { maxlength: '1000' }),
      'Renk, marka, boyut gibi genel bilgiler. Kişisel bilgi yazma.'
    ),
    field(
      'b-ayirt',
      'Ayırt edici özellik (gizli)',
      textArea('b-ayirt', 'ayirtEdici', { maxlength: '500' }),
      kayip
        ? 'Yalnızca görevli görür: içindekiler, çizik, etiket… Eşya bulunduğunda sahibi olduğunu bununla kanıtlarsın.'
        : 'Yalnızca görevli görür: sahibini doğrulamak için kullanılır (ör. içindeki eşyalar). Listede gösterilmez.'
    ),
    field(
      'b-eposta',
      kayip ? 'E-posta' : 'E-posta (isteğe bağlı)',
      h('input', {
        id: 'b-eposta',
        name: 'eposta',
        type: 'email',
        class: 'input',
        autocomplete: 'email',
        maxlength: '254',
        required: kayip,
      }),
      kayip
        ? 'Yalnızca görevli görür; eşyan bulunursa sana buradan ulaşılır.'
        : 'Yalnızca görevli görür; gerekirse sana ulaşmak için.'
    ),
    honeypot(),
    h(
      'p',
      { class: 'form-note' },
      'Gönderdiğin bilgiler yalnızca kayıp eşya sürecinde kullanılır. Bu site eğitim amaçlı bir prototiptir.'
    ),
    submit
  );
  return form;
}

function validate(d, kayip) {
  const baslik = String(d.baslik ?? '').trim();
  if (baslik.length < 2) return 'Eşyanın adını yaz (en az 2 karakter).';
  if (!d.kategoriId) return 'Kategori seç.';
  if (!d.olayTarihi) return 'Tarih seç.';
  if (d.olayTarihi > todayIso()) return 'Tarih bugünden sonra olamaz.';
  if (!d.yerId) return kayip ? 'Kaybettiğin yeri seç.' : 'Bulduğun yeri seç.';
  if (!kayip && !d.noktaId) return 'Eşyayı bıraktığın teslim noktasını seç.';
  const eposta = String(d.eposta ?? '').trim();
  if (kayip && !eposta) return 'Kayıp bildirimi için e-posta gerekli.';
  if (eposta && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(eposta)) return 'E-posta adresi geçersiz.';
  return null;
}

async function successView({ tur, id, d }) {
  const no = formatBildirimNo(id);
  const kayip = tur === 'kayip';
  const parts = [
    h(
      'div',
      { class: 'notice notice--success', role: 'status' },
      h('p', { class: 'notice__title' }, `Bildirimin alındı: ${no}`),
      h(
        'p',
        {},
        kayip
          ? 'Görevli onayladıktan sonra eşyan "Aranıyor" listesinde görünecek. Bu numarayı not al.'
          : 'Görevli eşyayı teslim noktasında aldığında listede yayınlanacak. Teşekkürler!'
      )
    ),
  ];
  if (kayip) parts.push(await matchesView(d));
  parts.push(
    h(
      'p',
      {},
      h('a', { href: '#/' }, 'Eşya listesine dön'),
      ' · ',
      h(
        'a',
        { href: kayip ? '#/kayip' : '#/buldum', onclick: () => location.reload() },
        'Yeni bildirim'
      )
    )
  );
  return h('div', { class: 'stack' }, parts);
}

// Olası eşleşmeler: aynı kategoride, kaybolma tarihinden 2 gün önce ile 30 gün sonrası arasında
// bulunmuş ve teslim bekleyen eşyalar.
async function matchesView(d) {
  let items = [];
  try {
    items = await listEsya();
  } catch (error) {
    console.warn('[bildir] eşleşme', error);
  }
  const start = shift(d.olayTarihi, -2);
  const end = shift(d.olayTarihi, 30);
  const matches = items.filter(
    (i) =>
      String(i.kategori_id) === String(d.kategoriId) &&
      i.durum === 'teslim_bekliyor' &&
      i.olay_tarihi >= start &&
      i.olay_tarihi <= end
  );
  return h(
    'section',
    { class: 'box', 'aria-labelledby': 'eslesme-baslik' },
    h('h2', { id: 'eslesme-baslik', class: 'section-title' }, 'Olası eşleşmeler'),
    matches.length
      ? h(
          'ul',
          { class: 'match-list', role: 'list' },
          matches.map((i) =>
            h(
              'li',
              { class: 'match' },
              h('span', { class: 'mono muted' }, formatKayitNo(i.id)),
              h('strong', {}, i.baslik),
              statusBadge(i.durum),
              h('span', { class: 'muted' }, `${i.yer_adi} · ${formatDate(i.olay_tarihi)}`),
              i.nokta_adi &&
                h('span', { class: 'match__where' }, icon('mapPin', { size: 16 }), i.nokta_adi)
            )
          )
        )
      : h(
          'p',
          { class: 'muted' },
          'Şu an bu tarih aralığında aynı kategoride bulunmuş bir eşya yok.'
        )
  );
}

const shift = (iso, days) => {
  const [y, m, dd] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, dd + days));
  return d.toISOString().slice(0, 10);
};

function sideInfo(tur, noktalar) {
  return h(
    'aside',
    { class: 'side' },
    h(
      'section',
      { class: 'box side__panel', 'aria-labelledby': 'bildir-nasil' },
      h('h2', { id: 'bildir-nasil', class: 'side__title' }, 'Sonra ne olur?'),
      h(
        'ol',
        { class: 'plain-steps' },
        tur === 'kayip'
          ? [
              h('li', {}, 'Görevli bildirimini inceler ve onaylar.'),
              h('li', {}, 'Eşyan "Aranıyor" olarak listede görünür.'),
              h('li', {}, 'Eşyan bir teslim noktasına ulaşırsa e-postayla haber verilir.'),
            ]
          : [
              h('li', {}, 'Görevli eşyayı teslim noktasında kontrol eder.'),
              h('li', {}, 'Eşya "Teslim bekliyor" olarak listede yayınlanır.'),
              h('li', {}, 'Sahibi kimliğiyle gelip eşyayı teslim alır.'),
            ]
      )
    ),
    h(
      'section',
      { class: 'box side__panel', 'aria-labelledby': 'bildir-noktalar' },
      h('h2', { id: 'bildir-noktalar', class: 'side__title' }, 'Teslim noktaları'),
      h(
        'ul',
        { class: 'side__list', role: 'list' },
        noktalar.map((n) =>
          h(
            'li',
            { class: 'point' },
            h(
              'div',
              {},
              h('p', { class: 'point__name' }, n.ad),
              h('p', { class: 'point__meta' }, n.calisma_saatleri)
            )
          )
        )
      )
    )
  );
}
