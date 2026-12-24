// Treść i zasady: komplet pól, zawsze jest wybór, wynik zawsze w 0–100, ten sam zapis daje ten sam wynik.
const assert = require('assert'); global.window = global; for (const f of ['factors', 'factors2', 'factors3', 'factors4', 'scenes-solo', 'scenes-pair', 'scenes-group', 'scenes-praca', 'scenes-zwiazek', 'scenes-mlodzi', 'scenes-cialo', 'scenes-grupa', 'third', 'texts']) require('../data/' + f + '.js'); require('../engine.js');
const E = ENGINE; assert.equal(SCENES.length, 63); assert.equal(new Set(SCENES.map(s => s.id)).size, 63); assert.equal(new Set(SCENES.map(s => s.title)).size, 63); const F = new Set(), T = 'nsadcwx';
for (const k of 'PZM') { const l = SCENES.filter(s => s.k === k); assert.equal(l.length, 21); for (const [n, c] of [[1, 10], [2, 8], [3, 1], [4, 2]]) assert.equal(l.filter(s => s.roles.length === n).length, c, k + n); }
for (const k in FACTORS) { for (const p of ['name', 'o', 'd', 'w', 'z']) assert(FACTORS[k][p], k + p); assert(E.CAT[E.KIND[k]], k); assert(TEXTS['note_' + E.KIND[k]], k); assert(require('fs').existsSync(__dirname + '/../emoji/' + k + '.webp'), k); }
for (const s of SCENES) {
  assert(({ solo: [1], pair: [2], group: [3, 4] })[s.type].includes(s.roles.length)); assert(s.q.length >= 3); s.roles.forEach((r, k) => { F.add(r.f); assert(FACTORS[r.f], s.id); const g = E.guesses(s, k); assert.equal(new Set(g).size, 3); assert(g.includes(r.f)); });
  s.steps.forEach((st, i) => { for (const k of E.actors(s, i)) { const l = E.opts(s, i, k); assert(l.length >= 2 && l.length <= 6); for (const o of l) { assert(o.t && o.r, s.id + i); assert(o.c >= 0 && o.c0 >= 0 && o.v >= 0 && o.v <= 3); if (s.type === 'pair') assert(o.as.t && T.includes(o.as.f) && T.includes(o.f)); if (s.type === 'group' && !st.vote) for (const [z, x] of Object.entries(o.as)) assert(+z !== k && x[0] && T.includes(x[1]), s.id + i + k); } } });
  for (let g = 0; g < 1500; g++) {
    const m = {}; let r = E.run(s, m), n = 0;
    while (!r.done) { assert(n++ < 40); for (const k of r.who) { const l = E.opts(s, r.step, k), can = l.map((_, j) => j).filter(j => E.canPay(l, j, r.st[k].tok)); assert(can.length, 'zawsze coś można'); (m[r.step] = m[r.step] || {})[k] = { o: g % 2 ? can[Math.floor(Math.random() * can.length)] : E.bot(s, r.step, k, r.st[k]) }; } r = E.run(s, m); }
    assert.deepEqual(r, E.run(s, JSON.parse(JSON.stringify(m)))); assert(r.end && r.end.t); r.st.forEach((a, k) => { const p = E.points(s, r, k, s.roles[k].f); assert(p.all >= 20 && p.all <= 100, s.id + p.all); assert(a.tok >= 0 && a.nap >= 0 && a.nap <= 10); });
    if (r.log.flat().some(x => x.auto === 'own')) assert(r.tier >= 1, 'po przemocy nie ma dobrego zakończenia');
  }
}
assert.equal(F.size, Object.keys(FACTORS).length, 'każda soczewka występuje');
// Automatyzm: przytulenie przy napięciu 7 wychodzi źle, po wcześniejszym uspokojeniu wychodzi dobrze.
const z = E.scene('Z2'); assert.equal(E.run(z, { 0: { 0: { o: 1 } }, 1: { 0: { o: 0 } } }).log[1][0].auto, 'own'); assert(!E.run(z, { 0: { 0: { o: 0 } }, 1: { 0: { o: 0 } } }).log[1][0].auto);
// Druga strona nie czyta „Wychodzisz” o kimś innym: każdy czyn ma wersję w trzeciej osobie, a każdy klucz pasuje do istniejącej opcji.
{ const all = new Set(); for (const s of SCENES) if (s.type !== 'solo') for (const st of s.steps) if (!st.vote) for (const o of (st.per || [st.opts]).flat()) { all.add(o.t); if (o.t.replace(/„[^”]*”/g, '').replace(/[\s.,:–?!]/g, '')) assert(THIRD[o.t], s.id + ' ' + o.t); }
  for (const k in THIRD) assert(all.has(k), 'nieużywany: ' + k); }
// Na każdym kroku i na każdej drodze gracza stać na co najmniej dwie opcje.
for (const s of SCENES) s.roles.forEach((r, k) => { const turns = s.steps.map((_, i) => i).filter(i => E.actors(s, i).includes(k)); const go = (n, tok, path) => { if (n === turns.length) return; const i = turns[n], l = E.opts(s, i, k), t = tok + (s.steps[i].vote ? E.BREAK : 0), ok = l.map((_, o) => o).filter(o => E.canPay(l, o, t)); assert(ok.length > 1, `${s.id} ${r.name}: jedna opcja po drodze ${path}`); ok.forEach(o => go(n + 1, t - l[o].c + (l[o].plus || 0), path + (o + 1))); }; go(0, r.tok, ''); });
console.log('zasady i treść OK');
