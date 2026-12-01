// C8.6 — Balanceamento de carga: simulação de eventos discretos (semente fixa) com 3 servidores de velocidades diferentes, e hash consistente x módulo (100.000 chaves).
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const SERVICO = [5, 10, 20];   // ms por requisição (capacidades: 200, 100 e 50 req/s; total 350 req/s)
const simula = (politica, taxa, N = 60000, semente = 7) => {
  const r = prng(semente), exp = (m) => -Math.log(1 - r()) * m; let t = 0; const livre = [0, 0, 0], fim = [[], [], []], lat = [], cont = [0, 0, 0]; let rr = 0, wrr = 0; const peso = [4, 2, 1];
  const emVoo = (i, agora) => fim[i].filter((x) => x > agora).length;
  for (let n = 0; n < N; n++) {
    t += exp(1000 / taxa); let i;
    if (politica === 'round-robin') i = rr++ % 3;
    else if (politica === 'aleatório') i = Math.floor(r() * 3);
    else if (politica === 'menos conexões') { const c = [0, 1, 2].map((k) => emVoo(k, t)); i = c.indexOf(Math.min(...c)); }
    else if (politica === 'duas escolhas (p2c)') { const a = Math.floor(r() * 3); let b = Math.floor(r() * 3); while (b === a) b = Math.floor(r() * 3); i = emVoo(a, t) <= emVoo(b, t) ? a : b; }
    else { const seq = [0, 0, 0, 0, 1, 1, 2]; i = seq[wrr++ % 7]; void peso; }
    const ini = Math.max(t, livre[i]); const dur = exp(SERVICO[i]); livre[i] = ini + dur; fim[i].push(livre[i]); if (fim[i].length > 400) fim[i] = fim[i].filter((x) => x > t); lat.push(livre[i] - t); cont[i]++;
  }
  return { p50: q(lat, 0.5), p99: q(lat, 0.99), media: lat.reduce((a, b) => a + b, 0) / lat.length, cont };
};
for (const taxa of [200, 280]) {
  L(`== Carga de ${taxa} req/s (${f(taxa / 350 * 100)}% da capacidade total de 350 req/s) sobre servidores de 5, 10 e 20 ms (capacidades 200/100/50 req/s), 60.000 requisições simuladas`);
  for (const p of ['round-robin', 'aleatório', 'rodízio ponderado 4:2:1', 'menos conexões', 'duas escolhas (p2c)']) { const r = simula(p, taxa); L(`  ${p.padEnd(26)} média ${f(r.media, 1).padStart(8)} ms · p50 ${f(r.p50, 1).padStart(8)} ms · p99 ${f(r.p99, 1).padStart(9)} ms · parcela por servidor ${r.cont.map((c) => f(c / 600) + '%').join(' / ')}`); }
}

L('\n== Hash consistente x módulo: quantas das 100.000 chaves mudam de nó ao passar de 10 para 11 nós');
const h32 = (s) => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return h >>> 0; };
const chaves = Array.from({ length: 100000 }, (_, i) => 'chave-' + i);
const mod = (n) => (k) => h32(k) % n;
const anel = (nos, v) => { const pts = []; for (let n = 0; n < nos; n++) for (let j = 0; j < v; j++) pts.push([h32('no' + n + '#' + j), n]); pts.sort((a, b) => a[0] - b[0]); return (k) => { const h = h32(k); let lo = 0, hi = pts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pts[m][0] < h) lo = m + 1; else hi = m; } return pts[lo % pts.length][1]; }; };
const moveu = (a, b) => chaves.filter((k) => a(k) !== b(k)).length / chaves.length * 100;
const carga = (fn, nos) => { const c = Array(nos).fill(0); for (const k of chaves) c[fn(k)]++; return Math.max(...c) / (chaves.length / nos); };
L(`  módulo (hash % n): ${f(moveu(mod(10), mod(11)), 1)}% das chaves mudam (ideal 9,1%)`);
for (const v of [1, 10, 100, 500]) L(`  anel com ${String(v).padStart(3)} pontos virtuais por nó: ${f(moveu(anel(10, v), anel(11, v)), 1)}% mudam · maior nó com ${f(carga(anel(10, v), 10), 2)}x a média (10 nós)`);
