// E2E ve mock testleri için View çıktılarını JSON'a yazar.
// Veriler elle yazılmaz: migration + seed PGlite'ta çalıştırılır, View'lar
// PostgREST'in döndüğü JSON biçiminde (UTC) okunur.
import { writeFileSync } from 'node:fs';
import { createDatabase } from '../tests/helpers/pglite.js';

const db = await createDatabase();
await db.exec("set timezone = 'UTC'");

const sources = {
  v_esya_detay: 'select * from v_esya_detay order by olay_tarihi desc, id desc',
  v_kategori_ozet: 'select * from v_kategori_ozet order by kategori_adi',
  v_teslim_detay: 'select * from v_teslim_detay order by teslim_tarihi desc',
  kategori: 'select id, ad from kategori order by ad',
  yer: 'select id, ad, bina from yer order by ad',
  v_teslim_noktasi_ozet: 'select * from v_teslim_noktasi_ozet order by ad',
  v_rapor_konum: 'select * from v_rapor_konum order by toplam desc, konum',
  v_rapor_kategori:
    'select * from v_rapor_kategori order by teslim_orani desc nulls last, kategori',
};

const out = new URL('../tests/fixtures/', import.meta.url).pathname;
for (const [name, sql] of Object.entries(sources)) {
  const { rows } = await db.query(`select coalesce(json_agg(t), '[]') as j from (${sql}) t`);
  const json = typeof rows[0].j === 'string' ? JSON.parse(rows[0].j) : rows[0].j;
  writeFileSync(`${out}${name}.json`, JSON.stringify(json, null, 2) + '\n');
  console.log(`${name}: ${json.length} satır`);
}
await db.close();
