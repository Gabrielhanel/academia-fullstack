// C8.7 — Perfil de CPU de verdade: executa a versão ingênua com `node --cpu-prof`, lê o .cpuprofile e lista as funções com maior tempo próprio; depois mede ingênua x otimizada.
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gerarVendas, relatorioIngenuo, relatorioOtimizado } from './relatorio.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 0) => n.toFixed(d);
const aqui = new URL('.', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'prof-'));
const alvo = "import('./relatorio.mjs').then(({gerarVendas, relatorioIngenuo}) => { const v = gerarVendas(20000); for (let i = 0; i < 3; i++) relatorioIngenuo(v); })";
const r = spawnSync('node', ['--cpu-prof', '--cpu-prof-dir=' + dir, '--cpu-prof-interval=500', '-e', alvo], { cwd: aqui });
if (r.status !== 0) { L('falha', r.stderr.toString()); process.exit(1); }
const arq = readdirSync(dir).find((x) => x.endsWith('.cpuprofile')); const p = JSON.parse(readFileSync(join(dir, arq), 'utf8'));
const nos = new Map(p.nodes.map((n) => [n.id, n])); const proprio = new Map(); const dt = p.timeDeltas;
for (let i = 0; i < p.samples.length; i++) { const n = nos.get(p.samples[i]); const k = n.callFrame.functionName || '(anônima)'; proprio.set(k + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1), (proprio.get(k + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1)) || 0) + dt[i]); }
const total = [...proprio.values()].reduce((a, b) => a + b, 0);
L(`== 1) Perfil de CPU da versão ingênua (20.000 vendas, 3 execuções): ${p.samples.length} amostras (intervalo de 0,5 ms), ${f(total / 1000)} ms no total`);
for (const [k, v] of [...proprio.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)) L(`  ${f(v / total * 100, 1).padStart(5)}%  ${f(v / 1000).padStart(6)} ms  ${k}`);
rmSync(dir, { recursive: true, force: true });

L('\n== 2) Ingênua x otimizada (mesma saída), mediana de 5 execuções');
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const n of [2000, 10000, 20000, 40000]) {
  const v = gerarVendas(n); const a = [], b = []; let igual = true;
  for (let i = 0; i < 5; i++) { let t = process.hrtime.bigint(); const x = relatorioIngenuo(v); a.push(Number(process.hrtime.bigint() - t) / 1e6); t = process.hrtime.bigint(); const y = relatorioOtimizado(v); b.push(Number(process.hrtime.bigint() - t) / 1e6); if (x !== y) igual = false; }
  L(`  ${String(n).padStart(6)} vendas: ingênua ${f(med(a), 1).padStart(8)} ms · otimizada ${f(med(b), 2).padStart(7)} ms · ganho ${f(med(a) / med(b), 0)}x · saídas idênticas: ${igual}`);
}
