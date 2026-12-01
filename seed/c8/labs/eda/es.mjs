// Laboratório C8.2 (parte 2): Event Sourcing e CQRS em node:sqlite (memória). Dados sintéticos; tempos de uma máquina sob carga.
import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
const mediana = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const db = new DatabaseSync(':memory:');
db.exec(`create table eventos(g integer primary key autoincrement, stream text, versao integer, tipo text, dados text, ts integer, unique(stream, versao));
 create table snapshots(stream text primary key, versao integer, estado text);
 create table saldos(stream text primary key, saldo integer, versao integer);`);
const versaoAtual = (s) => db.prepare('select coalesce(max(versao),0) v from eventos where stream=?').get(s).v;
export function anexar(stream, esperada, eventos) {
  if (versaoAtual(stream) !== esperada) throw new Error('conflito de versão');
  const ins = db.prepare('insert into eventos(stream,versao,tipo,dados,ts) values (?,?,?,?,?)'); let v = esperada;
  for (const e of eventos) ins.run(stream, ++v, e.tipo, JSON.stringify(e.dados), e.ts ?? v);
  return v;
}
// agregado Conta: estado = reduzir(eventos); decisão devolve eventos novos
const reduzir = (est, e) => (e.tipo === 'Aberta' ? { saldo: 0, aberta: true } : e.tipo === 'Depositado' ? { ...est, saldo: est.saldo + e.dados.valor } : e.tipo === 'Sacado' ? { ...est, saldo: est.saldo - e.dados.valor } : est);
const upcast = (e) => (e.tipo === 'Depositado' && e.dados.moeda === undefined ? { ...e, dados: { ...e.dados, moeda: 'BRL' } } : e);
const ler = (stream, de = 0, ate = Infinity) => db.prepare('select versao, tipo, dados, ts from eventos where stream=? and versao>? and versao<=? order by versao').all(stream, de, ate).map((r) => upcast({ versao: r.versao, tipo: r.tipo, dados: JSON.parse(r.dados), ts: r.ts }));
export function carregar(stream, ate = Infinity, usarSnapshot = false) {
  let est = { saldo: 0, aberta: false }, v = 0;
  if (usarSnapshot) { const s = db.prepare('select versao, estado from snapshots where stream=?').get(stream); if (s && s.versao <= ate) { est = JSON.parse(s.estado); v = s.versao; } }
  for (const e of ler(stream, v, ate)) { est = reduzir(est, e); v = e.versao; }
  return { estado: est, versao: v };
}
const sacar = (stream, valor) => { const { estado, versao } = carregar(stream); if (estado.saldo < valor) throw new Error('saldo insuficiente'); return anexar(stream, versao, [{ tipo: 'Sacado', dados: { valor } }]); };

console.log('== 1. Comportamento e consulta temporal');
anexar('c1', 0, [{ tipo: 'Aberta', dados: { titular: 'Ana' } }, { tipo: 'Depositado', dados: { valor: 500, moeda: 'BRL' } }]); sacar('c1', 200); anexar('c1', 3, [{ tipo: 'Depositado', dados: { valor: 100 } }]);
console.log('estado atual:', JSON.stringify(carregar('c1')), '| estado na versão 3:', JSON.stringify(carregar('c1', 3).estado), '| na versão 2:', JSON.stringify(carregar('c1', 2).estado));
try { sacar('c1', 99999); } catch (e) { console.log('saque acima do saldo:', e.message); }
console.log('upcasting: evento v1 gravado sem "moeda" é lido como', JSON.stringify(ler('c1', 3, 4)[0].dados), '(adicionado "BRL" na leitura; o evento armazenado não muda)');

console.log('\n== 2. Concorrência otimista (1.000 pares de escritores que leram a mesma versão)');
let conflitos = 0, sucessos = 0;
for (let i = 0; i < 1000; i++) { const s = 'cc' + i; anexar(s, 0, [{ tipo: 'Aberta', dados: {} }, { tipo: 'Depositado', dados: { valor: 100 } }]); const { versao } = carregar(s); for (const v of [10, 20]) { try { anexar(s, versao, [{ tipo: 'Depositado', dados: { valor: v } }]); sucessos++; } catch { conflitos++; } } }
console.log(`sucessos ${sucessos} | conflitos detectados ${conflitos} (um por par: o segundo escritor viu a versão desatualizada e deve reler e repetir)`);

