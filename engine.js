/* Cudzymi oczami: zasady. Czyste funkcje: ten sam zapis ruchów daje na każdym telefonie ten sam wynik.
   Ruch: moves[krok][miejsce] = { o: numer opcji }. Kroki 90+ to zakończenie (99: wynik gracza). */
(function () {
  // Kolory kategorii takie same jak w Atlasie umysłu i na kartach. Na ciemnym tle jasny napis, na jasnym ciemny.
  const CAT = { 0: ['#FF8A00', '#1D1420', 'Wielka Piątka'], 1: ['#0C4A33', '#F4F1F6', 'Temperament'], 2: ['#0FA36B', '#1D1420', 'Typ temperamentu'], 3: ['#7D7F14', '#F4F1F6', 'Temperament'], 4: ['#111111', '#F4F1F6', 'Ciemna triada'], 5: ['#FF9EC4', '#1D1420', 'Styl przywiązania'], 8: ['#6D1B6B', '#F4F1F6', 'Zaburzenie lub neuroatypowość'], 9: ['#C8EEFF', '#1D1420', 'Wymiar funkcjonowania'], 10: ['#0B5C6B', '#F4F1F6', 'Wczesny schemat Younga'], 12: ['#4FB52A', '#1D1420', 'Tryb schematu Younga'], 13: ['#6B3F1D', '#F4F1F6', 'Mechanizm obronny'], 15: ['#12B5CB', '#1D1420', 'Schemat spoza listy Younga (propozycja)'], 16: ['#A06BA8', '#F4F1F6', 'Zespół spoza oficjalnych klasyfikacji'], 17: ['#CDB594', '#1D1420', 'Obrona (nazwa robocza)'], 18: ['#FFC08A', '#1D1420', 'Cecha osobowości'], 19: ['#FF84E7', '#1D1420', 'Stan ciała'], 20: ['#3A2FB0', '#F4F1F6', 'Relacja z drugą osobą'], 21: ['#D9A400', '#1D1420', 'Reakcja instynktowna'], 22: ['#FF2BD6', '#1D1420', 'Popęd płciowy'], 23: ['#9E0DFF', '#F4F1F6', 'Substancja'], 24: ['#9C95FF', '#1D1420', 'Wpływ grupy'], 25: ['#997463', '#F4F1F6', 'Nawyk i nagroda'], 26: ['#067306', '#F4F1F6', 'Kompetencja'] };
  const KIND = { nadm: 10, gad: 8, proj: 13, podp: 10, wstyd: 10, adhd: 8, samop: 10, rosz: 10, negat: 10, poraz: 10, depr: 8, neur: 0, unik: 5, lek: 5, zaprz: 13, kar: 10, uwik: 10, dem: 10, apro: 10, zaham: 10, ls: 8, samok: 10, nieuf: 10, asd: 8, zran: 10, izol: 10, narc: 4, zalez: 10 };
  for (const [k, f] of Object.entries(window.FACTORS)) if (f.k !== undefined) KIND[k] = f.k;
  const SETS = { P: 'Praca', Z: 'Związek', M: 'Młodzi dorośli' }, HOT = 9, BREAK = 2, DEAR = 4, HELP = ['neur', 'depr'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), scene = id => window.SCENES.find(s => s.id === id);
  const seats = s => s.roles.length, actors = (s, i) => s.type === 'pair' ? [s.steps[i].a] : s.roles.map((_, k) => k);
  const opts = (s, i, seat) => { const st = s.steps[i]; if (st.vote) return st.opts.map(o => ({ t: o.t, c: o.c[seat], c0: o.c0, n: 0, v: o.v, r: o.r[seat], as: {} })); return st.per ? st.per[seat] : st.opts; };
  const cheapest = l => l.reduce((b, o, j) => o.c < l[b].c ? j : b, 0);
  // Co naprawdę się dzieje po wyborze. Automatyzm: bardzo wysokie napięcie zamienia trudny wybór na odruch.
  function resolve(s, i, seat, o, st) {
    const l = opts(s, i, seat), x = l[o] || l[0];
    if (x.auto) return st.nap >= x.auto.nap ? { o, real: { ...x, t: x.auto.t, v: x.auto.v, n: 2, plus: 0, why: x.auto.why }, auto: x.auto.soft ? 'soft' : 'own' } : { o, real: x };
    if (st.nap >= HOT && x.c >= DEAR && !s.steps[i].vote) { const j = cheapest(l); if (j !== o) return { o, real: l[j], j, auto: 'habit' }; }
    return { o, real: x };
  }
  const start = r => ({ tok: r.tok, nap: r.nap, val: 0, autos: 0 });
  // Przeliczenie całej scenki. Zwraca bieżący krok, kto ma ruch, stan ról i zapis wypowiedzi.
  function run(s, moves) {
    const st = s.roles.map(start), log = []; let i = 0;
    for (; i < s.steps.length; i++) {
      if (s.steps[i].vote) st.forEach(a => a.tok += BREAK); const who = actors(s, i), m = moves[i] || {}; if (!who.every(k => m[k])) break;
      const rec = who.map(k => ({ seat: k, ...resolve(s, i, k, m[k].o, st[k]), bot: !!m[k].bot, nap: st[k].nap }));
      for (const r of rec) { const a = st[r.seat], x = r.real, paid = opts(s, i, r.seat)[r.o].c; a.tok = clamp(a.tok - (r.auto ? Math.min(paid, a.tok) : x.c) + (x.plus || 0), 0, 99); a.nap = clamp(a.nap + (x.n || 0), 0, 10); a.val += x.v; if (r.auto) a.autos++; if (s.type === 'pair') { const p = st[1 - r.seat]; p.nap = clamp(p.nap + ((x.as && x.as.n) || 0), 0, 10); } }
      log.push(rec);
    }
    const done = i >= s.steps.length, out = { step: i, done, who: done ? [] : actors(s, i).filter(k => !(moves[i] || {})[k]), st, log };
    if (done) {
      let sum = st.reduce((a, x) => a + x.val, 0);
      if (s.type === 'group') { const last = log[log.length - 1], n = s.steps[i - 1].opts.map((_, j) => last.filter(r => r.o === j).length), w = n.indexOf(Math.max(...n)); out.vote = { n, win: w }; sum = log.slice(0, -1).flat().reduce((a, r) => a + r.real.v, 0) + 4 * s.steps[i - 1].opts[w].v; }
      // Zakończenie musi pasować do tego, co się stało: niektóre wybory (e: 1) i przemoc zamykają drogę do dobrego końca.
      const cap = Math.max(0, ...log.flat().map(r => r.auto === 'own' ? 1 : r.real.e || 0)); out.sum = sum; out.tier = Math.max(cap, s.ends.findIndex(e => sum >= e.min)); out.end = s.ends[out.tier];
      if (out.vote) { const v = s.steps[i - 1].opts[out.vote.win].v; if (v === 0) out.tier = 2; else if (v === 1) out.tier = 1; else out.tier = Math.min(1, out.tier); out.end = v === 1 ? s.ends.find(e => e.alt) || s.ends[1] : s.ends[out.tier]; }
    }
    return out;
  }
  // Najlepszy możliwy wynik roli przy jej żetonach, żeby 100 punktów było osiągalne.
  const memo = {};
  function best(s, seat) {
    const key = s.id + seat; if (memo[key]) return memo[key];
    const mine = s.steps.map((_, i) => i).filter(i => actors(s, i).includes(seat));
    const go = (q, t0, tok = t0 + (q < mine.length && s.steps[mine[q]].vote ? BREAK : 0)) => q >= mine.length ? 0 : Math.max(...(l => { const lo = cheapest(l); return l.map((o, j) => o.c <= tok || j === lo ? o.v + go(q + 1, clamp(tok - o.c + (o.plus || 0), 0, 99)) : -1); })(opts(s, mine[q], seat)));
    return memo[key] = Math.max(1, go(0, s.roles[seat].tok));
  }
  const canPay = (l, j, tok) => l[j].c <= tok || j === cheapest(l);
  function points(s, r, seat, guess) { const a = Math.round(60 * Math.min(1, r.st[seat].val / best(s, seat))), b = [20, 10, 0][r.tier], c = guess === s.roles[seat].f ? 20 : 0; return { own: a, end: b, lens: c, all: a + b + c }; }
  // Trzy soczewki do odgadnięcia: prawdziwa i dwie inne, stałe dla danej roli.
  function guesses(s, seat) {
    const f = s.roles[seat].f, others = Object.keys(window.FACTORS).filter(k => k !== f && !s.roles.some(r => r.f === k)), h = [...s.id + s.roles[seat].name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const same = others.filter(k => KIND[k] === KIND[f]), pool = same.length > 3 ? same : others, a = pool[h % pool.length], rest = others.filter(k => k !== a), b = rest[(h >>> 5) % rest.length], l = [a, b]; l.splice(h % 3, 0, f); return l;
  }
  // Komputer wybiera to, co przez jego soczewkę jest tanie, ale nie zawsze.
  function bot(s, i, seat, st, rnd = Math.random) { const l = opts(s, i, seat), w = l.map((o, j) => canPay(l, j, st.tok) ? (o.v + 1.5) / (o.c + 2) : 0); let x = rnd() * w.reduce((a, b) => a + b, 0); for (let j = 0; j < l.length; j++) if ((x -= w[j]) <= 0 && w[j]) return j; return cheapest(l); }
  // Co widzi gracz z wypowiedzi innej osoby (soczewka patrzącego).
  function heard(s, rec, viewer) {
    const x = rec.real, t = by(x.t), f = x.f || trueFace(x);
    if (s.type === 'pair') return { t: x.as ? x.as.t : t, f: x.as ? x.as.f : 'n', real: { t, f }, twist: !!x.as && x.as.t !== x.t };
    const a = x.as && x.as[viewer]; return a ? { t: a[0], f: a[1], real: { t, f: trueFace(x) }, twist: true } : { t, f: trueFace(x), real: { t, f: trueFace(x) }, twist: false };
  }
  // Czyn widziany przez kogoś innego: „Wychodzisz” → „Zosia wychodzi”.
  const by = t => (window.THIRD || {})[t] || t;
  const trueFace = o => o.v >= 3 ? 's' : o.v === 2 ? 'n' : o.v === 1 ? 'w' : 'd';
  // Kroki solowe: opis sytuacji zależy od tego, czy zadziałał automatyzm.
  const sit = (s, i, seat, log) => { const st = s.steps[i]; if (s.type === 'group') return st.vote ? { t: st.s, real: st.s } : { t: st.s[seat], real: st.real }; const x = st.after && log.some(rec => rec.some(r => r.auto === 'own' || r.auto === 'soft')) ? st.after : st; return { t: x.s, f: x.f, real: x.real, rf: x.rf }; };
  window.ENGINE = { BREAK, CAT, KIND, SETS, HOT, DEAR, HELP, scene, seats, actors, opts, cheapest, run, best, canPay, points, guesses, bot, heard, by, sit, resolve, trueFace };
})();
