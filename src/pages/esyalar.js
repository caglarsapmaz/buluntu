import { pageHero } from '../components/hero.js';
import { icon } from '../components/icons.js';
import { createItemDialog } from '../components/itemDialog.js';
import { emptyState, errorState, loadingState } from '../components/states.js';
import { statusBadge } from '../components/statusBadge.js';
import { listEsya } from '../services/esya.service.js';
import { getKategoriOzet, listKategori } from '../services/kategori.service.js';
import { listTeslimNoktasi } from '../services/teslimNoktasi.service.js';
import { listYer } from '../services/yer.service.js';
import { h } from '../utils/dom.js';
import { toUserMessage } from '../utils/errors.js';
import { applyFilters, EMPTY_FILTERS, hasActiveFilters } from '../utils/filter.js';
import { DURUM, formatDate, formatDateTime, formatKayitNo } from '../utils/format.js';
import { consumeSearchFocus } from '../utils/intent.js';

const FORM_ID = 'esya-filtre';

// Fotoğraf yokken kartın görsel alanında kategoriye uygun ikon gösterilir.
const KATEGORI_IKON = {
  Elektronik: 'headphones',
  'Giyim ve aksesuar': 'tShirt',
  Kırtasiye: 'bookOpen',
  'Çanta ve cüzdan': 'backpack',
  'Kişisel eşya': 'key',
};

