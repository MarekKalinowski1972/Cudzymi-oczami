// Cena drogi „zawsze najlepiej” dla każdej roli przy obecnych żetonach.
global.window = global; for (const f of ['factors', 'scenes-solo', 'scenes-pair', 'scenes-group']) require('../data/' + f + '.js'); require('../engine.js'); const E = ENGINE;
for (const s of SCENES) console.log(s.id, s.roles.map((r, k) => { const m = s.steps.map((_, i) => i).filter(i => E.actors(s, i).includes(k)); const c = m.reduce((a, i) => a + Math.min(...E.opts(s, i, k).filter(o => o.v === 3).map(o => o.c)), 0); return `${r.name} ${r.tok}/${c}`; }).join('  '));
