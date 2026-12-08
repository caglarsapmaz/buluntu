import { describe, expect, it } from 'vitest';
import items from '../fixtures/v_esya_detay.json';
import {
  applyFilters,
  filterItems,
  hasActiveFilters,
  normalize,
  sortItems,
} from '../../src/utils/filter.js';

describe('normalize (Türkçe büyük/küçük harf)', () => {
  it('I → ı, İ → i dönüşümünü doğru yapıyor', () => {
    expect(normalize('IŞIK')).toBe('ışık');
    expect(normalize('İZMİR')).toBe('izmir');
    expect(normalize('  Çelik  ')).toBe('çelik');
  });
});

describe('arama', () => {
  it('eşya adında büyük/küçük harf duyarsız arıyor', () => {
    expect(filterItems(items, { q: 'TERMOS' }).map((i) => i.baslik)).toEqual(['Çelik termos']);
  });
  it('Türkçe karakterli büyük harf araması eşleşiyor', () => {
    expect(filterItems(items, { q: 'ŞEMSİYE' }).map((i) => i.baslik)).toEqual(['Siyah şemsiye']);
    expect(filterItems(items, { q: 'GÖZLÜK' })).toHaveLength(1);
  });
  it('eşleşme yoksa boş liste', () => {
    expect(filterItems(items, { q: 'zeplin' })).toEqual([]);
  });
});

describe('filtreler', () => {
  const elektronik = items.find((i) => i.kategori_adi === 'Elektronik').kategori_id;
  const anaGiris = items.find((i) => i.yer_adi === 'Ana giriş').yer_id;

  it('kategori', () => {
    expect(filterItems(items, { kategoriId: String(elektronik) })).toHaveLength(6);
  });
  it('konum', () => {
    expect(filterItems(items, { yerId: String(anaGiris) })).toHaveLength(4);
  });
  it('durum', () => {
    expect(filterItems(items, { durum: 'teslim_bekliyor' })).toHaveLength(12);
    expect(filterItems(items, { durum: 'teslim_edildi' })).toHaveLength(8);
    expect(filterItems(items, { durum: 'araniyor' })).toHaveLength(4);
  });
  it('birden fazla filtre birlikte (VE)', () => {
    const r = filterItems(items, { yerId: String(anaGiris), durum: 'araniyor' });
    expect(r.map((i) => i.baslik).sort()).toEqual(
      ['Anahtarlık', 'Bisiklet kilidi', 'Kahverengi deri eldiven'].sort()
    );
  });
  it('boş filtre tüm kayıtları döndürüyor', () => {
    expect(filterItems(items, {})).toHaveLength(24);
  });
  it('hasActiveFilters', () => {
    expect(hasActiveFilters({ q: '  ', kategoriId: '', yerId: '', durum: '' })).toBe(false);
    expect(hasActiveFilters({ q: '', kategoriId: '', yerId: '', durum: 'araniyor' })).toBe(true);
  });
});

describe('sıralama', () => {
  it('yeni → eski', () => {
    const sorted = sortItems(items, 'yeni');
    expect(sorted[0].olay_tarihi >= sorted.at(-1).olay_tarihi).toBe(true);
    expect(sorted[0].baslik).toBe('Bisiklet kilidi');
  });
  it('eski → yeni', () => {
    expect(sortItems(items, 'eski')[0].baslik).toBe('Kablosuz kulaklık');
  });
  it('girdi dizisini değiştirmiyor', () => {
    const copy = [...items];
    sortItems(items, 'eski');
    expect(items).toEqual(copy);
  });
  it('applyFilters filtreleyip sıralıyor', () => {
    const r = applyFilters(items, { durum: 'araniyor', sort: 'eski' });
    expect(r.map((i) => i.olay_tarihi)).toEqual([...r.map((i) => i.olay_tarihi)].sort());
  });
});
