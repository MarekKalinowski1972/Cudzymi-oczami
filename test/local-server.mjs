// Lokalny serwer: pliki gry i /rest/v1/rpc na prawdziwym skrypcie SQL. npm start, potem http://localhost:8090
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { makeDb } from './db.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), { db, call } = await makeDb(), PORT = +process.env.PORT || 8090, T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export let calls = 0;
http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x'); const send = (c, b, t = 'application/json') => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-store' }); s.end(b); };
  if (u.pathname === '/config.js') return send(200, `window.CONFIG={url:'http://${q.headers.host}',key:'test',game:'cudzymi-oczami'};`, T['.js']);
  if (u.pathname === '/rest/v1/content_overrides') return send(200, '[]');
  if (u.pathname === '/_sql') { let b = ''; q.on('data', d => b += d).on('end', () => db.query(b).then(r => send(200, JSON.stringify(r.rows))).catch(e => send(400, e.message))); return; }
  const m = u.pathname.match(/^\/rest\/v1\/rpc\/(co_\w+)$/);
  if (m) { let b = ''; q.on('data', d => b += d).on('end', () => { calls++; call(m[1], JSON.parse(b || '{}')).then(r => send(200, JSON.stringify(r ?? null))).catch(e => send(400, JSON.stringify({ message: e.message }))); }); return; }
  const f = path.normalize(path.join(root, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname))); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return send(404, 'brak');
  send(200, fs.readFileSync(f), T[path.extname(f)] || 'application/octet-stream');
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT));
