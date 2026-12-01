import { pageHero } from '../components/hero.js';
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
import { consumeSearchFocus } from '../utils/intent.js';

export async function mount(root) {
  const content = h('div', { class: 'panels' }, h('div', { class: 'panel' }, loadingState()));
  const focusSearch = () => {
    const input = document.getElementById('f-q');
    if (!input) return;
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input.focus({ preventScroll: true });
  };
  root.replaceChildren(
    pageHero({
      title: 'Kaybolanlar, ',
      soft: 'bulunanlar.',
      lead: 'Kampüste bulunan eşyaları keşfet ve teslim durumlarını takip et.',
      badge: { icon: 'package', text: 'kayıp & bulunan' },
      actions: [
        h(
          'button',
          { type: 'button', class: 'button', onclick: focusSearch },
          'Eşyalarda ara',
          icon('arrowDown', { size: 16 })
        ),
        h('a', { href: '#/teslimler', class: 'button button--light' }, 'Teslim edilenleri gör'),
      ],
    }),
    content
  );

  const load = async () => {
    content.replaceChildren(h('div', { class: 'panel' }, loadingState()));
    try {
      const [items, ozet, kategoriler, yerler] = await Promise.all([
        listEsya(),
        getKategoriOzet(),
        listKategori(),
        listYer(),
      ]);
      if (!content.isConnected) return;
      content.replaceChildren(statsBar(ozet), itemBrowser({ items, kategoriler, yerler }));
      if (consumeSearchFocus()) focusSearch();
    } catch (error) {
      console.warn('[esyalar]', error);
      if (content.isConnected) {
        content.replaceChildren(
          h('div', { class: 'panel' }, errorState(toUserMessage(error), load))
        );
      }
    }
  };
  await load();
}

// Sayılar v_kategori_ozet View'ından toplanır; JS içinde sabit değer yok.
function statsBar(ozet) {
  const sum = (key) => ozet.reduce((n, row) => n + Number(row[key] ?? 0), 0);
  const stats = [
    ['Toplam eşya', sum('toplam'), 'package', 'Sistemdeki bütün kayıtlar'],
    ['Teslim bekleyen', sum('teslim_bekleyen'), 'clockCountdown', 'Bulundu, sahibini bekliyor'],
    ['Teslim edilen', sum('teslim_edilen'), 'handshake', 'Sahibine ulaştı'],
    ['Aranan eşya', sum('kayip_sayisi'), 'binoculars', 'Kayıp bildirildi, aranıyor'],
  ];
  return h(
    'section',
    { class: 'panel panel--tuck stats', 'aria-labelledby': 'ozet-baslik' },
    h(
      'h2',
      { id: 'ozet-baslik', class: 'stats__title' },
      'Kampüste kaybolan her eşya ',
      h('span', { class: 'display__soft' }, 'için tek bir kayıt.')
    ),
    h('div', { class: 'divider', 'aria-hidden': 'true' }, h('span', { class: 'chip' }, 'Özet')),
    h(
      'dl',
      { class: 'stats__list' },
      stats.map(([label, value, iconName, hint]) =>
        h(
          'div',
          { class: 'stats__item' },
          h(
            'dt',
            {},
            h(
              'span',
              { class: 'stats__icon', 'aria-hidden': 'true' },
              icon(iconName, { size: 20 })
            ),
            label
          ),
          h('dd', { class: 'stats__value mono', dataset: { stat: label } }, String(value)),
          h('dd', { class: 'stats__hint' }, hint)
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
    { class: 'panel panel--muted browser', 'aria-labelledby': 'esya-baslik' },
    h('h2', { id: 'esya-baslik', class: 'section-title' }, 'Eşya kayıtları'),
    form,
    h('div', { class: 'results__bar' }, counter, clear),
    results,
    dialog.element
  );
}

function itemTable(items, openDetail) {
  return h(
    'div',
    { class: 'table-wrap' },
    h(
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
