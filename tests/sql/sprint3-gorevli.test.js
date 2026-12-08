import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { asRole, asUser, createDatabase } from '../helpers/pglite.js';

const GOREVLI = '11111111-1111-4111-8111-111111111111';
const BASKASI = '22222222-2222-4222-8222-222222222222';
let db;

beforeAll(async () => {
  db = await createDatabase();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${GOREVLI}', 'gorevli@example.test'), ('${BASKASI}', 'baskasi@example.test');
    insert into gorevli (user_id, ad, teslim_noktasi_id)
      select '${GOREVLI}', 'Test Görevli', id from teslim_noktasi order by id limit 1;
  `);
});
afterAll(() => db?.close());

const isGorevli = async () => (await db.query('select is_gorevli() as v')).rows[0].v;

describe('Sprint 3 · görevli rolü (006)', () => {
  it('is_gorevli(): görevli için true', async () => {
    expect(await asUser(db, GOREVLI, isGorevli)).toBe(true);
  });

  it('is_gorevli(): görevli olmayan oturum için false', async () => {
    expect(await asUser(db, BASKASI, isGorevli)).toBe(false);
  });

  it('is_gorevli(): anon için false', async () => {
    expect(await asRole(db, 'anon', isGorevli)).toBe(false);
  });

  it('görevli yalnızca kendi satırını görüyor, başkası hiçbir satır görmüyor', async () => {
    const own = await asUser(db, GOREVLI, () => db.query('select ad from gorevli'));
    expect(own.rows).toEqual([{ ad: 'Test Görevli' }]);
    const other = await asUser(db, BASKASI, () => db.query('select * from gorevli'));
    expect(other.rows).toEqual([]);
  });

  it('anon gorevli tablosunu okuyamıyor', async () => {
    await asRole(db, 'anon', () =>
      expect(db.query('select * from gorevli')).rejects.toThrow(/permission denied/i)
    );
  });

  it('kimse istemciden kendini görevli yapamıyor', async () => {
    await asUser(db, BASKASI, () =>
      expect(
        db.query(`insert into gorevli (user_id, ad) values ('${BASKASI}', 'Sahte')`)
      ).rejects.toThrow(/permission denied/i)
    );
  });
});
