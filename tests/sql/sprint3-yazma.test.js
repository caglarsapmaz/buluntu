import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, asUser, createDatabase } from '../helpers/pglite.js';

const GOREVLI = '11111111-1111-4111-8111-111111111111';
const BASKASI = '22222222-2222-4222-8222-222222222222';
let db;
let nokta;

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

const gonder = (o) =>
  db.query(`select bildirim_gonder($1, $2, $3, $4, $5::date, $6, $7, $8, $9) as id`, [
    o.tur,
    o.baslik,
    o.kategori ?? 1,
    o.yer ?? 1,
    o.tarih ?? daysAgo(1),
    o.aciklama ?? null,
    o.ayirt ?? null,
    o.nokta ?? null,
    o.eposta ?? null,
  ]);

beforeAll(async () => {
  db = await createDatabase();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${GOREVLI}', 'gorevli@example.test'), ('${BASKASI}', 'baskasi@example.test');
    insert into gorevli (user_id, ad) values ('${GOREVLI}', 'Test Görevli');
  `);
  nokta = Number((await one('select min(id) as id from teslim_noktasi')).id);
});
afterAll(() => db?.close());

describe('Sprint 3 · herkese açık başvurular (anon)', () => {
  it('anon "Buldum" bildirimi gönderebiliyor, ama tabloyu okuyamıyor', async () => {
    const { rows } = await asRole(db, 'anon', () =>
      gonder({ tur: 'bulunan', baslik: 'Mavi şemsiye', nokta, ayirt: 'Sapında baş harfler' })
    );
    expect(Number(rows[0].id)).toBeGreaterThan(0);
    await asRole(db, 'anon', () =>
      expect(db.query('select * from bildirim')).rejects.toThrow(/permission denied/i)
    );
  });

  it('doğrulama: kısa başlık, gelecek tarih, e-postasız kayıp, noktasız buluntu, bozuk e-posta', async () => {
    await asRole(db, 'anon', async () => {
      await expect(gonder({ tur: 'bulunan', baslik: 'A', nokta })).rejects.toThrow(
        /bildirim_baslik_check/
      );
      await expect(
        gonder({ tur: 'bulunan', baslik: 'Kalem', nokta, tarih: daysAgo(-2) })
      ).rejects.toThrow(/Tarih bugünden sonra/);
      await expect(gonder({ tur: 'kayip', baslik: 'Cüzdan' })).rejects.toThrow(
        /geçerli bir e-posta/
      );
      await expect(gonder({ tur: 'bulunan', baslik: 'Kalem' })).rejects.toThrow(/teslim noktasını/);
      await expect(
        gonder({ tur: 'bulunan', baslik: 'Kalem', nokta, eposta: 'yanlis@' })
      ).rejects.toThrow(/E-posta adresi geçersiz/);
    });
  });

  it('kayıp bildirimine nokta yazılsa bile kaydedilmez; e-posta küçük harfe çevrilir', async () => {
    const { rows } = await asRole(db, 'anon', () =>
      gonder({ tur: 'kayip', baslik: 'Siyah cüzdan', eposta: 'Sahip@Example.test', nokta })
    );
    const b = await one('select teslim_noktasi_id, iletisim_eposta from bildirim where id = $1', [
      rows[0].id,
    ]);
    expect(b).toEqual({ teslim_noktasi_id: null, iletisim_eposta: 'sahip@example.test' });
  });

  it('tarih kampüs saatine (Europe/Istanbul) göre: bugünün tarihi kabul ediliyor', async () => {
    const bugun = (await one('select bugun_tr()::text as d')).d;
    const beklenen = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(
      new Date()
    );
    expect(bugun).toBe(beklenen);
    const { rows } = await asRole(db, 'anon', () =>
      gonder({ tur: 'bulunan', baslik: 'Bugün bulunan kalem', nokta, tarih: bugun })
    );
    expect(Number(rows[0].id)).toBeGreaterThan(0);
    await db.exec(`update bildirim set durum = 'reddedildi' where baslik = 'Bugün bulunan kalem'`);
  });

  it('anon tablolara doğrudan yazamıyor (yalnızca fonksiyonla)', async () => {
    await asRole(db, 'anon', () =>
      expect(
        db.query(`insert into bildirim (tur, kategori_id, yer_id, baslik, olay_tarihi)
                  values ('kayip', 1, 1, 'x', current_date)`)
      ).rejects.toThrow(/permission denied/i)
    );
  });

  it('"Bu benim": bekleyen eşyaya talep açılıyor ve teslim noktası bilgisi dönüyor', async () => {
    const { rows } = await asRole(db, 'anon', () =>
      db.query(
        `select * from talep_gonder((select id from esya where baslik = 'Çelik termos'),
                                     'sahip@example.test', 'Yeşil, kapağında çizik, 500 ml')`
      )
    );
    expect(rows[0]).toMatchObject({
      nokta_adi: 'Kütüphane Danışma Bankosu',
      nokta_yer: 'Kütüphane · Kütüphane Binası',
    });
  });

  it('aynı kişi aynı eşyaya ikinci kez talep açamıyor; aranan eşyaya talep açılamıyor', async () => {
    await asRole(db, 'anon', async () => {
      await expect(
        db.query(`select * from talep_gonder((select id from esya where baslik = 'Çelik termos'),
                                             'sahip@example.test', 'Yeniden deniyorum burada')`)
      ).rejects.toThrow(/zaten bekleyen bir talebin var \(T-\d{4}\)/);
      await expect(
        db.query(`select * from talep_gonder((select id from esya where baslik = 'Anahtarlık'),
                                             'a@example.test', 'Üç anahtar ve figür')`)
      ).rejects.toThrow(/teslim beklemiyor/);
    });
  });
});

describe('Sprint 3 · görevli işlemleri', () => {
  it('görevli bildirimleri ve gizli ayırt edici özelliği görüyor; başkası görmüyor', async () => {
    const own = await asUser(db, GOREVLI, () =>
      db.query(
        `select baslik, ayirt_edici from v_bildirim_detay where durum = 'beklemede' order by id`
      )
    );
    expect(own.rows.map((r) => r.baslik)).toEqual(['Mavi şemsiye', 'Siyah cüzdan']);
    expect(own.rows[0].ayirt_edici).toBe('Sapında baş harfler');
    const other = await asUser(db, BASKASI, () => db.query('select * from v_bildirim_detay'));
    expect(other.rows).toEqual([]);
  });

  it('bildirim_onayla: bulunan → teslim_bekliyor + nokta; kayıp → araniyor; ikinci onay reddedilir', async () => {
    const ids = (
      await db.query(`select id from bildirim where durum = 'beklemede' order by id`)
    ).rows.map((r) => r.id);
    const esyaIds = await asUser(db, GOREVLI, async () => {
      const out = [];
      for (const id of ids) out.push((await one('select bildirim_onayla($1) as id', [id])).id);
      await expect(db.query('select bildirim_onayla($1)', [ids[0]])).rejects.toThrow(
        /zaten sonuçlandı/
      );
      return out;
    });
    const { rows } = await db.query(
      `select baslik, durum, teslim_noktasi_id::int as nokta from esya
        where id = any($1) order by id`,
      [esyaIds]
    );
    expect(rows).toEqual([
      { baslik: 'Mavi şemsiye', durum: 'teslim_bekliyor', nokta },
      { baslik: 'Siyah cüzdan', durum: 'araniyor', nokta: null },
    ]);
    await asRole(db, 'anon', async () => {
      const r = await one(
        `select count(*)::int as n from v_esya_detay where baslik = 'Mavi şemsiye'`
      );
      expect(r.n).toBe(1);
    });
  });

  it('görevli olmayan oturum onaylayamıyor, teslim edemiyor; anon fonksiyonu çağıramıyor', async () => {
    await asUser(db, BASKASI, async () => {
      await expect(db.query('select bildirim_onayla(1)')).rejects.toThrow(/görevli yetkisi/);
      await expect(db.query('select teslim_et(1)')).rejects.toThrow(/görevli yetkisi/);
    });
    await asRole(db, 'anon', () =>
      expect(db.query('select teslim_et(1)')).rejects.toThrow(/permission denied/i)
    );
  });

  it('teslim_et: teslim kaydı + eşya durumu + talep tek işlemde; ikinci teslim reddedilir', async () => {
    const esya = Number((await one(`select id from esya where baslik = 'Çelik termos'`)).id);
    const talep = Number(
      (await one('select id from sahiplik_talebi where esya_id = $1', [esya])).id
    );
    await asUser(db, GOREVLI, async () => {
      await one('select teslim_et($1, $2, $3) as id', [esya, 'Kimlik görüldü', talep]);
      await expect(db.query('select teslim_et($1)', [esya])).rejects.toThrow(/zaten teslim edildi/);
    });
    expect(await one('select durum from esya where id = $1', [esya])).toEqual({
      durum: 'teslim_edildi',
    });
    expect(await one('select durum from sahiplik_talebi where id = $1', [talep])).toEqual({
      durum: 'teslim_edildi',
    });
    const t = await one('select teslim_notu from teslim where esya_id = $1', [esya]);
    expect(t.teslim_notu).toBe('Kimlik görüldü');
  });

  it('tetikleyici: teslim kaydı olmadan "teslim edildi" yapılamaz, geri alınamaz', async () => {
    await asUser(db, GOREVLI, async () => {
      await expect(
        db.query(`update esya set durum = 'teslim_edildi' where baslik = 'Su matarası'`)
      ).rejects.toThrow(/teslim_et\(\) kullanın/);
      await expect(
        db.query(`update esya set durum = 'teslim_bekliyor' where baslik = 'Çelik termos'`)
      ).rejects.toThrow(/durumu değiştirilemez/);
    });
  });

  it('görevli eşya ekleyip düzenleyebiliyor; teslimi olan eşyayı kaldıramıyor', async () => {
    await asUser(db, GOREVLI, async () => {
      const yeni = await one(
        `insert into esya (kategori_id, yer_id, baslik, bildirim_turu, durum, olay_tarihi,
                           teslim_noktasi_id)
         values (1, 1, 'Gri bere', 'bulunan', 'teslim_bekliyor', $1, $2) returning id`,
        [today(), nokta]
      );
      await db.query(`update esya set aciklama = 'Yün' where id = $1`, [yeni.id]);
      await db.query('delete from esya where id = $1', [yeni.id]);
      await expect(db.query(`delete from esya where baslik = 'Çelik termos'`)).rejects.toThrow(
        /foreign key/i
      );
    });
  });

  it('görevli olmayan oturum eşya ekleyemiyor', async () => {
    await asUser(db, BASKASI, () =>
      expect(
        db.query(`insert into esya (kategori_id, yer_id, baslik, bildirim_turu, durum, olay_tarihi)
                  values (1, 1, 'Sahte', 'kayip', 'araniyor', current_date)`)
      ).rejects.toThrow(/row-level security/i)
    );
  });

  it('durum ve teslim kaydı her zaman tutarlı', async () => {
    const r = await one(
      `select count(*)::int as n from esya e
        where (e.durum = 'teslim_edildi') <> exists (select 1 from teslim t where t.esya_id = e.id)`
    );
    expect(r.n).toBe(0);
  });
});