console.log('\n== 3. Replay x snapshot (mediana de 5 execuções)');
for (const n of [1000, 10000, 100000]) {
  const s = 'big' + n; db.exec('BEGIN'); const ins = db.prepare('insert into eventos(stream,versao,tipo,dados,ts) values (?,?,?,?,?)'); ins.run(s, 1, 'Aberta', '{}', 1); for (let v = 2; v <= n; v++) ins.run(s, v, 'Depositado', '{"valor":1}', v); db.exec('COMMIT');
  const t1 = []; for (let k = 0; k < 5; k++) { const a = performance.now(); carregar(s); t1.push(performance.now() - a); }
  const snapV = n - 100; const est = carregar(s, snapV).estado; db.prepare('insert or replace into snapshots values (?,?,?)').run(s, snapV, JSON.stringify(est));
  const t2 = []; for (let k = 0; k < 5; k++) { const a = performance.now(); carregar(s, Infinity, true); t2.push(performance.now() - a); }
  const ok = JSON.stringify(carregar(s).estado) === JSON.stringify(carregar(s, Infinity, true).estado);
  console.log(`${String(n).padStart(6)} eventos: replay completo ${mediana(t1).toFixed(1)} ms | com snapshot (restante: 100 eventos) ${mediana(t2).toFixed(2)} ms | mesmo estado: ${ok} | saldo ${carregar(s).estado.saldo}`);
}

console.log('\n== 4. CQRS: modelo de leitura atualizado por um projetor assíncrono (1.000 comandos; o projetor processa a cada 5º comando)');
db.exec("delete from saldos"); const ult = { g: db.prepare('select max(g) m from eventos').get().m };
const projetar = () => { const novos = db.prepare('select g, stream, tipo, dados, versao from eventos where g>? order by g').all(ult.g); db.exec('BEGIN'); for (const e of novos) { const d = JSON.parse(e.dados); const delta = e.tipo === 'Depositado' ? d.valor : e.tipo === 'Sacado' ? -d.valor : 0; db.prepare('insert into saldos(stream,saldo,versao) values (?,?,?) on conflict(stream) do update set saldo=saldo+?, versao=?').run(e.stream, delta, e.versao, delta, e.versao); ult.g = e.g; } db.exec('COMMIT'); return novos.length; };
projetar();
let defasados = 0, defasadosPos = 0, ciclos = 0, maiorAtraso = 0; db.prepare("insert into eventos(stream,versao,tipo,dados,ts) values ('cq',1,'Aberta','{}',1)").run();
let vq = 1;
for (let i = 1; i <= 1000; i++) {
  anexar('cq', vq, [{ tipo: 'Depositado', dados: { valor: 1 } }]); vq++;
  const lido = db.prepare("select saldo from saldos where stream='cq'").get()?.saldo ?? 0;
  if (lido !== i) defasados++;                       // leitura logo após o comando: o modelo de leitura ainda não viu o evento
  const atraso = db.prepare('select max(g) m from eventos').get().m - ult.g; maiorAtraso = Math.max(maiorAtraso, atraso);
  if (i % 5 === 0) { projetar(); ciclos++; if ((db.prepare("select saldo from saldos where stream='cq'").get()?.saldo ?? 0) !== i) defasadosPos++; }
}
projetar();
console.log(`leitura logo após o comando (antes do projetor): ${defasados} de 1000 desatualizadas | leitura logo após cada ciclo do projetor: ${defasadosPos} de ${ciclos} desatualizadas (consistência EVENTUAL; maior atraso do projetor: ${maiorAtraso} eventos) | após o projetor alcançar: saldo lido ${db.prepare("select saldo from saldos where stream='cq'").get().saldo} = 1000`);
const t3 = []; for (let k = 0; k < 20; k++) { const a = performance.now(); db.prepare("select saldo from saldos where stream='big100000'").get(); t3.push(performance.now() - a); }
const t4 = []; for (let k = 0; k < 5; k++) { const a = performance.now(); carregar('big100000'); t4.push(performance.now() - a); }
console.log(`consulta de saldo (fluxo de 100.000 eventos): modelo de leitura ${mediana(t3).toFixed(3)} ms | recalcular por replay ${mediana(t4).toFixed(1)} ms`);
db.exec('delete from saldos'); ult.g = 0; let a0 = performance.now(); const total = db.prepare('select count(*) c from eventos').get().c; projetar(); const tReb = performance.now() - a0;
console.log(`reconstruir TODO o modelo de leitura a partir do log (${total} eventos): ${tReb.toFixed(0)} ms; saldo de 'big100000' = ${db.prepare("select saldo from saldos where stream='big100000'").get().saldo}`);
