// C8.5 — Retentativas e DLQ no RabbitMQ real (lab-rabbit): requeue imediato x filas de espera com TTL + DLX + DLQ, com mensagens transitórias e venenosas.
import { amqp, ms, dorme } from '../brokers/_dep.mjs';
const URL = 'amqp://guest:guest@127.0.0.1:25672';
const N = 300, VENENOSAS = new Set([7, 107, 207]);
const falhasIniciais = (i) => (VENENOSAS.has(i) ? Infinity : i % 3);   // 0, 1 ou 2 falhas transitórias; venenosas sempre falham
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const L = (...a) => console.log(...a);
const con = await amqp().connect(URL); const ch = await con.createChannel(); await ch.prefetch(50);
const limpa = async () => { for (const n of ['q.main', 'q.dlq', ...[0, 1, 2, 3, 4].map((t) => 'q.wait.' + t)]) await ch.deleteQueue(n).catch(() => {}); };

// A) requeue imediato
L(`== A) nack com requeue imediato: ${N} mensagens (0 a 2 falhas transitórias cada; 3 venenosas que sempre falham), observação por 3 s`);
{
  await limpa(); await ch.assertQueue('q.main', { durable: true });
  const tentativas = new Map(); const feitas = new Set(); const lat = []; let entregas = 0; const t0 = process.hrtime.bigint(); let tTodas = null;
  const { consumerTag } = await ch.consume('q.main', (m) => { if (!m) return; const i = JSON.parse(m.content).i; entregas++; const n = (tentativas.get(i) || 0); tentativas.set(i, n + 1);
    if (n < falhasIniciais(i)) return ch.nack(m, false, true);
    ch.ack(m); feitas.add(i); lat.push(ms(t0)); if (feitas.size === N - VENENOSAS.size && !tTodas) tTodas = ms(t0); });
  for (let i = 0; i < N; i++) ch.sendToQueue('q.main', Buffer.from(JSON.stringify({ i })), { persistent: true });
  await dorme(3000); await ch.cancel(consumerTag);
  const venenosas = [...VENENOSAS].map((i) => tentativas.get(i)); const esperadas = [...Array(N).keys()].filter((i) => !VENENOSAS.has(i)).reduce((s, i) => s + falhasIniciais(i) + 1, 0);
  L(`  concluídas ${feitas.size} de ${N - VENENOSAS.size} possíveis em ${tTodas ? tTodas.toFixed(0) : 'n/d'} ms; entregas totais em 3 s: ${entregas} (as ${N - VENENOSAS.size} boas precisavam de ${esperadas}); entregas das 3 venenosas: ${venenosas.join(' / ')} (continuam voltando)`);
  await limpa();
}

// B) filas de espera com TTL e DLQ
L(`\n== B) filas de espera (TTL 100·2^n ms, DLX de volta à fila principal), máximo de 5 tentativas, DLQ para as que esgotam`);
{
  await limpa(); await ch.assertQueue('q.main', { durable: true }); await ch.assertQueue('q.dlq', { durable: true });
  for (let t = 0; t < 5; t++) await ch.assertQueue('q.wait.' + t, { durable: true, arguments: { 'x-message-ttl': 100 * 2 ** t, 'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': 'q.main' } });
  const MAX = 5; const feitas = new Set(); const lat = []; let entregas = 0; const porMsg = new Map(); const t0 = process.hrtime.bigint(); let tTodas = null; const dlq = [];
  await ch.consume('q.main', (m) => { if (!m) return; const i = JSON.parse(m.content).i; const n = (m.properties.headers?.tentativas || 0); entregas++; porMsg.set(i, n + 1);
    if (n >= falhasIniciais(i)) { ch.ack(m); feitas.add(i); lat.push(ms(t0)); if (feitas.size === N - VENENOSAS.size && !tTodas) tTodas = ms(t0); return; }
    if (n + 1 >= MAX) { ch.sendToQueue('q.dlq', m.content, { persistent: true, headers: { tentativas: n + 1, motivo: 'esgotou' } }); dlq.push(i); return ch.ack(m); }
    ch.sendToQueue('q.wait.' + n, m.content, { persistent: true, headers: { tentativas: n + 1 } }); ch.ack(m); });
  for (let i = 0; i < N; i++) ch.sendToQueue('q.main', Buffer.from(JSON.stringify({ i })), { persistent: true });
  await dorme(5000);
  const dlqCount = (await ch.checkQueue('q.dlq')).messageCount; const esperadas = [...Array(N).keys()].filter((i) => !VENENOSAS.has(i)).reduce((s, i) => s + falhasIniciais(i) + 1, 0);
  L(`  concluídas ${feitas.size} de ${N - VENENOSAS.size} em ${tTodas ? tTodas.toFixed(0) : 'n/d'} ms (p50 ${q(lat, 0.5).toFixed(0)} ms · p99 ${q(lat, 0.99).toFixed(0)} ms); entregas totais: ${entregas} (as boas: ${esperadas}; as 3 venenosas: ${MAX} cada = ${3 * MAX}); DLQ: ${dlqCount} (ids ${dlq.sort((a, b) => a - b).join(', ')})`);
  await limpa();
}
await con.close(); process.exit(0);
