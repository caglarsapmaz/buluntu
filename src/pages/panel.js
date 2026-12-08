import {
  field,
  formError,
  selectInput,
  textArea,
  textInput,
  todayIso,
  withBusy,
} from '../components/form.js';
import { pageHero } from '../components/hero.js';
import { errorState, loadingState } from '../components/states.js';
import { statusBadge } from '../components/statusBadge.js';
import { getSession, isGorevli, signOut } from '../services/auth.service.js';
import { formatBildirimNo, formatTalepNo } from '../services/basvuru.service.js';
import { listEsya } from '../services/esya.service.js';
import { listKategori } from '../services/kategori.service.js';
import {
  bildirimOnayla,
  bildirimReddet,
  esyaEkle,
  esyaGuncelle,
  esyaKaldir,
  listBekleyenBildirim,
  listBekleyenTalep,
  talepReddet,
  teslimEt,
} from '../services/panel.service.js';
import { listTeslimNoktasi } from '../services/teslimNoktasi.service.js';
import { listYer } from '../services/yer.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { bildirimLabel, formatDate, formatDateTime, formatKayitNo } from '../utils/format.js';

export async function mount(root) {
  // Oturum ve görevli yetkisi doğrulanınca görünür.
  const logout = h(
    'button',
    {
      type: 'button',
      class: 'button button--secondary button--small panel-logout',
      hidden: true,
      onclick: async (e) => {
        e.currentTarget.disabled = true;
        try {
          await signOut();
        } finally {
          location.hash = '#/giris';
        }
      },
    },
    'Çıkış yap'
  );
  const body = h('div', { class: 'page-body' }, h('div', { class: 'box' }, loadingState()));
  const flash = h('p', { class: 'notice notice--success', role: 'status', hidden: true });
  root.replaceChildren(
    pageHero({
      title: 'Görevli paneli',
      lead: 'Bekleyen başvuruları onayla, sahiplik taleplerini sonuçlandır, masaya getirilen eşyaları kaydet ve teslim et.',
      children: logout,
    }),
    flash,
    body
  );

  const say = (message) => {
    flash.textContent = message;
    flash.hidden = false;
  };

  const load = async () => {
    try {
      const session = await getSession();
      if (!session) return body.replaceChildren(gate('Bu sayfa için görevli girişi gerekli.'));
      if (!(await isGorevli())) {
        return body.replaceChildren(gate('Bu hesabın görevli yetkisi yok.'));
      }
      logout.hidden = false;
      const [bildirimler, talepler, items, kategoriler, yerler, noktalar] = await Promise.all([
        listBekleyenBildirim(),
        listBekleyenTalep(),
        listEsya(),
        listKategori(),
        listYer(),
        listTeslimNoktasi(),
      ]);
      if (!body.isConnected) return;
      const ctx = { reload: load, say };
      body.replaceChildren(
        bildirimSection(bildirimler, ctx),
        talepSection(talepler, ctx),
        ekleSection({ kategoriler, yerler, noktalar }, ctx),
        yonetSection(
          items.filter((i) => i.durum !== 'teslim_edildi'),
          ctx
        )
      );
    } catch (error) {
      console.warn('[panel]', error);
      if (body.isConnected) {
        body.replaceChildren(h('div', { class: 'box' }, errorState(toUserMessage(error), load)));
      }
    }
  };
  await load();
}

const gate = (message) =>
  h(
    'div',
    { class: 'box narrow stack' },
    h('p', {}, message),
    h('a', { href: '#/giris' }, 'Görevli girişi')
  );

const section = (id, title, count, ...children) =>
  h(
    'section',
    { class: 'box stack', 'aria-labelledby': id },
    h(
      'h2',
      { id, class: 'section-title' },
      title,
      count !== null && h('span', { class: 'count' }, String(count))
    ),
    ...children
  );

// Bir işlemi çalıştırır; başarıda mesaj gösterip paneli yeniler, hatada satırın altında gösterir.
async function act(button, err, ctx, fn, okMessage) {
  err.clear();
  try {
    await withBusy(button, 'İşleniyor…', fn);
    ctx.say(okMessage);
    await ctx.reload();
  } catch (error) {
    console.warn('[panel] işlem', error);
    err.show(toUserMessage(error));
  }
}

function bildirimSection(list, ctx) {
  return section(
    'p-bildirim',
    'Bekleyen başvurular',
    list.length,
    list.length
      ? h(
          'ul',
          { class: 'work-list', role: 'list' },
          list.map((b) => bildirimItem(b, ctx))
        )
      : h('p', { class: 'muted' }, 'Bekleyen başvuru yok.')
  );
}

