import { describe, expect, it } from 'vitest';
import { ConfigError, readEnv } from '../../src/config/env.js';
import { toUserMessage } from '../../src/utils/errors.js';

const URL = 'https://abcdefgh.supabase.co';

describe('readEnv', () => {
  it('geçerli publishable key kabul ediliyor', () => {
    expect(
      readEnv({ VITE_SUPABASE_URL: `${URL}/`, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' })
    ).toEqual({ url: URL, key: 'sb_publishable_x' });
  });
  it('eksik değişkende ConfigError', () => {
    expect(() => readEnv({})).toThrow(ConfigError);
    expect(() => readEnv({ VITE_SUPABASE_URL: URL })).toThrow(ConfigError);
  });
  it('https olmayan adres reddediliyor', () => {
    expect(() =>
      readEnv({ VITE_SUPABASE_URL: 'http://x.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'k' })
    ).toThrow(/https/);
  });
  it('secret key reddediliyor', () => {
    expect(() =>
      readEnv({ VITE_SUPABASE_URL: URL, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' })
    ).toThrow(/Secret/);
  });
  it('service_role JWT reddediliyor', () => {
    const payload = btoa(JSON.stringify({ role: 'service_role' }));
    expect(() =>
      readEnv({ VITE_SUPABASE_URL: URL, VITE_SUPABASE_PUBLISHABLE_KEY: `h.${payload}.s` })
    ).toThrow(/service_role/);
  });
});

describe('toUserMessage', () => {
  it.each([
    [new ConfigError('x'), /bağlantı ayarları/],
    [{ code: '42501', message: 'permission denied' }, /yetkin yok/],
    [{ code: 'PGRST205', message: 'not found' }, /Migration/],
    [new TypeError('Failed to fetch'), /ulaşılamadı/],
    [{ message: 'garip' }, /sorun oluştu/],
    [null, /Beklenmeyen/],
  ])('%o', (err, expected) => expect(toUserMessage(err)).toMatch(expected));
});
