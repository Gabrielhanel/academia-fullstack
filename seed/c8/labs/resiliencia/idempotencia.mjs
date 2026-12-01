// Idempotência de ponta a ponta: POST /pagar com e sem Idempotency-Key, sob duplicatas concorrentes. HTTP real em loopback + node:sqlite.
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
const prng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const db = new DatabaseSync(':memory:');
db.exec('create table cobrancas(id integer primary key autoincrement, pedido text, valor integer); create table idem(chave text primary key, hash text, estado text, status integer, corpo text);');
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const hashCorpo = (b) => crypto.createHash('sha256').update(b).digest('hex');
const estat = { replays: 0, emAndamento409: 0, reuso422: 0 };
const server = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c; const chave = req.headers['idempotency-key']; const { pedido, valor } = JSON.parse(b);
  const responder = (st, o) => { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  const cobrar = async () => { await esperar(20); db.prepare('insert into cobrancas(pedido,valor) values (?,?)').run(pedido, valor); return { ok: true, pedido }; };   // 20 ms: "gateway de pagamento"
  if (!chave) return responder(200, await cobrar());
  try { db.prepare("insert into idem(chave,hash,estado) values (?,?,'em_andamento')").run(chave, hashCorpo(b)); }
  catch {   // a chave já existe: duplicata
    const r = db.prepare('select * from idem where chave=?').get(chave);
    if (r.hash !== hashCorpo(b)) { estat.reuso422++; return responder(422, { erro: 'chave reutilizada com outro corpo' }); }
    if (r.estado === 'em_andamento') { estat.emAndamento409++; return responder(409, { erro: 'em andamento, tente novamente' }); }
    estat.replays++; return responder(r.status, JSON.parse(r.corpo));
  }
  const resp = await cobrar();
  db.prepare("update idem set estado='concluido', status=200, corpo=? where chave=?").run(JSON.stringify(resp), chave); responder(200, resp);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const porta = server.address().port;
const post = (corpo, chave) => new Promise((ok, err) => { const b = JSON.stringify(corpo); const r = http.request({ host: '127.0.0.1', port: porta, method: 'POST', path: '/pagar', agent: false, headers: { 'content-type': 'application/json', ...(chave ? { 'idempotency-key': chave } : {}) } }, (res) => { let t = ''; res.on('data', (c) => (t += c)); res.on('end', () => ok({ st: res.statusCode, corpo: JSON.parse(t) })); }); r.on('error', err); r.end(b); });

const N = 500;
async function rodar(comChave, semente) {
  db.exec('delete from cobrancas; delete from idem;'); Object.assign(estat, { replays: 0, emAndamento409: 0, reuso422: 0 });
  const r = prng(semente); let enviadas = 0, esperadas = 0; const codigos = {}; const tarefas = [];
  for (let i = 0; i < N; i++) {
    const copias = r() < 0.3 ? 2 + Math.floor(r() * 2) : 1; const corpo = { pedido: 'P' + i, valor: 1000 }; const chave = comChave ? 'k-' + i : null; esperadas++;
    tarefas.push((async () => { const rs = await Promise.all(Array.from({ length: copias }, () => { enviadas++; return post(corpo, chave); })); for (const x of rs) codigos[x.st] = (codigos[x.st] || 0) + 1; if (comChave) for (const x of rs) if (x.st === 409) { let t; do { await esperar(15); t = await post(corpo, chave); codigos['reenvio ' + t.st] = (codigos['reenvio ' + t.st] || 0) + 1; } while (t.st === 409); } })());
  }
  await Promise.all(tarefas);
  const cob = db.prepare('select count(*) c, count(distinct pedido) d from cobrancas').get();
  return { enviadas, esperadas, cobrancas: cob.c, pedidosDistintos: cob.d, codigos, ...estat };
}
const a = await rodar(false, 5), b = await rodar(true, 5);
console.log(`== ${N} pagamentos lógicos; ~30% com 2 ou 3 requisições idênticas simultâneas (cliente com timeout que reenvia)`);
console.log(`A) sem chave de idempotência: requisições ${a.enviadas} → cobranças ${a.cobrancas} (esperadas ${a.esperadas}) → COBRANÇAS DUPLICADAS = ${a.cobrancas - a.pedidosDistintos}`);
console.log(`B) com Idempotency-Key: requisições ${b.enviadas} → cobranças ${b.cobrancas} (esperadas ${b.esperadas}) → cobranças duplicadas = ${b.cobrancas - b.pedidosDistintos}; respostas repetidas servidas do registro ${b.replays}; 409 "em andamento" ${b.emAndamento409}; códigos ${JSON.stringify(b.codigos)}`);
const mal = await post({ pedido: 'P1', valor: 9999 }, 'k-1');
console.log(`mesma chave com corpo diferente: HTTP ${mal.st} ${JSON.stringify(mal.corpo)} (a cobrança de P1 não mudou: ${db.prepare("select valor v from cobrancas where pedido='P1'").get().v})`);
server.close();
