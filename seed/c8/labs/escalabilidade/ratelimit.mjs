// C8.6 — Rate limiting: janela fixa x janela deslizante x token bucket (relógio injetado) e limitador distribuído no Redis real (lab-redis): leitura-e-escrita (corrida) x INCR atômico x Lua.
import { conectar } from '../brokers/_resp.mjs';
const L = (...a) => console.log(...a);

L('== 1) Rajada na virada da janela: limite de 100 por segundo; 100 requisições entre 0,900 s e 0,999 s e outras 100 entre 1,000 s e 1,099 s');
const reqs = [...Array.from({ length: 100 }, (_, i) => 900 + i), ...Array.from({ length: 100 }, (_, i) => 1000 + i)];
const janelaFixa = (lim) => { const c = new Map(); return (t) => { const j = Math.floor(t / 1000); c.set(j, (c.get(j) || 0) + 1); return c.get(j) <= lim; }; };
const janelaDeslizante = (lim) => { const log = []; return (t) => { while (log.length && log[0] <= t - 1000) log.shift(); if (log.length < lim) { log.push(t); return true; } return false; }; };
const tokenBucket = (taxaPorSeg, cap) => { let tokens = cap, ult = 0; return (t) => { tokens = Math.min(cap, tokens + ((t - ult) / 1000) * taxaPorSeg); ult = t; if (tokens >= 1) { tokens -= 1; return true; } return false; }; };
for (const [nome, lim] of [['janela fixa', janelaFixa(100)], ['janela deslizante (log)', janelaDeslizante(100)], ['token bucket (100/s, balde de 100)', tokenBucket(100, 100)], ['token bucket (100/s, balde de 20)', tokenBucket(100, 20)]]) {
  const adm = reqs.filter((t) => lim(t)).length; L(`  ${nome.padEnd(36)} admitidas em 200 ms: ${adm} de 200`);
}

L('\n== 2) Limitador no Redis: limite de 100 por janela; 600 requisições simultâneas por 12 conexões');
const conns = await Promise.all(Array.from({ length: 12 }, () => conectar(26379)));
const adm = await conectar(26379);
const roda = async (nome, tenta) => { await adm.cmd('FLUSHDB'); let ok = 0; let i = 0; await Promise.all(Array.from({ length: 600 }, async () => { const c = conns[i++ % 12]; if (await tenta(c)) ok++; })); L(`  ${nome.padEnd(48)} admitidas: ${ok} (limite 100)`); };
await roda('ler, comparar e gravar (GET + SET, não atômico)', async (c) => { const v = Number(await c.cmd('GET', 'rl')) || 0; if (v >= 100) return false; await c.cmd('SET', 'rl', v + 1); return true; });
await roda('INCR atômico (admite se o valor ≤ 100)', async (c) => (await c.cmd('INCR', 'rl')) <= 100);
const lua = "local t = tonumber(redis.call('GET', KEYS[1]) or '0'); if t >= tonumber(ARGV[1]) then return 0 end; redis.call('INCR', KEYS[1]); return 1";
await roda('script Lua (verifica e incrementa atomicamente)', async (c) => (await c.cmd('EVAL', lua, '1', 'rl', '100')) === 1);
conns.forEach((c) => c.fechar()); adm.fechar(); process.exit(0);
