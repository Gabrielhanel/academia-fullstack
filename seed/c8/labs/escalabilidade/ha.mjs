// C8.6 — Alta disponibilidade: 3 servidores reais (processos) atrás de um balanceador em Node; um servidor é morto (SIGKILL) a 2 s e religado a 4 s, sob 200 req/s por 6 s.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a);
const PORTAS = [28101, 28102, 28103];
const sobe = (i) => spawn('node', ['servidor.mjs'], { env: { ...process.env, PORTA: String(PORTAS[i]) }, stdio: 'ignore' });
const pede = (porta, ms = 800) => new Promise((res, rej) => { const rq = http.get({ host: '127.0.0.1', port: porta, path: '/io?ms=5', timeout: ms }, (r) => { r.resume(); r.on('end', () => res(r.statusCode)); }); rq.on('error', rej); rq.on('timeout', () => { rq.destroy(new Error('timeout')); }); });

async function cenario(nome, { retry, health }) {
  const procs = PORTAS.map((_, i) => sobe(i)); await dorme(1200);
  const saudavel = [true, true, true]; const falhas = [0, 0, 0]; let rr = 0; const ejetadoEm = [null, null, null]; let t0;
  const hc = health ? setInterval(async () => { for (let i = 0; i < 3; i++) { try { await pede(PORTAS[i], 150); falhas[i] = 0; if (!saudavel[i]) saudavel[i] = true; } catch { if (++falhas[i] >= 2 && saudavel[i]) { saudavel[i] = false; ejetadoEm[i] = Date.now() - t0; } } } }, 200) : null;
  const balanceia = async () => { const tent = retry ? 3 : 1; let ultimo; for (let k = 0; k < tent; k++) { let i, g = 0; do { i = rr++ % 3; g++; } while (health && !saudavel[i] && g < 3); try { return await pede(PORTAS[i]); } catch (e) { ultimo = e; } } throw ultimo; };
  let ok = 0, erro = 0, enviadas = 0; const erroPorSeg = [0, 0, 0, 0, 0, 0]; t0 = Date.now(); let novo = null;
  const tim1 = setTimeout(() => { procs[1].kill('SIGKILL'); }, 2000);
  const tim2 = setTimeout(() => { novo = sobe(1); }, 4000);
  await new Promise((fim) => { const iv = setInterval(() => { const t = Date.now() - t0; if (t >= 6000) { clearInterval(iv); return setTimeout(fim, 700); } for (let k = 0; k < 2; k++) { enviadas++; balanceia().then(() => ok++).catch(() => { erro++; erroPorSeg[Math.min(5, Math.floor(t / 1000))]++; }); } }, 10); });
  clearTimeout(tim1); clearTimeout(tim2); if (hc) clearInterval(hc);
  L(`  ${nome.padEnd(46)} enviadas ${enviadas} · sucesso ${ok} · erros ${erro} (${(erro / enviadas * 100).toFixed(1)}%) · erros por segundo [${erroPorSeg.join(', ')}]${ejetadoEm[1] !== null ? ' · servidor 2 ejetado a ' + ejetadoEm[1] + ' ms' : ''}`);
  for (const p of [...procs, novo]) if (p) p.kill('SIGKILL'); await dorme(500);
}
L('== Um dos 3 servidores morre a 2 s e volta a 4 s; 200 req/s (rodízio) por 6 s');
await cenario('A) sem verificação de saúde e sem nova tentativa', { retry: false, health: false });
await cenario('B) nova tentativa em outro servidor (GET idempotente)', { retry: true, health: false });
await cenario('C) verificação de saúde ativa (200 ms, 2 falhas) + retry', { retry: true, health: true });
process.exit(0);
