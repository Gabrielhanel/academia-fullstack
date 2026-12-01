// Laboratório C8.2 (parte 1): o problema da escrita dupla e o padrão outbox. node:sqlite em memória; falhas injetadas determinísticas.
import { DatabaseSync } from 'node:sqlite';
const prng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const N = 2000, P_FALHA = 0.1;
const sorteio = (semente) => { const r = prng(semente); return Array.from({ length: N }, () => r() < P_FALHA); };
const novoDb = () => { const d = new DatabaseSync(':memory:'); d.exec('create table pedidos(id integer primary key, total integer); create table outbox(id integer primary key autoincrement, pedido_id integer, enviado integer default 0); create table inbox(evento_id integer primary key);'); return d; };
const contar = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());

console.log(`== Escrita dupla: ${N} pedidos; em cada um, uma falha com 10% de chance no ponto indicado`);
// A) commit e depois publica; falha entre os dois → evento perdido
{ const db = novoDb(), f = sorteio(1), publicados = []; let salvos = 0;
  for (let i = 1; i <= N; i++) { db.prepare('insert into pedidos(id,total) values (?,?)').run(i, 100); salvos++; if (f[i - 1]) continue; publicados.push(i); }   // "caiu" depois do commit
  console.log(`A) commit → publicar: pedidos salvos ${salvos}, eventos publicados ${publicados.length} → eventos PERDIDOS = ${salvos - publicados.length}`); }
// B) publica e depois commit; falha entre os dois → evento fantasma
{ const db = novoDb(), f = sorteio(2), publicados = []; let salvos = 0;
  for (let i = 1; i <= N; i++) { publicados.push(i); if (f[i - 1]) continue; db.prepare('insert into pedidos(id,total) values (?,?)').run(i, 100); salvos++; }   // "caiu" antes do commit
  console.log(`B) publicar → commit: pedidos salvos ${salvos}, eventos publicados ${publicados.length} → eventos FANTASMA (sem pedido) = ${publicados.length - salvos}`); }
// C) outbox: pedido e evento na MESMA transação; um relay publica e marca como enviado
{ const db = novoDb(), fCommit = sorteio(3), fMarca = sorteio(4), canal = [];
  for (let i = 1; i <= N; i++) { db.exec('BEGIN'); db.prepare('insert into pedidos(id,total) values (?,?)').run(i, 100); db.prepare('insert into outbox(pedido_id) values (?)').run(i); if (fCommit[i - 1]) { db.exec('ROLLBACK'); continue; } db.exec('COMMIT'); }   // falha no meio: rollback desfaz os dois
  const salvos = db.prepare('select count(*) c from pedidos').get().c, naOutbox = db.prepare('select count(*) c from outbox').get().c;
  console.log(`C) outbox: pedidos salvos ${salvos}, linhas na outbox ${naOutbox} → inconsistência pedido x evento = ${Math.abs(salvos - naOutbox)} (rollback desfaz os dois)`);
  // relay: lê não enviados, publica, marca; falha ao marcar em 10% → será reenviado (pelo-menos-uma-vez)
  let ciclos = 0, k = 0;
  while (db.prepare('select count(*) c from outbox where enviado=0').get().c > 0 && ciclos++ < 50) {
    for (const r of db.prepare('select id, pedido_id from outbox where enviado=0 order by id').all()) { canal.push(r.pedido_id); if (fMarca[k++ % N]) continue; db.prepare('update outbox set enviado=1 where id=?').run(r.id); }
  }
  const dup = [...contar(canal).values()].filter((v) => v > 1).length;
  console.log(`   relay: ${canal.length} mensagens entregues para ${naOutbox} eventos (${dup} eventos entregues mais de uma vez; ${ciclos} ciclos) → entrega PELO MENOS UMA VEZ`);
  const semInbox = canal.length; let aplicados = 0; const inbox = new Set();
  for (const id of canal) { if (!inbox.has(id)) { inbox.add(id); aplicados++; } }
  console.log(`   consumidor sem idempotência aplicou ${semInbox} efeitos (${semInbox - naOutbox} duplicados); com inbox (ids já processados) aplicou ${aplicados} (= ${naOutbox} pedidos, 0 duplicados)`); }
