import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, createDatabase, readSql } from '../helpers/pglite.js';

let db;
const count = async (sql) => Number((await db.query(sql)).rows[0].n);

beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db?.close());

describe('Sprint 1 · şema ve örnek veri', () => {
  it('sprint1_checks.sql: tüm kontroller geçiyor', async () => {
    const { rows } = await db.query(readSql('tests/sprint1_checks.sql'));
    expect(rows).toHaveLength(15);
    const failed = rows.filter((r) => r.sonuc !== 'GEÇTİ');
    expect(failed).toEqual([]);
  });

  it('seed ikinci kez çalışınca kopya kayıt oluşmuyor', async () => {
    await db.exec(readSql('seed.sql'));
    const total = await count(`select
      (select count(*) from kategori) + (select count(*) from yer) +
      (select count(*) from esya) + (select count(*) from teslim) as n`);
    expect(total).toBe(46);
  });

  it('eşya dağılımı: 12 bekleyen, 8 teslim edildi, 4 aranıyor', async () => {
    const { rows } = await db.query(
      'select durum, count(*)::int as n from esya group by durum order by durum'
    );
    expect(rows).toEqual([
      { durum: 'araniyor', n: 4 },
      { durum: 'teslim_bekliyor', n: 12 },
      { durum: 'teslim_edildi', n: 8 },
    ]);
  });

  it('geçersiz foreign key reddediliyor (rollback ile)', async () => {
    await db.exec('begin');
    await expect(
      db.query(`insert into esya (kategori_id, yer_id, baslik, bildirim_turu, durum, olay_tarihi)
                values (9999, 1, 'test', 'bulunan', 'teslim_bekliyor', '2026-11-01')`)
    ).rejects.toThrow(/foreign key/i);
    await db.exec('rollback');
  });

  it('aynı eşyaya ikinci teslim kaydı reddediliyor', async () => {
    await db.exec('begin');
    await expect(
      db.query(`insert into teslim (esya_id, teslim_tarihi)
                select esya_id, now() from teslim limit 1`)
    ).rejects.toThrow(/unique|duplicate/i);
    await db.exec('rollback');
  });

  it('teslim kaydı olan eşya silinemiyor (kontrolsüz CASCADE yok)', async () => {
    await db.exec('begin');
    await expect(
      db.query('delete from esya where id = (select esya_id from teslim limit 1)')
    ).rejects.toThrow(/foreign key/i);
    await db.exec('rollback');
  });
});

describe('Sprint 1 · RLS ve yetkiler', () => {
  it('anon tüm tabloları okuyabiliyor', async () => {
    const counts = await asRole(db, 'anon', async () => ({
      kategori: await count('select count(*) as n from kategori'),
      yer: await count('select count(*) as n from yer'),
      esya: await count('select count(*) as n from esya'),
      teslim: await count('select count(*) as n from teslim'),
    }));
    expect(counts).toEqual({ kategori: 6, yer: 8, esya: 24, teslim: 8 });
  });

  const writes = {
    INSERT: "insert into kategori (ad) values ('Saldırı')",
    UPDATE: "update esya set durum = 'teslim_edildi'",
    DELETE: 'delete from teslim',
  };
  for (const role of ['anon', 'authenticated']) {
    for (const [op, sql] of Object.entries(writes)) {
      // Sprint 3'ten itibaren authenticated'ın bazı yazma yetkileri var ama RLS yalnızca görevliye
      // izin veriyor: görevli olmayan oturum ya yetki hatası alır ya da 0 satır değiştirebilir.
      it(`${role} ${op} yapamıyor (yetki ya da RLS)`, async () => {
        let result;
        try {
          result = await asRole(db, role, () => db.query(sql));
        } catch (error) {
          expect(error.message).toMatch(/permission denied|row-level security/i);
          return;
        }
        expect(result.affectedRows ?? 0).toBe(0);
      });
    }
  }

  it('yazma denemelerinden sonra veri değişmedi', async () => {
    expect(await count("select count(*) as n from esya where durum = 'teslim_edildi'")).toBe(8);
    expect(await count('select count(*) as n from teslim')).toBe(8);
  });

  it('RLS açık ama politika yoksa satır görünmüyor (Sayfa 21 tuzağı)', async () => {
    await db.exec('begin');
    await db.exec('drop policy "Herkes eşyaları okuyabilir" on esya');
    const n = await asRole(db, 'anon', () => count('select count(*) as n from esya'));
    await db.exec('rollback');
    expect(n).toBe(0);
  });
});
