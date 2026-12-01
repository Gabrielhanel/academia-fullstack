// Experimento real: o serviço de que dependemos trava; comparar chamar sempre (com timeout) x circuit breaker.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { CircuitBreaker } from './breaker.mjs';
const PORTA = 39201, TIMEOUT = 1000;
const filho = spawn('node', ['flaky.mjs', String(PORTA)], { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
const get = (caminho, timeout = TIMEOUT) => new Promise((ok, err) => { const r = http.get({ host: '127.0.0.1', port: PORTA, path: caminho, agent: false, timeout }, (res) => { let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => (res.statusCode === 200 ? ok(b) : err(new Error('HTTP ' + res.statusCode)))); }); r.on('timeout', () => { r.destroy(); err(new Error('timeout')); }); r.on('error', err); });
const modo = (m) => get('/modo?m=' + m, 2000);
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  for (let i = 0; i < 50; i++) { try { await get('/chamadas', 200); break; } catch { await esperar(100); } }
  async function fase(nome, chamar) {
    await modo('ok'); const antes = Number(await get('/chamadas')); await modo('hang');
    const lat = [], res = []; let emVoo = 0, pico = 0; const ts0 = performance.now(); const promessas = [];
    for (let i = 0; i < 60; i++) {   // carga aberta: 1 requisição a cada 100 ms durante 6 s
      promessas.push((async () => { const a = performance.now(); emVoo++; pico = Math.max(pico, emVoo); try { await chamar(); res.push('ok'); } catch (e) { res.push(e.message); } finally { emVoo--; lat.push(performance.now() - a); } })());
      await esperar(100);
    }
    await Promise.all(promessas); const total = performance.now() - ts0; await modo('ok'); await esperar(50);
    const chamadasAoServidor = Number(await get('/chamadas')) - antes;
    const cont = res.reduce((m, r) => m.set(r, (m.get(r) || 0) + 1), new Map());
    console.log(`${nome}: latência p50 ${pct(lat, 0.5).toFixed(0)} ms | p95 ${pct(lat, 0.95).toFixed(0)} ms | pico de requisições em voo ${pico} | chamadas que chegaram ao servidor ${chamadasAoServidor} | resultados ${JSON.stringify(Object.fromEntries(cont))}`);
    await esperar(1200);
  }
  console.log(`== Serviço trava (responde em 5 s) por 6 s; cliente com timeout de ${TIMEOUT} ms; 60 requisições (1 a cada 100 ms)`);
  await fase('A) sem circuit breaker', () => get('/dados'));
  const cb = new CircuitBreaker({ limiteFalhas: 5, aberturaMs: 1000 });
  await fase('B) com circuit breaker (5 falhas → aberto por 1 s)', () => cb.executar(() => get('/dados')));
  console.log(`   breaker: chamadas reais ${cb.chamadasReais}, rejeitadas sem chamar ${cb.rejeitadas}, estado final ${cb.estado}`);
  await fase('A2) sem circuit breaker, timeout 200 ms', () => get('/dados', 200));
  const cb3 = new CircuitBreaker({ limiteFalhas: 5, aberturaMs: 1000 });
  await fase('B2) circuit breaker + timeout 200 ms', () => cb3.executar(() => get('/dados', 200)));
  console.log(`   breaker: chamadas reais ${cb3.chamadasReais}, rejeitadas sem chamar ${cb3.rejeitadas}`);
  console.log('\n== Recuperação: o serviço volta; quanto demora para o breaker voltar a fechar?');
  await modo('hang'); const cb2 = new CircuitBreaker({ limiteFalhas: 3, aberturaMs: 1000 });
  for (let i = 0; i < 3; i++) await cb2.executar(() => get('/dados', 300)).catch(() => {});
  console.log('após 3 falhas o estado é', cb2.estado); await modo('ok'); const t0 = performance.now(); let tentativas = 0, quando = null;
  while (performance.now() - t0 < 4000) { tentativas++; try { await cb2.executar(() => get('/dados', 300)); quando = performance.now() - t0; break; } catch { await esperar(100); } }
  console.log(`serviço recuperado; breaker voltou a fechar após ${quando?.toFixed(0)} ms (${tentativas} tentativas; tempo de abertura 1000 ms) → estado ${cb2.estado}`);
} finally { filho.kill(); }
