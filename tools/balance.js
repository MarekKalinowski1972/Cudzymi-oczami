// Sprawdza, czy każda rola ma realny wybór, a najlepsze zakończenie jest osiągalne.
global.window = global; for (const f of ['factors', 'factors2', 'factors3', 'factors4', 'scenes-solo', 'scenes-pair', 'scenes-group', 'scenes-praca', 'scenes-zwiazek', 'scenes-mlodzi', 'scenes-cialo', 'scenes-grupa', 'third']) require('../data/' + f + '.js'); require('../engine.js');
const E = ENGINE; let bad = 0;
for (const s of SCENES) {
  const b = s.roles.map((_, k) => E.best(s, k)), full = s.roles.map((_, k) => 3 * s.steps.filter((_, i) => E.actors(s, i).includes(k)).length);
  const cnt = [0, 0, 0], autos = [0, 0]; let pts = 0; const N = 3000;
  for (const mode of [0, 1]) for (let g = 0; g < N; g++) { const m = {}; let r = E.run(s, m), guard = 0; while (!r.done && guard++ < 50) { for (const k of r.who) { const l = E.opts(s, r.step, k); let o = E.bot(s, r.step, k, r.st[k]); if (mode) { const ok = l.map((x, j) => j).filter(j => E.canPay(l, j, r.st[k].tok)); o = ok.sort((a, z) => l[z].v - l[a].v || l[a].c - l[z].c)[0]; } (m[r.step] = m[r.step] || {})[k] = { o }; } r = E.run(s, m); } if (!mode) cnt[r.tier]++; else { pts += r.st.reduce((a, x, k) => a + E.points(s, r, k, null).all, 0) / s.roles.length; } autos[mode] += r.st.reduce((a, x) => a + x.autos, 0); if (mode && g === 0) s._t = r.tier + '/' + r.sum; }
  // Przegląd wszystkich przebiegów (solo i pary): czy dobre zakończenie jest osiągalne i ilu drogami.
  if (s.type !== 'group') { const all = [0, 0, 0]; const walk = m => { const r = E.run(s, m); if (r.done) { all[r.tier]++; return; } const k = r.who[0], l = E.opts(s, r.step, k); l.forEach((_, o) => { if (E.canPay(l, o, r.st[k].tok)) walk({ ...m, [r.step]: { [k]: { o } } }); }); }; walk({}); s._all = all; if (!all[0] || !all[1] || !all[2]) { bad++; console.log('   !! brakuje zakończenia', all); } }
  const top = s.type === 'group' ? null : b.reduce((a, x) => a + x, 0); console.log(s.id, 'najl.', b.join(','), 'z', full.join(','), 'próg', s.ends[0].min, 'suma', top, '| komputer', cnt.map(x => Math.round(100 * x / N) + '%').join(' '), '| zachłannie', s._t, 'drogi', s._all ? s._all.join('/') : '-', 'autom.', (autos[0] / N).toFixed(2), (autos[1] / N).toFixed(2)); if (top !== null && top < s.ends[0].min) { bad++; console.log('   !! najlepsze zakończenie nieosiągalne'); }
}
process.exit(bad ? 1 : 0);
