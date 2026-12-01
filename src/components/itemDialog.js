import { h } from '../utils/dom.js';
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

const fact = (term, value) =>
  h('div', { class: 'facts__row' }, h('dt', {}, term), h('dd', {}, value));
