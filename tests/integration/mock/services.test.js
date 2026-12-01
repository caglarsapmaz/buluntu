// MOCK entegrasyon testi: gerçek supabase-js istemcisi kullanılır, yalnızca
// ağ katmanı (fetch) taklit edilir. Gerçek Supabase'e bağlanmaz.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import esyaRows from '../../fixtures/v_esya_detay.json';
import ozetRows from '../../fixtures/v_kategori_ozet.json';

const BASE = 'https://mock-proje.supabase.co';
let calls;

function mockFetch(handler) {
  calls = [];
  vi.stubGlobal('fetch', async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.url);
    calls.push({ url, init });
    return handler(url);
  });
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('VITE_SUPABASE_URL', BASE);
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_mock');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('servisler (mock ağ)', () => {
  it('listEsya v_esya_detay View’ını sıralı istiyor', async () => {
    mockFetch(() => json(esyaRows));
    const { listEsya } = await import('../../../src/services/esya.service.js');
    const data = await listEsya();
    expect(data).toHaveLength(24);
    const { url, init } = calls[0];
    expect(url.pathname).toBe('/rest/v1/v_esya_detay');
    expect(url.searchParams.get('order')).toBe('olay_tarihi.desc,id.desc');
    expect(new Headers(init.headers).get('apikey')).toBe('sb_publishable_mock');
  });

  it('getKategoriOzet v_kategori_ozet okuyor', async () => {
    mockFetch(() => json(ozetRows));
    const { getKategoriOzet } = await import('../../../src/services/kategori.service.js');
    expect(await getKategoriOzet()).toHaveLength(6);
    expect(calls[0].url.pathname).toBe('/rest/v1/v_kategori_ozet');
  });

  it('listKategori / listYer / listTeslim doğru kaynakları okuyor', async () => {
    mockFetch(() => json([]));
    const { listKategori } = await import('../../../src/services/kategori.service.js');
    const { listYer } = await import('../../../src/services/yer.service.js');
    const { listTeslim } = await import('../../../src/services/teslim.service.js');
    await Promise.all([listKategori(), listYer(), listTeslim()]);
    expect(calls.map((c) => c.url.pathname).sort()).toEqual([
      '/rest/v1/kategori',
      '/rest/v1/v_teslim_detay',
      '/rest/v1/yer',
    ]);
  });

  it('API hatası DataError olarak fırlıyor ve kodu korunuyor', async () => {
    mockFetch(() => json({ code: '42501', message: 'permission denied for view' }, 401));
    const { listEsya } = await import('../../../src/services/esya.service.js');
    await expect(listEsya()).rejects.toMatchObject({ name: 'DataError', code: '42501' });
  });

  it('env eksikse ConfigError fırlıyor', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    const { listEsya } = await import('../../../src/services/esya.service.js');
    await expect(listEsya()).rejects.toMatchObject({ name: 'ConfigError' });
  });
});
