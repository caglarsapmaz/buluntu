import { beforeAll, describe, expect, it } from 'vitest';
import { createDatabase, readSql } from '../helpers/pglite.js';

describe('RLS kontrolü (supabase/tests/rls_checks.sql)', () => {
  let rows;

  beforeAll(async () => {
    const db = await createDatabase({ seed: false });
    ({ rows } = await db.query(readSql('tests/rls_checks.sql')));
  });

  it('8 tablonun hepsinde RLS açık ve politika var', () => {
    const tablolar = rows.filter((r) => r.tur === 'Tablo');
    expect(tablolar.map((r) => r.nesne).sort()).toEqual([
      'bildirim',
      'esya',
      'gorevli',
      'kategori',
      'sahiplik_talebi',
      'teslim',
      'teslim_noktasi',
      'yer',
    ]);
    expect(tablolar.every((r) => r.sonuc === 'GEÇTİ')).toBe(true);
  });

  it("8 View'ın hepsi security_invoker = true", () => {
    const viewlar = rows.filter((r) => r.tur === 'View');
    expect(viewlar).toHaveLength(8);
    expect(viewlar.every((r) => r.sonuc === 'GEÇTİ')).toBe(true);
  });

  it('anon rolünün yazma politikası ve yazma yetkisi yok', () => {
    const genel = rows.filter((r) => r.tur === 'Genel');
    expect(genel).toHaveLength(2);
    expect(genel.every((r) => r.sonuc === 'GEÇTİ')).toBe(true);
  });
});
