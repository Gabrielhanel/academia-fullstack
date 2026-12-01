// C9.3 — Ktor/Netty: endpoint que SUSPENDE (delay) x endpoint que BLOQUEIA a thread (Thread.sleep). Sobe/derruba o contêiner lab-ktor (rede do host, porta 28600).
import { execSync } from 'node:child_process';
import { carga } from '../../../c8/labs/escalabilidade/carga.mjs';
const L = (...a) => console.log(...a);
const sh = (c) => execSync(c, { encoding: 'utf8' }).trim();
const dorme = (n) => new Promise((r) => setTimeout(r, n));
sh('docker rm -f lab-ktor 2>/dev/null || true');
sh(`docker run -d --name lab-ktor --network host --memory 1g -v "${process.cwd()}/kt/target:/app:ro" eclipse-temurin:21-jdk java -cp "/app/classes:/app/lib/*" lab.ServidorKt`);
let ok = false; for (let i = 0; i < 60 && !ok; i++) { await dorme(500); try { ok = (await fetch('http://127.0.0.1:28600/publico/ping')).ok; } catch {} }
L('== ' + sh('docker logs lab-ktor 2>&1 | grep "Ktor/Netty" | head -1'));
await carga({ porta: 28600, caminho: '/publico/espera?ms=100', concorrencia: 50, duracaoMs: 1500 });
L('== /publico/espera?ms=1000 (delay: suspende a corrotina, não bloqueia a thread)');
for (const c of [200, 1000, 5000]) { const r = await carga({ porta: 28600, caminho: '/publico/espera?ms=1000', concorrencia: c, duracaoMs: 8000 }); L(`  ${String(c).padStart(5)} clientes simultâneos: ${r.rps.toFixed(0).padStart(6)} req/s · p50 ${r.p50.toFixed(0)} ms · p99 ${r.p99.toFixed(0)} ms · erros ${r.erros}`); }
L('  memória do contêiner após a carga: ' + sh("docker stats --no-stream --format '{{.MemUsage}}' lab-ktor"));
L('== /publico/bloqueia?ms=100 (Thread.sleep dentro do manipulador: ocupa uma thread do Netty)');
for (const c of [50, 200, 1000]) { const r = await carga({ porta: 28600, caminho: '/publico/bloqueia?ms=100', concorrencia: c, duracaoMs: 6000 }); L(`  ${String(c).padStart(5)} clientes simultâneos: ${r.rps.toFixed(0).padStart(6)} req/s · p50 ${r.p50.toFixed(0)} ms · p99 ${r.p99.toFixed(0)} ms · erros ${r.erros}`); }
const ping = await carga({ porta: 28600, caminho: '/publico/ping', concorrencia: 50, duracaoMs: 3000 }); L(`== /publico/ping (50 clientes): ${ping.rps.toFixed(0)} req/s · p50 ${ping.p50.toFixed(1)} ms · p99 ${ping.p99.toFixed(1)} ms`);
sh('docker rm -f lab-ktor');
