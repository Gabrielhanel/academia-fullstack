// C8.5 — Kafka real (lab-kafka): consumidor que chama uma dependência HTTP que cai por 3 s. A) retentativas imediatas + dead letter x B) circuit breaker + pausa do consumo.
import http from 'node:http';
import { kafkajs, ms, dorme } from '../brokers/_dep.mjs';
import { CircuitBreaker } from '../resiliencia/breaker.mjs';
const { Kafka, logLevel } = kafkajs();
const kafka = new Kafka({ clientId: 'lab', brokers: ['127.0.0.1:29092'], logLevel: logLevel.NOTHING });
const admin = kafka.admin(); await admin.connect(); const prod = kafka.producer(); await prod.connect();
const L = (...a) => console.log(...a);
const sufixo = Date.now().toString(36);
const TOTAL = 3000, QUEDA = [500, 3500];   // dependência indisponível entre 0,5 s e 3,5 s depois do início do consumo

// dependência: responde em ~1 ms; durante a queda devolve 503 imediatamente
let inicio = 0;   // instante da primeira mensagem processada (a entrada no grupo leva alguns segundos)
const chamadas = { total: 0, durante: 0 }; const sucessos = new Map();
const srv = http.createServer((req, res) => { chamadas.total++; const t = Date.now() - inicio; const fora = inicio > 0 && t >= QUEDA[0] && t < QUEDA[1];
  if (fora) { chamadas.durante++; res.statusCode = 503; return res.end('indisponivel'); }
  let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { const id = JSON.parse(b).id; sucessos.set(id, (sucessos.get(id) || 0) + 1); res.end('ok'); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const porta = srv.address().port;
const chamar = async (id) => { const r = await fetch(`http://127.0.0.1:${porta}/`, { method: 'POST', body: JSON.stringify({ id }) }); if (!r.ok) throw new Error('http ' + r.status); await r.text(); };

for (const estrategia of ['A) 3 tentativas imediatas e, se falhar, tópico de dead letter', 'B) circuit breaker + pausar o consumo e retomar depois']) {
  const id = estrategia[0].toLowerCase(); const T = 'lab.br' + id, DLT = T + '.dlt';
  for (const t of [T, DLT]) { try { await admin.deleteTopics({ topics: [t] }); await dorme(600); } catch {} await admin.createTopics({ topics: [{ topic: t, numPartitions: 1, replicationFactor: 1 }], waitForLeaders: true }); }
  for (let i = 0; i < TOTAL; i += 500) await prod.send({ topic: T, messages: Array.from({ length: 500 }, (_, j) => ({ key: 'k', value: String(i + j) })) });
  sucessos.clear(); chamadas.total = 0; chamadas.durante = 0; let dlt = 0, pausas = 0, rejeitadasBreaker = 0, feito = 0, maxLag = 0; let fim = null;
  const breaker = new CircuitBreaker({ limiteFalhas: 5, aberturaMs: 500 });
  const c = kafka.consumer({ groupId: 'g-' + T + '-' + sufixo, sessionTimeout: 30000, maxWaitTimeInMs: 100 }); await c.connect(); await c.subscribe({ topic: T, fromBeginning: true });
  inicio = 0;
  const monitor = setInterval(async () => { try { const fimLog = await admin.fetchTopicOffsets(T); const com = await admin.fetchOffsets({ groupId: 'g-' + T + '-' + sufixo, topics: [T] }); const lag = Number(fimLog[0].high) - Number(com[0].partitions[0].offset); if (lag > maxLag && inicio > 0 && Date.now() - inicio > 300) maxLag = lag; } catch {} }, 250);
  await c.run({ eachMessage: async ({ topic, partition, message }) => {
    if (!inicio) inicio = Date.now(); const idm = Number(message.value);
    if (id === 'a') {
      for (let t = 0; t < 3; t++) { try { await chamar(idm); feito++; break; } catch { if (t === 2) { await prod.send({ topic: DLT, messages: [{ key: 'k', value: message.value }] }); dlt++; feito++; } else await dorme(20); } }
    } else {
      try { await breaker.executar(() => chamar(idm)); feito++; }
      catch (e) { if (e.message === 'circuito aberto') rejeitadasBreaker++; pausas++; c.seek({ topic, partition, offset: message.offset }); c.pause([{ topic, partitions: [partition] }]); setTimeout(() => c.resume([{ topic, partitions: [partition] }]), 500); return; }   // volta ao offset da mensagem, pausa e retoma depois
    }
    if (feito === TOTAL && !fim) fim = Date.now() - inicio;
  } });
  for (let w = 0; w < 200 && feito < TOTAL; w++) await dorme(100);
  clearInterval(monitor);
  const unicos = sucessos.size, dups = [...sucessos.values()].filter((v) => v > 1).length;
  L(`${estrategia}\n  concluídas ${feito}/${TOTAL} em ${fim ?? '?'} ms · chamadas à dependência: ${chamadas.total} (durante a queda de 3 s: ${chamadas.durante}) · aplicadas com sucesso: ${unicos} (duplicadas: ${dups}) · enviadas ao dead letter: ${dlt} · pausas do consumo: ${pausas} (rejeitadas pelo breaker sem chamar: ${rejeitadasBreaker}) · lag máximo observado: ${maxLag}`);
  await c.disconnect();
}
for (const t of ['lab.bra', 'lab.bra.dlt', 'lab.brb', 'lab.brb.dlt']) await admin.deleteTopics({ topics: [t] }).catch(() => {});
srv.close(); await prod.disconnect(); await admin.disconnect(); process.exit(0);