function bildirimItem(b, ctx) {
  const err = formError();
  const onayla = h(
    'button',
    { type: 'button', class: 'button button--small' },
    'Onayla ve yayınla'
  );
  const reddet = h(
    'button',
    { type: 'button', class: 'button button--small button--secondary' },
    'Reddet'
  );
  onayla.addEventListener('click', () =>
    act(
      onayla,
      err,
      ctx,
      () => bildirimOnayla(b.id),
      `${formatBildirimNo(b.id)} onaylandı ve listede yayınlandı.`
    )
  );
  reddet.addEventListener('click', () => {
    if (!window.confirm(`${formatBildirimNo(b.id)} reddedilsin mi? Listede yayınlanmaz.`)) return;
    act(reddet, err, ctx, () => bildirimReddet(b.id), `${formatBildirimNo(b.id)} reddedildi.`);
  });
  return h(
    'li',
    { class: 'work' },
    h(
      'div',
      { class: 'work__head' },
      h('span', { class: 'mono muted' }, formatBildirimNo(b.id)),
      h('span', { class: `tag tag--${b.tur}` }, bildirimLabel(b.tur)),
      h('span', { class: 'muted' }, `Gönderildi: ${formatDateTime(b.olusturma_zamani)}`)
    ),
    h('h3', { class: 'work__title' }, b.baslik),
    h(
      'dl',
      { class: 'facts' },
      row('Kategori', b.kategori_adi),
      row('Yer ve tarih', `${b.yer_adi}, ${b.bina} · ${formatDate(b.olay_tarihi)}`),
      b.nokta_adi && row('Bırakıldığı nokta', b.nokta_adi),
      row('Açıklama', b.aciklama || '—'),
      row('Gizli ayırt edici', b.ayirt_edici || '—'),
      row('İletişim', b.iletisim_eposta || '—')
    ),
    err.el,
    h('div', { class: 'form-actions' }, onayla, reddet)
  );
}

function talepSection(list, ctx) {
  return section(
    'p-talep',
    'Sahiplik talepleri',
    list.length,
    list.length
      ? h(
          'ul',
          { class: 'work-list', role: 'list' },
          list.map((t) => talepItem(t, ctx))
        )
      : h('p', { class: 'muted' }, 'Bekleyen talep yok.')
  );
}

function talepItem(t, ctx) {
  const err = formError();
  const not = textInput(`tn-${t.id}`, 'not', {
    maxlength: '300',
    placeholder: 'Ör. öğrenci kimliği görüldü',
  });
  const teslim = h('button', { type: 'button', class: 'button button--small' }, 'Teslim et');
  const reddet = h(
    'button',
    { type: 'button', class: 'button button--small button--secondary' },
    'Reddet'
  );
  teslim.addEventListener('click', () =>
    act(
      teslim,
      err,
      ctx,
      () => teslimEt({ esyaId: t.esya_id, not: not.value.trim(), talepId: t.id }),
      `${formatKayitNo(t.esya_id)} teslim edildi (${formatTalepNo(t.id)}).`
    )
  );
  reddet.addEventListener('click', () => {
    if (!window.confirm(`${formatTalepNo(t.id)} reddedilsin mi?`)) return;
    act(reddet, err, ctx, () => talepReddet(t.id), `${formatTalepNo(t.id)} reddedildi.`);
  });
  return h(
    'li',
    { class: 'work' },
    h(
      'div',
      { class: 'work__head' },
      h('span', { class: 'mono muted' }, `${formatTalepNo(t.id)} · ${formatKayitNo(t.esya_id)}`),
      h('span', { class: 'muted' }, `Gönderildi: ${formatDateTime(t.olusturma_zamani)}`)
    ),
    h('h3', { class: 'work__title' }, t.baslik),
    h(
      'dl',
      { class: 'facts' },
      row('Sahibin tarifi', t.aciklama),
      row('Kayıttaki gizli özellik', t.ayirt_edici || 'Kayıtta yok: eşyayı görerek karşılaştır.'),
      row('Teslim noktası', t.nokta_adi || '—'),
      row('İletişim', t.iletisim_eposta)
    ),
    err.el,
    field(`tn-${t.id}`, 'Teslim notu (isteğe bağlı)', not),
    h('div', { class: 'form-actions' }, teslim, reddet)
  );
}

