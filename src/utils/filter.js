export const normalize = (text) =>
  String(text ?? '')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFC')
    .trim();

export const EMPTY_FILTERS = Object.freeze({
  q: '',
  kategoriId: '',
  yerId: '',
  durum: '',
  sort: 'yeni',
});

export function filterItems(items, { q = '', kategoriId = '', yerId = '', durum = '' } = {}) {
  const needle = normalize(q);
  return items.filter(
    (item) =>
      (!needle || normalize(item.baslik).includes(needle)) &&
      (!kategoriId || String(item.kategori_id) === String(kategoriId)) &&
      (!yerId || String(item.yer_id) === String(yerId)) &&
      (!durum || item.durum === durum)
  );
}

export function sortItems(items, sort = 'yeni') {
  const dir = sort === 'eski' ? 1 : -1;
  return [...items].sort(
    (a, b) =>
      dir * String(a.olay_tarihi).localeCompare(String(b.olay_tarihi)) || dir * (a.id - b.id)
  );
}

export const applyFilters = (items, filters) =>
  sortItems(filterItems(items, filters), filters.sort);

export const hasActiveFilters = ({ q, kategoriId, yerId, durum }) =>
  Boolean(q?.trim() || kategoriId || yerId || durum);
