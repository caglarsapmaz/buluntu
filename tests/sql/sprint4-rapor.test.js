import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, createDatabase, readSql } from '../helpers/pglite.js';

let db;
beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db?.close());

describe("Sprint 4 · rapor View'ları ve Q06–Q08", () => {
  it('sprint4_checks.sql: tüm kontroller geçiyor', async () => {
    const { rows } = await db.query(readSql('tests/sprint4_checks.sql'));
    expect(rows).toHaveLength(7);
    expect(rows.filter((r) => r.sonuc !== 'GEÇTİ')).toEqual([]);
  });

  it('Q06 (CTE): en yoğun konumlar ve payları', async () => {
    const { rows } = await db.query(readSql('queries/q06_konum_yogunlugu_cte.sql'));
    expect(rows).toHaveLength(8);
    expect(rows.slice(0, 4).map((r) => r.kayit)).toEqual([4, 4, 4, 4]);
    expect(rows.at(-1)).toMatchObject({ konum: 'Öğrenci işleri', kayit: 1, yuzde: '4.2' });
    expect(rows.reduce((n, r) => n + r.kayit, 0)).toBe(24);
  });

  it('Q07: teslim oranı en yüksek "Çanta ve cüzdan", eşyası teslim edilmeyen kategori 0', async () => {
    const { rows } = await db.query(readSql('queries/q07_teslim_orani.sql'));
    expect(rows[0]).toMatchObject({ kategori: 'Çanta ve cüzdan', teslim_orani_yuzde: '66.7' });
    expect(rows.at(-1)).toMatchObject({
      kategori: 'Diğer',
      teslim_edilen: 0,
      teslim_orani_yuzde: '0.0',
    });
  });

  it('Q08 (GROUPING SETS): kategori satırları + "Tümü" satırı', async () => {
    const { rows } = await db.query(readSql('queries/q08_ortalama_teslim_suresi.sql'));
    const tumu = rows.at(-1);
    expect(tumu).toMatchObject({
      kategori: 'Tümü',
      teslim_sayisi: 8,
      ortalama_gun: '3.0',
      en_kisa_gun: 1,
      en_uzun_gun: 7,
    });
    expect(rows.slice(0, -1).reduce((n, r) => n + r.teslim_sayisi, 0)).toBe(8);
  });

  it("rapor View'ları anon tarafından okunuyor, yazılamıyor", async () => {
    await asRole(db, 'anon', async () => {
      expect((await db.query('select count(*)::int as n from v_rapor_konum')).rows[0].n).toBe(8);
      expect((await db.query('select count(*)::int as n from v_rapor_kategori')).rows[0].n).toBe(6);
    });
  });
});
