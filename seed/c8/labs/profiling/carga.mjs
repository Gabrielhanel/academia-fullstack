// C8.7 — Testes de carga: omissão coordenada (laço fechado x laço aberto) e o "joelho" da curva de capacidade (taxa x p99) num servidor de CPU de 5 ms.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const get = (agente, porta, caminho) => new Promise((res) => http.get({ host: '127.0.0.1', port: porta, path: caminho, agent: agente }, (r) => { r.resume(); r.on('end', () => res(true)); }).on('error', () => res(false)));
const fechado = async (porta, caminho, clientes, duracaoMs) => { const ag = new http.Agent({ keepAlive: true, maxSockets: clientes }); const lat = []; const t0 = Date.now(); let fim = false;
  await Promise.all(Array.from({ length: clientes }, async () => { while (!fim) { const t = process.hrtime.bigint(); await get(ag, porta, caminho); lat.push(Number(process.hrtime.bigint() - t) / 1e6); if (Date.now() - t0 > duracaoMs) fim = true; } })); ag.destroy(); return lat; };
const aberto = async (porta, caminho, taxa, duracaoMs) => { const ag = new http.Agent({ keepAlive: true, maxSockets: 1000 }); const lat = []; const ps = []; const t0 = process.hrtime.bigint(); const n = Math.floor(taxa * duracaoMs / 1000);
  for (let i = 0; i < n; i++) { const previsto = (i * 1000) / taxa; const agora = Number(process.hrtime.bigint() - t0) / 1e6; if (previsto > agora) await dorme(previsto - agora);
    const alvo = t0 + BigInt(Math.round(previsto * 1e6)); ps.push(get(ag, porta, caminho).then(() => lat.push(Number(process.hrtime.bigint() - alvo) / 1e6))); }   // latência desde o instante PREVISTO de envio
  await Promise.all(ps); ag.destroy(); return lat; };
const sobe = async (script, porta, env = {}) => { const p = spawn('node', [script], { env: { ...process.env, PORTA: String(porta), ...env }, stdio: 'ignore' }); await dorme(1000); return p; };

L('== 1) Omissão coordenada: o servidor trava 1 s uma vez (aos 3 s); 8 s de teste, 10 clientes em laço fechado x 100 req/s em laço aberto');
{
  let p = await sobe('alvo-travado.mjs', 28201); const a = await fechado(28201, '/', 10, 8000); p.kill('SIGKILL'); await dorme(300);
  p = await sobe('alvo-travado.mjs', 28201); const b = await aberto(28201, '/', 100, 8000); p.kill('SIGKILL'); await dorme(300);
  L(`  laço fechado (10 clientes): ${a.length} requisições · p50 ${f(q(a, 0.5), 1)} ms · p99 ${f(q(a, 0.99), 1)} ms · máx ${f(Math.max(...a))} ms · requisições com mais de 100 ms: ${a.filter((x) => x > 100).length}`);
  L(`  laço aberto (100 req/s):   ${b.length} requisições · p50 ${f(q(b, 0.5), 1)} ms · p99 ${f(q(b, 0.99), 1)} ms · máx ${f(Math.max(...b))} ms · requisições com mais de 100 ms: ${b.filter((x) => x > 100).length}`);
}

L('\n== 2) O joelho da curva: servidor de CPU de 5 ms (capacidade ≈ 200 req/s), taxa fixa por 5 s (laço aberto)');
{
  const p = await sobe('../escalabilidade/servidor.mjs', 28080); L('  taxa req/s   vazão req/s   p50 ms    p99 ms    máx ms');
  for (const taxa of [50, 100, 150, 180, 195, 210]) { const t0 = Date.now(); const lat = await aberto(28080, '/cpu?ms=5', taxa, 5000); const dur = (Date.now() - t0) / 1000;
    L(`  ${String(taxa).padStart(8)}   ${f(lat.length / dur).padStart(10)}   ${f(q(lat, 0.5), 1).padStart(7)}  ${f(q(lat, 0.99), 1).padStart(8)}  ${f(Math.max(...lat)).padStart(8)}`); await dorme(1500); }
  p.kill('SIGKILL');
}
process.exit(0);
