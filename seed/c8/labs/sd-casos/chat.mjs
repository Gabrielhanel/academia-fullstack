// C8.9 — Chat em tempo real: WebSocket real (ws), 1.000 conexões em 10 salas, latência de entrega e ordem; 1 servidor x 2 servidores com Redis Pub/Sub.
import { spawn } from 'node:child_process';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 1) => n.toFixed(d);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const sobe = async (porta, redis) => { const p = spawn('node', ['chat-servidor.mjs'], { env: { ...process.env, PORTA: String(porta), ID: 's' + porta, ...(redis ? { REDIS: '1' } : {}) }, stdio: 'inherit' }); await dorme(1500); return p; };
const abre = (porta) => new Promise((res, rej) => { const w = new WebSocket('ws://127.0.0.1:' + porta); w.onopen = () => res(w); w.onerror = (e) => rej(e); });
const rss = (w) => new Promise((res) => { const h = (e) => { const m = JSON.parse(e.data); if (m.tipo === 'rss') { w.removeEventListener('message', h); res(m); } }; w.addEventListener('message', h); w.send('{"tipo":"rss"}'); });
async function cenario(nome, portas, redis, intervaloMs) {
  const servidores = await Promise.all(portas.map((p) => sobe(p, redis))); const SALAS = 10, POR_SALA = 100, MSGS = 30;
  const lat = [], foraDeOrdem = { n: 0 }; const ultimo = new Map(); let recebidas = 0; const conexoes = []; const porSala = Array.from({ length: SALAS }, () => []);
  const base = (await rss(await abre(portas[0]))).rss;
  for (let sala = 0; sala < SALAS; sala++) for (let i = 0; i < POR_SALA; i++) { const w = await abre(portas[(sala * POR_SALA + i) % portas.length]); w.onmessage = (e) => { const m = JSON.parse(e.data); if (m.tipo !== 'msg') return; recebidas++; lat.push(Date.now() - m.t); const k = w._id; if ((ultimo.get(k) ?? -1) >= m.seq && m.sala === w._sala) foraDeOrdem.n++; ultimo.set(k, m.seq); }; w._id = conexoes.length; w._sala = sala; conexoes.push(w); porSala[sala].push(w); w.send(JSON.stringify({ tipo: 'entrar', sala })); }
  await dorme(1000); const info = await rss(conexoes[0]);
  for (const w of conexoes) { w.send('{"tipo":"rss"}'); } await dorme(300);
  const t0 = Date.now(); let enviadas = 0;
  for (let seq = 0; seq < MSGS; seq++) { for (let sala = 0; sala < SALAS; sala++) { porSala[sala][0].send(JSON.stringify({ tipo: 'msg', sala, seq, t: Date.now() })); enviadas++; } await dorme(intervaloMs); }
  await dorme(1500); const esperadas = enviadas * POR_SALA;
  const rssAgora = (await Promise.all(portas.map(async (p) => rss(await abre(p))))).map((x) => x.rss);
  L(`  ${nome} (uma mensagem por sala a cada ${intervaloMs} ms = ${f(SALAS * POR_SALA * 1000 / intervaloMs, 0)} entregas/s): ${conexoes.length} conexões em ${SALAS} salas · mensagens enviadas ${enviadas} · entregas esperadas ${esperadas} · recebidas ${recebidas} (${f(recebidas / esperadas * 100)}%) · fora de ordem por conexão ${foraDeOrdem.n} · latência de entrega p50 ${f(q(lat, 0.5))} ms · p99 ${f(q(lat, 0.99))} ms · RSS do(s) servidor(es): ${rssAgora.map((x) => f(x / 1e6, 0) + ' MB').join(' + ')} (um servidor vazio ≈ ${f(base / 1e6, 0)} MB)`);
  void info; conexoes.forEach((w) => w.close()); servidores.forEach((s) => s.kill('SIGKILL')); await dorme(500);
}
L('== Cada sala tem 100 membros; 1 remetente por sala envia 30 mensagens (intervalo variável); a latência vai do envio à chegada em cada membro');
await cenario('1 servidor', [28301], false, 100);
await cenario('1 servidor', [28301], false, 20);
await cenario('2 servidores + Redis Pub/Sub', [28301, 28302], true, 100);
await cenario('2 servidores + Redis Pub/Sub', [28301, 28302], true, 20);
process.exit(0);
