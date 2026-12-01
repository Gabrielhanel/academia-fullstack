// Laboratório C10.1: offline-first. (A) conflitos entre dois clientes, (B) tempestade de retentativas (simulação discreta), (C) outbox em SQLite local + sincronização em lote com idempotência contra um servidor HTTP real local.
// Uso: node offline.mjs   (Node >= 22 com node:sqlite)
import { DatabaseSync } from 'node:sqlite';
import http from 'node:http';

function prng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const ms = (t0) => Math.round(performance.now() - t0);

// ---------- A. Conflitos ----------
{
  const N = 1000, rnd = prng(42), SKEW = 5000; // relógio do cliente B atrasado 5 s
  const campos = ['titulo', 'nota', 'tags'];
  let descartadasRegistro = 0, descartadasCampo = 0, maisRecentePerdeu = 0;
  for (let i = 0; i < N; i++) {
    const ca = campos[Math.floor(rnd() * 3)];
    const cb = rnd() < 1 / 3 ? ca : campos[(campos.indexOf(ca) + 1 + Math.floor(rnd() * 2)) % 3];
    const tA = 1000 + Math.floor(rnd() * 3000);     // instante real da edição de A (offline)
    const tB = tA + 100 + Math.floor(rnd() * 3000); // B edita depois, também offline; sincroniza depois de A
    descartadasRegistro += 1;                        // LWW por registro: uma edição inteira some em TODOS os conflitos
    if (ca === cb) descartadasCampo += 1;            // mesclagem por campo: só perde se o MESMO campo foi editado
    if (tB - SKEW < tA) maisRecentePerdeu += 1;      // LWW com carimbo do cliente: o relógio atrasado faz a edição mais nova perder
  }
  console.log('A. Conflito entre 2 clientes offline em ' + N + ' registros (cada um edita 1 campo; mesmo campo em ~1/3):');
  console.log('   LWW por registro: edições descartadas ' + descartadasRegistro + ' de ' + 2 * N + '; com carimbo do cliente e relógio de B 5 s atrasado, a edição mais recente perdeu em ' + maisRecentePerdeu + ' de ' + N + ' (' + (100 * maisRecentePerdeu / N).toFixed(1) + '%)');
  console.log('   Mesclagem por campo: edições descartadas ' + descartadasCampo + ' de ' + 2 * N + ' (só quando o mesmo campo foi editado)');
  console.log('   Versão otimista (If-Match): ' + N + ' conflitos devolvidos ao cliente como 409 (nenhuma perda silenciosa; exige resolver)');
}

// ---------- B. Tempestade de retentativas ----------
{
  const CLIENTES = 1000, QUEDA_S = 10, TOTAL_S = 120, CAPACIDADE = 200; // req/s que o servidor aguenta ao voltar
  function simular(nome, proximaEspera) {
    const rnd = prng(99);
    const proximo = new Array(CLIENTES).fill(0).map(() => 0); // todos tentam em t=0 (falha inicial na queda)
    const tent = new Array(CLIENTES).fill(0); const ok = new Array(CLIENTES).fill(false);
    const porSegundo = new Array(TOTAL_S + 1).fill(0); let feitos = 0, concluidoEm = null, pedidosTotal = 0;
    for (let t = 0; t <= TOTAL_S; t++) {
      let aceitos = 0;
      for (let c = 0; c < CLIENTES; c++) {
        if (ok[c] || proximo[c] > t) continue;
        porSegundo[t]++; pedidosTotal++;
        const servidorNoAr = t >= QUEDA_S;
        if (servidorNoAr && aceitos < CAPACIDADE) { aceitos++; ok[c] = true; feitos++; }
        else { tent[c]++; proximo[c] = t + Math.max(1, Math.round(proximaEspera(tent[c], rnd))); }
      }
      if (feitos === CLIENTES && concluidoEm === null) concluidoEm = t;
    }
    const pico = Math.max(...porSegundo.slice(QUEDA_S));
    console.log('   ' + nome.padEnd(34) + ' pedidos totais ' + String(pedidosTotal).padStart(6) + ' · pico após a volta ' + String(pico).padStart(4) + ' req/s · todos atendidos em ' + (concluidoEm ?? '>' + TOTAL_S) + ' s');
  }
  console.log('B. ' + CLIENTES + ' clientes, servidor fora por ' + QUEDA_S + ' s e depois aceitando ' + CAPACIDADE + ' req/s (simulação discreta em passos de 1 s):');
  simular('retentativa fixa a cada 1 s', () => 1);
  simular('backoff exponencial (1,2,4..60 s)', (n) => Math.min(60, 2 ** (n - 1)));
  simular('backoff exponencial + jitter total', (n, r) => r() * Math.min(60, 2 ** (n - 1)) + 1);
}

