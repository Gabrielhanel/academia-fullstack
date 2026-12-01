// C8.5 — Kafka real (lab-kafka): bloqueio por mensagem venenosa (head-of-line), tópico de dead letter e retentativas sem bloquear x ordem por chave.
import { kafkajs, ms, dorme } from '../brokers/_dep.mjs';
const { Kafka, logLevel } = kafkajs();
const kafka = new Kafka({ clientId: 'lab', brokers: ['127.0.0.1:29092'], logLevel: logLevel.NOTHING });
const admin = kafka.admin(); await admin.connect();
const prod = kafka.producer(); await prod.connect();
const L = (...a) => console.log(...a);
const sufixo = Date.now().toString(36);
const novoTopico = async (t, p = 1) => { try { await admin.deleteTopics({ topics: [t] }); await dorme(600); } catch {} await admin.createTopics({ topics: [{ topic: t, numPartitions: p, replicationFactor: 1 }], waitForLeaders: true }); };
const consumidor = async (topic, fn, extra = {}) => { const c = kafka.consumer({ groupId: 'g-' + topic + '-' + sufixo }); await c.connect(); await c.subscribe({ topic, fromBeginning: true }); await c.run({ autoCommit: true, ...extra, eachMessage: fn }); return c; };

// K1) Mensagem venenosa no meio de uma partição
L('== K1) Mensagem venenosa (offset 500) numa partição com 1.000 mensagens');
{
  for (const modo of ['repetir no lugar (sem limite)', 'limitar a 3 tentativas e enviar ao tópico de dead letter']) {
    const T = 'lab.hol.' + (modo.startsWith('repetir') ? 'a' : 'b'), DLT = T + '.dlt';
    await novoTopico(T); await novoTopico(DLT);
    await prod.send({ topic: T, messages: Array.from({ length: 1000 }, (_, i) => ({ key: 'k', value: String(i) })) });
    let processadas = 0; let tentativasVenenosa = 0; let parar = false; const t0 = process.hrtime.bigint(); let fimMs = null;
    const c = await consumidor(T, async ({ message }) => {
      const i = Number(message.value);
      if (i === 500) {
        for (;;) { if (parar) return; tentativasVenenosa++; if (modo.startsWith('repetir')) { await dorme(10); continue; } if (tentativasVenenosa >= 3) { await prod.send({ topic: DLT, messages: [{ key: 'k', value: message.value, headers: { motivo: 'esgotou', tentativas: String(tentativasVenenosa) } }] }); return; } await dorme(10); }
      }
      processadas++; if (processadas === 999) fimMs = ms(t0);
    });
    await dorme(3000); const offs = await admin.fetchTopicOffsets(DLT);
    L(`  ${modo}: processadas em 3 s = ${processadas} de 999 · tentativas na venenosa = ${tentativasVenenosa} · tempo até as 999 = ${fimMs ? fimMs.toFixed(0) + ' ms' : 'nunca (partição bloqueada)'} · mensagens no DLT = ${offs[0].high}`);
    parar = true; await c.disconnect();
  }
}

// K2) Retentativa sem bloquear x ordem por chave (200 chaves × 3 eventos; 40 chaves falham no evento 1 na 1ª tentativa)
L('\n== K2) Retentativa e ordem por chave (200 chaves, eventos 1, 2, 3; em 40 chaves o evento 1 falha na 1ª tentativa; atraso de retentativa 100 ms)');
for (const estrategia of ['A) bloquear e repetir no lugar', 'B) enviar ao tópico de retentativa e seguir', 'C) B + estacionar a chave enquanto houver evento dela em retentativa']) {
  const id = estrategia[0].toLowerCase(); const M = `lab.k2${id}.main`, RT = `lab.k2${id}.retry`; await novoTopico(M); await novoTopico(RT);
  const mensagens = []; for (let s = 1; s <= 3; s++) for (let k = 0; k < 200; k++) mensagens.push({ key: 'k' + k, value: JSON.stringify({ k, s }) });
  const ordem = new Map(); const falha = (k, s, tent) => s === 1 && k % 5 === 0 && tent === 0;
  const registra = (k, s) => { (ordem.get(k) || ordem.set(k, []).get(k)).push(s); };
  const estacionadas = new Map(); let processadas = 0; const t0 = process.hrtime.bigint(); let fim = null;
  const marca = () => { if (++processadas === 600) fim = ms(t0); };
  const cMain = await consumidor(M, async ({ message }) => {
    const { k, s } = JSON.parse(message.value);
    if (id === 'c' && estacionadas.get(k) > 0) { estacionadas.set(k, estacionadas.get(k) + 1); await prod.send({ topic: RT, messages: [{ key: 'k' + k, value: message.value, headers: { tent: '0', quando: String(Date.now() + 100) } }] }); return; }
    if (falha(k, s, 0)) {
      if (id === 'a') { await dorme(100); registra(k, s); marca(); return; }
      if (id === 'c') estacionadas.set(k, 1);
      await prod.send({ topic: RT, messages: [{ key: 'k' + k, value: message.value, headers: { tent: '1', quando: String(Date.now() + 100) } }] }); return;
    }
    registra(k, s); marca();
  });
  const cRetry = id === 'a' ? null : await consumidor(RT, async ({ message }) => {
    const { k, s } = JSON.parse(message.value); const espera = Number(message.headers.quando.toString()) - Date.now(); if (espera > 0) await dorme(espera);
    registra(k, s); marca(); if (id === 'c') estacionadas.set(k, estacionadas.get(k) - 1);
  });
  const t1 = process.hrtime.bigint(); for (let i = 0; i < mensagens.length; i += 200) await prod.send({ topic: M, messages: mensagens.slice(i, i + 200) });
  for (let w = 0; w < 100 && processadas < 600; w++) await dorme(100);
  const fora = [...ordem.values()].filter((o) => o.join(',') !== '1,2,3').length;
  L(`  ${estrategia.padEnd(70)} concluídas ${processadas}/600 em ${fim ? fim.toFixed(0) : '?'} ms · chaves fora de ordem: ${fora} de 200`);
  await cMain.disconnect(); if (cRetry) await cRetry.disconnect(); void t1;
}
for (const t of ['lab.hol.a', 'lab.hol.a.dlt', 'lab.hol.b', 'lab.hol.b.dlt', ...['a', 'b', 'c'].flatMap((x) => [`lab.k2${x}.main`, `lab.k2${x}.retry`])]) await admin.deleteTopics({ topics: [t] }).catch(() => {});
await prod.disconnect(); await admin.disconnect(); process.exit(0);
