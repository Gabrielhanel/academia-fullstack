// C8.6 — Gargalos e escala: servidor Node de um processo (CPU x E/S) e escala horizontal com cluster (1, 2, 4, 8 processos).
import { spawn } from 'node:child_process';
import { carga } from './carga.mjs';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const sobe = async (workers) => { const p = spawn('node', ['servidor.mjs'], { env: { ...process.env, WORKERS: String(workers), PORTA: '28080' }, stdio: 'ignore' }); await dorme(900 + workers * 150); return p; };
const para = async (p) => { p.kill('SIGKILL'); await dorme(300); };

L('== 1) Um processo Node: requisição limitada por E/S (20 ms de espera) x por CPU (5 ms de processamento)');
let p = await sobe(1);
L('  tipo   concorrência   req/s    p50 ms   p99 ms');
for (const [tipo, caminho] of [['E/S 20 ms', '/io?ms=20'], ['CPU 5 ms', '/cpu?ms=5']]) for (const c of [1, 4, 16, 64, 256]) {
  const r = await carga({ porta: 28080, caminho, concorrencia: c, duracaoMs: 2300 });
  L(`  ${tipo.padEnd(10)} ${String(c).padStart(5)}      ${f(r.rps).padStart(6)}   ${f(r.p50, 1).padStart(7)}  ${f(r.p99, 1).padStart(7)}`);
}
await para(p);

L('\n== 2) Escala horizontal com cluster (processos que compartilham a porta), requisição de CPU 5 ms, 64 clientes simultâneos');
let base = null;
for (const w of [1, 2, 4, 8]) {
  p = await sobe(w); const r = await carga({ porta: 28080, caminho: '/cpu?ms=5', concorrencia: 64, duracaoMs: 3000 }); await para(p);
  if (!base) base = r.rps;
  L(`  ${w} processo(s): ${f(r.rps)} req/s · p50 ${f(r.p50, 1)} ms · p99 ${f(r.p99, 1)} ms · ganho ${f(r.rps / base, 2)}x · eficiência ${f((r.rps / base / w) * 100)}%`);
}
process.exit(0);
