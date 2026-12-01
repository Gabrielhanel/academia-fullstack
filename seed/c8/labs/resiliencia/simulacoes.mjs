// Simulações do laboratório C8.3: bulkhead (temporizadores reais), tempestade de retentativas, células (raio de impacto) e fila M/M/1. Sementes fixas.
import { performance } from 'node:perf_hooks';
const prng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
class Semaforo { constructor(n) { this.n = n; this.f = []; } async pegar() { if (this.n > 0) { this.n--; return; } await new Promise((r) => this.f.push(r)); } soltar() { const r = this.f.shift(); if (r) r(); else this.n++; } }

console.log('== 1. Bulkhead: dependência A lenta (300 ms) e B rápida (5 ms); 40 requisições a A e depois 20 a B (temporizadores reais)');
async function bulk(nome, semA, semB) {
  const chamar = async (sem, ms) => { const a = performance.now(); await sem.pegar(); try { await esperar(ms); } finally { sem.soltar(); } return performance.now() - a; };
  const ra = Array.from({ length: 40 }, () => chamar(semA, 300)); await esperar(50);
  const rb = await Promise.all(Array.from({ length: 20 }, () => chamar(semB, 5))); await Promise.all(ra);
  console.log(`${nome}: latência de B p50 ${pct(rb, 0.5).toFixed(0)} ms | p95 ${pct(rb, 0.95).toFixed(0)} ms`);
}
const comum = new Semaforo(10); await bulk('A) pool compartilhado de 10', comum, comum);
await bulk('B) bulkhead: 5 para A e 5 para B', new Semaforo(5), new Semaforo(5));

console.log('\n== 2. Tempestade de retentativas: 1.000 clientes falharam em t=0; o servidor atende 100 por janela de 100 ms');
function retentativas(politica) {
  const r = prng(11), N = 1000, CAP = 100, JANELA = 100; const cl = Array.from({ length: N }, () => ({ prox: 0, n: 0, ok: false }));
  let pico = 0, tentativas = 0, feitos = 0, t = 0;
  while (feitos < N && t < 600000) {
    const ativos = cl.filter((c) => !c.ok && c.prox >= t && c.prox < t + JANELA); if (t > 0) pico = Math.max(pico, ativos.length); tentativas += ativos.length;
    ativos.forEach((c, i) => { if (i < CAP) { c.ok = true; feitos++; } else { c.n++; c.prox = t + JANELA + politica(c.n, r); } });
    t += JANELA;
  }
  return { fim: t, pico, tentativas };
}
const politicas = { 'A) atraso fixo de 100 ms, sem jitter': () => 100, 'B) backoff exponencial (100 ms × 2^n, máx. 5 s), sem jitter': (n) => Math.min(5000, 100 * 2 ** n), 'C) backoff exponencial com jitter total': (n, r) => r() * Math.min(5000, 100 * 2 ** n) };
for (const [nome, p] of Object.entries(politicas)) { const x = retentativas(p); console.log(`${nome}: concluído em ${(x.fim / 1000).toFixed(1)} s | pico de retentativas numa janela de 100 ms: ${x.pico} | total de tentativas ${x.tentativas}`); }

console.log('\n== 3. Raio de impacto: 10 clientes (tenants), 1 deles barulhento (demanda 200/s; os outros 8/s); capacidade total 100/s');
const demanda = [200, ...Array(9).fill(8)];
const servido = (d, cap) => (d.reduce((a, b) => a + b, 0) <= cap ? d.map(() => 1) : d.map(() => cap / d.reduce((a, b) => a + b, 0)));
const comp = servido(demanda, 100); console.log(`A) pool compartilhado: fração atendida por cliente ${(comp[0] * 100).toFixed(0)}% → clientes degradados = ${comp.filter((x) => x < 1).length} de 10 (inclui os 9 normais: ${comp.slice(1).filter((x) => x < 1).length})`);
const celulas = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]; let degr = 0; const detalhes = [];
for (const c of celulas) { const f = servido(c.map((i) => demanda[i]), 20); c.forEach((i, k) => { if (f[k] < 1) degr++; }); detalhes.push(f[0]); }
console.log(`B) 5 células de capacidade 20 (2 clientes por célula): clientes degradados = ${degr} de 10 (a célula do barulhento atende ${(detalhes[0] * 100).toFixed(1)}%; as outras 4 atendem 100%)`);

console.log('\n== 4. Fila M/M/1 (serviço 100 req/s, 200.000 requisições simuladas): tempo de resposta x utilização');
const mm1 = (rho, semente) => { const r = prng(semente), mu = 100, lam = rho * mu, exp = (taxa) => -Math.log(1 - r()) / taxa; let chegada = 0, livre = 0; const resp = []; for (let i = 0; i < 200000; i++) { chegada += exp(lam); const inicio = Math.max(chegada, livre); livre = inicio + exp(mu); resp.push((livre - chegada) * 1000); } return { media: resp.reduce((a, b) => a + b, 0) / resp.length, p99: pct(resp, 0.99), teoria: 1000 / (mu - lam) }; };
console.log('utilização | resposta média simulada | teoria 1/(μ−λ) | p99 simulado');
for (const rho of [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]) { const x = mm1(rho, 100 + Math.round(rho * 100)); console.log(`${(rho * 100).toFixed(0).padStart(5)}%     | ${x.media.toFixed(1).padStart(10)} ms          | ${x.teoria.toFixed(1).padStart(8)} ms    | ${x.p99.toFixed(0).padStart(6)} ms`); }
