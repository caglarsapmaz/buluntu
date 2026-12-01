import { describe, expect, it } from 'vitest';
import {
  bildirimLabel,
  durumLabel,
  formatDate,
  formatDateTime,
  formatKayitNo,
} from '../../src/utils/format.js';

describe('formatKayitNo', () => {
  it.each([
    [1, 'BL-001'],
    [24, 'BL-024'],
    [1234, 'BL-1234'],
  ])('%i → %s', (id, expected) => expect(formatKayitNo(id)).toBe(expected));
});

describe('durum ve bildirim etiketleri', () => {
  it('durum kodlarını Türkçe etikete çeviriyor', () => {
    expect(durumLabel('araniyor')).toBe('Aranıyor');
    expect(durumLabel('teslim_bekliyor')).toBe('Teslim bekliyor');
    expect(durumLabel('teslim_edildi')).toBe('Teslim edildi');
  });
  it('bilinmeyen kod için güvenli varsayılan', () => {
    expect(durumLabel('xyz')).toBe('Bilinmiyor');
    expect(durumLabel(undefined)).toBe('Bilinmiyor');
    expect(bildirimLabel('kayip')).toBe('Kayıp bildirimi');
    expect(bildirimLabel('bulunan')).toBe('Bulunan eşya');
  });
});

describe('tarih biçimlendirme', () => {
  it('DATE değerini gün kaymadan Türkçe yazıyor', () => {
    expect(formatDate('2026-11-27')).toBe('27 Kasım 2026');
    expect(formatDate('2026-10-01')).toBe('1 Ekim 2026');
  });
  it('timestamptz değerini İstanbul saatine çeviriyor', () => {
    expect(formatDateTime('2026-10-10T08:20:00+00:00')).toBe('10 Ekim 2026 11:20');
  });
  it('boş veya bozuk değerde tire döndürüyor', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate('bozuk')).toBe('—');
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime('bozuk')).toBe('—');
  });
});
