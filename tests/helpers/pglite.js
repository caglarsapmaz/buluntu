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
  // Supabase Auth'un en küçük taklidi: auth.users ve JWT'deki "sub" değerini okuyan auth.uid().
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key, email text unique);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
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

// Belirli bir Auth kullanıcısı gibi (authenticated rolü + JWT sub) sorgu çalıştırır.
export async function asUser(db, userId, fn) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${userId}', false)`);
  try {
    return await asRole(db, 'authenticated', fn);
  } finally {
    await db.exec(`select set_config('request.jwt.claim.sub', '', false)`);
  }
}
