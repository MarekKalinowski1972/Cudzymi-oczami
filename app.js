/* Cudzymi oczami: ekrany. Host = trener, Player = telefon gracza. Oba działają na dowolnym serwerze z net.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), dlg = $('#dlg');
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Pojedyncze litery nie zostają na końcu wiersza.
  const tx = s => h(s).replace(/(^|[\s„(])([aiouwzAIOUWZ])\s+/g, '$1$2\u00a0');
  const md = s => h(s).split(/\n\s*\n/).map(p => '<p>' + p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') + '</p>').join('');
  const E = ENGINE, LS = NET.LS, F = k => FACTORS[k], pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const SIZES = { 1: 'jedna osoba', 2: 'pary', 3: 'trójki', 4: 'czwórki' }, size = s => SIZES[s.roles.length], wait = ms => new Promise(r => setTimeout(r, ms));
  let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 3800); };
  const fail = e => toast(e && e.message || 'Coś poszło nie tak.');
  let live = [], edit = false, over = {}; const stop = () => { live.forEach(x => x.stop()); live = []; };
  const SP = window.SPRITE, emo = (k, c = '') => SP ? `<span class="em spr ${c}" style="background-position:${(SP.i[k] % SP.w) * 100 / (SP.w - 1)}% ${Math.floor(SP.i[k] / SP.w) * 100 / (SP.h - 1)}%"></span>` : `<img class="em ${c}" src="emoji/${k}.webp" alt="">`;

  // Dopóki palec dotyka ekranu, odświeżanie czeka. Inaczej przycisk mógłby zniknąć w trakcie dotknięcia.
  let down = false; const up = () => { down = false; };
  document.addEventListener('pointerdown', () => { down = true; }, true); document.addEventListener('pointercancel', up, true); document.addEventListener('click', up, true); document.addEventListener('pointerup', () => setTimeout(up, 80), true);

  /* ---------- klocki ---------- */
  // Soczewka: emoji i nazwa zakreślona kolorem kategorii.
  const lens = (k, c = '') => { const [bg, fg] = E.CAT[E.KIND[k]]; return `<span class="lens ${c}">${emo(k)}<b class="n" style="--b:${bg};--f:${fg}">${h(F(k).name)}</b></span>`; };
  const SKIN = ['#F2C9A5', '#E3AC82', '#FADCC2', '#C98B62'], HAIR = ['#4A2B1B', '#B5642C', '#1F1A24', '#E2B352', '#7A3B2A', '#8C8794'];
  const SHIRT = ['#5BB8FF', '#FFCB1F', '#7FD1AE', '#F08BB4', '#B9A5F5'], hash = s => [...String(s)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 11);
  // Twarz rozmówcy: n spokój, s życzliwość, a złość, d smutek, c pogarda, w niepokój, x strach.
  function face(name, f = 'n', cls = '') {
    const n = hash(name), sk = SKIN[n % 4], hr = /^(Teresa|Stefan|Zofia|Krystyna|Henryk|Tadeusz|Grażyna)$/.test(name) ? HAIR[5] : HAIR[(n >> 3) % 5], long = /a$/i.test(String(name).split(' ')[0]) && !/^(Kuba|Kolega|Barnaba|Kosma|Sasza)$/.test(name);
    const br = { n: 'M31 43h13M56 43h13', s: 'M31 42q6-4 13-1M56 41q7-3 13 1', a: 'M30 38l15 8M70 38l-15 8', d: 'M30 45l14-6M70 45l-14-6', c: 'M31 44h13M56 38q7-5 13 0', w: 'M30 43l14-5M70 43l-14-5', x: 'M30 37l13-4M70 37l-13-4' }[f] || '';
    const ey = f === 'x' ? '<circle cx="38" cy="50" r="6.5" fill="#fff"/><circle cx="62" cy="50" r="6.5" fill="#fff"/><circle cx="38" cy="50" r="2.6"/><circle cx="62" cy="50" r="2.6"/>' : f === 's' ? '<path d="M34 51q4-5 8 0M58 51q4-5 8 0" fill="none" stroke="#1E1B3A" stroke-width="3" stroke-linecap="round"/>' : f === 'c' ? '<path d="M33 50h10M57 50h10" stroke="#1E1B3A" stroke-width="3.6" stroke-linecap="round"/>' : `<circle cx="38" cy="51" r="3.4"/><circle cx="62" cy="51" r="3.4"/>`;
    const mo = { n: 'M42 69h16', s: 'M38 65q12 13 24 0', a: 'M39 72q11-9 22 0', d: 'M40 72q10-7 20 0', c: 'M41 70q12 2 19-6', w: 'M41 70q5-5 9 0t9 0', x: '' }[f];
    return `<svg class="face ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${hr}">${long ? '<path d="M18 54q-4-42 32-42t32 42q1 22 6 32H12q5-10 6-32z"/>' : '<path d="M20 50q-4-36 30-36t30 36z"/>'}</g><path d="M10 102q2-19 28-20h24q26 1 28 20z" fill="${SHIRT[(n >> 5) % 5]}"/><path d="M40 74h20v9q-10 10-20 0z" fill="${sk}"/><ellipse cx="50" cy="54" rx="27" ry="31" fill="${f === 'a' ? mix(sk) : sk}"/><path d="${long ? 'M23 46q4-24 32-24 20 2 22 24-14-4-22-14-10 13-32 14z' : 'M23 44q2-22 27-23t27 23q-8-10-20-11-20 3-34 11z'}" fill="${hr}"/><g fill="#1E1B3A">${ey}</g><path d="${br}" fill="none" stroke="#1E1B3A" stroke-width="3.8" stroke-linecap="round"/>${f === 'x' ? '<ellipse cx="50" cy="71" rx="6" ry="8" fill="#5B1420"/>' : `<path d="${mo}" fill="none" stroke="#5B1420" stroke-width="3.8" stroke-linecap="round"/>`}${f === 'd' ? '<path d="M64 57q5 8 0 11-5-3 0-11z" fill="#5BB8FF"/>' : ''}</svg>`;
  }
  const mix = c => ({ '#F2C9A5': '#EE9D7E', '#E3AC82': '#DB845F', '#FADCC2': '#F2A98F', '#C98B62': '#BE6A48' }[c]);
  const coins = (n, c = '') => `<span class="coins ${c}" aria-label="${pl(n, 'żeton', 'żetony', 'żetonów')}"><b>${n}</b><i></i></span>`;
  const topbar = (l, extra = '') => `<header class="top"><button class="ic" data-a="home" aria-label="Wyjdź do startu">←</button><b class="tt">${l}</b>${extra}<button class="ic" data-a="info" aria-label="O grze">I</button><button class="ic" data-a="help" aria-label="Pomoc">?</button></header>`;
  function open(html, cls = '') { dlg.className = cls; dlg.innerHTML = `<div class="dl">${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
  const close = () => dlg.open && dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) close(); });
  let helpKey = 'help_home';
  document.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a; if (k === 'info') open(`<h2>O grze</h2>${md(TEXTS.info)}<button class="b main" data-x>Zamknij</button>`); if (k === 'help') open(`<h2>Pomoc</h2>${md(TEXTS[a.closest('.phone') ? 'help_play' : helpKey])}<button class="b main" data-x>Zamknij</button>`); if (k === 'home') leave(); });

  /* ---------- lista scenek ---------- */
  const flt = { k: '', t: '' }, pickFlt = e => { const k = e.target.closest('[data-fk]'), t = e.target.closest('[data-ft]'); if (k) flt.k = k.dataset.fk; if (t) flt.t = t.dataset.ft; return !!(k || t); };
  const chips = () => `<div class="chips" role="group" aria-label="Miejsce akcji">${[['', 'Wszystkie'], ...Object.entries(E.SETS)].map(([k, n]) => `<button data-fk="${k}" class="${k ? 'k' + k : ''} ${flt.k === k ? 'on' : ''}" aria-pressed="${flt.k === k}">${n}</button>`).join('')}</div><div class="chips sz" role="group" aria-label="Liczba osób">${[['', 'Każda liczba osób'], [1, 'Solo'], [2, 'Pary'], [3, 'Trójki'], [4, 'Czwórki']].map(([k, n]) => `<button data-ft="${k}" class="${flt.t == k ? 'on' : ''}" aria-pressed="${flt.t == k}">${n}</button>`).join('')}</div>`;
  const list = () => SCENES.filter(s => (!flt.k || s.k === flt.k) && (!flt.t || s.roles.length == flt.t));
  // Gracz nie widzi, jakiego problemu dotyczy scenka. Trener widzi, chyba że ukryje opisy na rzutniku.
  const cast = s => s.type === 'solo' ? s.roles[0].who : s.roles.map(r => r.name).join(', ').replace(/, ([^,]+)$/, ' i $1');
  const sceneList = (done, player) => `<ul class="scenes">${list().map(s => `<li><button class="sc k${s.k}" data-s="${s.id}"><span class="who">${s.roles.slice(0, 4).map(r => face(r.name, 'n')).join('')}</span><span class="tx"><b>${tx(s.title)}</b><span>${tx(player || LS.get('hide', false) ? cast(s) : s.problem)}</span><small>${E.SETS[s.k]}, ${size(s)}${done && done.includes(s.id) ? ', już była' : ''}</small></span></button></li>`).join('')}</ul>`;
  const groupsText = (s, n) => { const k = s.roles.length; if (!n) return 'W pokoju nie ma jeszcze nikogo.'; if (k === 1) return `${pl(n, 'osoba gra', 'osoby grają', 'osób gra')} osobno.`; const g = Math.ceil(n / k), miss = g * k - n; return `${pl(n, 'osoba', 'osoby', 'osób')} w ${g === 1 ? 'jednym zespole' : pl(g, 'zespole', 'zespołach', 'zespołach')}.${miss ? ` ${miss === 1 ? 'Jedno miejsce zajmie' : miss + ' miejsca zajmie'} komputer.` : ''}`; };
  function preview(s, n, go, label) {
    open(`<div class="pv"><p class="kt k${s.k}">${E.SETS[s.k]}, ${size(s)}</p><h2>${tx(s.title)}</h2><p class="lead">${tx(s.problem)}</p>${s.warn ? `<p class="warn">${tx(s.warn)}</p>` : ''}<h3>Kto przez co patrzy</h3>${s.roles.map(r => `<div class="ro">${face(r.name)}<div><b>${h(r.name)}</b>, ${tx(r.who)}<br>${lens(r.f)}<br><span class="mut">Cel: ${tx(r.goal)}</span></div></div>`).join('')}<h3>Pytania do rozmowy</h3><ul>${s.q.map(q => `<li>${tx(q)}</li>`).join('')}</ul>${n === null ? '' : `<p>${groupsText(s, n)}</p>`}<div class="row">${go ? `<button class="b main" data-go ${n === 0 ? 'disabled' : ''}>${label}</button>` : ''}<button class="b" data-x>Zamknij</button></div></div>`);
    const b = $('[data-go]', dlg); if (b) b.onclick = () => { close(); go(); };
  }

  /* ---------- przebieg i omówienie ---------- */
  const turns = (s, seat) => s.steps.map((_, i) => i).filter(i => E.actors(s, i).includes(seat));
  const toMoves = l => { const m = {}; l.forEach(([i, k, d]) => (m[i] = m[i] || {})[k] = d); return m; };
  const say = (t, f, name, cls) => `<div class="say ${cls}">${face(name, f)}<p><b>${h(name)}</b>${tx(t)}</p></div>`;
  // Zapis scenki widziany przez jedną osobę.
  function story(s, r, seat) {
    const R = s.roles, out = []; const sitc = i => { if (s.type === 'pair') return ''; const x = E.sit(s, i, seat, r.log.slice(0, i)); return `<div class="sit">${x.f ? face(s.partner || 'Ola', x.f) : ''}<p>${tx(x.t)}</p></div>`; };
    r.log.forEach((rec, i) => {
      out.push(sitc(i)); rec.forEach(q => {
        if (q.seat === seat) { const o = E.opts(s, i, seat)[q.o]; out.push(q.auto ? `<div class="auto"><p class="w"><span>Twój wybór</span>${tx(o.t)}</p><p class="s"><span>Stało się</span>${tx(q.real.t)}</p></div>` : `<div class="say me"><p>${tx(o.t)}</p></div>${q.real.plus ? `<p class="ally">Masz sojusznika. Odzyskujesz ${pl(q.real.plus, 'żeton', 'żetony', 'żetonów')}.</p>` : ''}`); }
        else if (!s.steps[i].vote) { const x = E.heard(s, q, seat); out.push(say(x.t, x.f, R[q.seat].name, 'he')); }
      });
    });
    if (!r.done) out.push(sitc(r.step)); return out;
  }
  const two = (a, b, name) => `<div class="two"><div class="seen"><span>Przez soczewkę</span>${a.f ? face(name || 'Ola', a.f) : ''}<p>${tx(a.t)}</p></div><div class="true"><span>Naprawdę</span>${b.f ? face(name || 'Ola', b.f) : ''}<p>${tx(b.t)}</p></div></div>`;
  const meters = (sees, real) => (sees || []).map(m => { const mx = m.max || 100, u = m.max ? ` z ${m.max}` : '%'; return `<div class="mt"><span>${tx(m.l)}</span><div class="tr"><i style="width:${100 * m.v / mx}%"></i>${real ? `<u style="left:${100 * m.real / mx}%"></u>` : ''}</div><b>${m.note && !real ? h(m.note.replace('na ekranie: ', '')) : m.v + u}</b>${real ? `<b class="rl">naprawdę ${m.real + u}</b>` : ''}</div>`; }).join('');
  const price = (t, c, c0, who = 'Ciebie') => `<div class="pr"><p>${tx(t)}</p><div><span>${who}</span>${'<i></i>'.repeat(c) || '<em>za darmo</em>'}<b>${c}</b></div><div class="o"><span>innych zwykle</span>${'<i></i>'.repeat(c0) || '<em>za darmo</em>'}<b>${c0}</b></div></div>`;
  function lensInfo(k) { const f = F(k); return `<section><h3>To jeszcze nie diagnoza</h3><p>${tx(TEXTS.note)}</p><p>${tx(TEXTS['note_' + k] || TEXTS['note_' + E.KIND[k]] || '')}</p></section><section><h3>Jak nad tym pracować</h3><p>${tx(f.w)}</p></section><section><h3>Jak być z kimś, kto tak ma</h3><p>${tx(f.z)}</p></section>`; }
  const helpBox = s => [...new Set(s.roles.map(r => r.f))].filter(k => TEXTS['help_' + k]).map(k => `<p class="helpl">${tx(TEXTS['help_' + k])}</p>`).join('');
  function twisted(s, r, seat) {
    const out = []; r.log.forEach((rec, i) => {
      if (s.type !== 'pair' && !s.steps[i].vote) { const x = E.sit(s, i, seat, r.log.slice(0, i)); if (x.t !== x.real) out.push(two({ t: x.t, f: x.f }, { t: x.real, f: x.rf }, s.partner || 'Ola')); }
      if (!s.steps[i].vote) rec.forEach(q => { if (q.seat === seat) return; const x = E.heard(s, q, seat); if (x.twist) out.push(two(x, x.real, s.roles[q.seat].name)); });
    }); return out;
  }
  // Osobiste omówienie na telefonie: soczewka zdjęta.
  function debrief(s, r, seat, guess, names) {
    const me = s.roles[seat], p = E.points(s, r, seat, guess), tw = twisted(s, r, seat), mine = r.log.flatMap((rec, i) => rec.filter(q => q.seat === seat).map(q => ({ ...q, o: E.opts(s, i, seat)[q.o], l: E.opts(s, i, seat) })));
    const dear = mine.map(q => q.l.reduce((a, o) => o.c - o.c0 > a.c - a.c0 ? o : a)).sort((a, b) => (b.c - b.c0) - (a.c - a.c0)).slice(0, 2), au = mine.find(q => q.auto === 'own') || mine.find(q => q.auto);
    const others = s.type === 'solo' ? '' : `<section><h3>Tymczasem po drugiej stronie</h3>${s.roles.map((o, k) => { if (k === seat) return ''; const l = []; r.log.forEach((rec, i) => { if (s.steps[i].vote) return; rec.forEach(q => { if (q.seat === seat) { const x = E.heard(s, q, k); if (x.twist) l.push([q.real.t, x]); } }); }); return `<div class="oth"><div class="ro">${face(o.name)}<div><b>${h(o.name)}</b>${names && names[k] ? ` <span class="mut">(${h(names[k])})</span>` : ''}<br>${lens(o.f)}</div></div><p>${tx(F(o.f).o)}</p>${l.slice(0, s.type === 'pair' ? 2 : 1).map(([t, x]) => `<div class="two"><div class="true"><span>Twój ruch</span><p>${tx(t)}</p></div><div class="seen"><span>Na ekranie: ${h(o.name)}</span><p>${tx(x.t)}</p></div></div>`).join('')}</div>`; }).join('')}</section>`;
    return `<div class="clear"><header><p>${guess === me.f ? 'Dobrze rozpoznane. Soczewka to:' : 'Soczewka zdjęta. To była:'}</p>${lens(me.f, 'xl')}<p class="cat">${E.CAT[E.KIND[me.f]][2]}</p></header>
      <section><p class="big">${tx(F(me.f).d)}</p></section>
      ${au ? `<section class="au"><h3>Automatyzm</h3><div class="auto"><p class="w"><span>Twój wybór</span>${tx(au.o.t)}</p><p class="s"><span>Stało się</span>${tx(au.real.t)}</p></div><p>${tx(au.real.why || TEXTS[au.auto])}</p></section>` : ''}
      ${tw.length ? `<section><h3>Dwa obrazy tej samej chwili</h3>${tw.slice(0, 3).join('')}${tw.length > 3 ? `<details><summary>Pokaż resztę (${tw.length - 3})</summary>${tw.slice(3).join('')}</details>` : ''}</section>` : ''}
      <section><h3>Ten sam wybór, inna cena</h3>${dear.map(o => price(o.t, o.c, o.c0)).join('')}${me.sees ? `<div class="mts">${meters(me.sees, true)}</div>` : ''}</section>
      ${lensInfo(me.f)}${others}${helpBox(s)}
      <section class="pts"><h3>Punkty: ${p.all}</h3><p>Twoje wybory ${p.own} z 60. Zakończenie ${p.end} z 20. Odgadnięta soczewka ${p.lens} z 20.</p></section></div>`;
  }

  /* ---------- gracz ---------- */
  class Player {
    constructor(api, me, root, opt = {}) { Object.assign(this, { api, me, root, opt, sig: null, v: null, ui: opt.solo || opt.demo ? {} : LS.get('ui', {}), sel: null, bots: {} }); root.onclick = e => this.click(e); }
    start() { this.on = true; this.loop(); return this; }
    stop() { this.on = false; clearTimeout(this.t); clearTimeout(this.st); }
    async loop() { if (!this.on || this.run) return; this.run = true; try { await this.poll(); this.err = 0; } catch (e) { if (++this.err === 3) toast('Brak połączenia. Próbuję dalej.'); } this.run = false; clearTimeout(this.t); if (this.on) this.t = setTimeout(() => this.loop(), this.opt.ms || (document.hidden ? 5000 : 1500)); }
    async poll() {
      const v = await this.api('poll', { p_key: this.me.player_key, p_sig: this.sig });
      if (v.gone) { this.stop(); LS.set('me', null); toast('Nie ma Cię już w tym pokoju.'); if (!this.opt.demo) leave(); return; }
      if (down) return;
      if (!v.same) { const g0 = this.v && this.v.game && this.v.game.id; this.sig = v.sig; this.v = v; const g = v.game; if (g && g.id !== g0) { if (this.ui.id !== g.id) { this.ui = { id: g.id, stage: 'intro' }; this.keep(); } this.sel = null; this.seen = 0; this.top = true; } if (this.face() !== this.shown) this.render(); }
      this.drive();
    }
    // Skrót tego, co widać. Ekran nie odświeża się pod palcem, gdy zmieniło się coś, czego gracz nie widzi.
    face() { const v = this.v, g = v.game, c = g && !v.seek && this.calc(); if (!c) return JSON.stringify([v.seek, v.mode === 'trener' ? 0 : v.n, v.score, v.state, v.batch, this.ui.stage]); const { r, seat } = c, st = this.ui.stage; return JSON.stringify([g.id, st, v.score, st === 'play' ? [r.step, r.done, r.who.includes(seat) || r.who] : st === 'debrief' ? g.seats.map(x => x && x.name) : 0]); }
    keep() { if (!this.opt.solo && !this.opt.demo) LS.set('ui', this.ui); }
    get g() { return this.v && this.v.game; }
    calc() { const g = this.g, s = g && E.scene(g.scene); if (!s) return null; return { s, r: E.run(s, toMoves(g.moves.filter(m => m[0] < 90))), seat: g.seat }; }
    // Ruchy za puste miejsca i nieobecnych wykonuje telefon pierwszej obecnej osoby.
    async drive() {
      const g = this.g, c = g && this.calc(); if (!c || c.r.done) return; if (g.seats.findIndex(x => x && x.on) !== g.seat && !(g.seats.every(x => !x || !x.on))) return;
      if (this.ui.stage === 'intro' && c.r.step === 0 && c.s.type === 'pair') return;
      for (const k of c.r.who) { const x = g.seats[k], key = g.id + c.r.step + k; if (k === g.seat || (x && x.on) || this.bots[key]) continue; this.bots[key] = 1; setTimeout(async () => { try { if (!this.on || !this.g || this.g.id !== g.id) return; const q = await this.api('move', { p_key: this.me.player_key, p_game: g.id, p_step: c.r.step, p_seat: k, p_data: { o: E.bot(c.s, c.r.step, k, c.r.st[k]) } }); if (q.busy) this.bots[key] = 0; await this.poll(); } catch (e) { this.bots[key] = 0; } }, this.opt.fast ? 60 : 900 + Math.random() * 1200); }
    }
    async free(id) {
      const n = this.opt.solo ? 1 : this.v.n, done = LS.get('done', []); let s = id && E.scene(id);
      if (!s) { let l = list(); const f = l.filter(x => !done.includes(x.id)); l = f.length ? f : l; if (n > 1) { const p = l.filter(x => x.type !== 'group'); l = p.length ? p : l; } s = l[Math.floor(Math.random() * l.length)]; }
      const N = s.roles.length, solo = () => this.api('solo', { p_key: this.me.player_key, p_scene: s.id, p_n: N, p_seat: Math.floor(Math.random() * N) });
      if (s.type === 'pair' && n > 1) { await this.api('seek', { p_key: this.me.player_key, p_scene: s.id }); this.alone = solo; clearTimeout(this.st); this.st = setTimeout(async () => { try { await this.poll(); if (this.v.seek) { await solo(); await this.poll(); } } catch (e) { fail(e); } }, 15000); } else await solo();
      await this.poll();
    }
    async click(e) {
      if (pickFlt(e)) return this.render();
      const sc = e.target.closest('[data-s]'), b = sc || e.target.closest('[data-p]'); if (!b || b.disabled) return; const a = sc ? 'scene' : b.dataset.p, g = this.g, c = this.calc(); this.top = false;
      try {
        if (a === 'scene') { b.disabled = true; await this.free(b.dataset.s); }
        if (a === 'rand') { b.disabled = true; await this.free(); }
        if (a === 'alone') { b.disabled = true; clearTimeout(this.st); await this.poll(); if (this.v.seek) { await this.alone(); await this.poll(); } }
        if (a === 'all') openLaunch(this.opt.room, this.api, this.v.n, () => this.poll());
        if (a === 'begin') { this.ui.stage = 'play'; this.keep(); this.top = true; this.render(); this.drive(); }
        if (a === 'o') { this.sel = +b.dataset.i; $$('.op', this.root).forEach((x, i) => { x.classList.toggle('on', i === this.sel); x.setAttribute('aria-pressed', i === this.sel); }); $('[data-p=ok]', this.root).disabled = false; }
        if (a === 'ok') { b.disabled = true; const o = this.sel; this.sel = null; const q = await this.api('move', { p_key: this.me.player_key, p_game: g.id, p_step: c.r.step, p_seat: c.seat, p_data: { o } }); if (q.late) toast('Ta scenka już się skończyła.'); await this.poll(); }
        if (a === 'end') { this.ui.stage = 'guess'; this.keep(); this.top = true; this.render(); }
        if (a === 'guess') { b.disabled = true; if (g.batch) this.fin = g.batch; const k = b.dataset.k; await this.api('finish', { p_key: this.me.player_key, p_game: g.id, p_points: E.points(c.s, c.r, c.seat, k).all, p_data: { g: k } }); this.ui = { id: g.id, stage: 'debrief', g: k }; this.keep(); const d = LS.get('done', []); if (!d.includes(c.s.id)) LS.set('done', [...d, c.s.id]); this.top = true; await this.poll(); this.render(); }
        if (a === 'quit') { if (this.ui.stage !== 'debrief' && this.ui.stage !== 'intro' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Na pewno wychodzę'; return; } await this.api('quit', { p_key: this.me.player_key }); this.ui = {}; this.keep(); this.top = true; await this.poll(); }
        if (a === 'redo') { b.disabled = true; await this.api('solo', { p_key: this.me.player_key, p_scene: c.s.id, p_n: c.s.roles.length, p_seat: (c.seat + 1) % c.s.roles.length }); await this.poll(); }
      } catch (x) { fail(x); if (b.isConnected) b.disabled = false; }
    }
    lobby() {
      const v = this.v, solo = this.opt.solo, tr = v.mode === 'trener', H = this.opt.room, done = LS.get('done', []), st = v.state || {}, s = st.scene && E.scene(st.scene);
      if (v.seek) return `<main class="wait"><div class="eyes">${face('Ola', 'n')}<b>?</b></div><h1>Szukam partnera</h1><p>Scenka zacznie się, gdy ktoś jeszcze zechce zagrać. Po chwili partnerem zostanie komputer.</p><button class="b main" data-p="alone">Zagraj od razu z komputerem</button></main>`;
      const head = solo ? `<h1>Wybierz scenkę</h1><p>Partnerem jest komputer. ${done.length ? `Zagrane: ${done.length} z ${SCENES.length}.` : 'Możesz też losować.'}</p>` : `<h1>${tr ? 'Jesteś w pokoju' : 'Pokój ' + h(this.me.code)}</h1><p>${tr ? 'Trener zaraz uruchomi scenkę. W tym czasie możesz zagrać dowolną z listy.' : `Osób w pokoju: <b>${v.n}</b>. Gracie w swoim tempie. Do scenki dla dwojga gra poszuka partnera.`}</p>`;
      const inv = tr && s && st.phase === 'play' && this.fin !== v.batch ? `<button class="b main" data-s="${s.id}">Dołącz do scenki „${tx(s.title)}”</button>` : tr && st.phase === 'debrief' ? '<p class="look">Trwa omówienie. Patrz na ekran trenera.</p>' : '';
      return `<main class="pick">${head}${inv}<div class="row"><button class="b ${inv ? '' : 'main'}" data-p="rand">Losuj scenkę</button>${H ? '<button class="b" data-p="all">Uruchom scenkę dla wszystkich</button>' : ''}</div>${chips()}${sceneList(done, true)}</main>`;
    }
    render() {
      const v = this.v, g = this.g, c = this.calc(); let o, k = '', ph = 'lobby';
      const bar = `<header class="ptop">${this.opt.demo ? '' : '<button class="ic" data-a="home" aria-label="Wyjdź do startu">←</button>'}<b>${h(this.opt.solo ? 'Gra z komputerem' : v.name)}</b><span>${v.score} pkt</span><button class="ic" data-a="info" aria-label="O grze">I</button><button class="ic" data-a="help" aria-label="Pomoc">?</button></header>`;
      if (!g || !c || v.seek) o = this.lobby();
      else {
        const { s, r, seat } = c, me = s.roles[seat], st = r.st[seat]; ph = this.ui.stage; k = s.k; if (ph === 'guess' && !r.done) ph = 'play';
        const others = s.roles.map((x, i) => i !== seat ? x : null).filter(Boolean);
        if (ph === 'intro') o = `<main class="intro"><p class="kt">${E.SETS[k]}</p><h1>${tx(s.title)}</h1>${s.img ? `<img class="pic" src="${h(s.img)}" alt="">` : ''}<div class="card"><p class="role">Grasz: <b>${h(me.name)}</b>, ${tx(me.who)}.</p><p>${tx(me.intro)}</p><p class="goal"><span>Twój cel</span>${tx(me.goal)}</p>${s.warn ? `<p class="warn">${tx(s.warn)}</p>` : ''}</div>
          <div class="stats">${coins(me.tok, 'bigc')}<span>${me.tok < 5 && me.tok > 1 ? 'żetony' : 'żetonów'} akcji na ${turns(s, seat).length === 3 ? 'trzy decyzje' : pl(turns(s, seat).length, 'decyzję', 'decyzje', 'decyzji')}</span>${this.nap(me.nap)}</div>${me.sees ? `<div class="mts">${meters(me.sees)}</div>` : ''}
          ${others.length ? `<p class="with">W scence: ${others.map(x => h(x.name)).join(', ')}.</p>` : ''}<button class="b main" data-p="begin">Wchodzę w tę rolę</button><button class="lnk" data-p="quit">Nie chcę tej scenki</button></main>`;
        if (ph === 'play') {
          const my = r.who.includes(seat), l = r.done ? [] : E.opts(s, r.step, seat), sl = story(s, r, seat), nw = this.seen || 0;
          const w = r.who.filter(i => i !== seat).map(i => s.roles[i].name), voted = !r.done && s.type === 'group' && !my;
          o = `<div class="hud"><div class="hr">${coins(st.tok)}${this.nap(st.nap)}</div>${me.sees ? meters(me.sees) : ''}</div><main class="play"><div class="log">${sl.map((x, i) => x ? x.replace('class="', `class="${i >= nw ? 'new ' : ''}`) : '').join('')}</div>
          ${r.done ? `<div class="card endc"><p>${tx(r.end.t)}</p>${r.vote ? `<p class="mut">Zespół wybrał: ${tx(s.steps[s.steps.length - 1].opts[r.vote.win].t)}</p>` : ''}</div><button class="b main wide" data-p="end">Zatwierdź zakończenie</button>`
              : my ? `<div class="ops"><p class="ask"><small>Decyzja ${turns(s, seat).indexOf(r.step) + 1} z ${turns(s, seat).length}</small>${s.steps[r.step].vote ? `Twój głos. Po krótkiej przerwie masz ${E.BREAK} żetony więcej.` : s.type === 'pair' && !r.step ? 'Zaczynasz. Co robisz?' : 'Co robisz?'}</p>${st.nap >= E.HOT ? '<p class="hot">Napięcie jest skrajne. Możesz zrobić coś innego, niż wybierzesz.</p>' : ''}${l.map((x, i) => { const can = E.canPay(l, i, st.tok); return `<button class="op ${this.sel === i ? 'on' : ''}" data-p="o" data-i="${i}" aria-pressed="${this.sel === i}" ${can ? '' : 'disabled'}>${coins(x.c)}<span><b>${tx(x.t)}</b><i>${can ? tx(x.r) : 'Nie masz na to siły.'}</i></span></button>`; }).join('')}<button class="b main wide" data-p="ok" ${this.sel === null ? 'disabled' : ''}>Robię to</button></div>`
                : `<p class="think"><i></i><i></i><i></i> ${voted ? 'Wybór zapisany. Czekamy na: ' + w.map(h).join(', ') : h(w[0]) + ' się zastanawia'}</p>`}<button class="lnk" data-p="quit">Wychodzę ze scenki</button></main>`; this.seen = sl.length;
        }
        if (ph === 'guess') o = `<main class="guess"><h1>Przez co patrzy ${h(me.name)}?</h1><p>Przypomnij sobie ceny, miny i głos w głowie. Która soczewka to zrobiła?</p>${E.guesses(s, seat).map(f => `<button class="gs" data-p="guess" data-k="${f}">${lens(f)}</button>`).join('')}</main>`;
        if (ph === 'debrief') { const names = g.seats.map((x, i) => i === seat ? null : x ? x.name : 'komputer'); o = `<main class="deb">${debrief(s, r, seat, this.ui.g, names)}<div class="nav"><button class="b main" data-p="quit">Dalej</button>${s.type !== 'solo' ? `<button class="b" data-p="redo">${s.type === 'pair' ? 'Zagraj drugą stroną' : 'Zagraj inną osobą'}</button>` : ''}</div></main>`; }
      }
      this.root.className = (this.opt.demo ? 'ph ' : '') + 'view phone k' + k + ' ph-' + ph; this.root.innerHTML = bar + o;
      if (this.opt.demo) { const f = this.root, nw = $('.log .new', f); f.scrollTop = this.top ? 0 : nw ? nw.offsetTop - 130 : f.scrollTop; } else if (this.top) scrollTo(0, 0); else if (ph === 'play') { const nw = $('.log .new', this.root); if (nw) nw.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      this.top = false; this.shown = this.face();
    }
    nap(n) { return `<span class="nap ${n >= E.HOT ? 'hi' : ''}" role="img" aria-label="Napięcie ${n} z 10"><em>Napięcie</em>${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; }
  }

  /* ---------- trener ---------- */
  function openLaunch(room, api, n, after) {
    const draw = () => { open(`<h2>Scenka dla wszystkich</h2>${chips()}${sceneList(null, true)}`, 'wide'); $('.dl', dlg).onclick = async e => { const s = e.target.closest('[data-s]'); if (pickFlt(e)) return draw(); if (s) { const x = E.scene(s.dataset.s); s.disabled = true; try { await api('launch', { p_code: room.code, p_host_key: room.host_key, p_scene: x.id, p_n: x.roles.length }); close(); after(); } catch (q) { fail(q); s.disabled = false; } } }; }; draw();
  }
  class Host {
    constructor(api, room, root, opt = {}) { Object.assign(this, { api, room, root, opt, sig: null, v: null, tab: 'list', step: 0 }); root.onclick = e => this.click(e).catch(fail); }
    start() { this.on = true; this.loop(); return this; }
    stop() { this.on = false; clearTimeout(this.t); }
    async loop() { if (!this.on || this.run) return; this.run = true; try { await this.poll(); this.err = 0; } catch (e) { if (++this.err === 3) toast('Brak połączenia. Próbuję dalej.'); } this.run = false; clearTimeout(this.t); if (this.on) this.t = setTimeout(() => this.loop(), this.opt.ms || 1400); }
    args(x) { return { p_code: this.room.code, p_host_key: this.room.host_key, ...x }; }
    async poll() {
      const v = await this.api('host_poll', this.args({ p_sig: this.sig })); if (v.gone) { this.stop(); LS.set('host', null); toast('Ten pokój już nie istnieje.'); return leave(); }
      if (down) return;
      if (v.same) return; const p0 = this.v && this.v.state.phase; this.sig = v.sig; this.v = v; if (v.state.phase !== p0) { this.tab = v.state.phase === 'lobby' ? 'list' : v.state.phase; this.step = 0; } this.render();
    }
    get scene() { return this.v.state.scene && E.scene(this.v.state.scene); }
    async click(e) {
      const s = e.target.closest('[data-s]'), b = e.target.closest('[data-h]'); if (pickFlt(e)) return this.render(true);
      const on = this.v.players.filter(p => p.on).length;
      if (s) return this.ask(E.scene(s.dataset.s), on);
      if (!b) return; const a = b.dataset.h;
      if (a === 'look') return preview(E.scene(b.dataset.id), on, () => this.launch(b.dataset.id), 'Uruchom scenkę');
      if (a === 'debrief') { await this.api('state', this.args({ p_state: { phase: 'debrief', scene: this.scene.id } })); return this.poll(); }
      if (a === 'list') { this.tab = 'list'; return this.render(); }
      if (a === 'hide') { LS.set('hide', !LS.get('hide', false)); return this.render(true); }
      if (a === 'back') { this.tab = this.v.state.phase; return this.render(); }
      if (a === 'step') { this.step = +b.dataset.i; return this.render(true); }
      if (a === 'lensinfo') { const k = b.dataset.k; return open(`${lens(k, 'xl')}<p class="big">${tx(F(k).o)}</p>${lensInfo(k)}<button class="b main" data-x>Zamknij</button>`); }
      if (a === 'kick') { await this.api('kick', this.args({ p_player: b.dataset.id })); return this.poll(); }
    }
    // Pytanie przed startem nie zdradza soczewek, więc można je pokazać na rzutniku.
    ask(s, n) { open(`<div class="pv"><p class="kt k${s.k}">${E.SETS[s.k]}, ${size(s)}</p><h2>${tx(s.title)}</h2>${LS.get('hide', false) ? '' : `<p class="lead">${tx(s.problem)}</p>`}${s.warn ? `<p class="warn">${tx(s.warn)}</p>` : ''}<p>${groupsText(s, n)}</p><div class="row"><button class="b main" data-go ${n ? '' : 'disabled'}>Uruchom scenkę</button><button class="b" data-look>Podgląd z rozwiązaniem</button><button class="b" data-x>Anuluj</button></div></div>`); $('[data-go]', dlg).onclick = () => { close(); this.launch(s.id); }; $('[data-look]', dlg).onclick = () => preview(s, n, () => this.launch(s.id), 'Uruchom scenkę'); }
    async launch(id) { try { const s = E.scene(id); await this.api('launch', this.args({ p_scene: id, p_n: s.roles.length })); const ran = LS.get('ran', {}); LS.set('ran', { [this.room.code]: [...(ran[this.room.code] || []), id] }); this.v.state = {}; await this.poll(); this.tab = 'play'; this.render(); scrollTo(0, 0); if (this.opt.onlaunch) this.opt.onlaunch(); } catch (e) { fail(e); } }
    // Zestawienie wyborów wszystkich osób (bez ruchów komputera).
    stats() {
      const s = this.scene, G = this.v.games.map(g => ({ g, r: E.run(s, toMoves(g.moves.filter(m => m[0] < 90))) })), cnt = s.steps.map((_, i) => s.roles.map((_, k) => E.actors(s, i).includes(k) ? E.opts(s, i, k).map(() => 0) : null)); let autos = 0, own = 0, gs = 0, gn = 0; const tier = [0, 0, 0];
      for (const { g, r } of G) { r.log.forEach((rec, i) => rec.forEach(q => { if (q.bot) return; cnt[i][q.seat][q.o]++; if (q.auto) autos++; if (q.auto === 'own') own++; })); if (r.done) tier[r.tier]++; g.moves.filter(m => m[0] === 99).forEach(m => { gn++; if (m[2].g === s.roles[m[1]].f) gs++; }); }
      return { s, G, cnt, autos, own, gs, gn, tier, done: G.filter(x => x.r.done).length };
    }
    render(keep) {
      const v = this.v, y = scrollY, s = this.scene, on = v.players.filter(p => p.on).length, code = `<span class="code">Kod <b>${h(this.room.code)}</b></span><span class="code">${pl(on, 'osoba', 'osoby', 'osób')}</span>`; let o = '';
      if (this.tab === 'list') {
        const first = !v.batch, url = NET.online && !this.opt.demo ? location.origin + location.pathname + '?k=' + this.room.code : ''; let qr = ''; if (url) { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = `<div class="qr">${q.createSvgTag({ cellSize: 6, margin: 12, scalable: true })}</div>`; }
        o = topbar('Wybierz scenkę', s ? `${code}<button class="b sm" data-h="back">Wróć do scenki</button>` : code) + `<main class="hlist"><aside>${`<p>Wejdź na <b>${h(url ? location.host + location.pathname.replace(/\/$/, '') : 'stronę gry')}</b> i wpisz kod</p><p class="bigcode">${h(this.room.code)}</p>${qr}`}<ul class="who">${v.players.map(p => `<li class="${p.on ? '' : 'off'}">${h(p.name)}<button data-h="kick" data-id="${h(p.id)}" aria-label="Usuń gracza ${h(p.name)}">×</button></li>`).join('') || '<li class="none">Nikogo jeszcze nie ma.</li>'}</ul></aside><section>${chips()}<button class="b sm hide" data-h="hide" aria-pressed="${LS.get('hide', false)}">${LS.get('hide', false) ? 'Pokaż, czego dotyczą scenki' : 'Ukryj opisy problemów na rzutniku'}</button>${sceneList(LS.get('ran', {})[this.room.code])}</section></main>`;
      } else if (this.tab === 'play') {
        const t = this.stats(); o = topbar(tx(s.title), code) + `<main class="hplay k${s.k}"><p class="count"><b>${t.done}</b> z ${t.G.length} ${s.type === 'solo' ? t.G.length === 1 ? 'osoby' : 'osób' : t.G.length === 1 ? 'zespołu' : 'zespołów'} na mecie</p><ul class="games">${t.G.map(({ g, r }) => `<li class="${r.done ? 'ok' : ''}"><b>${g.seats.map(x => x ? h(x.name || 'nieobecny') : 'komputer').join(', ')}</b><span class="prog">${s.steps.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span></li>`).join('')}</ul></main><footer class="foot"><button class="b" data-h="list">Inna scenka</button><button class="b main" data-h="debrief">Omów scenkę</button></footer>`;
      } else if (this.tab === 'debrief') {
        const t = this.stats(), n = s.steps.length, i = Math.min(this.step, n - 1), st = s.steps[i], bar = (l, c, f) => { const sum = c.reduce((a, b) => a + b, 0); return `<ul class="bars">${l.map((x, j) => `<li><div class="tr"><i style="width:${sum ? 100 * c[j] / sum : 0}%"></i></div><b class="pc">${c[j]}</b><div class="bt">${f(x, j)}</div></li>`).join('')}</ul>`; };
        let body = '';
        if (s.type === 'solo') { const x = E.sit(s, i, 0, []); body = two({ t: x.t, f: x.f }, { t: x.real, f: x.rf }, s.partner || 'Ola') + bar(st.opts, t.cnt[i][0], q => `<p>${tx(q.t)}</p><p class="cc">Cena przez soczewkę: <b>${q.c}</b>, zwykła: <b>${q.c0}</b></p>${q.auto ? `<p class="cc hotx">Przy wysokim napięciu: ${tx(q.auto.t)}</p>` : ''}`); }
        if (s.type === 'pair') { const a = st.a, w = s.roles[a], z = s.roles[1 - a]; body = `<p class="turn">${face(w.name)}<span><b>${h(w.name)}</b> mówi, a <b>${h(z.name)}</b> widzi to przez swoją soczewkę.</span></p>` + bar(st.opts, t.cnt[i][a], q => `<div class="two"><div class="true"><span>Naprawdę</span><p>${tx(E.by(q.t))}</p></div><div class="seen"><span>${h(z.name)} widzi</span>${face(w.name, q.as.f)}<p>${tx(q.as.t)}</p></div></div><p class="cc">Cena, którą widzi ${h(w.name)}: <b>${q.c}</b>, zwykła: <b>${q.c0}</b></p>`); }
        if (s.type === 'group') body = st.vote ? `<p class="turn"><span>${tx(st.s)}</span></p>` + bar(st.opts, st.opts.map((_, j) => t.cnt[i].reduce((a, c) => a + c[j], 0)), q => `<p>${tx(q.t)}</p><p class="cc">Cena: ${s.roles.map((r, k) => `${h(r.name)} <b>${q.c[k]}</b>`).join(', ')}. Zwykła: <b>${q.c0}</b></p>`) : `<p class="turn"><span><b>Naprawdę:</b> ${tx(st.real)}</span></p><div class="quad">${s.roles.map((r, k) => `<section><h4>${face(r.name)}${h(r.name)}</h4><p class="mut">${tx(st.s[k])}</p>${bar(st.per[k], t.cnt[i][k], q => `<p>${tx(E.by(q.t))}</p>${Object.entries(q.as).slice(0, 1).map(([z, x]) => `<p class="cc">${h(s.roles[z].name)} widzi: ${tx(x[0])}</p>`).join('')}`)}</section>`).join('')}</div>`;
        o = topbar('Omówienie: ' + tx(s.title), code) + `<main class="hdeb k${s.k}"><section class="lenses"><h2>Przez co patrzyli</h2>${s.roles.map(r => `<button class="gs" data-h="lensinfo" data-k="${r.f}"><span class="nm">${h(r.name)}</span>${lens(r.f)}</button>`).join('')}<ul class="sum"><li><b>${t.gn ? Math.round(100 * t.gs / t.gn) + '%' : '–'}</b> odgadło swoją soczewkę</li><li><b>${t.autos}</b> ${t.autos === 1 ? 'raz' : 'razy'} zadziałał automatyzm</li><li>Zakończenia: <b>${t.tier[0]}</b> dobre, <b>${t.tier[1]}</b> takie sobie, <b>${t.tier[2]}</b> złe</li></ul>${t.own ? `<p class="helpl">${tx(TEXTS.own)}</p>` : ''}${helpBox(s)}<h2>Do rozmowy</h2><ol class="qs">${s.q.map(q => `<li>${tx(q)}</li>`).join('')}</ol></section>
          <section class="walk"><h2>Dwa obrazy tej samej rozmowy</h2><div class="steps" role="group" aria-label="Moment scenki">${s.steps.map((_, j) => `<button data-h="step" data-i="${j}" class="${j === i ? 'on' : ''}" aria-pressed="${j === i}">${j + 1}</button>`).join('')}</div>${body}</section></main><footer class="foot">${v.state.phase === 'play' ? '<button class="b" data-h="back">Wróć</button>' : ''}<button class="b main" data-h="list">Następna scenka</button></footer>`;
      }
      this.root.className = (this.opt.demo ? 'dh ' : '') + 'view host'; this.root.innerHTML = o; if (keep) scrollTo(0, y);
    }
  }

  /* ---------- ekrany startowe ---------- */
  function leave() { stop(); close(); LS.set('last', null); try { history.replaceState(null, '', location.pathname); } catch (e) { } home(); }
  function mount(cls) { stop(); app.innerHTML = '<div></div>'; const r = app.firstChild; r.className = cls || 'view'; scrollTo(0, 0); return r; }
  const glasses = () => `<figure class="glasses"><div class="lz l"><div>${face('Renata', 'n')}</div></div><div class="lz r"><div>${face('Renata', 'a')}</div></div><figcaption><p>„Możesz dziś zostać do siódmej?”</p><p>„Zostajesz do siódmej. Chyba że mam poszukać kogoś na twoje miejsce”.</p></figcaption></figure>`;
  function home() {
    helpKey = 'help_home'; const r = mount('view home'), q = (new URLSearchParams(location.search).get('k') || '').toUpperCase(), me = NET.online && LS.get('me', null), hr = NET.online && LS.get('host', null);
    r.innerHTML = `<header class="htop"><button class="ic" data-a="info" aria-label="O grze">I</button><button class="ic" data-a="help" aria-label="Pomoc">?</button></header><main><div class="hl"><h1>Cudzymi oczami</h1><p class="lead">${tx(TEXTS.tagline)}</p></div>${glasses()}
      <div class="start">${NET.online ? `<form class="join"><label>Kod pokoju<input name="k" value="${h(q)}" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label><label>Imię lub pseudonim<input name="n" value="${h(LS.get('name', ''))}" maxlength="20" autocomplete="nickname" required></label><button class="b main">Wchodzę</button></form>` : ''}
      ${me || hr ? `<div class="row">${hr ? `<button class="b" data-m="rehost">Wróć do prowadzenia ${h(hr.code)}</button>` : ''}${me ? `<button class="b" data-m="replay">Wróć do pokoju ${h(me.code)}</button>` : ''}</div>` : ''}
      <nav class="modes">${NET.online ? '<button data-m="host"><b>Prowadzę zajęcia</b><span>Uruchamiam scenki, uczestnicy grają na telefonach</span></button><button data-m="free"><b>Gramy bez trenera</b><span>Zakładam pokój dla znajomych</span></button>' : ''}<button data-m="solo"><b>Gra z komputerem</b><span>Jedna osoba, wszystkie scenki</span></button><button data-m="demo"><b>Zobacz pokaz</b><span>Ekran trenera i telefon obok siebie</span></button></nav></div></main><footer class="ftr"><button class="lnk" data-m="lib">Scenki i edycja treści</button></footer>`;
    const f = $('.join', r); if (f) f.onsubmit = async e => { e.preventDefault(); const b = $('button', f); b.disabled = true; try { const n = f.elements.n.value; LS.set('name', n); const x = await NET.remote('join', { p_code: f.elements.k.value.trim().toUpperCase(), p_name: n }); LS.set('me', x); LS.set('ui', {}); play(x); } catch (x) { fail(x); b.disabled = false; } };
    r.onclick = async e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m; b.disabled = true; try { if (m === 'host') { const x = await NET.remote('create', { p_mode: 'trener', p_name: null }); LS.set('host', x); hostRoom(x); } if (m === 'free') { b.disabled = false; return freeRoom(); } if (m === 'solo') await solo(); if (m === 'demo') await demo(); if (m === 'lib') library(); if (m === 'rehost') hostRoom(hr); if (m === 'replay') play(me, me.host_key ? me : null); } catch (x) { fail(x); } b.disabled = false; };
  }
  function freeRoom() { open(`<h2>Pokój dla znajomych</h2><p>Dostaniesz kod do podania innym. Każdy gra w swoim tempie, a gra łączy chętnych w pary.</p><form class="ed"><label class="f">Imię lub pseudonim<input name="n" maxlength="20" value="${h(LS.get('name', ''))}" required></label><div class="row"><button class="b main">Załóż pokój</button><button type="button" class="b" data-x>Anuluj</button></div></form>`); const f = $('form', dlg); f.onsubmit = async e => { e.preventDefault(); try { LS.set('name', f.elements.n.value); const x = await NET.remote('create', { p_mode: 'gracze', p_name: f.elements.n.value }); LS.set('me', x); LS.set('ui', {}); close(); play(x, x); } catch (x) { fail(x); } }; }
  function hostRoom(room) { helpKey = 'help_host'; live.push(new Host(NET.remote, room, mount()).start()); }
  function play(me, room) { helpKey = 'help_play'; live.push(new Player(NET.remote, me, mount(), { room }).start()); }
  async function solo() { helpKey = 'help_play'; const r = mount(), api = NET.memory(), x = await api('create', { p_mode: 'gracze', p_name: 'Ty' }); live.push(new Player(api, x, r, { solo: true, ms: 400 }).start()); }
  // Pokaz: trener, jeden prawdziwy telefon i pięć osób sterowanych przez komputer.
  class Ghost { constructor(api, me) { Object.assign(this, { api, me }); } start() { this.on = true; this.go(); return this; } stop() { this.on = false; clearTimeout(this.t); }
    async go() { if (!this.on) return; try { const v = await this.api('poll', { p_key: this.me.player_key, p_sig: null }), g = v.game, s = g && E.scene(g.scene); if (s) { const r = E.run(s, toMoves(g.moves.filter(m => m[0] < 90))), mv = (k, o) => this.api('move', { p_key: this.me.player_key, p_game: g.id, p_step: r.step, p_seat: k, p_data: { o } }); if (!r.done) { for (const k of r.who) if (k === g.seat || !g.seats[k]) await mv(k, E.bot(s, r.step, k, r.st[k])); } else if (!g.moves.some(m => m[0] === 99 && m[1] === g.seat)) { const l = E.guesses(s, g.seat), k = Math.random() < .6 ? s.roles[g.seat].f : l[0]; await this.api('finish', { p_key: this.me.player_key, p_game: g.id, p_points: E.points(s, r, g.seat, k).all, p_data: { g: k } }); } } } catch (e) { } this.t = setTimeout(() => this.go(), 1200 + Math.random() * 1500); } }
  async function demo() {
    helpKey = 'help_host'; const r = mount('view demo'); r.innerHTML = '<div class="dh"></div><div class="dp"><div class="ph"></div></div><div class="dsw"><button class="b on" data-v="h">Ekran trenera</button><button class="b" data-v="p">Telefon gracza</button></div>';
    const api = NET.memory(), room = await api('create', { p_mode: 'trener' }), me = await api('join', { p_code: room.code, p_name: 'Ty' }), sw = v => { r.dataset.v = v; $$('.dsw button', r).forEach(b => b.classList.toggle('on', b.dataset.v === v)); scrollTo(0, 0); };
    for (const n of ['Asia', 'Bartek', 'Celina', 'Daniel', 'Ela']) live.push(new Ghost(api, await api('join', { p_code: room.code, p_name: n })).start());
    live.push(new Host(api, room, $('.dh', r), { demo: true, ms: 500, onlaunch: () => innerWidth < 1000 && sw('p') }).start(), new Player(api, me, $('.ph', r), { demo: true, ms: 500 }).start()); $('.dsw', r).onclick = e => { const b = e.target.closest('[data-v]'); if (b) sw(b.dataset.v); }; sw('h');
  }

  /* ---------- treści: przegląd i edycja ---------- */
  const at = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o), put = (o, p, v) => { const k = p.split('.'), l = k.pop(), t = k.reduce((a, x) => a && a[x], o); if (t) t[l] = v; };
  const ORIG = { s: JSON.parse(JSON.stringify(SCENES)), f: JSON.parse(JSON.stringify(FACTORS)), t: { ...TEXTS } };
  const rootOf = (b, id) => b === 's' ? SCENES.find(x => x.id === id) : b === 'f' ? FACTORS[id] : TEXTS, origOf = (b, id) => b === 's' ? ORIG.s.find(x => x.id === id) : b === 'f' ? ORIG.f[id] : ORIG.t;
  function apply(o) { over = o; for (const [k, v] of Object.entries(o)) { const [b, id, p] = k.split(':'), r = rootOf(b, id); if (r && p) put(r, p, v); } }
  async function saveField(b, id, p, v) { const same = v === (at(origOf(b, id), p) ?? ''), key = [b, id, p].join(':'); if (same ? !(key in over) : over[key] === v) return false; await NET.content.save(key, same ? null : v); if (same) delete over[key]; else over[key] = v; put(rootOf(b, id), p, v); return true; }
  const LBL = { title: 'Tytuł', problem: 'Problem', warn: 'Ostrzeżenie', name: 'Imię lub nazwa', who: 'Kim jest', intro: 'Sytuacja', goal: 'Cel', tok: 'Żetony na start', nap: 'Napięcie na start', t: 'Tekst', c: 'Cena przez soczewkę', c0: 'Cena zwykła', r: 'Głos w głowie', s: 'Co widać przez soczewkę', real: 'Naprawdę', d: 'Co robiła z obrazem (do gracza)', o: 'Co robi z obrazem (do innych)', w: 'Jak nad tym pracować', z: 'Jak być z kimś, kto tak ma', v: 'Wartość (0–3)', img: 'Adres ilustracji', l: 'Nazwa wskaźnika', min: 'Próg punktów' };
  function fields(s) {
    const out = [], f = (p, l, num) => { const v = at(s, p); if (v !== undefined) out.push({ p, l: l || LBL[p.split('.').pop()], num: num || typeof v === 'number', v }); }, hd = t => out.push({ h: t });
    hd('Scenka'); f('title'); f('problem'); f('warn'); out.push({ p: 'img', l: LBL.img, v: s.img || '' }); s.q.forEach((_, i) => f('q.' + i, 'Pytanie do rozmowy ' + (i + 1)));
    s.roles.forEach((r, k) => { hd('Rola: ' + r.name); ['name', 'who', 'intro', 'goal', 'tok', 'nap'].forEach(x => f(`roles.${k}.${x}`)); (r.sees || []).forEach((_, j) => { f(`roles.${k}.sees.${j}.l`); f(`roles.${k}.sees.${j}.v`, 'Wskaźnik widziany'); f(`roles.${k}.sees.${j}.real`, 'Wskaźnik prawdziwy'); }); });
    s.steps.forEach((st, i) => {
      const b = `steps.${i}`; hd(`Moment ${i + 1}` + (s.type === 'pair' ? ': mówi ' + s.roles[st.a].name : st.vote ? ': głosowanie' : ''));
      if (Array.isArray(st.s)) st.s.forEach((_, k) => f(`${b}.s.${k}`, 'Co widzi ' + s.roles[k].name)); else f(b + '.s', st.vote ? 'Pytanie' : ''); f(b + '.real'); if (st.after) { f(b + '.after.s', 'Po automatyzmie: przez soczewkę'); f(b + '.after.real', 'Po automatyzmie: naprawdę'); }
      const opt = (p, o, n, who) => { f(p + '.t', `Wybór ${n}${who}`); if (Array.isArray(o.c)) o.c.forEach((_, k) => { f(`${p}.c.${k}`, `Cena, ${s.roles[k].name}`); f(`${p}.r.${k}`, `Głos w głowie, ${s.roles[k].name}`); }); else { f(p + '.c'); f(p + '.r'); } f(p + '.c0'); f(p + '.v'); if (o.auto) f(p + '.auto.t', 'Automatyzm: co się dzieje'); if (o.as && s.type === 'pair') f(p + '.as.t', 'Co widzi ' + s.roles[1 - st.a].name); if (o.as && s.type === 'group') Object.keys(o.as).forEach(k => f(`${p}.as.${k}.0`, 'Co widzi ' + s.roles[k].name)); };
      if (st.per) st.per.forEach((l, k) => l.forEach((o, j) => opt(`${b}.per.${k}.${j}`, o, j + 1, ', ' + s.roles[k].name))); else st.opts.forEach((o, j) => opt(`${b}.opts.${j}`, o, j + 1, ''));
    });
    hd('Zakończenia'); s.ends.forEach((_, i) => { f(`ends.${i}.t`, ['Dobre', 'Takie sobie', 'Złe', 'Po wyborze środkowej opcji'][i]); f(`ends.${i}.min`); }); return out;
  }
  function editor(b, id, l, title, done) {
    open(`<h2>${tx(title)}</h2><form class="ed">${l.map(x => x.h ? `<h3>${tx(x.h)}</h3>` : `<label class="f ${x.num ? 'num' : ''}">${h(x.l)}${x.num ? `<input type="number" min="0" max="100" data-f="${x.p}" value="${h(x.v)}">` : `<textarea data-f="${x.p}" rows="${Math.max(1, Math.min(6, Math.ceil(String(x.v).length / 62)))}">${h(x.v)}</textarea>`}</label>`).join('')}<div class="row stick"><button class="b main">Zapisz</button><button type="button" class="b" data-x>Zamknij bez zapisu</button></div></form>`, 'wide'); const f = $('form', dlg);
    f.onsubmit = async e => { e.preventDefault(); const bt = $('.main', f); bt.disabled = true; let n = 0; try { for (const i of $$('[data-f]', f)) if (await saveField(b, id, i.dataset.f, i.type === 'number' ? +i.value : i.value.trim())) n++; close(); done(); toast(n ? 'Zapisano: ' + pl(n, 'pole', 'pola', 'pól') + '.' : 'Nic się nie zmieniło.'); } catch (x) { fail(x); bt.disabled = false; } };
  }
  function library() {
    const r = mount('view lib'); let tab = 's';
    const draw = () => {
      r.innerHTML = topbar('Scenki i soczewki') + `<main><div class="row">${[['s', 'Scenki'], ['f', 'Soczewki'], ['t', 'Teksty']].map(([k, n]) => `<button class="b sm ${tab === k ? 'on' : ''}" data-l="tab" data-k="${k}">${n}</button>`).join('')}<span class="sp"></span>${edit ? `${NET.online ? '<button class="b sm" data-l="team">Autorzy</button><button class="b sm" data-l="out">Wyloguj</button>' : '<button class="b sm" data-l="out">Zakończ edycję</button>'}` : '<button class="b sm" data-l="in">Tryb autora</button>'}</div>${edit ? `<p class="mut">Kliknij, aby zmienić treść.${NET.online ? ' Zmiany zobaczą wszyscy.' : ' W tej wersji zmiany zostają tylko w tej przeglądarce.'}</p>` : '<p class="mut">Kliknij scenkę, aby zobaczyć soczewki, cele i pytania. To zdradza rozwiązanie.</p>'}
        ${tab === 's' ? chips() + sceneList() : tab === 'f' ? `<ul class="fl">${Object.keys(FACTORS).map(k => `<li><button class="gs" data-fx="${k}">${lens(k)}</button></li>`).join('')}</ul>` : `<ul class="fl">${Object.keys(TEXTS).map(k => `<li><button class="gs" data-tx="${k}"><b>${h({ tagline: 'Hasło na stronie startowej', info: 'O grze (I)', help_home: 'Pomoc: start', help_host: 'Pomoc: trener', help_play: 'Pomoc: gracz', note: 'To jeszcze nie diagnoza', habit: 'Automatyzm: odruch', own: 'Automatyzm: przemoc', help_neur: 'Gdzie szukać pomocy: przemoc', help_depr: 'Gdzie szukać pomocy: kryzys' }[k] || (k.startsWith('help_') ? 'Gdzie szukać pomocy: ' : 'Dopisek: ') + ((F(k.slice(5)) || {}).name || (E.CAT[k.slice(5)] || [, , k])[2]))}</b></button></li>`).join('')}</ul>`}</main>`;
    };
    r.onclick = e => { const q = s => e.target.closest(s), s = q('[data-s]'), f = q('[data-fx]'), t = q('[data-tx]'), l = q('[data-l]');
      if (pickFlt(e)) return draw();
      if (s) { const x = E.scene(s.dataset.s); return edit ? editor('s', x.id, fields(x), x.title, draw) : preview(x, null); }
      if (f) { const k = f.dataset.fx; return edit ? editor('f', k, ['name', 'o', 'd', 'w', 'z'].map(p => ({ p, l: LBL[p], v: F(k)[p] })), F(k).name, draw) : open(`${lens(k, 'xl')}<p class="big">${tx(F(k).o)}</p>${lensInfo(k)}<button class="b main" data-x>Zamknij</button>`); }
      if (t) { const k = t.dataset.tx; return edit ? editor('t', '', [{ p: k, l: 'Tekst', v: TEXTS[k] }], 'Tekst', draw) : open(`${md(TEXTS[k])}<button class="b main" data-x>Zamknij</button>`); }
      if (l) { const k = l.dataset.l; if (k === 'tab') { tab = l.dataset.k; draw(); } if (k === 'in') { if (!NET.online) { edit = true; draw(); } else login(draw); } if (k === 'out') { edit = false; NET.auth.logout(); draw(); } if (k === 'team') team(); } };
    draw(); if (NET.online && NET.auth.mail && !edit) NET.auth.canEdit().then(x => { if (x) { edit = true; draw(); } }).catch(() => { });
  }
  function login(done) {
    open(`<h2>Konto autora</h2><form class="ed"><label class="f">E-mail<input type="email" name="m" autocomplete="username" required></label><label class="f">Hasło<input type="password" name="p" autocomplete="current-password" minlength="8"></label><div class="row"><button class="b main">Zaloguj</button><button type="button" class="b ghost" data-n="new">Załóż konto</button><button type="button" class="b ghost" data-n="rec">Nie pamiętam hasła</button><button type="button" class="b ghost" data-x>Anuluj</button></div><p class="mut">Konto służy tylko autorom treści. Gracze nie potrzebują konta.</p></form>`); const f = $('form', dlg), v = n => f.elements[n].value.trim();
    const enter = async () => { if (await NET.auth.canEdit()) { edit = true; close(); done(); toast('Możesz zmieniać treści.'); } else toast('To konto nie ma uprawnień autora. Nadaje je właściciel gry.'); };
    f.onsubmit = async e => { e.preventDefault(); try { await NET.auth.login(v('m'), f.elements.p.value); await enter(); } catch (x) { fail(x.status === 400 ? Error('Zły e-mail lub hasło albo konto nie jest jeszcze potwierdzone.') : x); } };
    f.onclick = async e => { const n = (e.target.closest('[data-n]') || { dataset: {} }).dataset.n; if (!n) return; if (!f.elements.m.reportValidity()) return; try { if (n === 'rec') { await NET.auth.recover(v('m')); toast('Jeśli konto istnieje, wysłaliśmy link do zmiany hasła.'); } else { if (f.elements.p.value.length < 8) return toast('Hasło musi mieć co najmniej 8 znaków.'); (await NET.auth.signup(v('m'), f.elements.p.value)) ? await enter() : toast('Sprawdź pocztę i potwierdź adres.'); } } catch (x) { fail(x); } };
  }
  function team() { open('<h2>Autorzy</h2><p>Osoba o podanym adresie dostanie prawo do zmiany treści tej gry. Jeśli nie ma jeszcze konta, dostanie je po rejestracji.</p><form class="ed"><label class="f">E-mail<input type="email" name="m" required></label><div class="row"><button class="b main">Nadaj uprawnienia</button><button type="button" class="b ghost" data-rv>Odbierz</button><button type="button" class="b ghost" data-x>Zamknij</button></div></form>'); const f = $('form', dlg); f.onsubmit = async e => { e.preventDefault(); try { await NET.auth.grant(f.elements.m.value); toast('Uprawnienia nadane.'); } catch (x) { fail(x); } }; $('[data-rv]', f).onclick = async () => { if (!f.elements.m.reportValidity()) return; try { await NET.auth.revoke(f.elements.m.value); toast('Uprawnienia odebrane.'); } catch (x) { fail(x); } }; }
  function newPassword() { open('<h2>Nowe hasło</h2><form class="ed"><label class="f">Hasło (co najmniej 8 znaków)<input type="password" name="p" minlength="8" autocomplete="new-password" required></label><button class="b main">Zapisz hasło</button></form>'); const f = $('form', dlg); f.onsubmit = async e => { e.preventDefault(); try { await NET.auth.password(f.elements.p.value); close(); toast('Hasło zmienione.'); } catch (x) { fail(x); } }; }

  (async () => { const link = NET.online && NET.auth.fromLink(); try { apply(await NET.content.load()); } catch (e) { } home(); if (link === 'recovery') newPassword(); })();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) live.forEach(x => x.on && x.loop && x.loop()); });
  window.CO = { get live() { return live; }, solo, demo };
})();
