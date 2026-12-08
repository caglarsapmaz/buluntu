import { formatTalepNo, talepGonder } from '../services/basvuru.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { field, formError, withBusy } from './form.js';
import { bildirimLabel, formatDate, formatDateTime, formatKayitNo } from '../utils/format.js';
import { icon } from './icons.js';
import { statusBadge } from './statusBadge.js';

// Yerel <dialog>: odak hapsi, Esc ile kapanma ve odak iadesi tarayıcıdan gelir.
export function createItemDialog() {
  const body = h('div', { class: 'dialog__body' });
  const title = h('h2', { id: 'esya-dialog-title', class: 'dialog__title' });
  const dialog = h(
    'dialog',
    { class: 'dialog', 'aria-labelledby': 'esya-dialog-title' },
    h(
      'div',
      { class: 'dialog__head' },
      title,
      h(
        'button',
        {
          type: 'button',
          class: 'icon-button',
          'aria-label': 'Kapat',
          onclick: () => dialog.close(),
        },
        icon('x')
      )
    ),
    body
  );

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  function open(item, trigger) {
    title.replaceChildren(
      h('span', { class: 'mono dialog__no' }, formatKayitNo(item.id)),
      h('span', {}, item.baslik)
    );
    body.replaceChildren(
      h('p', { class: 'dialog__desc' }, item.aciklama || 'Açıklama girilmemiş.'),
      whereCard(item),
      item.durum === 'teslim_bekliyor' && claimSection(item),
      h(
        'dl',
        { class: 'facts' },
        fact('Durum', statusBadge(item.durum)),
        fact('Bildirim türü', bildirimLabel(item.bildirim_turu)),
        fact('Kategori', item.kategori_adi),
        fact('Konum', `${item.yer_adi} · ${item.bina}`),
        fact('Olay tarihi', formatDate(item.olay_tarihi)),
        fact(
          'Teslim tarihi',
          item.teslim_tarihi ? formatDateTime(item.teslim_tarihi) : 'Henüz teslim edilmedi'
        )
      )
    );
    dialog.addEventListener('close', () => trigger?.focus(), { once: true });
    dialog.showModal();
  }

  return { element: dialog, open };
}

// "Şu an nerede?" kartı: sahibinin eşyayı nereden ve nasıl alacağını söyler.
function whereCard(item) {
  if (item.durum === 'teslim_bekliyor' && item.nokta_adi) {
    return h(
      'section',
      { class: 'where', 'aria-label': 'Eşya şu an nerede' },
      h('span', { class: 'where__icon', 'aria-hidden': 'true' }, icon('mapPin', { size: 20 })),
      h(
        'div',
        {},
        h('p', { class: 'where__label' }, 'Şu an burada bekliyor'),
        h('p', { class: 'where__title' }, item.nokta_adi),
        h('p', { class: 'where__meta' }, `${item.nokta_yer_adi} · ${item.nokta_bina}`),
        h('p', { class: 'where__meta' }, item.nokta_saatleri),
        h(
          'p',
          { class: 'where__hint' },
          `Senin mi? Kimliğinle bu noktaya git ve ${formatKayitNo(item.id)} numarasını söyle.`
        )
      )
    );
  }
  if (item.durum === 'araniyor') {
    return h(
      'section',
      { class: 'where where--muted', 'aria-label': 'Eşya şu an nerede' },
      h('span', { class: 'where__icon', 'aria-hidden': 'true' }, icon('binoculars', { size: 20 })),
      h(
        'div',
        {},
        h('p', { class: 'where__label' }, 'Sahibi bu eşyayı arıyor'),
        h(
          'p',
          { class: 'where__hint' },
          'Bulduysan en yakın teslim noktasına bırak; görevli kaydeder ve sahibine ulaştırır.'
        ),
        h('a', { href: '#/noktalar', class: 'where__link' }, 'Teslim noktalarını gör')
      )
    );
  }
  return null;
}

// "Bu benim": sahiplik talebi. Görevli, tarifi gizli ayırt edici özellikle karşılaştırır.
function claimSection(item) {
  const wrap = h('section', { class: 'claim', 'aria-label': 'Sahiplik talebi' });
  const open = h(
    'button',
    {
      type: 'button',
      class: 'button button--secondary',
      onclick: () => {
        wrap.replaceChildren(claimForm(item, wrap));
        wrap.querySelector('input')?.focus();
      },
    },
    'Bu benim'
  );
  wrap.replaceChildren(
    h(
      'p',
      { class: 'claim__lead' },
      'Bu eşya senin mi? Talep bırak, teslim alırken işini hızlandırır.'
    ),
    open
  );
  return wrap;
}

function claimForm(item, wrap) {
  const err = formError();
  const submit = h('button', { type: 'submit', class: 'button' }, 'Talebi gönder');
  const form = h(
    'form',
    {
      class: 'form',
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        err.clear();
        const d = Object.fromEntries(new FormData(form));
        const eposta = String(d.eposta ?? '').trim();
        const aciklama = String(d.aciklama ?? '').trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(eposta)) return err.show('Geçerli bir e-posta yaz.');
        if (aciklama.length < 10)
          return err.show('Eşyanı biraz daha ayrıntılı tarif et (en az 10 karakter).');
        try {
          await withBusy(submit, 'Gönderiliyor…', async () => {
            const r = await talepGonder({ esyaId: item.id, eposta, aciklama });
            const no = formatTalepNo(r.talep_id);
            wrap.replaceChildren(
              h(
                'div',
                { class: 'notice notice--success', role: 'status' },
                h('p', { class: 'notice__title' }, `Talebin alındı: ${no}`),
                h(
                  'p',
                  {},
                  `Kimliğinle ${r.nokta_adi} (${r.nokta_yer}) noktasına git ve ${no} numarasını söyle. Çalışma saatleri: ${r.nokta_saatleri}.`
                )
              )
            );
          });
        } catch (error) {
          console.warn('[talep]', error);
          err.show(toUserMessage(error));
        }
      },
    },
    h(
      'p',
      { class: 'claim__lead' },
      'Görevli tarifini kayıttaki gizli bilgilerle karşılaştırır. Kişisel bilgi yazma.'
    ),
    err.el,
    field(
      't-eposta',
      'E-posta',
      h('input', {
        id: 't-eposta',
        name: 'eposta',
        type: 'email',
        class: 'input',
        autocomplete: 'email',
        maxlength: '254',
        required: true,
      })
    ),
    field(
      't-aciklama',
      'Eşyanı tarif et',
      h('textarea', {
        id: 't-aciklama',
        name: 'aciklama',
        class: 'input input--area',
        rows: '3',
        maxlength: '1000',
        required: true,
      }),
      'Listede yazmayan bir ayrıntı: içindekiler, çizik, etiket, kılıf…'
    ),
    submit
  );
  return form;
}

const fact = (term, value) =>
  h('div', { class: 'facts__row' }, h('dt', {}, term), h('dd', {}, value));
