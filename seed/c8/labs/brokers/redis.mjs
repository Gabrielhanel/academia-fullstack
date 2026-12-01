// C8.4 — Redis 8 real (contêiner lab-redis, 127.0.0.1:26379): Pub/Sub x Streams, grupos de consumidores, mensagens pendentes, reivindicação, corte e durabilidade.
// Cliente RESP mínimo em _resp.mjs (node:net, sem dependências).
import { ms, dorme, sh } from './_dep.mjs';
const L = (...a) => console.log(...a);
const f = (n, d = 0) => n.toFixed(d);

import { conectar } from './_resp.mjs';
const c = await conectar();
await c.cmd('FLUSHDB');
L('versão do servidor:', (await c.cmd('INFO', 'server')).match(/redis_version:(\S+)/)[1]);

// 1) Pub/Sub: entrega "no máximo uma vez, só para quem está ouvindo"
L('\n== 1) Pub/Sub: 1.000 mensagens publicadas, assinante conectado x desconectado');
{
  const sub = await conectar(); let recebidas = 0; sub.onPush(() => recebidas++); sub.cmd('SUBSCRIBE', 'lab.eventos').catch(() => {}); await dorme(200);
  let receptores = 0; for (let i = 0; i < 1000; i++) receptores += await c.cmd('PUBLISH', 'lab.eventos', 'm' + i); await dorme(300);
  L(`  com o assinante ouvindo: recebeu ${recebidas} de 1000 (PUBLISH informou ${receptores} receptores no total)`);
  sub.fechar(); await dorme(200);
  let r2 = 0; for (let i = 0; i < 1000; i++) r2 += await c.cmd('PUBLISH', 'lab.eventos', 'n' + i);
  const sub2 = await conectar(); let rec2 = 0; sub2.onPush(() => rec2++); sub2.cmd('SUBSCRIBE', 'lab.eventos').catch(() => {}); await dorme(300);
  L(`  com o assinante desconectado durante a publicação: PUBLISH informou ${r2} receptores; ao reconectar, recebeu ${rec2} das 1000 (mensagens perdidas: 1000)`); sub2.fechar();
}

// 2) Streams: log com grupo de consumidores
L('\n== 2) Streams: 100.000 XADD em pipeline, grupo de consumidores, pendentes e reivindicação');
{
  const t0 = process.hrtime.bigint(); const lote = 5000;
  for (let i = 0; i < 100000; i += lote) await c.pipeline(Array.from({ length: lote }, (_, j) => ['XADD', 'lab.fluxo', '*', 'id', i + j, 'v', 'x'.repeat(100)]));
  const t = ms(t0); L(`  XADD em pipeline de ${lote}: ${f(100000 / (t / 1000))} msg/s (${f(t)} ms); XLEN = ${await c.cmd('XLEN', 'lab.fluxo')}`);
  const t1 = process.hrtime.bigint(); const um = 2000; for (let i = 0; i < um; i++) await c.cmd('XADD', 'lab.um', '*', 'id', i); const tu = ms(t1);
  L(`  XADD um por vez (ida e volta a cada comando, 2.000 mensagens): ${f(um / (tu / 1000))} msg/s`);
  await c.cmd('XGROUP', 'CREATE', 'lab.fluxo', 'g1', '0');
  const lidasA = []; const r = await c.cmd('XREADGROUP', 'GROUP', 'g1', 'A', 'COUNT', '50', 'STREAMS', 'lab.fluxo', '>');
  for (const [id] of r[0][1]) lidasA.push(id);
  for (const id of lidasA.slice(0, 20)) await c.cmd('XACK', 'lab.fluxo', 'g1', id);
  const pend = await c.cmd('XPENDING', 'lab.fluxo', 'g1');
  L(`  consumidor A leu 50 mensagens, confirmou (XACK) 20 e "caiu"; XPENDING: ${pend[0]} pendentes (A=${pend[3].find((x) => x[0] === 'A')[1]})`);
  await dorme(300);
  const rec = await c.cmd('XAUTOCLAIM', 'lab.fluxo', 'g1', 'B', '200', '0', 'COUNT', '100');
  L(`  XAUTOCLAIM (ociosas ≥ 200 ms) entregou ${rec[1].length} mensagens a B; contador de entregas da 1ª: ${(await c.cmd('XPENDING', 'lab.fluxo', 'g1', '-', '+', '1'))[0][3]}`);
  for (const [id] of rec[1]) await c.cmd('XACK', 'lab.fluxo', 'g1', id);
  L(`  após B confirmar: XPENDING = ${(await c.cmd('XPENDING', 'lab.fluxo', 'g1'))[0]}`);
  const r2 = await c.cmd('XREADGROUP', 'GROUP', 'g1', 'B', 'COUNT', '100000', 'STREAMS', 'lab.fluxo', '>'); const n2 = r2[0][1].length;
  L(`  B leu o restante (${n2} mensagens); total entregue ao grupo: ${50 + n2}`);
  const mem = await c.cmd('MEMORY', 'USAGE', 'lab.fluxo'); L(`  memória do stream com 100.000 entradas de ~110 B: ${f(mem / 1e6, 1)} MB (${f(mem / 100000)} B por entrada)`);
  await c.cmd('XTRIM', 'lab.fluxo', 'MAXLEN', '~', '10000'); const a1 = await c.cmd('XLEN', 'lab.fluxo');
  await c.cmd('XTRIM', 'lab.fluxo', 'MAXLEN', '~', '10000', 'LIMIT', '0'); const a2 = await c.cmd('XLEN', 'lab.fluxo');
  L(`  XTRIM MAXLEN ~ 10000 numa chamada: XLEN = ${a1} (o corte aproximado remove no máximo um número limitado de nós por chamada); com LIMIT 0: XLEN = ${a2}`);
}

// 3) Durabilidade: reinício limpo e queda abrupta
L('\n== 3) Durabilidade (contêiner lab-redis com a configuração padrão: snapshots RDB, sem AOF)');
{
  L('  save =', JSON.stringify((await c.cmd('CONFIG', 'GET', 'save'))[1]), '| appendonly =', (await c.cmd('CONFIG', 'GET', 'appendonly'))[1]);
  await c.cmd('DEL', 'lab.fluxo'); await c.cmd('DEL', 'lab.um'); await c.pipeline(Array.from({ length: 1000 }, (_, i) => ['XADD', 'lab.dur', '*', 'i', i])); const antes = await c.cmd('XLEN', 'lab.dur');
  c.fechar(); sh('docker restart lab-redis'); await dorme(1500);
  let c2 = await conectar(); const depoisRestart = await c2.cmd('XLEN', 'lab.dur');
  L(`  XLEN antes ${antes} | depois de docker restart (desligamento limpo grava um RDB): ${depoisRestart}`);
  await c2.pipeline(Array.from({ length: 500 }, (_, i) => ['XADD', 'lab.dur', '*', 'novo', i])); const antesKill = await c2.cmd('XLEN', 'lab.dur'); c2.fechar();
  sh('docker kill lab-redis'); sh('docker start lab-redis'); await dorme(1500);
  c2 = await conectar(); const depoisKill = await c2.cmd('XLEN', 'lab.dur');
  L(`  +500 mensagens (XLEN ${antesKill}) e queda abrupta (docker kill): XLEN após reiniciar = ${depoisKill} (perdeu ${antesKill - depoisKill})`);
  await c2.cmd('DEL', 'lab.dur'); c2.fechar();
}
process.exit(0);
