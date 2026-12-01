// C8.9 — Rate limiter distribuído de verdade (Redis 8 real, lab-redis): token bucket em Lua x limite local por instância, com 4 "instâncias" (conexões) e tráfego desigual; precisão e custo.
import { conectar } from '../brokers/_resp.mjs';
import { dorme } from '../brokers/_dep.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const LUA = `
local k = KEYS[1]; local taxa = tonumber(ARGV[1]); local cap = tonumber(ARGV[2]); local agora = tonumber(ARGV[3])
local d = redis.call('HMGET', k, 't', 'u'); local t = tonumber(d[1]); local u = tonumber(d[2])
if t == nil then t = cap; u = agora end
t = math.min(cap, t + (agora - u) / 1000 * taxa); u = agora
local ok = 0; if t >= 1 then t = t - 1; ok = 1 end
redis.call('HMSET', k, 't', t, 'u', u); redis.call('PEXPIRE', k, 60000)
return ok`;
const TAXA = 100, CAP = 20, SEG = 5;
const adm = await conectar(26379); await adm.cmd('FLUSHDB');
const conns = await Promise.all(Array.from({ length: 4 }, () => conectar(26379)));
// tráfego desigual: instância 0 recebe 70% das requisições, as outras 10% cada; demanda total 400 req/s (4x o limite) por 5 s
const pesos = [0.7, 0.1, 0.1, 0.1]; const DEM = Number(process.env.DEM || 120);
const tokenLocal = (taxa, cap) => { let t = cap, u = Date.now(); return () => { const a = Date.now(); t = Math.min(cap, t + (a - u) / 1000 * taxa); u = a; if (t >= 1) { t -= 1; return true; } return false; }; };
const locais = [0, 1, 2, 3].map(() => tokenLocal(TAXA / 4, CAP / 4));
L(`== Limite global de ${TAXA} req/s (balde de ${CAP}) para uma chave; demanda de ${DEM} req/s por ${SEG} s, distribuída em 4 instâncias com 70/10/10/10%`);
const run = async (nome, decide) => {
  await adm.cmd('FLUSHDB'); const adm4 = [0, 0, 0, 0]; const rec = [0, 0, 0, 0]; const lat = []; const t0 = Date.now(); const total = DEM * SEG; let enviadas = 0;
  const ps = [];
  while (enviadas < total) { const alvo = t0 + (enviadas / DEM) * 1000; const w = alvo - Date.now(); if (w > 1) await dorme(w);
    const lote = Math.min(total - enviadas, Math.max(1, Math.round(DEM / 100))); for (let j = 0; j < lote; j++) { enviadas++; let x = Math.random(), i = 0; while (x > pesos[i] && i < 3) { x -= pesos[i]; i++; }
      ps.push((async (inst) => { const t = process.hrtime.bigint(); const ok = await decide(inst); if (process.env.DEBUG_LAT && lat.length < 8) console.log('lat', lat.length, Number(process.hrtime.bigint() - t) / 1e6); lat.push(Number(process.hrtime.bigint() - t) / 1e6); (ok ? adm4 : rec)[inst]++; })(i)); } }
  await Promise.all(ps); const a = adm4.reduce((x, y) => x + y, 0); const s = [...lat].sort((x, y) => x - y);
  L(`  ${nome.padEnd(34)} admitidas ${String(a).padStart(4)} (ideal ≈ ${TAXA * SEG + CAP}) · por instância ${adm4.join('/')} · latência da decisão p50 ${f(s[Math.floor(s.length * 0.5)], 3)} ms · p99 ${f(s[Math.floor(s.length * 0.99)], 3)} ms`);
};
await run('Redis, token bucket em Lua', (inst) => conns[inst].cmd('EVAL', LUA, '1', 'rl:chave', String(TAXA), String(CAP), String(Date.now())).then((r) => r === 1));
if (!process.env.SO_REDIS) await run('limite local (100 ÷ 4 por instância)', async (inst) => locais[inst]());
if (!process.env.SO_REDIS) await run('sem limite (referência)', async () => true);
conns.forEach((c) => c.fechar()); adm.fechar(); process.exit(0);
