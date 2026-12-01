// Servidor de chat (WebSocket com a biblioteca ws): salas, difusão local e, com REDIS=1, difusão entre servidores por Pub/Sub do Redis.
import { ws } from '../brokers/_dep.mjs';
import { conectar } from '../brokers/_resp.mjs';
const { WebSocketServer } = ws();
const PORTA = Number(process.env.PORTA), ID = process.env.ID || String(PORTA);
const salas = new Map();   // sala → Set de sockets
const entrega = (sala, texto) => { for (const s of salas.get(sala) || []) if (s.readyState === 1) s.send(texto); };
let pub = null;
if (process.env.REDIS) {
  pub = await conectar(26379); const sub = await conectar(26379);
  sub.onPush((m) => { const [, canal, corpo] = m; const i = corpo.indexOf('|'); if (corpo.slice(0, i) !== ID) entrega(Number(canal.slice(5)), corpo.slice(i + 1)); });
  sub.cmd('SUBSCRIBE', ...Array.from({ length: 10 }, (_, i) => 'sala:' + i)).catch(() => {});
}
const wss = new WebSocketServer({ port: PORTA, host: '127.0.0.1' });
wss.on('connection', (s) => {
  s.on('message', (d) => { const texto = d.toString(); const m = JSON.parse(texto);
    if (m.tipo === 'entrar') { if (!salas.has(m.sala)) salas.set(m.sala, new Set()); salas.get(m.sala).add(s); s.send('{"tipo":"ok"}'); }
    else if (m.tipo === 'rss') s.send(JSON.stringify({ tipo: 'rss', rss: process.memoryUsage().rss, conexoes: wss.clients.size }));
    else if (m.tipo === 'msg') { entrega(m.sala, texto); if (pub) pub.cmd('PUBLISH', 'sala:' + m.sala, ID + '|' + texto); } });
  s.on('close', () => { for (const g of salas.values()) g.delete(s); });
});
