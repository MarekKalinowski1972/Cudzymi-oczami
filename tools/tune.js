// Dobiera żetony (i w parach napięcie) tak, by rozsądna gra zwykle prowadziła do dobrego końca. node tools/tune.js P6 Z10 ... (bez zapisu: pokazuje propozycje; --write zapisuje)
global.window = global; const fs = require('fs'), D = __dirname + '/../data/'; for (const f of ['factors', 'factors2', 'factors3', 'factors4', 'scenes-solo', 'scenes-pair', 'scenes-group', 'scenes-praca', 'scenes-zwiazek', 'scenes-mlodzi', 'scenes-cialo', 'scenes-grupa', 'third']) require(D + f + '.js');
const src = fs.readFileSync(__dirname + '/../engine.js', 'utf8'), write = process.argv.includes('--write'), ids = process.argv.slice(2).filter(x => !x.startsWith('--'));
(0, eval)(src); const E = ENGINE;
const ideal = (s, k) => s.steps.reduce((a, _, i) => E.actors(s, i).includes(k) ? a + Math.min(...E.opts(s, i, k).filter(o => o.v === 3).map(o => o.c)) : a, 0);
// Rozsądna gra: zawsze opcja o wartości 2–3, jeśli starcza żetonów.
function sane(s, N) {
  let t = 0, g = 0, au = 0; const pick = (l, st) => { const ok = l.map((_, o) => o).filter(o => E.canPay(l, o, st.tok)), v = ok.filter(o => l[o].v >= 2); return v.length ? v : ok; };
  const end = r => { t++; if (!r.tier) g++; au += r.st.reduce((a, x) => a + x.autos, 0); };
  if (N) for (let i = 0; i < N; i++) { const m = {}; let r = E.run(s, m); while (!r.done) { for (const k of r.who) { const p = pick(E.opts(s, r.step, k), r.st[k]); (m[r.step] = m[r.step] || {})[k] = { o: p[Math.floor(Math.random() * p.length)] }; } r = E.run(s, m); } end(r); }
  else { const go = m => { const r = E.run(s, m); if (r.done) return end(r); const k = r.who[0]; pick(E.opts(s, r.step, k), r.st[k]).forEach(o => go({ ...m, [r.step]: { [k]: { o } } })); }; go({}); }
  return { g: g / t, au: au / t };
}
for (const s of SCENES.filter(s => ids.includes(s.id))) {
  const id = s.roles.map((_, k) => ideal(s, k)), nap0 = s.roles.map(r => r.nap); let best = null; const want = s.type === 'solo' ? .5 : .6;
  const T = s.roles.length === 1 ? Array.from({ length: 9 }, (_, i) => [Math.max(8, id[0] - 4 + i)]) : [.76, .8, .84, .88, .92, .96, 1, 1.06, 1.12].map(f => id.map(x => Math.max(7, Math.round(x * f) - (s.type === 'group' ? E.BREAK - 1 : 0))));
  outer: for (const dn of s.type === 'pair' ? [0, 1, 2, 3] : [0]) for (const tk of T) { s.roles.forEach((r, k) => { r.tok = tk[k]; r.nap = Math.max(2, nap0[k] - dn); }); const q = sane(s, s.type === 'group' ? 1500 : 0);
    // Solo: ma być kilka dróg do dobrego końca, ale nie da się wybrać wszystkiego naraz. Gracz widzi licznik decyzji, więc może planować.
    if (s.type === 'solo') { let n = 0; const go = m => { const r = E.run(s, m); if (r.done) { if (!r.tier) n++; return; } const l = E.opts(s, r.step, 0); l.forEach((_, o) => E.canPay(l, o, r.st[0].tok) && go({ ...m, [r.step]: { 0: { o } } })); }; go({}); q.n = n; if (n >= 4) { best = { q, tk, nap: [...nap0] }; break outer; } if (!best || n > best.q.n) best = { q, tk, nap: [...nap0] }; continue; } if (!best || q.g > best.q.g) best = { q, tk, nap: s.roles.map(r => r.nap) }; if (q.g >= want && q.au < .45) { best = { q, tk, nap: s.roles.map(r => r.nap) }; break outer; } }
  console.log(s.id, 'ideał', id.join(','), 'żetony', best.tk.join(','), 'napięcie', nap0.join(',') + '→' + best.nap.join(','), 'dobre', Math.round(100 * best.q.g) + '%', best.q.n ? 'dróg ' + best.q.n : '', 'odruchy', best.q.au.toFixed(2));
  if (write) for (const f of fs.readdirSync(D)) { let t = fs.readFileSync(D + f, 'utf8'); const a = t.indexOf(`{ id: '${s.id}'`); if (a < 0) continue; let b = t.indexOf("\n    { id: '", a + 5); if (b < 0) b = t.length; let seg = t.slice(a, b), k = 0; seg = seg.replace(/tok: \d+, nap: \d+/g, () => `tok: ${best.tk[k]}, nap: ${best.nap[k++]}`); if (k !== s.roles.length) throw Error(s.id + k); fs.writeFileSync(D + f, t.slice(0, a) + seg + t.slice(b)); }
}
