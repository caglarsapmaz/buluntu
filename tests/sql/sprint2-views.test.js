import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, createDatabase, readSql } from '../helpers/pglite.js';

let db;
const count = async (sql) => Number((await db.query(sql)).rows[0].n);

beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db?.close());

describe("Sprint 2 · View'lar", () => {
  it('sprint2_checks.sql: tüm kontroller geçiyor', async () => {
    const { rows } = await db.query(readSql('tests/sprint2_checks.sql'));
    expect(rows).toHaveLength(7);
    expect(rows.filter((r) => r.sonuc !== 'GEÇTİ')).toEqual([]);
  });

  it("anon View'ları okuyabiliyor", async () => {
    const n = await asRole(db, 'anon', () => count('select count(*) as n from v_esya_detay'));
    expect(n).toBe(24);
  });

  it('View RLS politikasını atlamıyor (security_invoker)', async () => {
    await db.exec('begin');
    await db.exec('drop policy "Herkes eşyaları okuyabilir" on esya');
    const n = await asRole(db, 'anon', () => count('select count(*) as n from v_esya_detay'));
    await db.exec('rollback');
    expect(n).toBe(0);
  });

  it('eşyası olmayan kategori özet View’ında 0 ile görünüyor', async () => {
    await db.exec('begin');
    await db.exec("insert into kategori (ad) values ('Boş kategori')");
    const { rows } = await db.query(
      "select toplam, kayip_sayisi, teslim_bekleyen, teslim_edilen from v_kategori_ozet where kategori_adi = 'Boş kategori'"
    );
    await db.exec('rollback');
    expect(rows).toEqual([{ toplam: 0, kayip_sayisi: 0, teslim_bekleyen: 0, teslim_edilen: 0 }]);
  });

  it('v_esya_detay tablolarla birebir uyumlu', async () => {
    const mismatch = await count(`
      select count(*) as n from v_esya_detay v
      join esya e on e.id = v.id
      join kategori k on k.id = e.kategori_id
      join yer y on y.id = e.yer_id
      left join teslim t on t.esya_id = e.id
      where v.kategori_adi <> k.ad or v.yer_adi <> y.ad or v.bina <> y.bina
         or v.teslim_tarihi is distinct from t.teslim_tarihi`);
    expect(mismatch).toBe(0);
  });
});
