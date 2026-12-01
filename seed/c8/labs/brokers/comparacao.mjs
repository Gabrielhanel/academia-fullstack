// C8.4 — Mesma carga nos três brokers (1 produtor, 1 consumidor, mensagens de 150 B, loopback): latência de ponta a ponta e vazão.
// Aviso: clientes diferentes (amqplib, kafkajs, RESP próprio) e configurações padrão; a comparação é de ordem de grandeza, não de ranking.
import { conectar } from './_resp.mjs';
import { amqp, kafkajs, ms, dorme } from './_dep.mjs';
const { Kafka, logLevel } = kafkajs();
const L = (...a) => console.log(...a);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const f = (n, d = 1) => n.toFixed(d);
const pad = 'x'.repeat(120);
const N_LAT = 3000, TAXA = 500;      // latência: 500 msg/s durante 6 s
const N_VAZ = 50000;
const resumo = (nome, lat, vaz) => L(`  ${nome.padEnd(34)} latência p50 ${f(q(lat, 0.5))} ms · p99 ${f(q(lat, 0.99))} ms · máx ${f(Math.max(...lat))} ms | vazão de ponta a ponta ${f(vaz, 0)} msg/s`);
const agoraMs = () => Number(process.hrtime.bigint()) / 1e6;
const emTaxa = async (n, taxa, fn) => { const t0 = agoraMs(); for (let i = 0; i < n; i++) { const alvo = t0 + (i * 1000) / taxa; const d = alvo - agoraMs(); if (d > 1) await dorme(d); await fn(i); } };

// ---- RabbitMQ
async function rabbit() {
  const con = await amqp().connect('amqp://guest:guest@127.0.0.1:25672'); const pch = await con.createConfirmChannel(); const cch = await con.createChannel(); await cch.prefetch(500);
  const Q = 'lab.cmp'; await pch.deleteQueue(Q).catch(() => {}); await pch.assertQueue(Q, { durable: true });
  const lat = []; let n = 0, fim; const pronto = new Promise((r) => (fim = r)); let alvo = N_LAT;
  await cch.consume(Q, (m) => { if (!m) return; const t = Number(m.content.toString().split('|')[0]); lat.push(agoraMs() - t); cch.ack(m); if (++n === alvo) fim(); });
  await emTaxa(N_LAT, TAXA, (i) => new Promise((res, rej) => pch.sendToQueue(Q, Buffer.from(agoraMs() + '|' + pad), { persistent: true }, (e) => (e ? rej(e) : res())))); await pronto; const lat1 = lat.slice(0, N_LAT);
  n = 0; alvo = N_VAZ; const p2 = new Promise((r) => (fim = r)); const t0 = process.hrtime.bigint();
  for (let i = 0; i < N_VAZ; i++) pch.sendToQueue(Q, Buffer.from(agoraMs() + '|' + pad), { persistent: true }); await p2;
  resumo('RabbitMQ (persistente, confirmação)', lat1, N_VAZ / (ms(t0) / 1000)); await pch.deleteQueue(Q); await con.close();
}
// ---- Kafka
async function kafka() {
  const k = new Kafka({ brokers: ['127.0.0.1:29092'], logLevel: logLevel.NOTHING }); const adm = k.admin(); await adm.connect(); const T = 'lab.cmp';
  try { await adm.deleteTopics({ topics: [T] }); await dorme(800); } catch {} await adm.createTopics({ topics: [{ topic: T, numPartitions: 1, replicationFactor: 1 }], waitForLeaders: true });
  const p = k.producer(); await p.connect(); const c = k.consumer({ groupId: 'cmp-' + Date.now() }); await c.connect(); await c.subscribe({ topic: T, fromBeginning: true });
  const lat = []; let n = 0, alvo = N_LAT, fim; let pronto = new Promise((r) => (fim = r));
  c.run({ eachMessage: async ({ message }) => { const t = Number(message.value.toString().split('|')[0]); lat.push(agoraMs() - t); if (++n === alvo) fim(); } }); await dorme(2000);
  await emTaxa(N_LAT, TAXA, () => p.send({ topic: T, acks: -1, messages: [{ value: agoraMs() + '|' + pad }] })); await pronto; const lat1 = lat.slice(0, N_LAT);
  n = 0; alvo = N_VAZ; pronto = new Promise((r) => (fim = r)); const t0 = process.hrtime.bigint();
  for (let i = 0; i < N_VAZ; i += 1000) await p.send({ topic: T, acks: -1, messages: Array.from({ length: 1000 }, () => ({ value: agoraMs() + '|' + pad })) }); await pronto;
  resumo('Kafka (acks=-1; lotes de 1.000 na vazão)', lat1, N_VAZ / (ms(t0) / 1000)); await c.disconnect(); await p.disconnect(); await adm.deleteTopics({ topics: [T] }); await adm.disconnect();
}
// ---- Redis Streams
async function redisStreams() {
  const adm = await conectar(); await adm.cmd('DEL', 'lab.cmp'); const prod = await conectar(); const cons = await conectar();
  const lat = []; let n = 0, alvo = N_LAT, fim; let pronto = new Promise((r) => (fim = r)); let ultimo = '0-0', parar = false;
  const laco = async () => { while (!parar) { const r = await cons.cmd('XREAD', 'COUNT', '2000', 'BLOCK', '1000', 'STREAMS', 'lab.cmp', ultimo); if (!r) continue; const ag = agoraMs();
    for (const [id, campos] of r[0][1]) { ultimo = id; lat.push(ag - Number(campos[1])); if (++n === alvo) fim(); } } };
  laco();
  await emTaxa(N_LAT, TAXA, () => prod.cmd('XADD', 'lab.cmp', '*', 't', agoraMs(), 'p', pad)); await pronto; const lat1 = lat.slice(0, N_LAT);
  n = 0; alvo = N_VAZ; pronto = new Promise((r) => (fim = r)); const t0 = process.hrtime.bigint();
  for (let i = 0; i < N_VAZ; i += 5000) await prod.pipeline(Array.from({ length: 5000 }, () => ['XADD', 'lab.cmp', '*', 't', agoraMs(), 'p', pad])); await pronto;
  resumo('Redis Streams (XADD + XREAD)', lat1, N_VAZ / (ms(t0) / 1000)); parar = true; await adm.cmd('DEL', 'lab.cmp'); for (const x of [adm, prod, cons]) x.fechar();
}
L(`== Mesma carga: latência com ${TAXA} msg/s (${N_LAT} mensagens) e vazão de ponta a ponta com ${N_VAZ} mensagens`);
await rabbit(); await kafka(); await redisStreams();
process.exit(0);