function ekleSection({ kategoriler, yerler, noktalar }, ctx) {
  const err = formError();
  const submit = h('button', { type: 'submit', class: 'button' }, 'Eşyayı kaydet');
  const form = h(
    'form',
    {
      class: 'form',
      novalidate: true,
      'aria-label': 'Masaya getirilen eşyayı kaydet',
      onsubmit: async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        if (String(d.baslik ?? '').trim().length < 2) return err.show('Eşyanın adını yaz.');
        if (!d.kategoriId || !d.yerId || !d.noktaId || !d.olayTarihi) {
          return err.show('Kategori, bulunduğu yer, tarih ve teslim noktası gerekli.');
        }
        await act(
          submit,
          err,
          ctx,
          () => esyaEkle({ ...d, baslik: d.baslik.trim() }),
          `"${d.baslik.trim()}" kaydedildi ve listede yayınlandı.`
        );
      },
    },
    err.el,
    h(
      'div',
      { class: 'form-grid' },
      field('e-baslik', 'Eşya', textInput('e-baslik', 'baslik', { maxlength: '120' })),
      field(
        'e-kategori',
        'Kategori',
        selectInput(
          'e-kategori',
          'kategoriId',
          'Seç',
          kategoriler.map((k) => [k.id, k.ad])
        )
      ),
      field(
        'e-yer',
        'Bulunduğu yer',
        selectInput(
          'e-yer',
          'yerId',
          'Seç',
          yerler.map((y) => [y.id, `${y.ad} · ${y.bina}`])
        )
      ),
      field(
        'e-tarih',
        'Bulunma tarihi',
        h('input', {
          id: 'e-tarih',
          name: 'olayTarihi',
          type: 'date',
          class: 'input',
          max: todayIso(),
          value: todayIso(),
        })
      ),
      field(
        'e-nokta',
        'Teslim noktası',
        selectInput(
          'e-nokta',
          'noktaId',
          'Seç',
          noktalar.map((n) => [n.id, n.ad])
        )
      )
    ),
    field(
      'e-aciklama',
      'Açıklama (herkese görünür)',
      textArea('e-aciklama', 'aciklama', { maxlength: '1000' })
    ),
    submit
  );
  return section('p-ekle', 'Masaya getirilen eşyayı kaydet', null, form);
}

function yonetSection(items, ctx) {
  return section(
    'p-yonet',
    'Teslim bekleyen ve aranan eşyalar',
    items.length,
    h(
      'ul',
      { class: 'work-list', role: 'list' },
      items.map((i) => yonetItem(i, ctx))
    )
  );
}

function yonetItem(item, ctx) {
  const err = formError();
  const actions = h('div', { class: 'form-actions' });
  const extra = h('div', {});
  const teslim = h('button', { type: 'button', class: 'button button--small' }, 'Teslim et');
  const duzenle = h(
    'button',
    { type: 'button', class: 'button button--small button--secondary' },
    'Düzenle'
  );
  const kaldir = h(
    'button',
    { type: 'button', class: 'button button--small button--ghost' },
    'Kaldır'
  );

  teslim.addEventListener('click', () => {
    const not = textInput(`yn-${item.id}`, 'not', {
      maxlength: '300',
      placeholder: 'Ör. kimlik görüldü',
    });
    const onay = h('button', { type: 'button', class: 'button button--small' }, 'Teslimi kaydet');
    onay.addEventListener('click', () =>
      act(
        onay,
        err,
        ctx,
        () => teslimEt({ esyaId: item.id, not: not.value.trim() }),
        `${formatKayitNo(item.id)} teslim edildi.`
      )
    );
    extra.replaceChildren(
      h('div', { class: 'inline-form' }, field(`yn-${item.id}`, 'Teslim notu', not), onay)
    );
    not.focus();
  });
  duzenle.addEventListener('click', () => {
    const baslik = textInput(`yb-${item.id}`, 'baslik', { value: item.baslik, maxlength: '120' });
    const aciklama = textArea(`ya-${item.id}`, 'aciklama', { maxlength: '1000' });
    aciklama.value = item.aciklama ?? '';
    const kaydet = h('button', { type: 'button', class: 'button button--small' }, 'Kaydet');
    kaydet.addEventListener('click', () =>
      act(
        kaydet,
        err,
        ctx,
        () =>
          esyaGuncelle(item.id, { baslik: baslik.value.trim(), aciklama: aciklama.value.trim() }),
        `${formatKayitNo(item.id)} güncellendi.`
      )
    );
    extra.replaceChildren(
      h(
        'div',
        { class: 'stack' },
        field(`yb-${item.id}`, 'Eşya', baslik),
        field(`ya-${item.id}`, 'Açıklama', aciklama),
        kaydet
      )
    );
    baslik.focus();
  });
  kaldir.addEventListener('click', () => {
    if (
      !window.confirm(
        `${formatKayitNo(item.id)} "${item.baslik}" listeden kalıcı olarak kaldırılsın mı? Bu işlem geri alınamaz.`
      )
    )
      return;
    act(kaldir, err, ctx, () => esyaKaldir(item.id), `${formatKayitNo(item.id)} kaldırıldı.`);
  });

  actions.append(teslim, duzenle, kaldir);
  return h(
    'li',
    { class: 'work work--row' },
    h(
      'div',
      { class: 'work__head' },
      h('span', { class: 'mono muted' }, formatKayitNo(item.id)),
      statusBadge(item.durum),
      item.nokta_adi && h('span', { class: 'muted' }, item.nokta_adi)
    ),
    h('h3', { class: 'work__title' }, item.baslik),
    err.el,
    actions,
    extra
  );
}

const row = (term, value) =>
  h('div', { class: 'facts__row' }, h('dt', {}, term), h('dd', {}, value));
