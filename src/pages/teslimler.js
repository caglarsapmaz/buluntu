import { pageHero } from '../components/hero.js';
import { emptyState, errorState, loadingState } from '../components/states.js';
import { listTeslim } from '../services/teslim.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { formatDateTime, formatKayitNo } from '../utils/format.js';

export async function mount(root) {
  const content = h(
    'section',
    { class: 'panel panel--tuck', 'aria-label': 'Teslim kayıtları listesi' },
    loadingState('Teslim kayıtları yükleniyor…')
  );
  root.replaceChildren(
    pageHero({
      title: 'Teslim ',
      soft: 'kayıtları',
      lead: 'Sahibine ulaştırılan eşyalar ve teslim bilgileri.',
      badge: { icon: 'handshake', text: 'sahibine ulaştı' },
    }),
    h('div', { class: 'panels' }, content)
  );

  const load = async () => {
    content.replaceChildren(loadingState('Teslim kayıtları yükleniyor…'));
    try {
      const teslimler = await listTeslim();
      if (!content.isConnected) return;
      content.replaceChildren(
        teslimler.length
          ? h(
              'div',
              { class: 'stack' },
              h('p', { class: 'results__count' }, `${teslimler.length} teslim kaydı`),
              teslimTable(teslimler)
            )
          : emptyState('Henüz teslim kaydı yok.')
      );
    } catch (error) {
      console.warn('[teslimler]', error);
      if (content.isConnected) content.replaceChildren(errorState(toUserMessage(error), load));
    }
  };
  await load();
}

function teslimTable(teslimler) {
  return h(
    'div',
    { class: 'table-wrap' },
    h(
      'table',
      { class: 'table table--stack' },
      h('caption', { class: 'visually-hidden' }, 'Teslim kayıtları'),
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          ['Kayıt no', 'Eşya', 'Kategori', 'Konum', 'Teslim tarihi', 'Teslim notu'].map((t) =>
            h('th', { scope: 'col' }, t)
          )
        )
      ),
      h(
        'tbody',
        {},
        teslimler.map((t) =>
          h(
            'tr',
            {},
            h('td', { class: 'mono', 'data-label': 'Kayıt no' }, formatKayitNo(t.esya_id)),
            h('th', { scope: 'row', class: 'table__title', 'data-label': 'Eşya' }, t.baslik),
            h('td', { 'data-label': 'Kategori' }, t.kategori_adi),
            h(
              'td',
              { 'data-label': 'Konum' },
              t.yer_adi,
              h('span', { class: 'muted' }, ` · ${t.bina}`)
            ),
            h(
              'td',
              { 'data-label': 'Teslim tarihi' },
              h('time', { datetime: t.teslim_tarihi }, formatDateTime(t.teslim_tarihi))
            ),
            h('td', { class: 'table__note', 'data-label': 'Teslim notu' }, t.teslim_notu || '—')
          )
        )
      )
    )
  );
}
