// Prawdziwy skrypt SQL: składy przy nieparzystej liczbie osób, ruchy, komputer za partnera, punkty raz, brak dostępu do tabel.
import assert from 'assert'; import { makeDb } from './db.mjs';
const { db, call } = await makeDb(), sql = async q => (await db.query(q)).rows, throws = async (f, re) => { let e; try { await f(); } catch (x) { e = x; } assert(e && re.test(e.message), 'oczekiwany błąd ' + re + ', jest ' + (e && e.message)); };
const h = await call('co_create', { p_mode: 'trener', p_name: null }), H = { p_code: h.code, p_host_key: h.host_key };
await throws(() => call('co_launch', { ...H, p_scene: 'P3', p_n: 2 }), /Nikogo/);
const ps = []; for (const n of ['Ala', 'Ala', 'Bo', 'Cy', 'Di']) ps.push(await call('co_join', { p_code: h.code.toLowerCase(), p_name: n })); assert.equal(ps[1].name, 'Ala 2');
await throws(() => call('co_join', { p_code: 'ZZZZZ', p_name: 'x' }), /Nie ma pokoju/); await throws(() => call('co_join', { p_code: h.code, p_name: '  ' }), /Wpisz/);
assert.equal((await call('co_launch', { ...H, p_scene: 'P3', p_n: 2 })).groups, 3);
let v = await call('co_host_poll', { ...H, p_sig: null }); assert.equal(v.games.length, 3); assert.equal(v.games.flatMap(g => g.seats).filter(x => !x).length, 1, 'jedno miejsce dla komputera'); assert((await call('co_host_poll', { ...H, p_sig: v.sig })).same);
const st = []; for (const p of ps) st.push({ k: p.player_key, ...(await call('co_poll', { p_key: p.player_key, p_sig: null })) });
const alone = st.find(x => x.game.seats.includes(null)), pair = st.filter(x => x.game.id === st.find(y => !y.game.seats.includes(null)).game.id); assert.equal(pair.length, 2);
const mv = (x, step, seat, data) => call('co_move', { p_key: x.k, p_game: x.game.id, p_step: step, p_seat: seat, p_data: data });
assert.equal((await mv(pair[0], 0, pair[0].game.seat, { o: 1, bot: 1 })).ok, true); assert.equal((await mv(pair[0], 0, pair[0].game.seat, { o: 2 })).ok, false, 'ruchu nie można zmienić'); assert((await mv(pair[0], 1, pair[1].game.seat, { o: 0 })).busy, 'nie można grać za obecnego partnera');
let q = await call('co_poll', { p_key: pair[1].k, p_sig: null }); assert.deepEqual(q.game.moves[0][2], { o: 1 });
assert((await mv(alone, 1, 1 - alone.game.seat, { o: 0 })).ok); q = await call('co_poll', { p_key: alone.k, p_sig: null }); assert.equal(q.game.moves[0][2].bot, 1);
assert((await call('co_move', { p_key: pair[0].k, p_game: alone.game.id, p_step: 1, p_seat: 0, p_data: { o: 0 } })).late, 'cudza scenka');
await call('co_quit', { p_key: pair[1].k }); assert((await mv(pair[0], 1, pair[1].game.seat, { o: 0 })).ok, 'po wyjściu partnera gra komputer');
await db.exec("update public.co_players set seen_at = now() - interval '1 minute' where name = 'Zz'");
for (let i = 0; i < 2; i++) await call('co_finish', { p_key: pair[0].k, p_game: pair[0].game.id, p_points: 500, p_data: { g: 'podp' } }); q = await call('co_poll', { p_key: pair[0].k, p_sig: null }); assert.equal(q.score, 100, 'punkty raz i najwyżej 100');
// Gra swobodna: dwie osoby łączą się w scenkę pierwszej z nich.
for (const x of [0, 1]) await call('co_quit', { p_key: st[x].k }); assert((await call('co_seek', { p_key: st[0].k, p_scene: 'Z3' })).wait); const m = await call('co_seek', { p_key: st[1].k, p_scene: 'M3' }); assert(m.id);
q = await call('co_poll', { p_key: st[0].k, p_sig: null }); assert.equal(q.game.scene, 'Z3'); assert.equal(q.game.id, m.id); assert.equal(q.seek, null);
const s = await call('co_solo', { p_key: st[2].k, p_scene: 'P5', p_n: 4, p_seat: 2 }); q = await call('co_poll', { p_key: st[2].k, p_sig: null }); assert.equal(q.game.id, s.id); assert.equal(q.game.seat, 2);
await call('co_launch', { ...H, p_scene: 'M5', p_n: 4 }); v = await call('co_host_poll', { ...H, p_sig: null }); assert.deepEqual(v.games.map(g => g.seats.filter(Boolean).length).sort(), [2, 3], 'pięć osób w dwóch grupach');
assert((await call('co_launch', { p_code: h.code, p_host_key: 'zle', p_scene: 'M5', p_n: 4 })).gone); await call('co_state', { ...H, p_state: { phase: 'debrief', scene: 'M5' } }); assert.equal((await call('co_poll', { p_key: st[3].k, p_sig: null })).state.phase, 'debrief');
await call('co_kick', { ...H, p_player: v.players[4].id }); assert((await call('co_poll', { p_key: ps[4].player_key, p_sig: null })).gone); await call('co_leave', { p_key: ps[3].player_key }); assert.equal((await call('co_host_poll', { ...H, p_sig: null })).players.length, 3);
for (const t of ['co_rooms', 'co_players', 'co_games', 'co_moves']) await throws(() => db.transaction(async x => { await x.exec('set local role anon'); await x.query('select * from public.' + t); }), /permission denied/);
for (const f of ["co_me('x')", "co_room('a','b')", "co_add_player('a','b')", "co_game_json(null,null)"]) await throws(() => db.transaction(async x => { await x.exec('set local role anon'); await x.query('select public.' + f); }), /permission denied/);
console.log('serwer OK'); process.exit(0);
