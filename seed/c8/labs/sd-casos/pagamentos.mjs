// C8.9 — Pagamentos com PostgreSQL 17 real (lab-pg): corrida de saques, bloqueio e atualização condicional, deadlock em transferências cruzadas, idempotência e razão de partidas dobradas (reconciliação).
import { pg } from '../brokers/_dep.mjs';
const { Pool } = pg(); const L = (...a) => console.log(...a);
const pool = new Pool({ host: '127.0.0.1', port: 25432, user: 'lab', password: 'lab', database: 'lab', max: 40 });
const q = (t, p) => pool.query(t, p);
await q('drop table if exists lancamentos, idem, contas cascade');
await q('create table contas(id int primary key, saldo bigint not null check (saldo >= 0))');
await q('create table lancamentos(id bigserial primary key, transferencia text not null, conta int not null references contas(id), valor bigint not null)');
await q('create table idem(chave text primary key, transferencia text not null)');
const reset = async (saldos) => { await q('truncate lancamentos, idem'); await q('delete from contas'); for (const [id, s] of Object.entries(saldos)) await q('insert into contas values ($1, $2)', [Number(id), s]); };

L('== 1) Corrida de saques: conta com 1.000; 200 saques simultâneos de 10 (só 100 devem ser aprovados); restrição check(saldo >= 0) no banco');
for (const [nome, saque] of [
  ['ler, comparar e gravar (leitura-e-escrita)', async (c) => { const s = Number((await c.query('select saldo from contas where id = 1')).rows[0].saldo); if (s < 10) return false; await c.query('update contas set saldo = $1 where id = 1', [s - 10]); return true; }],
  ['UPDATE condicional atômico (saldo - 10 where saldo >= 10)', async (c) => (await c.query('update contas set saldo = saldo - 10 where id = 1 and saldo >= 10')).rowCount === 1],
  ['transação com SELECT ... FOR UPDATE', async (c) => { await c.query('begin'); const s = Number((await c.query('select saldo from contas where id = 1 for update')).rows[0].saldo); if (s < 10) { await c.query('rollback'); return false; } await c.query('update contas set saldo = saldo - 10 where id = 1'); await c.query('commit'); return true; }]]) {
  await reset({ 1: 1000 }); let aprov = 0, erros = 0;
  await Promise.all(Array.from({ length: 200 }, async () => { const c = await pool.connect(); try { if (await saque(c)) aprov++; } catch { erros++; try { await c.query('rollback'); } catch {} } finally { c.release(); } }));
  const fim = Number((await q('select saldo from contas where id = 1')).rows[0].saldo);
  L(`  ${nome.padEnd(58)} aprovados ${String(aprov).padStart(3)} (esperado 100) · saldo final ${String(fim).padStart(4)} (esperado 0) · saldo esperado pelos aprovados ${1000 - aprov * 10} · erros ${erros}`);
}

L('\n== 2) Transferências cruzadas (A→B e B→A simultâneas), 200 de cada, com bloqueio de linha: ordem arbitrária x ordem por id');
const transfere = async (de, para, v, ordenado) => { const c = await pool.connect(); try { await c.query('begin'); const ids = ordenado ? [de, para].sort((a, b) => a - b) : [de, para]; for (const id of ids) await c.query('select 1 from contas where id = $1 for update', [id]); await c.query('select pg_sleep(0.002)'); await c.query('update contas set saldo = saldo - $2 where id = $1 and saldo >= $2', [de, v]); await c.query('update contas set saldo = saldo + $2 where id = $1', [para, v]); await c.query('commit'); return 'ok'; } catch (e) { try { await c.query('rollback'); } catch {} return e.code === '40P01' ? 'deadlock' : 'erro ' + e.code; } finally { c.release(); } };
for (const [nome, ord] of [['bloqueia na ordem de/para (cada transferência numa ordem)', false], ['bloqueia sempre em ordem crescente de id', true]]) {
  await reset({ 1: 100000, 2: 100000 }); const t0 = Date.now(); const r = await Promise.all(Array.from({ length: 400 }, (_, i) => (i % 2 ? transfere(1, 2, 5, ord) : transfere(2, 1, 5, ord))));
  const c = r.reduce((o, x) => ((o[x] = (o[x] || 0) + 1), o), {}); const tot = (await q('select sum(saldo) s from contas')).rows[0].s;
  L(`  ${nome.padEnd(60)} resultados ${JSON.stringify(c)} · soma dos saldos ${tot} (deve ser 200000) · ${Date.now() - t0} ms`);
}

L('\n== 3) Idempotência e razão de partidas dobradas: 300 requisições de transferência com 100 chaves distintas (duplicatas simultâneas), valor 7 cada, contas 1 → 2');
await reset({ 1: 100000, 2: 0 });
const aplicar = async (chave) => { const c = await pool.connect(); try { await c.query('begin'); const t = 'T-' + chave; const ins = await c.query('insert into idem(chave, transferencia) values ($1, $2) on conflict do nothing returning chave', [chave, t]);
  if (ins.rowCount === 0) { await c.query('rollback'); return 'repetida'; }
  await c.query('update contas set saldo = saldo - 7 where id = 1 and saldo >= 7'); await c.query('update contas set saldo = saldo + 7 where id = 2');
  await c.query('insert into lancamentos(transferencia, conta, valor) values ($1, 1, -7), ($1, 2, 7)', [t]); await c.query('commit'); return 'aplicada'; } catch (e) { try { await c.query('rollback'); } catch {} return 'erro ' + e.code; } finally { c.release(); } };
const rs = await Promise.all(Array.from({ length: 300 }, (_, i) => aplicar('k' + (i % 100))));
const cont = rs.reduce((o, x) => ((o[x] = (o[x] || 0) + 1), o), {});
const saldos = (await q('select id, saldo from contas order by id')).rows.map((x) => Number(x.saldo)); const soma = (await q('select coalesce(sum(valor), 0) s from lancamentos')).rows[0].s;
const diverg = (await q('select count(*) n from contas c where c.saldo - 100000 * (c.id = 1)::int <> coalesce((select sum(valor) from lancamentos l where l.conta = c.id), 0)')).rows[0].n;
L(`  resultados ${JSON.stringify(cont)} · saldos ${saldos.join(' / ')} (esperado 99.300 / 700) · soma dos lançamentos ${soma} (deve ser 0) · contas divergentes na reconciliação ${diverg}`);
await pool.end(); process.exit(0);
