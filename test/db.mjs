// Prawdziwy PostgreSQL w pamięci (PGlite) ze skryptem gry i uproszczonym schematem platform.
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
const R = new URL('..', import.meta.url);
export async function makeDb() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema platform;
    create table platform.games(id text primary key, title text not null, repo text);
    grant usage on schema public to anon, authenticated;`);
  await db.exec(fs.readFileSync(new URL('supabase/cudzymi_oczami.sql', R), 'utf8'));
  let q = Promise.resolve();
  const TYPES = { p_state: 'jsonb', p_data: 'jsonb', p_n: 'integer', p_seat: 'integer', p_step: 'integer', p_points: 'integer', p_game: 'uuid', p_player: 'uuid' };
  const call = (fn, args = {}) => (q = q.catch(() => { }).then(async () => {
    if (!/^co_[a-z_]+$/.test(fn)) throw Error('zła funkcja'); const k = Object.keys(args);
    const sql = `select public.${fn}(${k.map((x, i) => `${x} => $${i + 1}::${TYPES[x] || 'text'}`).join(', ')}) as r`;
    return db.transaction(async t => { await t.exec('set local role anon'); return (await t.query(sql, k.map(x => TYPES[x] === 'jsonb' && args[x] !== null ? JSON.stringify(args[x]) : args[x]))).rows[0].r; });
  }));
  return { db, call };
}