export async function mount(root) {
  const searchSlot = h('div', { class: 'hero__search' });
  const content = h('div', { class: 'page-body' }, h('div', { class: 'panel' }, loadingState()));
  root.replaceChildren(
    pageHero({
      title: 'Kaybolanlar, ',
      soft: 'bulunanlar.',
      lead: 'Kampüste bulunan eşyaları ara, hangi teslim noktasında beklediğini gör.',
      children: searchSlot,
    }),
    content
  );

  const load = async () => {
    content.replaceChildren(h('div', { class: 'panel' }, loadingState()));
    try {
      const [items, ozet, kategoriler, yerler, noktalar] = await Promise.all([
        listEsya(),
        getKategoriOzet(),
        listKategori(),
        listYer(),
        listTeslimNoktasi(),
      ]);
      if (!content.isConnected) return;
      const browser = itemBrowser({ items, kategoriler, yerler });
      searchSlot.replaceChildren(browser.searchControls);
      content.replaceChildren(
        statsRow(ozet),
        h('div', { class: 'browse' }, browser.section, sideColumn({ items, noktalar }))
      );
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

function focusSearch() {
  const input = document.getElementById('f-q');
  if (!input) return;
  input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  input.focus({ preventScroll: true });
}

// Sayılar v_kategori_ozet View'ından toplanır; JS içinde sabit değer yok.
function statsRow(ozet) {
  const sum = (key) => ozet.reduce((n, row) => n + Number(row[key] ?? 0), 0);
  const stats = [
    ['Toplam eşya', sum('toplam'), 'package'],
    ['Teslim bekleyen', sum('teslim_bekleyen'), 'clockCountdown'],
    ['Teslim edilen', sum('teslim_edilen'), 'handshake'],
    ['Aranan eşya', sum('kayip_sayisi'), 'binoculars'],
  ];
  return h(
    'section',
    { class: 'stats', 'aria-label': 'Özet istatistikler' },
    h(
      'dl',
      { class: 'stats__list' },
      stats.map(([label, value, iconName]) =>
        h(
          'div',
          { class: 'stats__item' },
          h(
            'dt',
            {},
            h(
              'span',
              { class: 'stats__icon', 'aria-hidden': 'true' },
              icon(iconName, { size: 18 })
            ),
            label
          ),
          h('dd', { class: 'stats__value mono', dataset: { stat: label } }, String(value))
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
    form: FORM_ID,
    autocomplete: 'off',
    placeholder: 'Ne kaybettin? Örn. termos, şemsiye',
    class: 'input input--search',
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

  // Hızlı kategori hapları, aşağıdaki Kategori seçimini değiştirir (tek doğruluk kaynağı).
  const chips = [['', 'Tümü'], ...kategoriler.map((k) => [String(k.id), k.ad])].map(([id, ad]) =>
    h(
      'button',
      {
        type: 'button',
        class: 'chip-button',
        dataset: { kategori: id },
        onclick: () => {
          kategori.value = id;
          update();
        },
      },
      ad
    )
  );

  const clear = h(
    'button',
    {
      type: 'button',
      class: 'button button--ghost button--small',
      hidden: true,
      onclick: () => {
        form.reset();
        update();
        search.focus();
      },
    },
    icon('x', { size: 16 }),
    'Filtreleri temizle'
  );

  const form = h(
    'form',
    {
      id: FORM_ID,
      class: 'filters',
      role: 'search',
      'aria-label': 'Eşya ara ve filtrele',
      onsubmit: (e) => e.preventDefault(),
    },
    field('f-kategori', 'Kategori', kategori),
    field('f-yer', 'Konum', yer),
    field('f-durum', 'Durum', durum),
    field('f-sort', 'Sıralama', sort)
  );

  function update() {
    filters = Object.fromEntries(new FormData(form));
    render();
  }
  form.addEventListener('input', update);
  search.addEventListener('input', update);

  function render() {
    const visible = applyFilters(items, filters);
    counter.textContent = `${items.length} kayıttan ${visible.length} tanesi gösteriliyor`;
    clear.hidden = !hasActiveFilters(filters);
    for (const chip of chips) {
      chip.setAttribute(
        'aria-pressed',
        String(chip.dataset.kategori === (filters.kategoriId ?? ''))
      );
    }
    results.replaceChildren(
      visible.length
        ? itemCards(visible, dialog.open)
        : items.length
          ? emptyState(
              'Aramana uyan eşya bulunamadı.',
              'Farklı bir kelime dene ya da filtreleri temizle.'
            )
          : emptyState('Henüz kayıtlı eşya yok.')
    );
  }
  render();

  const searchControls = h(
    'div',
    { class: 'search' },
    h('label', { for: 'f-q', class: 'visually-hidden' }, 'Eşya adı'),
    h('div', { class: 'input-icon' }, icon('magnifyingGlass', { size: 20 }), search),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Hızlı seçim' }, chips)
  );

  const section = h(
    'section',
    { class: 'panel browser', 'aria-labelledby': 'esya-baslik' },
    h(
      'div',
      { class: 'browser__head' },
      h('h2', { id: 'esya-baslik', class: 'section-title' }, 'Eşya kayıtları'),
      counter
    ),
    form,
    h('div', { class: 'results__bar' }, clear),
    results,
    dialog.element
  );

  return { section, searchControls };
}

function itemCards(items, openDetail) {
  return h(
    'ul',
    { class: 'cards', role: 'list', 'aria-label': 'Eşya kayıtları' },
    items.map((item) =>
      h(
        'li',
        { class: `card card--${item.durum}` },
        h(
          'div',
          { class: 'card__media', 'aria-hidden': 'true' },
          icon(KATEGORI_IKON[item.kategori_adi] ?? 'package', { size: 40 }),
          h('span', { class: 'card__no mono' }, formatKayitNo(item.id))
        ),
        h(
          'div',
          { class: 'card__body' },
          statusBadge(item.durum),
          h(
            'h3',
            { class: 'card__title' },
            h(
              'button',
              {
                type: 'button',
                class: 'card__link',
                'aria-label': `${item.baslik} detayını aç`,
                onclick: (e) => openDetail(item, e.currentTarget),
              },
              item.baslik
            )
          ),
          h(
            'p',
            { class: 'card__meta' },
            `${item.kategori_adi} · ${item.yer_adi}`,
            h('br'),
            h('time', { datetime: item.olay_tarihi }, formatDate(item.olay_tarihi))
          ),
          cardWhere(item)
        )
      )
    )
  );
}

function cardWhere(item) {
  if (item.durum === 'teslim_bekliyor' && item.nokta_adi) {
    return h(
      'p',
      { class: 'card__where' },
      icon('mapPin', { size: 16 }),
      h('span', {}, item.nokta_adi)
    );
  }
  if (item.durum === 'araniyor') {
    return h(
      'p',
      { class: 'card__where card__where--muted' },
      icon('binoculars', { size: 16 }),
      h('span', {}, 'Sahibi arıyor')
    );
  }
  return h(
    'p',
    { class: 'card__where card__where--muted' },
    icon('handshake', { size: 16 }),
    h('span', {}, 'Sahibine ulaştı')
  );
}

function sideColumn({ items, noktalar }) {
  const sonTeslimler = items
    .filter((i) => i.teslim_tarihi)
    .sort((a, b) => String(b.teslim_tarihi).localeCompare(String(a.teslim_tarihi)))
    .slice(0, 3);

  return h(
    'aside',
    { class: 'side', 'aria-label': 'Yan bilgiler' },
    h(
      'section',
      { class: 'panel side__panel', 'aria-labelledby': 'yan-noktalar' },
      h(
        'div',
        { class: 'side__head' },
        h('h2', { id: 'yan-noktalar', class: 'side__title' }, 'Teslim noktaları'),
        h(
          'a',
          { href: '#/noktalar', class: 'side__more' },
          'Tümü',
          h('span', { class: 'visually-hidden' }, ': teslim noktaları')
        )
      ),
      h(
        'ul',
        { class: 'side__list', role: 'list' },
        noktalar.map((n) =>
          h(
            'li',
            { class: 'point' },
            h(
              'span',
              { class: 'point__icon', 'aria-hidden': 'true' },
              icon('mapPin', { size: 18 })
            ),
            h(
              'div',
              { class: 'point__body' },
              h('p', { class: 'point__name' }, n.ad),
              h('p', { class: 'point__meta' }, n.calisma_saatleri)
            ),
            h(
              'span',
              { class: 'point__count', title: 'Bekleyen eşya' },
              String(n.bekleyen_sayisi),
              h('span', { class: 'visually-hidden' }, ' bekleyen eşya')
            )
          )
        )
      )
    ),
    sonTeslimler.length > 0 &&
      h(
        'section',
        { class: 'panel side__panel', 'aria-labelledby': 'yan-teslimler' },
        h(
          'div',
          { class: 'side__head' },
          h('h2', { id: 'yan-teslimler', class: 'side__title' }, 'Son teslimler'),
          h(
            'a',
            { href: '#/teslimler', class: 'side__more' },
            'Tümü',
            h('span', { class: 'visually-hidden' }, ': teslimler')
          )
        ),
        h(
          'ul',
          { class: 'side__list', role: 'list' },
          sonTeslimler.map((i) =>
            h(
              'li',
              { class: 'point' },
              h(
                'span',
                { class: 'point__icon point__icon--done', 'aria-hidden': 'true' },
                icon('handshake', { size: 18 })
              ),
              h(
                'div',
                { class: 'point__body' },
                h('p', { class: 'point__name' }, i.baslik),
                h(
                  'p',
                  { class: 'point__meta' },
                  h('time', { datetime: i.teslim_tarihi }, formatDateTime(i.teslim_tarihi))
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

const field = (id, label, control) =>
  h('div', { class: 'field' }, h('label', { for: id }, label), control);
