import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, createDatabase, readSql } from '../helpers/pglite.js';

let db;
const count = async (sql) => Number((await db.query(sql)).rows[0].n);

beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db?.close());

// Her hatalı kayıt kendi transaction'ında denenir ve geri alınır.
const rejects = async (sql, pattern) => {
  await db.exec('begin');
  try {
    await expect(db.query(sql)).rejects.toThrow(pattern);
  } finally {
    await db.exec('rollback');
  }
};

const insertEsya = (cols) => `
  insert into esya (kategori_id, yer_id, baslik, bildirim_turu, durum, olay_tarihi, teslim_noktasi_id)
  values (1, 1, ${cols})`;

describe('Sprint 3 · CHECK kuralları (004)', () => {
  it('sprint3_checks.sql: tüm kontroller geçiyor', async () => {
    const { rows } = await db.query(readSql('tests/sprint3_checks.sql'));
    expect(rows).toHaveLength(11);
    expect(rows.filter((r) => r.sonuc !== 'GEÇTİ')).toEqual([]);
  });

  it('geçersiz bildirim türü reddediliyor', () =>
    rejects(
      insertEsya(`'Test', 'cop', 'teslim_edildi', '2026-11-01', null`),
      /esya_bildirim_turu_check/
    ));

  it('geçersiz durum reddediliyor', () =>
    rejects(insertEsya(`'Test', 'bulunan', 'kayboldu', '2026-11-01', null`), /esya_durum_check/));

  it('bulunan eşya "araniyor" olamaz', () =>
    rejects(
      insertEsya(`'Test', 'bulunan', 'araniyor', '2026-11-01', null`),
      /esya_tur_durum_check/
    ));

  it('kayıp bildirimi "teslim_bekliyor" olamaz', () =>
    rejects(
      insertEsya(`'Test', 'kayip', 'teslim_bekliyor', '2026-11-01', 1`),
      /esya_tur_durum_check/
    ));

  it('boş ya da tek harfli başlık reddediliyor', async () => {
    await rejects(
      insertEsya(`'   ', 'bulunan', 'teslim_bekliyor', '2026-11-01', 1`),
      /esya_baslik_check/
    );
    await rejects(
      insertEsya(`'A', 'bulunan', 'teslim_bekliyor', '2026-11-01', 1`),
      /esya_baslik_check/
    );
  });

  it('aranan eşya bir teslim noktasında olamaz', () =>
    rejects(insertEsya(`'Test', 'kayip', 'araniyor', '2026-11-01', 1`), /esya_nokta_durum_check/));

  it('geçerli bir kayıt kabul ediliyor', async () => {
    await db.exec('begin');
    await db.query(insertEsya(`'Mavi defter', 'bulunan', 'teslim_bekliyor', '2026-11-01', 1`));
    await db.exec('rollback');
  });
});

describe('Sprint 3 · teslim noktaları (005)', () => {
  it('bekleyen 12 eşyanın hepsinin bir noktası var, aranan 4 eşyanın yok', async () => {
    expect(
      await count(
        `select count(*) as n from esya where durum = 'teslim_bekliyor' and teslim_noktasi_id is not null`
      )
    ).toBe(12);
    expect(
      await count(
        `select count(*) as n from esya where durum = 'araniyor' and teslim_noktasi_id is null`
      )
    ).toBe(4);
  });

  it('v_esya_detay noktanın adını, saatlerini ve binasını getiriyor', async () => {
    const { rows } = await db.query(
      `select nokta_adi, nokta_saatleri, nokta_bina from v_esya_detay where baslik = 'Çelik termos'`
    );
    expect(rows[0]).toEqual({
      nokta_adi: 'Kütüphane Danışma Bankosu',
      nokta_saatleri: 'Hafta içi 08:30–20:00 · Cumartesi 10:00–16:00',
      nokta_bina: 'Kütüphane Binası',
    });
  });

  it('v_teslim_noktasi_ozet: 3 nokta, bekleyen toplamı 12', async () => {
    const { rows } = await db.query(
      'select ad, bekleyen_sayisi::int as n from v_teslim_noktasi_ozet order by ad'
    );
    expect(rows).toHaveLength(3);
    expect(rows.reduce((s, r) => s + r.n, 0)).toBe(12);
  });

  it('seed_sprint3 tekrar çalışınca kopya nokta oluşmuyor, atamalar değişmiyor', async () => {
    const before = (await db.query('select id, teslim_noktasi_id from esya order by id')).rows;
    await db.exec(readSql('seed_sprint3.sql'));
    expect(await count('select count(*) as n from teslim_noktasi')).toBe(3);
    expect((await db.query('select id, teslim_noktasi_id from esya order by id')).rows).toEqual(
      before
    );
  });

  it('anon teslim noktalarını okuyabiliyor ama ekleyemiyor', async () => {
    await asRole(db, 'anon', async () => {
      expect(await count('select count(*) as n from v_teslim_noktasi_ozet')).toBe(3);
      await expect(
        db.query(`insert into teslim_noktasi (yer_id, ad, calisma_saatleri) values (1, 'x', 'y')`)
      ).rejects.toThrow(/permission denied/i);
    });
  });
});
