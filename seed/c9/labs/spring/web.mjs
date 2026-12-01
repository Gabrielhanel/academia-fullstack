// C9.2 — Spring MVC com Tomcat: threads de plataforma (200) x threads virtuais, endpoint que bloqueia 1 s. Sobe/derruba o contêiner lab-app (rede do host, porta 28500).
import { execSync } from 'node:child_process';
import { carga } from '../../../c8/labs/escalabilidade/carga.mjs';
const L = (...a) => console.log(...a);
const sh = (c) => execSync(c, { encoding: 'utf8' }).trim();
const dorme = (n) => new Promise((r) => setTimeout(r, n));
for (const [nome, virtual] of [['Tomcat com threads de plataforma (padrão: até 200)', false], ['Tomcat com threads virtuais (spring.threads.virtual.enabled=true)', true]]) {
  sh('docker rm -f lab-app 2>/dev/null || true');
  sh(`docker run -d --name lab-app --network host --memory 1g -v "${process.cwd()}/loja/target:/app:ro" eclipse-temurin:21-jdk java -jar /app/loja-0.0.1.jar --spring.jpa.hibernate.ddl-auto=none --spring.threads.virtual.enabled=${virtual}`);
  let ok = false; for (let i = 0; i < 90 && !ok; i++) { await dorme(1000); try { ok = (await fetch('http://127.0.0.1:28500/publico/ping')).ok; } catch {} }
  const log = sh('docker logs lab-app 2>&1 | grep -E "Started Loja" | head -1').replace(/.*Started Loja in /, 'Started Loja in ');
  L(`== ${nome} · ${log}`);
  const ping = await (await fetch('http://127.0.0.1:28500/publico/espera?ms=1')).json(); L(`  thread virtual? ${ping.virtual}`);
  await carga({ porta: 28500, caminho: '/publico/espera?ms=1000', concorrencia: 50, duracaoMs: 1500 });   // aquecimento
  for (const c of [100, 200, 400, 1000]) { const r = await carga({ porta: 28500, caminho: '/publico/espera?ms=1000', concorrencia: c, duracaoMs: 8000 }); L(`  ${String(c).padStart(4)} clientes simultâneos: ${r.rps.toFixed(0).padStart(6)} req/s · p50 ${r.p50.toFixed(0)} ms · p99 ${r.p99.toFixed(0)} ms · erros ${r.erros}`); }
  const rss = sh("docker stats --no-stream --format '{{.MemUsage}}' lab-app"); L(`  memória do contêiner: ${rss}`);
  sh('docker rm -f lab-app');
}
