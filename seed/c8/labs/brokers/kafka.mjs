// C8.4 — Kafka real em KRaft (contêiner lab-kafka, 127.0.0.1:29092, 1 broker): partições, ordem por chave, grupos, offsets, replay, entrega pelo menos uma vez, produtor e durabilidade.
import { kafkajs, ms, dorme, sh } from './_dep.mjs';
const { Kafka, logLevel, CompressionTypes } = kafkajs();
const kafka = new Kafka({ clientId: 'lab', brokers: ['127.0.0.1:29092'], logLevel: logLevel.NOTHING });
const admin = kafka.admin(); await admin.connect();
const L = (...a) => console.log(...a);
const f = (n, d = 0) => n.toFixed(d);
const sufixo = Date.now().toString(36);
const recria = async (topic, partitions) => { try { await admin.deleteTopics({ topics: [topic] }); await dorme(800); } catch {} await admin.createTopics({ topics: [{ topic, numPartitions: partitions, replicationFactor: 1 }], waitForLeaders: true }); };
const corpo = 'x'.repeat(150);

// 1) Partições e ordem por chave
L('== 1) Tópico lab.pedidos com 3 partições: 30.000 mensagens, 100 chaves (clientes), 300 mensagens por chave');
await recria('lab.pedidos', 3);
const prod = kafka.producer(); await prod.connect();
{
  const msgs = []; const seqPorChave = {};
  for (let i = 0; i < 30000; i++) { const k = 'cliente-' + (i % 100); seqPorChave[k] = (seqPorChave[k] || 0) + 1; msgs.push({ key: k, value: JSON.stringify({ k, seq: seqPorChave[k], g: i }) }); }
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < msgs.length; i += 1000) await prod.send({ topic: 'lab.pedidos', messages: msgs.slice(i, i + 1000) });
  L(`  produzidas em ${f(ms(t0))} ms`);
  const offs = await admin.fetchTopicOffsets('lab.pedidos'); L('  mensagens por partição:', offs.map((o) => `p${o.partition}=${o.high}`).join(' '), '| soma', offs.reduce((a, o) => a + Number(o.high), 0));
  const c = kafka.consumer({ groupId: 'g-ordem-' + sufixo }); await c.connect(); await c.subscribe({ topic: 'lab.pedidos', fromBeginning: true });
  const ult = {}, partDe = {}; let fora = 0, foraGlobal = 0, ultG = -1, lidas = 0;
  await new Promise((res) => c.run({ eachMessage: async ({ partition, message }) => {
    const v = JSON.parse(message.value); if ((ult[v.k] || 0) >= v.seq) fora++; ult[v.k] = v.seq;
    (partDe[v.k] ||= new Set()).add(partition); if (v.g < ultG) foraGlobal++; ultG = v.g; if (++lidas === 30000) res();
  } }));
  L(`  leitura: violações da ordem POR CHAVE: ${fora}; chaves em mais de uma partição: ${Object.values(partDe).filter((s) => s.size > 1).length} de 100; inversões na ordem GLOBAL de publicação: ${foraGlobal}`);
  await c.disconnect();
}

// 2) Grupo de consumidores e rebalanceamento
L('\n== 2) Grupo de consumidores: atribuição de partições e rebalanceamento');
{
  const grupo = 'g-reb-' + sufixo; const cs = []; const atrib = new Map();
  const novo = async (nome) => { const c = kafka.consumer({ groupId: grupo, sessionTimeout: 6000, heartbeatInterval: 500, rebalanceTimeout: 6000 }); await c.connect(); await c.subscribe({ topic: 'lab.pedidos', fromBeginning: true });
    c.on(c.events.GROUP_JOIN, (e) => atrib.set(nome, e.payload.memberAssignment['lab.pedidos'] || []));
    c.run({ eachMessage: async () => {} }); cs.push([nome, c]); return c; };
  const mostra = (t) => L(`  ${t}: ` + [...atrib.entries()].map(([n, p]) => `${n}=[${p}]`).join(' '));
  await novo('A'); await dorme(2500); mostra('1 consumidor');
  await novo('B'); await novo('C'); await dorme(5000); mostra('3 consumidores');
  await novo('D'); await dorme(5000); mostra('4 consumidores (o quarto fica ocioso: só há 3 partições)');
  const [, cC] = cs.find(([n]) => n === 'C'); atrib.clear(); const tr = process.hrtime.bigint(); await cC.disconnect();
  while (atrib.size < 3 && ms(tr) < 30000) await dorme(100);
  mostra(`C saiu; novo equilíbrio em ${f(ms(tr))} ms`);
  for (const [, c] of cs) await c.disconnect().catch(() => {});
}

