// C8.6 — Pool de conexões com PostgreSQL 17 real (contêiner lab-pg, 127.0.0.1:25432): conexão por requisição x pool, tamanho do pool para consulta de espera e de CPU, e esgotamento de max_connections.
import { pg, ms } from '../brokers/_dep.mjs';
const { Pool, Client } = pg();
const CONF = { host: '127.0.0.1', port: 25432, user: 'lab', password: 'lab', database: 'lab' };
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };

{ const c = new Client(CONF); await c.connect(); const r = await c.query("show max_connections"); L(`PostgreSQL ${(await c.query('show server_version')).rows[0].server_version} · max_connections = ${r.rows[0].max_connections}`); await c.end(); }

L('\n== 1) 300 consultas "select 1": uma conexão nova por consulta x um pool de 10 conexões reaproveitadas (sequencial)');
{
  let t = process.hrtime.bigint(); const a = [];
  for (let i = 0; i < 300; i++) { const t1 = process.hrtime.bigint(); const c = new Client(CONF); await c.connect(); await c.query('select 1'); await c.end(); a.push(Number(process.hrtime.bigint() - t1) / 1e6); }
  const ta = ms(t); L(`  conexão por consulta: ${f(300 / (ta / 1000))} consultas/s · p50 ${f(q(a, 0.5), 2)} ms · p99 ${f(q(a, 0.99), 1)} ms`);
  const pool = new Pool({ ...CONF, max: 10 }); await pool.query('select 1'); const b = []; t = process.hrtime.bigint();
  for (let i = 0; i < 300; i++) { const t1 = process.hrtime.bigint(); await pool.query('select 1'); b.push(Number(process.hrtime.bigint() - t1) / 1e6); }
  const tb = ms(t); L(`  pool (conexões reaproveitadas): ${f(300 / (tb / 1000))} consultas/s · p50 ${f(q(b, 0.5), 3)} ms · p99 ${f(q(b, 0.99), 2)} ms`); await pool.end();
}

const rodaPool = async (max, sql, N, clientes) => {
  const pool = new Pool({ ...CONF, max }); await Promise.all(Array.from({ length: max }, () => pool.query('select 1'))); const lat = []; let prox = 0; const t0 = process.hrtime.bigint();
  await Promise.all(Array.from({ length: clientes }, async () => { while (prox < N) { prox++; const t = process.hrtime.bigint(); await pool.query(sql); lat.push(Number(process.hrtime.bigint() - t) / 1e6); } }));
  const t = ms(t0); await pool.end(); return { rps: N / (t / 1000), p50: q(lat, 0.5), p99: q(lat, 0.99) };
};
L('\n== 2) Tamanho do pool com consulta de ESPERA (select pg_sleep(0,01): 10 ms sem CPU), 100 clientes simultâneos, 1.000 consultas');
for (const max of [1, 5, 10, 20, 50, 100]) { const r = await rodaPool(max, 'select pg_sleep(0.01)', 1000, 100); L(`  pool ${String(max).padStart(3)}: ${f(r.rps).padStart(5)} consultas/s · p50 ${f(r.p50, 1).padStart(6)} ms · p99 ${f(r.p99, 1).padStart(6)} ms · (Little: ${f(100 / r.rps * 1000, 0)} ms por consulta com 100 clientes)`); }

L('\n== 3) Tamanho do pool com consulta de CPU (soma de 150.000 números por consulta, ~25 ms de CPU), 64 clientes simultâneos, 800 consultas');
for (const max of [1, 2, 4, 8, 16, 32, 64]) { const r = await rodaPool(max, 'select sum(g) from generate_series(1, 150000) g', 800, 64); L(`  pool ${String(max).padStart(3)}: ${f(r.rps).padStart(5)} consultas/s · p50 ${f(r.p50, 1).padStart(7)} ms · p99 ${f(r.p99, 1).padStart(7)} ms`); }

L('\n== 4) Esgotamento de max_connections: abrir 130 conexões sem pool');
{
  const cs = []; let ok = 0, falha = 0, msg = '';
  for (let i = 0; i < 130; i++) { const c = new Client(CONF); try { await c.connect(); ok++; cs.push(c); } catch (e) { falha++; msg = e.message; } }
  L(`  conexões aceitas: ${ok} · recusadas: ${falha} (${msg})`);
  const livre = new Client(CONF); let consegue = 'sim'; try { await livre.connect(); await livre.end(); } catch (e) { consegue = 'não: ' + e.message; }
  L(`  uma conexão extra com as ${ok} abertas consegue entrar? ${consegue}`);
  for (const c of cs) await c.end().catch(() => {});
}
process.exit(0);
