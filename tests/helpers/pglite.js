import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../../supabase/', import.meta.url).pathname;

export const readSql = (rel) => readFileSync(join(root, rel), 'utf8');

export const migrationFiles = () =>
  readdirSync(join(root, 'migrations'))
    .filter((f) => f.endsWith('.sql'))
    .sort();

// Supabase'deki anon/authenticated rollerini yerelde taklit eder,
// sonra migration'ları ve seed'i Supabase SQL Editor'daki sırayla çalıştırır.
export async function createDatabase({ seed = true } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
  `);
  for (const file of migrationFiles()) {
    await db.exec(readSql(`migrations/${file}`));
  }
  if (seed) {
    await db.exec(readSql('seed.sql'));
    await db.exec(readSql('seed_sprint3.sql'));
  }
  return db;
}

export async function asRole(db, role, fn) {
  await db.exec(`set role ${role}`);
  try {
    return await fn();
  } finally {
    await db.exec('reset role');
  }
}
