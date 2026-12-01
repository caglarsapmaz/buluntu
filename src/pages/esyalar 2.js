import { createItemDialog } from '../components/itemDialog.js';
import { icon } from '../components/icons.js';
import { emptyState, errorState, loadingState } from '../components/states.js';
import { statusBadge } from '../components/statusBadge.js';
import { getKategoriOzet, listKategori } from '../services/kategori.service.js';
import { listEsya } from '../services/esya.service.js';
import { listYer } from '../services/yer.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { applyFilters, EMPTY_FILTERS, hasActiveFilters } from '../utils/filter.js';
import { DURUM, formatDate, formatKayitNo } from '../utils/format.js';

export async function mount(root) {
  const content = h('div', { class: 'stack' }, loadingState());
  root.replaceChildren(
    h(
      'header',
      { class: 'page-head' },
      h('h1', { class: 'display' }, 'Kaybolanlar, bulunanlar.'),
      h('p', { class: 'lead' }, 'Kampüste bulunan eşyaları keşfet ve teslim durumlarını takip et.')
    ),
    content
  );

  const load = async () => {
    content.replaceChildren(loadingState());
    try {
      const [items, ozet, kategoriler, yerler] = await Promise.all([
        listEsya(),
        getKategoriOzet(),
        listKategori(),
        listYer(),
      ]);
      if (!content.isConnected) return;
      content.replaceChildren(statsBar(ozet), itemBrowser({ items, kategoriler, yerler }));
    } catch (error) {
      console.warn('[esyalar]', error);
      if (content.isConnected) content.replaceChildren(errorState(toUserMessage(error), load));
    }
  };
  await load();
}

// Sayılar v_kategori_ozet View'ından toplanır; JS içinde sabit değer yok.
function statsBar(ozet) {
  const sum = (key) => ozet.reduce((n, row) => n + Number(row[key] ?? 0), 0);
  const stats = [
    ['Toplam eşya', sum('toplam')],
    ['Teslim bekleyen', sum('teslim_bekleyen')],
    ['Teslim edilen', sum('teslim_edilen')],
    ['Aranan eşya', sum('kayip_sayisi')],
  ];
  return h(
    'section',
    { class: 'stats', 'aria-label': 'Özet istatistikler' },
    h(
      'dl',
      { class: 'stats__list' },
      stats.map(([label, value]) =>
        h(
          'div',
          { class: 'stats__item' },
          h('dt', {}, label),
          h('dd', { class: 'mono', dataset: { stat: label } }, String(value))
        )
      )
    )
  );
}

function itemBrowser({ items, kategoriler, yerler }) {
  let filters = { ...EMPTY_FILTERS };
  const dialog = createItemDialog();
  const results = h('div', { class: 'results' });
  const counter = h('p', { class: 'results__count', 'aria-live': 'polite' });

  const search = h('input', {
    id: 'f-q',
    type: 'search',
    name: 'q',
    autocomplete: 'off',
    placeholder: 'Örn. termos, şemsiye',
    class: 'input',
  });
  const kategori = select(
    'f-kategori',
    'kategoriId',
    'Tüm kategoriler',
    kategoriler.map((k) => [k.id, k.ad])
  );
  const yer = select(
    'f-yer',
    'yerId',
    'Tüm konumlar',
    yerler.map((y) => [y.id, `${y.ad} · ${y.bina}`])
  );
  const durum = select('f-durum', 'durum', 'Tüm durumlar', Object.entries(DURUM));
  const sort = select('f-sort', 'sort', null, [
    ['yeni', 'Önce en yeni'],
    ['eski', 'Önce en eski'],
  ]);
  const clear = h(
    'button',
    {
      type: 'button',
      class: 'button button--ghost',
      hidden: true,
      onclick: () => {
        form.reset();
        filters = { ...EMPTY_FILTERS };
        render();
        search.focus();
      },
    },
    icon('x', { size: 16 }),
    'Filtreleri temizle'
  );

  const form = h(
    'form',
    {
      class: 'filters',
      role: 'search',
      'aria-label': 'Eşya ara ve filtrele',
      onsubmit: (e) => e.preventDefault(),
    },
    field(
      'f-q',
      'Eşya adı',
      h('div', { class: 'input-icon' }, icon('magnifyingGlass', { size: 18 }), search),
      'filters__search'
    ),
    field('f-kategori', 'Kategori', kategori),
    field('f-yer', 'Konum', yer),
    field('f-durum', 'Durum', durum),
    field('f-sort', 'Sıralama', sort)
  );
  form.addEventListener('input', () => {
    filters = Object.fromEntries(new FormData(form));
    render();
  });

  function render() {
    const visible = applyFilters(items, filters);
    counter.textContent = `${items.length} kayıttan ${visible.length} tanesi gösteriliyor`;
    clear.hidden = !hasActiveFilters(filters);
    results.replaceChildren(
      visible.length
        ? itemTable(visible, dialog.open)
        : items.length
          ? emptyState(
              'Aramana uyan eşya bulunamadı.',
              'Farklı bir kelime dene ya da filtreleri temizle.'
            )
          : emptyState('Henüz kayıtlı eşya yok.')
    );
  }
  render();

  return h(
    'section',
    { class: 'browser', 'aria-labelledby': 'esya-baslik' },
    h('h2', { id: 'esya-baslik', class: 'section-title' }, 'Eşya kayıtları'),
    form,
    h('div', { class: 'results__bar' }, counter, clear),
    results,
    dialog.element
  );
}

function itemTable(items, openDetail) {
  return h(
    'table',
    { class: 'table table--stack' },
    h('caption', { class: 'visually-hidden' }, 'Eşya kayıtları'),
    h(
      'thead',
      {},
      h(
        'tr',
        {},
        ['Kayıt no', 'Eşya', 'Kategori', 'Konum', 'Tarih', 'Durum', ''].map((t) =>
          h('th', { scope: 'col' }, t ? t : h('span', { class: 'visually-hidden' }, 'Detay'))
        )
      )
    ),
    h(
      'tbody',
      {},
      items.map((item) =>
        h(
          'tr',
          {},
          h('td', { class: 'mono', 'data-label': 'Kayıt no' }, formatKayitNo(item.id)),
          h('th', { scope: 'row', class: 'table__title', 'data-label': 'Eşya' }, item.baslik),
          h('td', { 'data-label': 'Kategori' }, item.kategori_adi),
          h(
            'td',
            { 'data-label': 'Konum' },
            item.yer_adi,
            h('span', { class: 'muted' }, ` · ${item.bina}`)
          ),
          h(
            'td',
            { 'data-label': 'Tarih' },
            h('time', { datetime: item.olay_tarihi }, formatDate(item.olay_tarihi))
          ),
          h('td', { 'data-label': 'Durum' }, statusBadge(item.durum)),
          h(
            'td',
            { class: 'table__action' },
            h(
              'button',
              {
                type: 'button',
                class: 'link-button',
                'aria-label': `${item.baslik} detayını aç`,
                onclick: (e) => openDetail(item, e.currentTarget),
              },
              'Detay'
            )
          )
        )
      )
    )
  );
}

function select(id, name, placeholder, options) {
  return h(
    'select',
    { id, name, class: 'input' },
    placeholder && h('option', { value: '' }, placeholder),
    options.map(([value, label]) => h('option', { value: String(value) }, label))
  );
}

const field = (id, label, control, extra = '') =>
  h('div', { class: `field ${extra}`.trim() }, h('label', { for: id }, label), control);
