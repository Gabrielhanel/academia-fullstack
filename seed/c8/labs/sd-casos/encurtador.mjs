// C8.9 — Encurtador de URLs de verdade (node:http + node:sqlite): geração de códigos (base62 de contador x aleatório), colisões, redirecionamento com e sem cache em memória.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const ALF = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const base62 = (n) => { let s = ''; do { s = ALF[n % 62] + s; n = Math.floor(n / 62); } while (n > 0); return s; };
L('== 1) Códigos: base62 de um contador (sem colisão por construção)');
L(`  ids 1, 61, 62, 3.844 → ${[1, 61, 62, 3844].map(base62).join(', ')} · 62^6 = ${(62 ** 6).toExponential(2)} · 62^7 = ${(62 ** 7).toExponential(2)} códigos possíveis · 6 bilhões de URLs cabem em ${base62(6e9).length} caracteres`);
L('\n== 2) Códigos aleatórios: colisões medidas (paradoxo do aniversário) — sorteios com crypto.randomInt');
for (const [tam, n] of [[5, 100000], [6, 1000000], [7, 5000000]]) {
  const N = 62 ** tam; const vistos = new Set(); let col = 0;
  for (let i = 0; i < n; i++) { let s = ''; for (let k = 0; k < tam; k++) s += ALF[randomInt(62)]; if (vistos.has(s)) col++; else vistos.add(s); }
  L(`  ${tam} caracteres, ${n.toLocaleString('pt-BR')} códigos: colisões medidas ${col} · esperadas ≈ n²/2N = ${f(n * n / (2 * N), 2)}`);
}
L('\n== 3) Serviço real: POST /encurtar e GET /<código> → 302; SQLite em memória; 100.000 URLs; leituras com distribuição Zipf; sem cache x cache LRU em memória');
const db = new DatabaseSync(':memory:'); db.exec('create table u(id integer primary key, url text not null)');
const ins = db.prepare('insert into u(url) values (?) returning id'); const sel = db.prepare('select url from u where id = ?');
const decod = (s) => [...s].reduce((a, c) => a * 62 + ALF.indexOf(c), 0);
let comCache = false; const lru = new Map(); let acertos = 0, faltas = 0;
const srv = http.createServer((req, res) => {
  if (req.method === 'POST') { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { const { id } = ins.get(b); res.end(base62(id)); }); return; }
  const id = decod(req.url.slice(1)); let url;
  if (comCache && lru.has(id)) { url = lru.get(id); acertos++; lru.delete(id); lru.set(id, url); } else { faltas++; const r = sel.get(id); url = r && r.url; if (comCache && url) { lru.set(id, url); if (lru.size > 1000) lru.delete(lru.keys().next().value); } }
  if (!url) { res.statusCode = 404; return res.end(); } res.statusCode = 302; res.setHeader('Location', url); res.end();
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const porta = srv.address().port; const ag = new http.Agent({ keepAlive: true, maxSockets: 64 });
const req = (method, path, body) => new Promise((res) => { const r = http.request({ host: '127.0.0.1', port: porta, method, path, agent: ag }, (x) => { let d = ''; x.on('data', (c) => (d += c)); x.on('end', () => res({ status: x.statusCode, loc: x.headers.location, corpo: d })); }); r.end(body); });
const t0 = Date.now(); const codigos = []; for (let i = 0; i < 100000; i += 64) await Promise.all(Array.from({ length: Math.min(64, 100000 - i) }, async (_, j) => { const r = await req('POST', '/encurtar', 'https://exemplo.com/artigo/' + (i + j)); codigos.push(r.corpo); }));
L(`  100.000 URLs criadas em ${f(Date.now() - t0)} ms (${f(100000 / ((Date.now() - t0) / 1000))} escritas/s) · primeiros códigos: ${codigos.slice(0, 3).join(', ')} · tamanho máximo ${Math.max(...codigos.map((c) => c.length))}`);
const pesos = Array.from({ length: 100000 }, (_, i) => 1 / (i + 1)); const soma = pesos.reduce((a, b) => a + b, 0); const ac = []; pesos.reduce((s, p, i) => (ac[i] = s + p / soma), 0);
let seed = 17; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); const sorteia = () => { const x = rnd(); let lo = 0, hi = ac.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ac[m] < x) lo = m + 1; else hi = m; } return lo; };
const trilha = Array.from({ length: 30000 }, () => codigos.length ? sorteia() : 0);
for (const [nome, c] of [['sem cache', false], ['LRU de 1.000 entradas', true]]) {
  comCache = c; lru.clear(); acertos = 0; faltas = 0; const t = Date.now(); let ok = 0, i = 0;
  await Promise.all(Array.from({ length: 64 }, async () => { while (i < trilha.length) { const k = i++; const r = await req('GET', '/' + base62(trilha[k] + 1)); if (r.status === 302 && r.loc.endsWith('/' + trilha[k])) ok++; } }));
  L(`  ${nome.padEnd(22)} 30.000 redirecionamentos corretos: ${ok} · ${f(30000 / ((Date.now() - t) / 1000)).padStart(6)} req/s${c ? ' · acertos do cache ' + f(acertos / 300) + '%' : ''}`);
}
const r404 = await req('GET', '/zzzzzzzz'); L(`  código inexistente: HTTP ${r404.status}`); ag.destroy(); srv.close(); process.exit(0);
