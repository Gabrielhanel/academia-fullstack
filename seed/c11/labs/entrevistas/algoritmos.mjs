// Resolução de problemas: duas soluções para o mesmo problema, com complexidade DIFERENTE, medidas no Node (timings reais desta máquina).
import { performance } from 'node:perf_hooks';
// Problema 1: existe par com soma alvo? (two sum)
const parQuadratico = (a, alvo) => { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === alvo) return true; return false; };
const parLinear = (a, alvo) => { const v = new Set(); for (const x of a) { if (v.has(alvo - x)) return true; v.add(x); } return false; };
// Problema 2: maior soma de subvetor de tamanho k (janela deslizante) x recalcular a soma a cada janela
const janelaIngenua = (a, k) => { let m = -Infinity; for (let i = 0; i + k <= a.length; i++) { let s = 0; for (let j = i; j < i + k; j++) s += a[j]; m = Math.max(m, s); } return m; };
const janelaDeslizante = (a, k) => { let s = 0; for (let i = 0; i < k; i++) s += a[i]; let m = s; for (let i = k; i < a.length; i++) { s += a[i] - a[i - k]; m = Math.max(m, s); } return m; };
// Problema 3: busca em vetor ordenado: linear x binária
const linear = (a, x) => { for (let i = 0; i < a.length; i++) if (a[i] === x) return i; return -1; };
const binaria = (a, x) => { let l = 0, h = a.length - 1; while (l <= h) { const m = (l + h) >> 1; if (a[m] === x) return m; if (a[m] < x) l = m + 1; else h = m - 1; } return -1; };
const tempo = (f) => { const t = performance.now(); const r = f(); return [performance.now() - t, r]; };
console.log('Node', process.version);
for (const n of [2000, 20000]) {
  const a = Array.from({ length: n }, (_, i) => i * 2); const alvo = -1; // sem par: pior caso
  const [t1, r1] = tempo(() => parQuadratico(a, alvo)); const [t2, r2] = tempo(() => parLinear(a, alvo));
  console.log('two-sum n=' + n, 'O(n²):', t1.toFixed(1), 'ms', 'O(n):', t2.toFixed(2), 'ms', 'mesmo resultado:', r1 === r2);
}
{ const n = 200000, k = 1000; const a = Array.from({ length: n }, (_, i) => (i * 7919) % 1000 - 500); const [t1, r1] = tempo(() => janelaIngenua(a, k)); const [t2, r2] = tempo(() => janelaDeslizante(a, k)); console.log('janela n=' + n + ' k=' + k, 'ingênua O(n·k):', t1.toFixed(1), 'ms', 'deslizante O(n):', t2.toFixed(2), 'ms', 'mesmo resultado:', r1 === r2); }
{ const n = 5000000; const a = Array.from({ length: n }, (_, i) => i); const alvo = n - 1; const [t1, r1] = tempo(() => linear(a, alvo)); const [t2, r2] = tempo(() => binaria(a, alvo)); console.log('busca n=' + n, 'linear O(n):', t1.toFixed(2), 'ms', 'binária O(log n):', t2.toFixed(4), 'ms', 'mesmo índice:', r1 === r2); }
