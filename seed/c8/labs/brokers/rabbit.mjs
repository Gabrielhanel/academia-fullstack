// C8.4 — RabbitMQ real (contêiner lab-rabbit, porta 25672): confirmações, prefetch, redelivery, roteamento, DLX e durabilidade.
import { amqp, ms, dorme, sh } from './_dep.mjs';
const URL = 'amqp://guest:guest@127.0.0.1:25672';
const conn = await amqp().connect(URL);
const f = (n, d = 0) => n.toFixed(d);
const corpo = Buffer.alloc(200, 'x');
const L = (...a) => console.log(...a);

// 1) Publicação: persistente x transiente, com confirmação por lote x por mensagem
L('== 1) Publicação de 20.000 mensagens de 200 B (fila durável)');
for (const [nome, persistente, modo] of [['transiente, sem confirmação', false, 'nenhum'], ['persistente, sem confirmação', true, 'nenhum'], ['persistente, confirmação no fim do lote', true, 'lote'], ['persistente, confirmação por mensagem (2.000 msgs)', true, 'cada']]) {
  const ch = modo === 'nenhum' ? await conn.createChannel() : await conn.createConfirmChannel();
  const q = 'lab.pub'; await ch.deleteQueue(q).catch(() => {}); await ch.assertQueue(q, { durable: true });
  const n = modo === 'cada' ? 2000 : 20000; const t0 = process.hrtime.bigint();
  if (modo === 'cada') { for (let i = 0; i < n; i++) await new Promise((res, rej) => ch.sendToQueue(q, corpo, { persistent: persistente }, (e) => (e ? rej(e) : res()))); }
  else { for (let i = 0; i < n; i++) ch.sendToQueue(q, corpo, { persistent: persistente }); if (modo === 'lote') await ch.waitForConfirms(); }
  const t = ms(t0); L(`  ${nome.padEnd(48)} ${f(n / (t / 1000))} msg/s (${f(t)} ms para ${n})`);
  await ch.deleteQueue(q); await ch.close();
}

// 2) Prefetch e distribuição justa: 2 consumidores (5 ms e 25 ms por mensagem), 2.000 mensagens
L('\n== 2) Prefetch com dois consumidores de velocidades diferentes (2.000 mensagens)');
for (const pf of [1, 10, 100, 0]) {
  const ch = await conn.createChannel(); const q = 'lab.pf'; await ch.deleteQueue(q).catch(() => {}); await ch.assertQueue(q, { durable: true });
  for (let i = 0; i < 2000; i++) ch.sendToQueue(q, corpo);
  await ch.waitForConfirms?.().catch(() => {});
  const c1 = await conn.createChannel(), c2 = await conn.createChannel();
  if (pf) { await c1.prefetch(pf); await c2.prefetch(pf); }
  const cont = [0, 0]; let feito = 0; const t0 = process.hrtime.bigint();
  await new Promise((res) => {
    const mk = (c, i, d) => { let cadeia = Promise.resolve(); c.consume(q, (m) => { cadeia = cadeia.then(async () => { await dorme(d); c.ack(m); cont[i]++; if (++feito === 2000) res(); }); }); }; // processamento serial por consumidor
    mk(c1, 0, 5); mk(c2, 1, 25);
  });
  L(`  prefetch ${String(pf || 'ilimitado').padEnd(9)} total ${f(ms(t0))} ms | rápido (5 ms) ${cont[0]} | lento (25 ms) ${cont[1]}`);
  await c1.close(); await c2.close(); await ch.deleteQueue(q); await ch.close();
}

// 3) Ack e redelivery: consumidor que cai antes do ack
L('\n== 3) Consumidor que cai antes do ack');
{
  const ch = await conn.createChannel(); const q = 'lab.red'; await ch.deleteQueue(q).catch(() => {}); await ch.assertQueue(q, { durable: true });
  for (let i = 0; i < 100; i++) ch.sendToQueue(q, Buffer.from(String(i)));
  const c2 = await amqp().connect(URL); const cc = await c2.createChannel(); await cc.prefetch(30);
  let recebidas = 0; await new Promise((res) => cc.consume(q, (m) => { recebidas++; if (recebidas < 10) cc.ack(m); if (recebidas === 30) res(); }, { noAck: false }));
  await c2.close().catch(() => {}); await dorme(300);
  const r = await ch.checkQueue(q);
  const rest = []; await new Promise((res) => { let n = 0; ch.consume(q, (m) => { if (!m) return; rest.push(m.fields.redelivered); ch.ack(m); if (++n === r.messageCount) res(); }); });
  L(`  100 mensagens; o consumidor (prefetch 30) deu ack em 9 e caiu com ${rest.filter(Boolean).length} em voo; a fila ficou com ${r.messageCount} (100 − 9) e as ${rest.filter(Boolean).length} em voo voltaram com redelivered=true`);
  await ch.deleteQueue(q).catch(() => {}); await ch.close();
}

