/* Cudzymi oczami: połączenie. Dwa serwery o tych samych funkcjach: Supabase (wiele urządzeń) i pamięć przeglądarki (trening, pokaz). */
(function () {
  const C = window.CONFIG || {}, online = !!(C.url && C.key);
  async function http(path, opt = {}, token) {
    const r = await fetch(C.url + path, { ...opt, headers: { apikey: C.key, Authorization: 'Bearer ' + (token || C.key), 'Content-Type': 'application/json', ...(opt.headers || {}) } });
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
    if (!r.ok) { const e = new Error((j && (j.message || j.msg || j.error_description || j.error)) || 'Brak połączenia (' + r.status + ').'); e.status = r.status; throw e; }
    return j;
  }
  const remote = (fn, a) => http('/rest/v1/rpc/co_' + fn, { method: 'POST', body: JSON.stringify(a || {}) });

  // Odpowiednik supabase/cudzymi_oczami.sql w pamięci przeglądarki.
  function memory() {
    const R = {}, P = {}, G = {}; let n = 0;
    const id = () => 'l' + (++n) + Math.random().toString(36).slice(2, 8), cp = x => JSON.parse(JSON.stringify(x === undefined ? null : x));
    const add = (code, name) => { const p = { id: id(), key: id(), code, name: (name || '').trim().slice(0, 20) || 'Gracz', score: 0, game: null, seek: null }; P[p.key] = p; return { player_id: p.id, player_key: p.key, name: p.name }; };
    const pl = code => Object.values(P).filter(p => p.code === code), byId = i => Object.values(P).find(p => p.id === i);
    const game = (g, me) => ({ id: g.id, scene: g.scene, batch: g.batch, seat: me ? g.seats.indexOf(me) : null, seats: g.seats.map(i => i ? { name: (byId(i) || {}).name || null, on: !!byId(i) && byId(i).game === g.id } : null), moves: Object.values(g.moves) });
    const make = (code, scene, seats, batch = 0) => { const g = { id: id(), code, scene, seats, batch, moves: {} }; G[g.id] = g; seats.forEach(i => { if (i) Object.assign(byId(i), { game: g.id, seek: null }); }); return { id: g.id }; };
    const sig = (v, old) => { v = cp(v); const s = JSON.stringify(v); return s === old ? { same: true } : { ...v, sig: s }; };
    const host = a => { const r = R[a.p_code]; return r && r.host_key === a.p_host_key ? r : null; };
    const F = {
      create: a => { const code = 'DEMO' + (Object.keys(R).length + 1); R[code] = { code, host_key: id(), mode: a.p_mode, state: { phase: 'lobby' }, batch: 0 }; return { code, host_key: R[code].host_key, mode: a.p_mode, ...(a.p_mode === 'gracze' ? add(code, a.p_name) : {}) }; },
      join: a => { const r = R[a.p_code]; if (!r) throw Error('Nie ma pokoju o tym kodzie.'); return { code: r.code, mode: r.mode, ...add(r.code, a.p_name) }; },
      poll: a => { const p = P[a.p_key]; if (!p) return { gone: true }; const r = R[p.code]; return sig({ name: p.name, score: p.score, mode: r.mode, state: r.state, batch: r.batch, seek: p.seek, n: pl(p.code).length, game: p.game ? game(G[p.game], p.id) : null }, a.p_sig); },
      move: a => { const p = P[a.p_key], g = G[a.p_game]; if (!p || !g || p.game !== g.id) return { late: true }; const w = byId(g.seats[a.p_seat]); if (w && w !== p && w.game === g.id) return { busy: true }; const k = a.p_step + ':' + a.p_seat; if (g.moves[k]) return { ok: false }; g.moves[k] = [a.p_step, a.p_seat, w === p ? cp(a.p_data) : { ...cp(a.p_data), bot: 1 }]; return { ok: true }; },
      finish: a => { const p = P[a.p_key], g = G[a.p_game]; if (!p || !g) return { late: true }; const s = g.seats.indexOf(p.id), k = '99:' + s; if (!g.moves[k]) { g.moves[k] = [99, s, { ...cp(a.p_data), p: a.p_points }]; p.score += a.p_points; } return { ok: true }; },
      quit: a => { Object.assign(P[a.p_key] || {}, { game: null, seek: null }); },
      solo: a => { const p = P[a.p_key], s = Array(a.p_n).fill(null); s[a.p_seat] = p.id; return make(p.code, a.p_scene, s); },
      seek: a => { const p = P[a.p_key], o = pl(p.code).find(x => x !== p && x.seek); if (!o) { p.game = null; p.seek = a.p_scene; return { wait: true }; } return make(p.code, o.seek, Math.random() < .5 ? [p.id, o.id] : [o.id, p.id]); },
      leave: a => { delete P[a.p_key]; },
      launch: a => { const r = host(a); if (!r) return { gone: true }; const l = pl(r.code).map(p => p.id).sort(() => Math.random() - .5), gs = Math.ceil(l.length / a.p_n); if (!l.length) throw Error('Nikogo jeszcze nie ma w pokoju.'); r.batch++; for (let g = 0; g < gs; g++) make(r.code, a.p_scene, Array.from({ length: a.p_n }, (_, k) => l[g + k * gs] || null), r.batch); r.state = { phase: 'play', scene: a.p_scene }; return { batch: r.batch, groups: gs }; },
      state: a => { const r = host(a); if (!r) return { gone: true }; r.state = cp(a.p_state); return { ok: true }; },
      host_poll: a => { const r = host(a); if (!r) return { gone: true }; return sig({ mode: r.mode, state: r.state, batch: r.batch, players: pl(r.code).map(p => ({ id: p.id, name: p.name, score: p.score, on: true, busy: !!p.game })), games: r.batch ? Object.values(G).filter(g => g.code === r.code && g.batch === r.batch).map(g => game(g)) : [] }, a.p_sig); },
      kick: a => { for (const k in P) if (P[k].id === a.p_player) delete P[k]; }
    };
    return async (fn, a) => F[fn](a || {});
  }

  /* Konto autora: logowanie, odzyskiwanie hasła, role i zmiany treści (wspólny schemat „platform”). */
  const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('co-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { v == null ? localStorage.removeItem('co-' + k) : localStorage.setItem('co-' + k, JSON.stringify(v)); } catch (e) { } } };
  const PF = { 'Accept-Profile': 'platform', 'Content-Profile': 'platform' };
  let ses = LS.get('ses', null);
  const keep = s => { ses = s && s.access_token ? { t: s.access_token, r: s.refresh_token, exp: Date.now() + (s.expires_in || 3600) * 1000, mail: s.user && s.user.email || (ses && ses.mail) } : null; LS.set('ses', ses); };
  async function token() { if (!ses) return null; if (ses.exp - Date.now() < 60000) { try { keep(await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: ses.r }) })); } catch (e) { keep(null); } } return ses && ses.t; }
  const home = () => location.origin + location.pathname;
  const auth = {
    get mail() { return ses && ses.mail; },
    async login(email, password) { keep(await http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) })); },
    async signup(email, password) { const s = await http('/auth/v1/signup?redirect_to=' + encodeURIComponent(home()), { method: 'POST', body: JSON.stringify({ email, password }) }); if (s && s.access_token) { keep(s); return true; } return false; },
    recover: email => http('/auth/v1/recover?redirect_to=' + encodeURIComponent(home()), { method: 'POST', body: JSON.stringify({ email }) }),
    async password(password) { return http('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) }, await token()); },
    logout() { keep(null); },
    fromLink() { const h = new URLSearchParams(location.hash.slice(1)); if (!h.get('access_token')) return null; keep({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') }); history.replaceState(null, '', location.pathname); return h.get('type'); },
    async canEdit() { const t = await token(); return t ? !!(await http('/rest/v1/rpc/can_edit_game', { method: 'POST', headers: PF, body: JSON.stringify({ p_game: C.game }) }, t)) : false; },
    async isOwner() { const t = await token(); return t ? !!(await http('/rest/v1/rpc/is_game_owner', { method: 'POST', headers: PF, body: JSON.stringify({ p_game: C.game }) }, t)) : false; },
    async grant(p_email) { return http('/rest/v1/rpc/grant_game_role', { method: 'POST', headers: PF, body: JSON.stringify({ p_game: C.game, p_email, p_role: 'author' }) }, await token()); },
    async revoke(p_email) { return http('/rest/v1/rpc/revoke_game_role', { method: 'POST', headers: PF, body: JSON.stringify({ p_game: C.game, p_email }) }, await token()); }
  };
  const content = {
    async load() { if (!online) return LS.get('tresc', {}); const out = {}; for (let from = 0; ; from += 1000) { const l = await http(`/rest/v1/content_overrides?game_id=eq.${C.game}&select=key,value&order=key&limit=1000&offset=${from}`, { headers: PF }); l.forEach(x => out[x.key] = x.value); if (l.length < 1000) return out; } },
    async save(key, value) {
      if (!online) { const o = LS.get('tresc', {}); if (value == null) delete o[key]; else o[key] = value; LS.set('tresc', o); return; }
      const t = await token(); if (!t) throw Error('Zaloguj się ponownie.');
      if (value == null) return http(`/rest/v1/content_overrides?game_id=eq.${C.game}&key=eq.${encodeURIComponent(key)}`, { method: 'DELETE', headers: PF }, t);
      return http('/rest/v1/content_overrides?on_conflict=game_id,key', { method: 'POST', headers: { ...PF, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ game_id: C.game, key, value }) }, t);
    }
  };
  window.NET = { online, remote, memory, auth, content, LS };
})();
