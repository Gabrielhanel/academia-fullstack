// C8.9 — Sistema de notificações com Redis real (lab-redis): fila FIFO x filas por prioridade, deduplicação (SET NX), retentativas com backoff e provedor simulado (2 ms, 5% de falhas transitórias).
import { conectar } from '../brokers/_resp.mjs';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const BULK = 12000, CRIT = 1000, DUP = 0.15, WORKERS = 16;
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
async function cenario(nome, { prioridade, dedup }) {
  const ctl = await conectar(26379); await ctl.cmd('FLUSHDB'); const r = prng(11);
  const entregues = new Map(); const latCrit = []; let duplicadasEntregues = 0, retentativas = 0, falhasFinais = 0, descartadasDup = 0, processadas = 0, produzidas = 0;
  let produzindo = true; const t0 = Date.now();
  const worker = async () => { const c = await conectar(26379); const fr = prng(1000 + Math.floor(Math.random() * 1e6));
    while (produzindo || (await ctl.cmd('LLEN', 'q:alta')) + (await ctl.cmd('LLEN', 'q:baixa')) + (await ctl.cmd('LLEN', 'q:fifo')) > 0) {
      const it = await c.cmd('BLPOP', ...(prioridade ? ['q:alta', 'q:baixa'] : ['q:fifo']), '0.2'); if (!it) continue; const ev = JSON.parse(it[1]); processadas++;
      if (dedup) { const novo = await c.cmd('SET', 'dedup:' + ev.id, '1', 'NX', 'EX', '3600'); if (novo === null) { descartadasDup++; continue; } }
      let ok = false; for (let t = 0; t < 3 && !ok; t++) { await dorme(2); if (fr() < 0.05) { retentativas++; await dorme(10 * 2 ** t); } else ok = true; }
      if (!ok) { falhasFinais++; continue; }
      if (entregues.has(ev.id)) duplicadasEntregues++; entregues.set(ev.id, true); if (ev.crit) latCrit.push(Date.now() - ev.t0); }
    c.fechar(); };
  const ws = Array.from({ length: WORKERS }, worker); await dorme(100);
  const push = async (ev) => { produzidas++; await ctl.cmd('RPUSH', prioridade ? (ev.crit ? 'q:alta' : 'q:baixa') : 'q:fifo', JSON.stringify(ev)); };
  // rajada de campanha (12.000 de uma vez, com 15% de duplicatas) e, em paralelo, 1.000 notificações críticas (OTP) ao longo de 3 s
  const campanha = (async () => { const evs = []; for (let i = 0; i < BULK; i++) { const ev = { id: 'b' + i, crit: false, t0: Date.now() }; evs.push(ev); if (r() < DUP) evs.push({ ...ev }); } for (let i = 0; i < evs.length; i += 500) await Promise.all(evs.slice(i, i + 500).map(push)); })();
  const criticas = (async () => { await dorme(300); for (let i = 0; i < CRIT; i++) { await push({ id: 'c' + i, crit: true, t0: Date.now() }); await dorme(3); } })();
  await Promise.all([campanha, criticas]); produzindo = false; await Promise.all(ws); const dur = Date.now() - t0;
  L(`  ${nome.padEnd(46)} produzidas ${produzidas} · entregues únicas ${entregues.size} · duplicatas entregues ${duplicadasEntregues} · descartadas na deduplicação ${descartadasDup} · retentativas ${retentativas} · falhas finais ${falhasFinais} · críticas p50 ${f(q(latCrit, 0.5))} ms · p99 ${f(q(latCrit, 0.99))} ms · ${f(dur)} ms no total`);
  ctl.fechar();
}
L(`== ${BULK} notificações de campanha (15% duplicadas) em rajada + ${CRIT} críticas ao longo de ~3 s; ${WORKERS} workers; provedor de 2 ms com 5% de falhas transitórias (até 3 tentativas)`);
await cenario('A) fila única FIFO + deduplicação', { prioridade: false, dedup: true });
await cenario('B) filas por prioridade (alta antes de baixa) + dedup', { prioridade: true, dedup: true });
await cenario('C) fila única FIFO SEM deduplicação', { prioridade: false, dedup: false });
process.exit(0);
