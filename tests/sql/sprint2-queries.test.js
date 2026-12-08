import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDatabase, readSql } from '../helpers/pglite.js';

let db;
const run = async (file) => (await db.query(readSql(`queries/${file}`))).rows;

beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db?.close());

describe('Sprint 2 sorguları (Q01–Q05)', () => {
  it('Q01 INNER JOIN: 24 eşya, kategori ve yer adlarıyla', async () => {
    const rows = await run('q01_esya_listesi_inner_join.sql');
    expect(rows).toHaveLength(24);
    expect(rows.every((r) => r.kategori && r.yer && r.bina)).toBe(true);
    expect(rows[0].baslik).toBe('Bisiklet kilidi'); // en yeni olay
  });

  it('Q02 LEFT JOIN: 24 satır, 16 tanesinde teslim tarihi NULL', async () => {
    const rows = await run('q02_teslim_durumu_left_join.sql');
    expect(rows).toHaveLength(24);
    expect(rows.filter((r) => r.teslim_tarihi === null)).toHaveLength(16);
  });

  it('Q03 GROUP BY + HAVING: en az 4 kaydı olan kategoriler', async () => {
    expect(await run('q03_kategori_sayilari_group_having.sql')).toEqual([
      { kategori: 'Elektronik', esya_sayisi: 6 },
      { kategori: 'Kırtasiye', esya_sayisi: 5 },
      { kategori: 'Giyim ve aksesuar', esya_sayisi: 4 },
      { kategori: 'Kişisel eşya', esya_sayisi: 4 },
    ]);
  });

  it('Q04 CASE WHEN: her durum Türkçe etikete dönüşüyor', async () => {
    const rows = await run('q04_durum_etiketleri_case.sql');
    const labels = new Set(rows.map((r) => r.durum_etiketi));
    expect(labels).toEqual(new Set(['Aranıyor', 'Teslim bekliyor', 'Teslim edildi']));
    expect(rows.some((r) => r.bildirim === null)).toBe(false);
  });

  it('Q05 alt sorgu: ortalamanın (24/6 = 4) üstündeki kategoriler', async () => {
    expect(await run('q05_ortalama_ustu_kategoriler_subquery.sql')).toEqual([
      { kategori: 'Elektronik', esya_sayisi: 6 },
      { kategori: 'Kırtasiye', esya_sayisi: 5 },
    ]);
  });
});
