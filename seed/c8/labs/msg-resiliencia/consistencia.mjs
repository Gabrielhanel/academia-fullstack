// C8.5 — Consistência eventual com Kafka real (lab-kafka): eventos da mesma entidade em partições diferentes chegam fora de ordem. Consumidor ingênuo x com guarda de versão x com chave.
import { kafkajs, dorme } from '../brokers/_dep.mjs';
const { Kafka, logLevel } = kafkajs();
const kafka = new Kafka({ clientId: 'lab', brokers: ['127.0.0.1:29092'], logLevel: logLevel.NOTHING });
const admin = kafka.admin(); await admin.connect(); const prod = kafka.producer(); await prod.connect();
const L = (...a) => console.log(...a);
const sufixo = Date.now().toString(36);
const ENT = 500, VERSOES = 5, TOTAL = ENT * VERSOES * 2;   // cada evento é publicado DUAS vezes (duplicata)
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

L(`== ${ENT} entidades × ${VERSOES} versões, cada evento publicado 2 vezes (${TOTAL} mensagens), tópico de 3 partições, 3 consumidores com atraso aleatório de 0 a 3 ms por mensagem`);
for (const [nome, comChave, guarda, lotePorEntidade] of [['A) sem chave + aplicar o que chegar (último a chegar vence)', false, false], ['B) sem chave + guarda de versão (só aplica se a versão for maior)', false, true], ['C) chave = entidade + aplicar o que chegar', true, false], ['D) chave = entidade + guarda de versão', true, true], ['E) chave = entidade + um send ordenado por entidade (sem concorrência entre envios da mesma chave) + aplicar o que chegar', true, false, true]]) {
  const T = 'lab.cons.' + nome[0].toLowerCase(); try { await admin.deleteTopics({ topics: [T] }); await dorme(600); } catch {} await admin.createTopics({ topics: [{ topic: T, numPartitions: 3, replicationFactor: 1 }], waitForLeaders: true });
  const estado = new Map(); let aplicacoes = 0, regressoes = 0, processadas = 0, descartadas = 0; let fim; const pronto = new Promise((r) => (fim = r));
  const cs = []; for (let i = 0; i < 3; i++) { const r = prng(1000 + i); const c = kafka.consumer({ groupId: 'g-' + T + '-' + sufixo, maxWaitTimeInMs: 50 }); await c.connect(); await c.subscribe({ topic: T, fromBeginning: true });
    c.run({ eachMessage: async ({ message }) => { await dorme(r() * 3); const { e, v } = JSON.parse(message.value); const atual = estado.get(e) || 0;
      if (guarda && v <= atual) descartadas++; else { if (v < atual) regressoes++; estado.set(e, v); aplicacoes++; } if (++processadas === TOTAL) fim(); } }); cs.push(c); }
  await dorme(4000);   // entrada dos consumidores no grupo
  const r = prng(7); const todas = []; for (let e = 0; e < ENT; e++) for (let v = 1; v <= VERSOES; v++) for (let d = 0; d < 2; d++) todas.push({ e, v });   // versões da mesma entidade publicadas em seguida
  if (lotePorEntidade) { for (let e = 0; e < ENT; e += 50) await Promise.all(Array.from({ length: Math.min(50, ENT - e) }, (_, j) => prod.send({ topic: T, messages: todas.filter((m) => m.e === e + j).map((m) => ({ key: 'e' + m.e, value: JSON.stringify(m) })) }))); }
  else for (let i = 0; i < todas.length; i += 50) await Promise.all(todas.slice(i, i + 50).map((m) => prod.send({ topic: T, messages: [{ key: comChave ? 'e' + m.e : null, value: JSON.stringify(m) }] })));
  await Promise.race([pronto, dorme(60000)]);
  const erradas = [...Array(ENT).keys()].filter((e) => estado.get(e) !== VERSOES).length;
  L(`  ${nome}\n    processadas ${processadas}/${TOTAL} · aplicadas ${aplicacoes} · descartadas pela guarda ${descartadas} · regressões de versão aplicadas ${regressoes} · entidades com estado final ERRADO: ${erradas} de ${ENT}`);
  for (const c of cs) await c.disconnect(); await admin.deleteTopics({ topics: [T] }).catch(() => {}); void r;
}
await prod.disconnect(); await admin.disconnect(); process.exit(0);
