// C8.8 — Cache, fila e CDN em arquitetura (simulações com semente fixa): políticas de escrita do cache e absorção de picos por fila.
const L = (...a) => console.log(...a); const f = (n, d = 1) => n.toFixed(d);
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
L('== 1) Políticas de cache em carga de 10.000 operações (80% leituras, 20% escritas) sobre 1.000 chaves Zipf, cache de 200 entradas (LRU)');
{
  const chaves = 1000; const pesos = Array.from({ length: chaves }, (_, i) => 1 / (i + 1)); const s = pesos.reduce((a, b) => a + b, 0); const ac = []; pesos.reduce((a, p, i) => (ac[i] = a + p / s), 0);
  const r = prng(3); const sorteia = () => { const x = r(); let lo = 0, hi = chaves - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ac[m] < x) lo = m + 1; else hi = m; } return lo; };
  const ops = Array.from({ length: 10000 }, () => ({ k: sorteia(), w: r() < 0.2 }));
  for (const pol of ['cache-aside (invalida na escrita)', 'write-through (grava no cache e no banco)', 'write-behind (grava no cache; banco em lote de 50)', 'write-around (grava só no banco)']) {
    const lru = new Map(); let leituras = 0, hits = 0, escBanco = 0, leitBanco = 0, pend = 0, perdaMax = 0, velhas = 0; const verBanco = new Map(), verCache = new Map();
    const poe = (k, v) => { lru.delete(k); lru.set(k, v); if (lru.size > 200) lru.delete(lru.keys().next().value); };
    ops.forEach((o, i) => {
      if (o.w) { verBanco.set(o.k, i);
        if (pol.startsWith('cache-aside')) { lru.delete(o.k); escBanco++; }
        else if (pol.startsWith('write-through')) { poe(o.k, i); verCache.set(o.k, i); escBanco++; }
        else if (pol.startsWith('write-behind')) { poe(o.k, i); verCache.set(o.k, i); pend++; perdaMax = Math.max(perdaMax, pend); if (pend >= 50) { escBanco++; pend = 0; } }
        else { escBanco++; /* around: o cache pode ficar velho */ }
      } else { leituras++; if (lru.has(o.k)) { hits++; const v = lru.get(o.k); if (pol.startsWith('write-around') && v < (verBanco.get(o.k) ?? -1)) velhas++; poe(o.k, v); } else { leitBanco++; poe(o.k, verBanco.get(o.k) ?? -1); } }
    });
    L(`  ${pol.padEnd(52)} hit ${f(hits / leituras * 100)}% · leituras ao banco ${String(leitBanco).padStart(4)} · escritas ao banco ${String(escBanco).padStart(4)} · leituras velhas ${String(velhas).padStart(3)} · máx. de escritas só no cache ${perdaMax}`);
  }
}
L('\n== 2) Fila como amortecedor: pico de 5.000 req/s por 10 s sobre um consumidor de 2.000 req/s, chegada base de 500 req/s (cálculo e simulação por segundo)');
{
  const consumo = 2000; let fila = 0; let max = 0, tMax = 0; const linhas = [];
  for (let t = 0; t < 60; t++) { const chega = t < 10 ? 5000 : 500; fila = Math.max(0, fila + chega - consumo); if (fila > max) { max = fila; tMax = t + 1; } if (t === 9 || t === 20 || t === 30) linhas.push(`t=${t + 1}s fila=${fila}`); if (fila === 0 && t > 10 && !linhas.includes('vazia')) { linhas.push('fila vazia a t=' + (t + 1) + 's'); linhas.push('vazia'); } }
  L(`  pico da fila: ${max} mensagens aos ${tMax} s · atraso máximo = ${f(max / consumo)} s · ${linhas.filter((x) => x !== 'vazia').join(' · ')}`);
  L(`  teoria: acúmulo = (5.000 − 2.000) × 10 s = 30.000; drenagem = 30.000 ÷ (2.000 − 500) = ${f(30000 / 1500)} s`);
  L(`  sem fila (acoplado): ${f((5000 - 2000) / 5000 * 100)}% das requisições do pico seriam recusadas ou expirariam durante 10 s`);
}
L('\n== 3) CDN: carga na origem com taxa de acerto da borda (cálculo para 10.000 req/s, objetos de 200 KB)');
for (const h of [0, 0.5, 0.9, 0.99]) L(`  taxa de acerto ${f(h * 100, 0).padStart(3)}%: origem recebe ${String(Math.round(10000 * (1 - h))).padStart(5)} req/s = ${f(10000 * (1 - h) * 0.2 * 8, 0).padStart(5)} Mbit/s de saída (sem CDN: ${f(10000 * 0.2 * 8, 0)} Mbit/s)`);
