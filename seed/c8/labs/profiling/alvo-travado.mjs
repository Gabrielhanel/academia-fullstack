// Servidor que responde em ~2 ms e trava o laço de eventos por 1 s, uma vez, aos 3 s depois de iniciar.
import http from 'node:http';
const t0 = Date.now(); let travou = false;
http.createServer((req, res) => { if (!travou && Date.now() - t0 > 3000) { travou = true; const f = Date.now(); while (Date.now() - f < 1000); } setTimeout(() => res.end('ok'), 2); }).listen(Number(process.env.PORTA || 28201), '127.0.0.1');
