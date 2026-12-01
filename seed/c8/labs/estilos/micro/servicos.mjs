// Serviços de demonstração (processo próprio): "precos" e "estoque". Uso: node servicos.mjs <precos|estoque> <porta> [taxaFalhaLiberar]
import http from 'node:http';
const [modo, porta, falhaLiberar = '0'] = process.argv.slice(2);
const prng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = prng(7);
const PRECOS = { 'LIV-1': 5000, 'LIV-2': 7000, 'CAN-1': 1500 };
const reservas = new Map(); let seq = 0;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const json = (st, o) => { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (modo === 'precos') { const m = /^\/preco\/(.+)$/.exec(u.pathname); return m && PRECOS[m[1]] !== undefined ? json(200, { preco: PRECOS[m[1]] }) : json(404, {}); }
  if (u.pathname === '/reservar') { const id = ++seq; reservas.set(id, 'ativa'); return json(200, { id }); }
  if (u.pathname === '/liberar') { const id = Number(u.searchParams.get('id')); if (rnd() < Number(falhaLiberar)) return json(503, { erro: 'indisponível' }); reservas.set(id, 'liberada'); return json(200, { ok: true }); }   // idempotente
  if (u.pathname === '/estado') return json(200, { ativas: [...reservas.values()].filter((s) => s === 'ativa').length, total: reservas.size });
  json(404, {});
}).listen(Number(porta), '127.0.0.1');
