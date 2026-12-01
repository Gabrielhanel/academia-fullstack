// Monólito x serviço HTTP: latência de uma chamada e consistência de um passo em duas etapas. Loopback, uma máquina.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { CATALOGO } from './seeds.mjs';
const prng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const filho = (modo, porta, falha = '0') => spawn('node', ['micro/servicos.mjs', modo, porta, falha], { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
const esperar = async (porta) => { for (let i = 0; i < 50; i++) { try { await get(porta, '/estado', new http.Agent({ keepAlive: false })); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error('serviço não subiu'); };
const get = (porta, caminho, agent) => new Promise((ok, err) => { const r = http.get({ host: '127.0.0.1', port: porta, path: caminho, agent }, (res) => { let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => ok({ st: res.statusCode, corpo: b })); }); r.on('error', err); });
const pct = (a, p) => a[Math.min(a.length - 1, Math.ceil(p * a.length) - 1)];
const us = (ms) => (ms * 1000).toFixed(1) + ' µs';

const p1 = spawn; const sP = filho('precos', 39101), sE = filho('estoque', 39102, '0.1'), sE0 = filho('estoque', 39103, '0');
try {
  await Promise.all([esperar(39101), esperar(39102), esperar(39103)]);
  console.log('== 1. Latência de buscar um preço (sequencial, loopback)');
  const skus = Object.keys(CATALOGO); const N = 20000;
  let t0 = performance.now(); let soma = 0; for (let i = 0; i < N; i++) soma += CATALOGO[skus[i % 3]]; const tProc = (performance.now() - t0) / N;
  console.log(`função no mesmo processo (monólito): ${(tProc * 1e6).toFixed(0)} ns por chamada em média (N=${N})`);
  const keep = new http.Agent({ keepAlive: true, maxSockets: 1 }); await get(39101, '/preco/LIV-1', keep);
  const lat = []; for (let i = 0; i < N; i++) { const a = performance.now(); await get(39101, '/preco/' + skus[i % 3], keep); lat.push(performance.now() - a); } lat.sort((a, b) => a - b);
  console.log(`HTTP com conexão reutilizada (outro processo): p50 ${us(pct(lat, 0.5))} | p95 ${us(pct(lat, 0.95))} | p99 ${us(pct(lat, 0.99))} | razão p50/monólito ≈ ${(pct(lat, 0.5) / tProc).toFixed(0)}x`);
  const N2 = 3000; const lat2 = []; for (let i = 0; i < N2; i++) { const a = performance.now(); await get(39101, '/preco/' + skus[i % 3], new http.Agent({ keepAlive: false })); lat2.push(performance.now() - a); } lat2.sort((a, b) => a - b);
  console.log(`HTTP com NOVA conexão a cada chamada (N=${N2}): p50 ${us(pct(lat2, 0.5))} | p95 ${us(pct(lat2, 0.95))} | p99 ${us(pct(lat2, 0.99))}`);
  console.log('→ rede de loopback; em rede real, a latência por salto é de ordem maior (além de falhas parciais, timeouts e serialização)');
  keep.destroy();

  console.log('\n== 2. Consistência: reservar estoque e gravar o pedido (1.000 tentativas; o passo "gravar" falha em 10%)');
  const T = 1000; const falha = prng(99); const falhas = Array.from({ length: T }, () => falha() < 0.1); const nFalhas = falhas.filter(Boolean).length;
  // A) transação local (monólito): se gravar falha, desfaz a reserva na mesma operação
  let reservaLocal = 0, pedidosLocal = 0; for (let i = 0; i < T; i++) { reservaLocal++; try { if (falhas[i]) throw new Error('falha ao gravar'); pedidosLocal++; } catch { reservaLocal--; } }
  console.log(`A) transação local: ${nFalhas} falhas injetadas → reservas órfãs = ${reservaLocal - pedidosLocal}`);
  // B) dois serviços sem compensação
  const agent = new http.Agent({ keepAlive: true }); let pedidosB = 0; for (let i = 0; i < T; i++) { await get(39103, '/reservar', agent); if (!falhas[i]) pedidosB++; }
  const eB = JSON.parse((await get(39103, '/estado', agent)).corpo);
  console.log(`B) chamada remota sem compensação: reservas ativas = ${eB.ativas}, pedidos = ${pedidosB} → órfãs = ${eB.ativas - pedidosB}`);
  // C) saga: compensar com /liberar (idempotente); o serviço falha 10% ao liberar
  const liberar = async (id, tentativas) => { for (let k = 0; k < tentativas; k++) { const r = await get(39102, '/liberar?id=' + id, agent); if (r.st === 200) return true; } return false; };
  let pedidosC = 0, naoCompensadas = 0; for (let i = 0; i < T; i++) { const { id } = JSON.parse((await get(39102, '/reservar', agent)).corpo); if (!falhas[i]) { pedidosC++; continue; } if (!(await liberar(id, 1))) naoCompensadas++; }
  const eC = JSON.parse((await get(39102, '/estado', agent)).corpo);
  console.log(`C) saga com 1 tentativa de compensação (liberar falha em 10%): reservas ativas = ${eC.ativas}, pedidos = ${pedidosC} → órfãs = ${eC.ativas - pedidosC}`);
  let pedidosD = 0; const sE2 = filho('estoque', 39104, '0.1'); await esperar(39104);
  for (let i = 0; i < T; i++) { const { id } = JSON.parse((await get(39104, '/reservar', agent)).corpo); if (!falhas[i]) { pedidosD++; continue; } await (async () => { for (let k = 0; k < 5; k++) { const r = await get(39104, '/liberar?id=' + id, agent); if (r.st === 200) return; } })(); }
  const eD = JSON.parse((await get(39104, '/estado', agent)).corpo);
  console.log(`D) saga com até 5 tentativas (liberar idempotente): reservas ativas = ${eD.ativas}, pedidos = ${pedidosD} → órfãs = ${eD.ativas - pedidosD}`);
  sE2.kill(); agent.destroy();
} finally { sP.kill(); sE.kill(); sE0.kill(); }
