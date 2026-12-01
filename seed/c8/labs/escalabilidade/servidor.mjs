// Servidor de teste: /cpu?ms=N (ocupa a CPU por N ms), /io?ms=N (espera N ms, sem CPU). WORKERS=N usa o módulo cluster (processos que compartilham a porta).
import http from 'node:http';
import cluster from 'node:cluster';
const PORTA = Number(process.env.PORTA || 28080), WORKERS = Number(process.env.WORKERS || 1);
if (WORKERS > 1 && cluster.isPrimary) { for (let i = 0; i < WORKERS; i++) cluster.fork(); }
else http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const ms = Number(u.searchParams.get('ms') || 5);
  if (u.pathname === '/cpu') { const t = process.hrtime.bigint(); while (Number(process.hrtime.bigint() - t) / 1e6 < ms); res.end('ok'); }
  else if (u.pathname === '/io') setTimeout(() => res.end('ok'), ms);
  else res.end('ok');
}).listen(PORTA, '127.0.0.1');