// 4) Roteamento: topic, fanout, direct
L('\n== 4) Roteamento');
{
  const ch = await conn.createChannel();
  await ch.deleteExchange('lab.topic').catch(() => {}); await ch.assertExchange('lab.topic', 'topic', { durable: false });
  const filas = { 'todos-pedidos': 'pedido.#', 'pagos': 'pedido.pago', 'eu-sao-paulo': '*.*.sp' };
  for (const [q, b] of Object.entries(filas)) { await ch.deleteQueue(q).catch(() => {}); await ch.assertQueue(q, { durable: true }); await ch.bindQueue(q, 'lab.topic', b); }
  for (const k of ['pedido.criado', 'pedido.pago', 'pedido.pago.sp', 'pagamento.estornado.sp', 'estoque.baixo']) ch.publish('lab.topic', k, Buffer.from(k));
  await dorme(200); const cont = {}; for (const q of Object.keys(filas)) cont[q] = (await ch.checkQueue(q)).messageCount;
  L('  chaves publicadas: pedido.criado, pedido.pago, pedido.pago.sp, pagamento.estornado.sp, estoque.baixo');
  L('  topic: pedido.# →', cont['todos-pedidos'], '| pedido.pago →', cont['pagos'], '| *.*.sp →', cont['eu-sao-paulo']);
  ch.publish('lab.topic', 'chave.sem.fila.x', Buffer.from('x'), {}); // sem binding: descartada
  await ch.deleteExchange('lab.topic'); for (const q of Object.keys(filas)) await ch.deleteQueue(q);
  await ch.assertExchange('lab.fan', 'fanout', { durable: false });
  for (const q of ['a', 'b', 'c']) { await ch.assertQueue('lab.' + q, { durable: true }); await ch.bindQueue('lab.' + q, 'lab.fan', ''); }
  for (let i = 0; i < 10; i++) ch.publish('lab.fan', '', Buffer.from(String(i)));
  await dorme(200); L('  fanout: 10 mensagens →', (await Promise.all(['a', 'b', 'c'].map((q) => ch.checkQueue('lab.' + q)))).map((x) => x.messageCount).join(' / '), 'mensagens por fila');
  await ch.deleteExchange('lab.fan'); for (const q of ['a', 'b', 'c']) await ch.deleteQueue('lab.' + q); await ch.close();
}

// 5) Dead-letter exchange e TTL
L('\n== 5) Dead-letter exchange (rejeição sem requeue e TTL)');
{
  const ch = await conn.createChannel();
  await ch.deleteQueue('lab.principal').catch(() => {}); await ch.deleteQueue('lab.dlq').catch(() => {}); await ch.deleteExchange('lab.dlx').catch(() => {});
  await ch.assertExchange('lab.dlx', 'fanout', { durable: true }); await ch.assertQueue('lab.dlq', { durable: true }); await ch.bindQueue('lab.dlq', 'lab.dlx', '');
  await ch.assertQueue('lab.principal', { durable: true, arguments: { 'x-dead-letter-exchange': 'lab.dlx', 'x-message-ttl': 400 } });
  for (let i = 0; i < 5; i++) ch.sendToQueue('lab.principal', Buffer.from('rej' + i));
  const tag = (await ch.consume('lab.principal', (m) => { if (m) ch.nack(m, false, false); })).consumerTag;   // rejeita sem requeue
  await dorme(300); await ch.cancel(tag);
  const aposRej = (await ch.checkQueue('lab.dlq')).messageCount;
  for (let i = 0; i < 10; i++) ch.sendToQueue('lab.principal', Buffer.from('ttl' + i));                       // sem consumidor: expiram por TTL
  await dorme(900);
  const d = await ch.checkQueue('lab.dlq'); const p = await ch.checkQueue('lab.principal');
  const motivos = []; await new Promise((res) => { let n = 0; ch.consume('lab.dlq', (m) => { if (!m) return; motivos.push(m.properties.headers['x-death'][0].reason); ch.ack(m); if (++n === d.messageCount) res(); }); });
  const cont = motivos.reduce((o, x) => ((o[x] = (o[x] || 0) + 1), o), {});
  L(`  5 mensagens rejeitadas (nack sem requeue) → DLQ ${aposRej}; mais 10 sem consumidor com TTL de 400 ms → DLQ ${d.messageCount}, principal ${p.messageCount}; motivos em x-death: ${JSON.stringify(cont)}`);
  await ch.deleteQueue('lab.principal'); await ch.deleteQueue('lab.dlq'); await ch.deleteExchange('lab.dlx'); await ch.close();
}

// Achado: o RabbitMQ 4.x recusa filas não duráveis e não exclusivas (transient_nonexcl_queues descontinuado): todas as filas abaixo são duráveis.
// 6) Durabilidade: reiniciar o broker
L('\n== 6) Durabilidade em reinício do broker (docker restart lab-rabbit)');
{
  const ch = await conn.createConfirmChannel();
  for (const q of ['lab.dur', 'lab.durtrans']) await ch.deleteQueue(q).catch(() => {});
  await ch.assertQueue('lab.dur', { durable: true }); await ch.assertQueue('lab.durtrans', { durable: true });
  for (let i = 0; i < 1000; i++) { ch.sendToQueue('lab.dur', corpo, { persistent: true }); ch.sendToQueue('lab.durtrans', corpo, { persistent: false }); }
  await ch.waitForConfirms(); await conn.close().catch(() => {});
  sh('docker restart lab-rabbit'); 
  let c3; for (let i = 0; i < 60; i++) { try { c3 = await amqp().connect(URL); break; } catch { await dorme(1000); } }
  const ch3 = await c3.createChannel(); const r = {};
  for (const q of ['lab.dur', 'lab.durtrans']) r[q] = await ch3.checkQueue(q).then((x) => x.messageCount).catch(() => 'fila inexistente');
  L('  fila durável + mensagens persistentes:', r['lab.dur'], '| fila durável + mensagens NÃO persistentes:', r['lab.durtrans']);
  for (const q of ['lab.dur', 'lab.durtrans']) await ch3.deleteQueue(q).catch(() => {}); await c3.close();
}
process.exit(0);
