// Serviço instável (processo próprio): GET /dados responde conforme o modo; POST /modo?m=ok|hang|erro troca o modo.
import http from 'node:http';
let modo = 'ok', chamadas = 0;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/modo') { modo = u.searchParams.get('m'); res.end('ok'); return; }
  if (u.pathname === '/chamadas') { res.end(String(chamadas)); return; }
  chamadas++;
  if (modo === 'ok') return setTimeout(() => res.end('dados'), 5);
  if (modo === 'erro') { res.statusCode = 500; return res.end('erro'); }
  setTimeout(() => res.end('tarde demais'), 5000);   // "hang": responde tarde demais
}).listen(Number(process.argv[2]), '127.0.0.1');
