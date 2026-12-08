// CANLI entegrasyon testi: .env.local'daki gerçek Supabase projesine bağlanır.
// Ayarlar yoksa testler atlanır (skip) ve "geçti" sayılmaz.
// Çalıştırma: npm run test:live
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

function loadEnv() {
  try {
    const text = readFileSync(new URL('../../../.env.local', import.meta.url), 'utf8');
    return Object.fromEntries(
      text
        .split('\n')
        .map((l) => l.match(/^\s*(VITE_[A-Z_]+)\s*=\s*(.*)\s*$/))
        .filter(Boolean)
        .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, '')])
    );
  } catch {
    return {};
  }
}

const env = loadEnv();
const configured = Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY);
let db;

describe.skipIf(!configured)('canlı Supabase (anon / publishable key)', () => {
  beforeAll(() => {
    db = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false },
    });
  });

  const countOf = async (table) => {
    const { count, error } = await db.from(table).select('*', { count: 'exact', head: true });
    if (error) throw new Error(`${table}: ${error.message}`);
    return count;
  };

  it('Sprint 1: dört tablo okunuyor ve 46 örnek satır var', async () => {
    const counts = {
      kategori: await countOf('kategori'),
      yer: await countOf('yer'),
      esya: await countOf('esya'),
      teslim: await countOf('teslim'),
    };
    expect(counts).toEqual({ kategori: 6, yer: 8, esya: 24, teslim: 8 });
  });

  it('Sprint 1: en az bir gerçek satır okunuyor', async () => {
    const { data, error } = await db.from('kategori').select('id, ad').limit(1);
    expect(error).toBeNull();
    expect(data[0]).toMatchObject({ id: expect.any(Number), ad: expect.any(String) });
  });

  it('Sprint 1: anon INSERT reddediliyor', async () => {
    const { error } = await db.from('kategori').insert({ ad: `canli-test-${Date.now()}` });
    expect(error).not.toBeNull();
    expect(error.code).toBe('42501');
  });

  it('Sprint 1: anon UPDATE hiçbir satırı değiştirmiyor', async () => {
    const { data, error } = await db
      .from('esya')
      .update({ durum: 'teslim_edildi' })
      .eq('durum', 'araniyor')
      .select();
    // Yetki geri alındığı için hata beklenir; hata yoksa en azından 0 satır dönmeli.
    if (!error) expect(data).toEqual([]);
    expect(await countOf('esya')).toBe(24);
    const { count } = await db
      .from('esya')
      .select('*', { count: 'exact', head: true })
      .eq('durum', 'araniyor');
    expect(count).toBe(4);
  });

  it('Sprint 1: anon DELETE hiçbir satırı silmiyor', async () => {
    const { data, error } = await db.from('teslim').delete().gt('id', 0).select();
    if (!error) expect(data).toEqual([]);
    expect(await countOf('teslim')).toBe(8);
  });

  it("Sprint 2: View'lar okunuyor ve tablolarla tutarlı", async () => {
    expect(await countOf('v_esya_detay')).toBe(24);
    expect(await countOf('v_teslim_detay')).toBe(8);
    const { data, error } = await db.from('v_kategori_ozet').select('*');
    expect(error).toBeNull();
    expect(data).toHaveLength(6);
    const sum = (k) => data.reduce((n, r) => n + Number(r[k]), 0);
    expect([
      sum('toplam'),
      sum('teslim_bekleyen'),
      sum('teslim_edilen'),
      sum('kayip_sayisi'),
    ]).toEqual([24, 12, 8, 4]);
  });

  it('Sprint 3: teslim noktaları okunuyor, bekleyen her eşyanın noktası var', async () => {
    const { data, error } = await db.from('v_teslim_noktasi_ozet').select('*');
    expect(error).toBeNull();
    expect(data).toHaveLength(3);
    expect(data.reduce((n, r) => n + Number(r.bekleyen_sayisi), 0)).toBe(12);
    const { count } = await db
      .from('v_esya_detay')
      .select('*', { count: 'exact', head: true })
      .eq('durum', 'teslim_bekliyor')
      .is('nokta_adi', null);
    expect(count).toBe(0);
  });

  it('Sprint 3: anon teslim noktası ekleyemiyor', async () => {
    const { error } = await db
      .from('teslim_noktasi')
      .insert({ yer_id: 1, ad: `canli-test-${Date.now()}`, calisma_saatleri: 'x' });
    expect(error).not.toBeNull();
    expect(error.code).toBe('42501');
    expect(await countOf('teslim_noktasi')).toBe(3);
  });

  // Aşağıdaki denemelerin hepsi reddedilmeli; canlı veritabanında kayıt bırakmaz.
  it("Sprint 3: anon başvuru ve talep tablolarını / panel View'larını okuyamıyor", async () => {
    for (const table of [
      'bildirim',
      'sahiplik_talebi',
      'v_bildirim_detay',
      'v_talep_detay',
      'gorevli',
    ]) {
      const { error } = await db.from(table).select('*').limit(1);
      expect(error, table).not.toBeNull();
      expect(error.code, table).toBe('42501');
    }
  });

  it('Sprint 3: geçersiz başvuru ve talep reddediliyor', async () => {
    const kayip = await db.rpc('bildirim_gonder', {
      p_tur: 'kayip',
      p_baslik: 'Canlı test',
      p_kategori_id: 1,
      p_yer_id: 1,
      p_olay_tarihi: '2026-11-01',
    });
    expect(kayip.error?.message).toMatch(/e-posta gerekli/);
    const { data: araniyor } = await db
      .from('v_esya_detay')
      .select('id')
      .eq('durum', 'araniyor')
      .limit(1);
    const talep = await db.rpc('talep_gonder', {
      p_esya_id: araniyor[0].id,
      p_eposta: 'canli-test@example.test',
      p_aciklama: 'Bu talep reddedilmeli',
    });
    expect(talep.error?.message).toMatch(/teslim beklemiyor/);
  });

  it('Sprint 3: anon teslim edemiyor ve başvuru onaylayamıyor', async () => {
    const teslim = await db.rpc('teslim_et', { p_esya_id: 1 });
    expect(teslim.error).not.toBeNull();
    const onay = await db.rpc('bildirim_onayla', { p_bildirim_id: 1 });
    expect(onay.error).not.toBeNull();
    expect(await countOf('teslim')).toBe(8);
  });

  it("Sprint 4: rapor View'ları okunuyor ve tablolarla tutarlı", async () => {
    const konum = await db.from('v_rapor_konum').select('*');
    expect(konum.error).toBeNull();
    expect(konum.data).toHaveLength(8);
    expect(konum.data.reduce((n, r) => n + Number(r.toplam), 0)).toBe(24);
    const kategori = await db.from('v_rapor_kategori').select('*');
    expect(kategori.error).toBeNull();
    expect(kategori.data).toHaveLength(6);
    expect(kategori.data.reduce((n, r) => n + Number(r.teslim_edilen), 0)).toBe(8);
  });
});
