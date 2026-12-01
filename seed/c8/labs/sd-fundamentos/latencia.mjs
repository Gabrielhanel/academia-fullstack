// C8.8 — Latência de cauda por simulação (Monte Carlo, semente fixa): fan-out, requisições duplicadas (hedging) e orçamento de erro.
const L = (...a) => console.log(...a); const f = (n, d = 1) => n.toFixed(d);
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const r = prng(2026), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
// latência de um serviço: lognormal (mediana 10 ms), com 0,5% de requisições lentas (×20)
const servico = () => { let t = 10 * Math.exp(0.35 * gauss()); if (r() < 0.005) t *= 20; return t; };
const base = Array.from({ length: 200000 }, servico);
L(`== Um serviço: p50 ${f(q(base, 0.5))} ms · p95 ${f(q(base, 0.95))} ms · p99 ${f(q(base, 0.99))} ms · p99,9 ${f(q(base, 0.999))} ms`);
const p99ref = q(base, 0.99);
L('\n== Fan-out: a requisição do usuário chama N serviços em paralelo e espera todos (50.000 requisições simuladas)');
for (const N of [1, 5, 10, 25, 50, 100]) {
  const total = Array.from({ length: 50000 }, () => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, servico()); return m; });
  const lentas = total.filter((t) => t > p99ref).length / total.length * 100;
  L(`  N=${String(N).padStart(3)}: p50 ${f(q(total, 0.5)).padStart(6)} ms · p99 ${f(q(total, 0.99)).padStart(7)} ms · acima do p99 de UM serviço: ${f(lentas).padStart(5)}% (teoria 1−0,99^N = ${f((1 - 0.99 ** N) * 100)}%)`);
}
L('\n== Requisições duplicadas (hedging): com N=50, a 2ª cópia de cada chamada é enviada se a 1ª passar de 15 ms (usa a primeira resposta)');
for (const [nome, hedge] of [['sem hedging', false], ['com hedging após 15 ms', true]]) {
  let extras = 0; const total = Array.from({ length: 50000 }, () => { let m = 0; for (let i = 0; i < 50; i++) { let t = servico(); if (hedge && t > 15) { extras++; t = Math.min(t, 15 + servico()); } m = Math.max(m, t); } return m; });
  L(`  ${nome.padEnd(26)} p50 ${f(q(total, 0.5)).padStart(6)} ms · p99 ${f(q(total, 0.99)).padStart(7)} ms · chamadas extras: ${f(extras / (50000 * 50) * 100)}% das chamadas`);
}
L('\n== Disponibilidade e orçamento de erro (cálculo)');
for (const d of [0.99, 0.999, 0.9995, 0.9999]) L(`  SLO ${f(d * 100, 2)}%: orçamento de ${f((1 - d) * 30 * 24 * 60, 1)} min de indisponibilidade em 30 dias (${f((1 - d) * 365 * 24 * 60, 0)} min por ano)`);
const serie = (...x) => x.reduce((a, b) => a * b, 1); L(`  3 dependências de 99,9% em série: ${f(serie(0.999, 0.999, 0.999) * 100, 3)}% · 5 de 99,9%: ${f(serie(...Array(5).fill(0.999)) * 100, 3)}% · 2 réplicas independentes de 99%: ${f((1 - 0.01 ** 2) * 100, 2)}%`);