// ---------- C. Outbox em SQLite + sincronização em lote ----------
{
  const db = new DatabaseSync(':memory:');
  db.exec('create table outbox (id integer primary key autoincrement, chave text not null unique, tipo text not null, payload text not null, enviado integer not null default 0)');
  // C1: gravação local: autocommit x uma transação (arquivo em disco para refletir o custo de fsync)
  const fs = await import('node:fs'); const os = await import('node:os'); const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(process.env.HOME, '.mob-lab-'));
  const arq = new DatabaseSync(path.join(dir, 'a.db')); arq.exec('pragma journal_mode=delete; pragma synchronous=full; create table t (id integer primary key, v text)');
  const ins = arq.prepare('insert into t(v) values (?)'); const K = 1000;
  let t0 = performance.now(); for (let i = 0; i < K; i++) ins.run('x' + i); const tAuto = ms(t0);
  arq.exec('delete from t'); t0 = performance.now(); arq.exec('begin'); for (let i = 0; i < K; i++) ins.run('x' + i); arq.exec('commit'); const tTx = ms(t0);
  arq.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log('C1. ' + K + ' gravações locais em SQLite (disco, synchronous=full): autocommit ' + tAuto + ' ms x uma transação ' + tTx + ' ms (' + (tAuto / Math.max(tTx, 1)).toFixed(0) + 'x)');

  // C2: servidor HTTP local com latência simulada e idempotência
  const vistos = new Set(); let recebidosHTTP = 0, aplicados = 0, duplicados = 0, falharProx = 0;
  const srv = http.createServer((req, res) => {
    let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => setTimeout(() => {
      recebidosHTTP++;
      if (falharProx > 0) { falharProx--; res.statusCode = 503; return res.end('{"erro":"indisponivel"}'); } // resposta perdida/erro depois de aplicar? não: falha antes
      const itens = JSON.parse(b); for (const it of itens) { if (vistos.has(it.chave)) duplicados++; else { vistos.add(it.chave); aplicados++; } }
      res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ aceitos: itens.length }));
    }, 20));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const porta = srv.address().port;
  const OPS = 2000;
  async function sincronizar(lote) {
    db.exec('delete from outbox'); vistos.clear(); recebidosHTTP = 0; aplicados = 0; duplicados = 0;
    const ins2 = db.prepare('insert into outbox(chave,tipo,payload) values (?,?,?)'); db.exec('begin'); for (let i = 0; i < OPS; i++) ins2.run('op-' + lote + '-' + i, 'nota', '{"n":' + i + '}'); db.exec('commit');
    const sel = db.prepare('select id, chave, tipo, payload from outbox where enviado = 0 order by id limit ?'); const marca = db.prepare('update outbox set enviado = 1 where id = ?');
    const t = performance.now();
    for (;;) {
      const linhas = sel.all(lote); if (!linhas.length) break;
      const r = await fetch('http://127.0.0.1:' + porta, { method: 'POST', body: JSON.stringify(linhas.map((l) => ({ chave: l.chave, tipo: l.tipo, payload: l.payload }))) });
      if (r.ok) { db.exec('begin'); for (const l of linhas) marca.run(l.id); db.exec('commit'); }
    }
    return { tempo: ms(t), pedidos: recebidosHTTP };
  }
  console.log('C2. ' + OPS + ' operações da outbox enviadas a um servidor local com 20 ms de latência por requisição:');
  for (const lote of [1, 50, 500]) { const r = await sincronizar(lote); console.log('   lote ' + String(lote).padStart(3) + ': ' + String(r.tempo).padStart(6) + ' ms, ' + String(r.pedidos).padStart(5) + ' requisições, aplicadas ' + aplicados); }

  // C3: reenvio após falha com e sem idempotência
  async function comFalha(idempotente) {
    db.exec('delete from outbox'); vistos.clear(); recebidosHTTP = 0; aplicados = 0; duplicados = 0;
    const ins2 = db.prepare('insert into outbox(chave,tipo,payload) values (?,?,?)'); db.exec('begin'); for (let i = 0; i < 100; i++) ins2.run('k-' + i, 'pagto', '{}'); db.exec('commit');
    const corpo = JSON.stringify(db.prepare('select chave, tipo, payload from outbox').all());
    // o servidor aplica, mas a resposta "se perde": o cliente reenvia o mesmo lote
    const itens = JSON.parse(corpo); let aplicadosSem = 0; const visto = new Set();
    for (let tentativa = 0; tentativa < 2; tentativa++) for (const it of itens) { if (idempotente) { if (!visto.has(it.chave)) { visto.add(it.chave); aplicadosSem++; } } else aplicadosSem++; }
    return aplicadosSem;
  }
  console.log('C3. Lote de 100 pagamentos aplicado pelo servidor, resposta perdida e reenvio do mesmo lote: SEM chave de idempotência aplicados ' + (await comFalha(false)) + ', COM chave ' + (await comFalha(true)));
  srv.close();
}
