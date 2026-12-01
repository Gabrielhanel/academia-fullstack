// C8.6 — Cache: aside com Redis real (lab-redis), hit ratio x tamanho (LRU, distribuição Zipf), debandada (stampede), dados velhos e cache HTTP (ETag/304).
import http from 'node:http';
import crypto from 'node:crypto';
import { conectar } from '../brokers/_resp.mjs';
import { ms, dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const CHAVES = 1000, REQ = 20000, DB_MS = 20;
// Zipf(1): a chave de rank r tem probabilidade proporcional a 1/r
const pesos = Array.from({ length: CHAVES }, (_, i) => 1 / (i + 1)); const soma = pesos.reduce((a, b) => a + b, 0); const acum = []; pesos.reduce((s, p, i) => (acum[i] = s + p / soma), 0);
const sorteia = (r) => { const x = r(); let lo = 0, hi = CHAVES - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] < x) lo = m + 1; else hi = m; } return lo; };
const r0 = prng(42); const trilha = Array.from({ length: REQ }, () => sorteia(r0));
const topo10 = trilha.filter((k) => k < 10).length / REQ;
L(`== 1) Carga: ${REQ} leituras sobre ${CHAVES} chaves com distribuição Zipf (as 10 chaves mais populares recebem ${f(topo10 * 100, 1)}% das leituras); "banco" lento de ${DB_MS} ms`);

let dbChamadas = 0; const banco = async (k) => { dbChamadas++; await dorme(DB_MS); return 'valor-' + k; };
const redis = await conectar(26379); await redis.cmd('FLUSHDB');
const rodar = async (nome, ler, conc = 50) => {
  dbChamadas = 0; const lat = []; let prox = 0; const t0 = process.hrtime.bigint();
  await Promise.all(Array.from({ length: conc }, async () => { while (prox < REQ) { const i = prox++; const t = process.hrtime.bigint(); await ler(trilha[i]); lat.push(Number(process.hrtime.bigint() - t) / 1e6); } }));
  const t = ms(t0); L(`  ${nome.padEnd(46)} ${f(REQ / (t / 1000)).padStart(6)} req/s · p50 ${f(q(lat, 0.5), 2).padStart(6)} ms · p99 ${f(q(lat, 0.99), 1).padStart(6)} ms · chamadas ao banco ${String(dbChamadas).padStart(5)} (${f((1 - dbChamadas / REQ) * 100, 1)}% evitadas)`);
};
await rodar('sem cache', (k) => banco(k));
await redis.cmd('FLUSHDB');
await rodar('cache-aside no Redis (TTL 60 s)', async (k) => { const v = await redis.cmd('GET', 'c:' + k); if (v !== null) return v; const n = await banco(k); await redis.cmd('SET', 'c:' + k, n, 'EX', 60); return n; });

L('\n== 2) Hit ratio de um cache LRU em processo, por capacidade (mesma trilha de 20.000 leituras)');
for (const cap of [10, 50, 100, 300, 1000]) {
  const m = new Map(); let hits = 0;
  for (const k of trilha) { if (m.has(k)) { hits++; const v = m.get(k); m.delete(k); m.set(k, v); } else { m.set(k, 1); if (m.size > cap) m.delete(m.keys().next().value); } }
  L(`  capacidade ${String(cap).padStart(4)} (${f(cap / CHAVES * 100, 0).padStart(3)}% das chaves): hit ratio ${f(hits / REQ * 100, 1)}%`);
}

L('\n== 3) Debandada (cache stampede): a chave quente expira e 200 requisições simultâneas chegam');
{
  const ola = async (nome, ler) => { await redis.cmd('DEL', 'quente'); dbChamadas = 0; await Promise.all(Array.from({ length: 200 }, () => ler())); L(`  ${nome.padEnd(52)} chamadas ao banco: ${dbChamadas}`); };
  await ola('aside ingênuo (todos veem a falta e vão ao banco)', async () => { const v = await redis.cmd('GET', 'quente'); if (v !== null) return v; const n = await banco('quente'); await redis.cmd('SET', 'quente', n, 'EX', 60); return n; });
  const voo = new Map();
  await ola('coalescência no processo (single-flight)', async () => { const v = await redis.cmd('GET', 'quente'); if (v !== null) return v; if (!voo.has('q')) voo.set('q', banco('quente').then(async (n) => { await redis.cmd('SET', 'quente', n, 'EX', 60); voo.delete('q'); return n; })); return voo.get('q'); });
  const outros = await Promise.all(Array.from({ length: 4 }, () => conectar(26379)));
  await redis.cmd('DEL', 'quente'); dbChamadas = 0; let i = 0;
  await Promise.all(Array.from({ length: 200 }, async () => { const c = outros[i++ % 4]; for (;;) { const v = await c.cmd('GET', 'quente'); if (v !== null) return v;
    if (await c.cmd('SET', 'lock:quente', '1', 'NX', 'PX', '2000') === 'OK') { const n = await banco('quente'); await c.cmd('SET', 'quente', n, 'EX', 60); await c.cmd('DEL', 'lock:quente'); return n; } await dorme(10); } }));
  L(`  ${'trava distribuída no Redis (SET NX PX) em 4 conexões'.padEnd(52)} chamadas ao banco: ${dbChamadas}`); outros.forEach((c) => c.fechar());
}

L('\n== 4) Dados velhos: uma chave é atualizada 1.000 vezes; leitura imediata depois de cada escrita');
{
  const run = async (nome, escreve) => { let velhas = 0; await redis.cmd('DEL', 'v:1'); let atual = 0; for (let i = 1; i <= 1000; i++) { atual = i; await escreve(i); const lido = await redis.cmd('GET', 'v:1'); const valor = lido === null ? atual : Number(lido); if (valor !== atual) velhas++; if (lido === null) await redis.cmd('SET', 'v:1', atual, 'EX', 60); } L(`  ${nome.padEnd(54)} leituras velhas: ${velhas} de 1000`); };
  await run('só TTL (a escrita não toca o cache)', async () => {});
  await run('invalidar na escrita (DEL depois do commit)', async () => { await redis.cmd('DEL', 'v:1'); });
  await run('atualizar o cache na escrita (SET)', async (i) => { await redis.cmd('SET', 'v:1', i, 'EX', 60); });
}

L('\n== 5) Cache HTTP: ETag e 304 (resposta de 50 KB)');
{
  const corpo = Buffer.alloc(50 * 1024, 'a'); const etag = '"' + crypto.createHash('sha256').update(corpo).digest('hex').slice(0, 16) + '"';
  const srv = http.createServer((req, res) => { if (req.headers['if-none-match'] === etag) { res.statusCode = 304; res.setHeader('ETag', etag); return res.end(); } res.setHeader('ETag', etag); res.setHeader('Cache-Control', 'no-cache'); res.end(corpo); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const porta = srv.address().port;
  const pega = (h = {}) => new Promise((res) => http.get({ host: '127.0.0.1', port: porta, path: '/', headers: h }, (r) => { let n = 0; r.on('data', (d) => (n += d.length)); r.on('end', () => res({ status: r.statusCode, bytes: n })); }));
  const a = await pega(), b = await pega({ 'If-None-Match': etag });
  L(`  1ª requisição: HTTP ${a.status}, ${a.bytes} bytes de corpo · revalidação com If-None-Match: HTTP ${b.status}, ${b.bytes} bytes de corpo`); srv.close();
}
redis.fechar(); process.exit(0);
