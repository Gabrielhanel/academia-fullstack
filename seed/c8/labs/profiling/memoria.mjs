// C8.7 — Memória e GC: vazamento (cache sem limite) x cache LRU limitado; custo de alocação (objetos novos x reaproveitados) em pausas de GC e atraso do laço de eventos. Execute com: node --expose-gc memoria.mjs
import { PerformanceObserver, monitorEventLoopDelay } from 'node:perf_hooks';
import v8 from 'node:v8';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d); const mb = (b) => b / 1048576;
const usado = () => { global.gc(); return mb(process.memoryUsage().heapUsed); };

L('== 1) Cache sem limite x LRU de 1.000 entradas: 400.000 requisições com chaves quase sempre novas (≈ 1.000 bytes por valor)');
for (const [nome, limite] of [['Map sem limite (vazamento)', Infinity], ['LRU de 1.000 entradas', 1000]]) {
  const cache = new Map(); const base = usado(); const pontos = [];
  for (let i = 1; i <= 400000; i++) {
    const k = 'u' + (i % 5 === 0 ? i % 50 : i); if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); } else { cache.set(k, 'x'.repeat(1000) + i); if (cache.size > limite) cache.delete(cache.keys().next().value); }
    if (i % 100000 === 0) pontos.push(f(usado() - base, 1));
  }
  L(`  ${nome.padEnd(30)} entradas ${String(cache.size).padStart(6)} · heap acima da base após 100k/200k/300k/400k requisições: ${pontos.join(' / ')} MB`);
}

L('\n== 2) Custo de alocação: processar 3.000.000 de eventos três formas de tratar objetos');
const gcs = []; const obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) gcs.push(e.duration); }); obs.observe({ entryTypes: ['gc'] });
const roda = async (nome, fn) => {
  global.gc(); await new Promise((r) => setTimeout(r, 50)); gcs.length = 0; const h = monitorEventLoopDelay({ resolution: 1 }); h.enable(); const t0 = process.hrtime.bigint(); let soma = 0;
  for (let lote = 0; lote < 30; lote++) { soma += fn(100000); await new Promise((r) => setImmediate(r)); }
  const t = Number(process.hrtime.bigint() - t0) / 1e6; h.disable(); await new Promise((r) => setTimeout(r, 20));
  L(`  ${nome.padEnd(34)} ${f(t).padStart(5)} ms · coletas de lixo ${String(gcs.length).padStart(3)} (pausa total ${f(gcs.reduce((a, b) => a + b, 0), 1)} ms, maior ${f(Math.max(0, ...gcs), 1)} ms) · atraso do laço p99 ${f(h.percentile(99) / 1e6, 1)} ms · máx ${f(h.max / 1e6, 1)} ms (checksum ${soma % 1000})`);
};
const JAN = 5000; const janela = new Array(JAN);
await roda('novo por evento, sem escapar da função', (n) => { let s = 0; for (let i = 0; i < n; i++) { const e = { id: i, tags: [i, i + 1, i + 2], nome: 'ev' + (i % 10) }; s += e.tags[1] + e.nome.length; } return s; });
await roda('novo por evento, guardado numa janela', (n) => { let s = 0; for (let i = 0; i < n; i++) { const e = { id: i, tags: [i, i + 1, i + 2], nome: 'ev' + (i % 10) }; janela[i % JAN] = e; s += e.tags[1] + e.nome.length; } return s; });
const pool = Array.from({ length: JAN }, () => ({ id: 0, tags: [0, 0, 0], nome: '' }));
await roda('pool de objetos reaproveitados (mutação)', (n) => { let s = 0; for (let i = 0; i < n; i++) { const e = pool[i % JAN]; e.id = i; e.tags[0] = i; e.tags[1] = i + 1; e.tags[2] = i + 2; e.nome = 'ev' + (i % 10); s += e.tags[1] + e.nome.length; } return s; });

L('\n== 3) Estatísticas do V8 (heap)');
const h = v8.getHeapStatistics(); L(`  limite do heap (heap_size_limit): ${f(mb(h.heap_size_limit))} MB · total alocado ${f(mb(h.total_heap_size))} MB · usado ${f(mb(h.used_heap_size))} MB`);
