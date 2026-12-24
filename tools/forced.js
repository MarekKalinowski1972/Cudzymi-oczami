// Czy na każdym kroku gracz ma prawdziwy wybór (co najmniej dwie opcje, na które go stać)? node tools/forced.js
global.window = global; const D = __dirname + '/../'; for (const f of ['factors', 'factors2', 'factors3', 'factors4', 'scenes-solo', 'scenes-pair', 'scenes-group', 'scenes-praca', 'scenes-zwiazek', 'scenes-mlodzi', 'scenes-cialo', 'scenes-grupa', 'third']) require(D + 'data/' + f + '.js');
(0, eval)(require('fs').readFileSync(D + 'engine.js', 'utf8')); const E = ENGINE; let bad = 0;
for (const s of SCENES) s.roles.forEach((r, k) => {
  const turns = s.steps.map((_, i) => i).filter(i => E.actors(s, i).includes(k)), out = [];
  // Najdroższa możliwa droga do danego kroku: ile żetonów może zostać najmniej.
  const go = (n, tok, path) => { if (n === turns.length) return; const i = turns[n], l = E.opts(s, i, k), t = tok + (s.steps[i].vote ? E.BREAK : 0), ok = l.map((_, o) => o).filter(o => E.canPay(l, o, t)); if (ok.length < 2) out.push([n + 1, path, ok.map(o => l[o].v).join()]); ok.forEach(o => go(n + 1, t - l[o].c, path + (o + 1))); };
  go(0, r.tok, ''); const mid = out.filter(x => x[0] < turns.length), end = out.filter(x => x[0] === turns.length);
  if (mid.length || end.length) { if (mid.length) bad++; console.log(s.id, r.name, 'żetony', r.tok, '| w środku:', mid.map(x => x[1] + '→' + x[2]).join(' ') || '-', '| na końcu:', end.map(x => x[1] + '→' + x[2]).join(' ') || '-'); }
});
console.log('role bez wyboru w środku scenki:', bad);
