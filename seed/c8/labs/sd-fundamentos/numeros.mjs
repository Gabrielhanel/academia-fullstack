// C8.8 — "Números de latência" medidos NESTA máquina (Node 26.13.1, node:sqlite, Redis 8 e PostgreSQL 17 reais em Docker, loopback): ordens de grandeza para estimativas.
import { createHash, randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
import { openSync, writeSync, fsyncSync, closeSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import http from 'node:http';
import { conectar } from '../brokers/_resp.mjs';
import { pg } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a);
const tmpdir = () => { const d = join(homedir(), '.sd-lab-tmp'); mkdirSync(d, { recursive: true }); return d; };   // /tmp é tmpfs (RAM) nesta máquina: usar o disco de verdade
const fmt = (ns) => ns < 1e3 ? ns.toFixed(1) + ' ns' : ns < 1e6 ? (ns / 1e3).toFixed(2) + ' µs' : (ns / 1e6).toFixed(2) + ' ms';
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const bench = (nome, n, fn, rep = 5) => { const t = []; for (let r = 0; r < rep; r++) { const t0 = process.hrtime.bigint(); for (let i = 0; i < n; i++) fn(i); t.push(Number(process.hrtime.bigint() - t0) / n); } const m = med(t); L(`  ${nome.padEnd(52)} ${fmt(m).padStart(11)}`); return m; };
const benchA = async (nome, n, fn, rep = 3) => { const t = []; for (let r = 0; r < rep; r++) { const t0 = process.hrtime.bigint(); for (let i = 0; i < n; i++) await fn(i); t.push(Number(process.hrtime.bigint() - t0) / n); } const m = med(t); L(`  ${nome.padEnd(52)} ${fmt(m).padStart(11)}`); return m; };

L('== Dentro do processo (mediana de 5 execuções)');
const arr = Float64Array.from({ length: 1e6 }, (_, i) => i); let acc = 0;
bench('ler um elemento de um array (em cache)', 1e7, (i) => { acc += arr[i % 1e6]; });
const m = new Map(Array.from({ length: 1e5 }, (_, i) => ['k' + i, i])); bench('Map.get (100 mil chaves)', 1e6, (i) => { acc += m.get('k' + (i % 1e5)); });
const obj = { id: 1, nome: 'produto', preco: 12.5, tags: ['a', 'b', 'c'], descricao: 'x'.repeat(900) }; const js = JSON.stringify(obj);
bench('JSON.stringify de um objeto de ~1 KB', 2e5, () => JSON.stringify(obj)); bench('JSON.parse de ~1 KB', 2e5, () => JSON.parse(js));
const b1k = randomBytes(1024), b100k = randomBytes(102400);
bench('SHA-256 de 1 KB', 1e5, () => createHash('sha256').update(b1k).digest());
const texto = Buffer.from('linha de log repetitiva com algum conteúdo útil\n'.repeat(2200)); bench(`gzip de ${(texto.length / 1024).toFixed(0)} KB de texto`, 300, () => gzipSync(texto), 3);
bench('ordenar 100.000 números (Float64Array)', 20, () => Float64Array.from({ length: 1e5 }, (_, i) => (i * 2654435761) % 1e5).sort(), 3);

L('\n== Disco (arquivos no disco do usuário, NVMe; /tmp seria RAM)');
const arq = join(tmpdir(), 'sd-' + process.pid); const buf = Buffer.alloc(4096, 1);
{ const fd = openSync(arq, 'w'); bench('write de 4 KB sem fsync (cache do SO)', 1e4, () => writeSync(fd, buf)); const t = []; for (let i = 0; i < 200; i++) { writeSync(fd, buf); const t0 = process.hrtime.bigint(); fsyncSync(fd); t.push(Number(process.hrtime.bigint() - t0)); } L(`  ${'fsync após escrever 4 KB (mediana de 200)'.padEnd(52)} ${fmt(med(t)).padStart(11)}`); closeSync(fd); }
writeFileSync(arq, randomBytes(64 * 1024 * 1024)); { const t0 = process.hrtime.bigint(); const d = readFileSync(arq); const s = Number(process.hrtime.bigint() - t0) / 1e9; L(`  ${'leitura sequencial de 64 MB (cache de páginas)'.padEnd(52)} ${(64 / s).toFixed(0).padStart(8)} MB/s`); void d; } unlinkSync(arq);

L('\n== Banco embutido (node:sqlite)');
{ const db = new DatabaseSync(':memory:'); db.exec('create table t(id integer primary key, v text)'); const ins = db.prepare('insert into t(v) values (?)'); bench('SQLite em memória: INSERT (autocommit)', 5e4, (i) => ins.run('v' + i), 3);
  const get = db.prepare('select v from t where id = ?'); bench('SQLite em memória: SELECT por chave primária', 2e5, (i) => get.get(1 + (i % 50000)), 3); }
{ const f = join(tmpdir(), 'sd-db-' + process.pid + '.db'); const db = new DatabaseSync(f); db.exec('pragma journal_mode = wal; pragma synchronous = full; create table t(id integer primary key, v text)'); const ins = db.prepare('insert into t(v) values (?)');
  bench('SQLite em arquivo (synchronous=full): INSERT + commit', 300, (i) => ins.run('v' + i), 3); db.close(); for (const e of ['', '-wal', '-shm']) try { unlinkSync(f + e); } catch {} }

L('\n== Rede de loopback (processo → servidor local; sem rede real)');
{ const srv = http.createServer((q, r) => r.end('ok')); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const ag = new http.Agent({ keepAlive: true }); const porta = srv.address().port;
  await benchA('HTTP GET em conexão persistente (loopback)', 3000, () => new Promise((res) => http.get({ host: '127.0.0.1', port: porta, agent: ag }, (r) => { r.resume(); r.on('end', res); })));
  await benchA('HTTP GET com conexão nova a cada requisição', 1000, () => new Promise((res) => http.get({ host: '127.0.0.1', port: porta, agent: false }, (r) => { r.resume(); r.on('end', res); }))); ag.destroy(); srv.close(); }
{ const r = await conectar(26379); await r.cmd('SET', 'k', 'v'); await benchA('Redis GET (contêiner, loopback)', 5000, () => r.cmd('GET', 'k')); r.fechar(); }
{ const { Client } = pg(); const c = new Client({ host: '127.0.0.1', port: 25432, user: 'lab', password: 'lab', database: 'lab' }); await c.connect(); await benchA('PostgreSQL: select 1 (contêiner, loopback)', 3000, () => c.query('select 1'));
  await c.query('create temp table t(id serial primary key, v text)'); await benchA('PostgreSQL: INSERT + commit implícito (fsync do WAL)', 500, (i) => c.query('insert into t(v) values ($1)', ['v' + i])); await c.end(); }
process.exit(0);
