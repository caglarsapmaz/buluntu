// Q01–Q08 ve View'ları PGlite üzerinde çalıştırıp gerçek çıktıyı Markdown'a yazar.
// Kullanım: npm run db:results > docs/database/query-results-local.md
import { readdirSync } from 'node:fs';
import { createDatabase, readSql } from '../tests/helpers/pglite.js';

const db = await createDatabase();
const table = (rows) => {
  if (!rows.length) return '_(satır yok)_\n';
  const cols = Object.keys(rows[0]);
  const fmt = (v) => {
    if (v === null) return 'NULL';
    if (!(v instanceof Date)) return String(v);
    const iso = v.toISOString();
    return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso.replace('.000Z', 'Z');
  };
  return (
    [
      `| ${cols.join(' | ')} |`,
      `| ${cols.map(() => '---').join(' | ')} |`,
      ...rows.map((r) => `| ${cols.map((c) => fmt(r[c])).join(' | ')} |`),
    ].join('\n') + '\n'
  );
};

console.log('# Sorgu çıktıları — yerel PGlite (PGlite 0.6.1 · PostgreSQL 19, WASM)\n');
console.log(
  '> Bu çıktılar `supabase/migrations` + `supabase/seed.sql` yerelde çalıştırılarak üretildi.'
);
console.log(
  '> Supabase üzerindeki gerçek çalıştırma sonuçları `query-results-supabase.md` dosyasına ayrıca işlenir.\n'
);
const dir = new URL('../supabase/queries/', import.meta.url).pathname;
for (const f of readdirSync(dir).sort()) {
  const { rows } = await db.query(readSql(`queries/${f}`));
  console.log(`## ${f}\n\nSatır sayısı: ${rows.length}\n`);
  console.log(table(rows));
}
for (const v of ['v_kategori_ozet', 'v_teslim_detay', 'v_rapor_konum', 'v_rapor_kategori']) {
  const { rows } = await db.query(`select * from ${v} order by 1`);
  console.log(`## ${v}\n\nSatır sayısı: ${rows.length}\n`);
  console.log(table(rows));
}
await db.close();