// 3) Offsets, lag e replay
L('\n== 3) Offsets, lag e replay');
{
  const g = 'g-lag-' + sufixo; const c = kafka.consumer({ groupId: g }); await c.connect(); await c.subscribe({ topic: 'lab.pedidos', fromBeginning: true });
  let lidas = 0; await new Promise((res) => c.run({ autoCommit: false, eachMessage: async () => { if (++lidas === 12000) res(); } }));
  await c.commitOffsets([0, 1, 2].map((p) => ({ topic: 'lab.pedidos', partition: p, offset: '3000' }))); await c.disconnect();
  const fim = await admin.fetchTopicOffsets('lab.pedidos'); const com = await admin.fetchOffsets({ groupId: g, topics: ['lab.pedidos'] });
  const lag = com[0].partitions.map((p) => ({ partition: p.partition, lag: Number(fim.find((x) => x.partition === p.partition).high) - Number(p.offset) }));
  const total = lag.reduce((a, x) => a + x.lag, 0);
  L('  grupo com offsets confirmados em 3.000 por partição; lag por partição:', lag.map((x) => `p${x.partition}=${x.lag}`).join(' '), '| lag total', total);
  const c2 = kafka.consumer({ groupId: g }); await c2.connect(); await c2.subscribe({ topic: 'lab.pedidos' }); let retomou = 0; const t0 = process.hrtime.bigint();
  await new Promise((res) => { c2.run({ eachMessage: async () => { if (++retomou === total) res(); } }); });
  L(`  o grupo retomou do offset confirmado e leu os ${retomou} restantes em ${f(ms(t0))} ms`); await c2.disconnect();
  const outro = kafka.consumer({ groupId: 'g-replay-' + sufixo }); await outro.connect(); await outro.subscribe({ topic: 'lab.pedidos', fromBeginning: true }); let n = 0; const t1 = process.hrtime.bigint();
  await new Promise((res) => outro.run({ eachMessage: async () => { if (++n === 30000) res(); } }));
  L(`  um grupo novo com fromBeginning releu o log inteiro (${n} mensagens) em ${f(ms(t1))} ms: o log não apaga ao ser consumido`); await outro.disconnect();
}

// 4) Entrega pelo menos uma vez: confirmar depois de processar
L('\n== 4) Falha antes de confirmar o offset (tópico lab.dup, 1 partição, 10.000 mensagens)');
{
  await recria('lab.dup', 1);
  const msgs = Array.from({ length: 10000 }, (_, i) => ({ key: 'k', value: String(i) })); for (let i = 0; i < msgs.length; i += 1000) await prod.send({ topic: 'lab.dup', messages: msgs.slice(i, i + 1000) });
  const g = 'g-dup-' + sufixo; const processadas = new Map(); let efeitos = 0;
  const roda = (limite) => new Promise(async (res) => {
    const c = kafka.consumer({ groupId: g }); await c.connect(); await c.subscribe({ topic: 'lab.dup', fromBeginning: true }); let feitas = 0, fim = false;
    c.run({ autoCommit: false, eachMessage: async ({ message, partition }) => {
      if (fim) return; const id = Number(message.value); processadas.set(id, (processadas.get(id) || 0) + 1); efeitos++; feitas++;
      if ((id + 1) % 1000 === 0) await c.commitOffsets([{ topic: 'lab.dup', partition, offset: String(id + 1) }]);   // confirma a cada 1.000
      if ((limite && feitas === limite) || (!limite && id === 9999)) { fim = true; res(c); } } });
  });
  const c1 = await roda(4500); await c1.disconnect(); L('  1ª execução: processou 4.500 mensagens (último offset confirmado: 4.000) e "caiu" sem confirmar o resto');
  const c2 = await roda(0); await c2.disconnect();
  const dup = [...processadas.values()].filter((v) => v > 1).length;
  L(`  2ª execução retomou do offset 4.000 e foi até o fim: efeitos totais ${efeitos} para 10.000 mensagens; mensagens processadas 2 vezes: ${dup}; mensagens distintas: ${processadas.size}`);
}

// 5) Produtor: acks, compressão e idempotência (100.000 mensagens de 150 B)
L('\n== 5) Produtor (100.000 mensagens de 150 B em lotes de 5.000; broker único: acks=-1 espera só 1 réplica)');
await recria('lab.perf', 3);
for (const [nome, opts, comp] of [['acks=0 (não espera)', { acks: 0 }, CompressionTypes.None], ['acks=1', { acks: 1 }, CompressionTypes.None], ['acks=-1 (all)', { acks: -1 }, CompressionTypes.None], ['acks=-1 + gzip', { acks: -1 }, CompressionTypes.GZIP], ['acks=-1 + idempotente', { acks: -1, idempotent: true, maxInFlightRequests: 1 }, CompressionTypes.None]]) {
  const { acks, ...po } = opts; const p = kafka.producer(po); await p.connect(); const t0 = process.hrtime.bigint();
  for (let i = 0; i < 100000; i += 5000) await p.send({ topic: 'lab.perf', acks, compression: comp, messages: Array.from({ length: 5000 }, (_, j) => ({ key: 'k' + ((i + j) % 100), value: corpo })) });
  const t = ms(t0); L(`  ${nome.padEnd(28)} ${f(100000 / (t / 1000))} msg/s (${f(t)} ms)`); await p.disconnect();
}

// 6) Durabilidade: reiniciar o broker
L('\n== 6) Durabilidade em reinício do broker (docker restart lab-kafka)');
{
  const antes = await admin.fetchTopicOffsets('lab.pedidos'); const gAntes = await admin.fetchOffsets({ groupId: 'g-lag-' + sufixo, topics: ['lab.pedidos'] }); await admin.disconnect(); await prod.disconnect();
  sh('docker restart lab-kafka'); let a2; for (let i = 0; i < 90; i++) { try { a2 = kafka.admin(); await a2.connect(); await a2.fetchTopicOffsets('lab.pedidos'); break; } catch { await dorme(1000); } }
  const depois = await a2.fetchTopicOffsets('lab.pedidos'); const gDepois = await a2.fetchOffsets({ groupId: 'g-lag-' + sufixo, topics: ['lab.pedidos'] });
  L('  fim do log antes:', antes.map((o) => o.high).join('/'), '| depois do reinício:', depois.map((o) => o.high).join('/'));
  L('  offsets confirmados do grupo antes:', gAntes[0].partitions.map((p) => p.offset).join('/'), '| depois:', gDepois[0].partitions.map((p) => p.offset).join('/'));
  for (const t of ['lab.pedidos', 'lab.dup', 'lab.perf']) await a2.deleteTopics({ topics: [t] }).catch(() => {}); await a2.disconnect();
}
process.exit(0);
