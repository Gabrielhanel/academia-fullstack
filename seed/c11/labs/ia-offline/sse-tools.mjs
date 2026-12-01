// (1) Streaming SSE: servidor HTTP local que emite eventos no formato do SSE; cliente com fetch e parser incremental.
// (2) Laço de tool calling com modelo SIMULADO (sem rede): o "modelo" pede ferramentas; o laço executa, valida e devolve resultados.
import http from 'node:http';
const srv = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' }); const partes = ['Olá', ', ', 'mundo', '!']; let i = 0; res.write('event: start\ndata: {"id":"m1"}\n\n'); const t = setInterval(() => { if (i < partes.length) res.write('event: delta\ndata: ' + JSON.stringify({ text: partes[i++] }) + '\n\n'); else { res.write('event: stop\ndata: {"reason":"end"}\n\n'); clearInterval(t); res.end(); } }, 20); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const t0 = performance.now(); const r = await fetch('http://127.0.0.1:' + port + '/'); const dec = new TextDecoder(); let buf = ''; const ev = []; let first = null;
for await (const ch of r.body) { buf += dec.decode(ch, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const raw = buf.slice(0, k); buf = buf.slice(k + 2); const e = { event: 'message', data: '' }; for (const l of raw.split('\n')) { if (l.startsWith('event:')) e.event = l.slice(6).trim(); else if (l.startsWith('data:')) e.data += l.slice(5).trim(); } ev.push(e); if (first === null && e.event === 'delta') first = performance.now() - t0; } }
console.log('eventos:', ev.map((e) => e.event).join(','), '| texto:', ev.filter((e) => e.event === 'delta').map((e) => JSON.parse(e.data).text).join(''), '| 1º delta em ms:', Math.round(first), '| total ms:', Math.round(performance.now() - t0));
srv.close();
// tool calling simulado
const tools = { somar: { schema: { a: 'number', b: 'number' }, run: ({ a, b }) => a + b }, clima: { schema: { cidade: 'string' }, run: ({ cidade }) => ({ cidade, graus: 21 }) } };
const roteiro = [{ tool: 'somar', input: { a: 2, b: 3 } }, { tool: 'clima', input: { cidade: 7 } }, { tool: 'clima', input: { cidade: 'Porto Alegre' } }, { tool: 'inexistente', input: {} }, { final: 'Fim.' }];
let passo = 0; const historico = [];
const modelo = () => roteiro[passo++];
for (let it = 0; it < 8; it++) { const m = modelo(); if (m.final) { historico.push({ final: m.final }); break; } const t = tools[m.tool]; if (!t) { historico.push({ tool: m.tool, erro: 'ferramenta desconhecida' }); continue; } const bad = Object.entries(t.schema).find(([k, ty]) => typeof m.input[k] !== ty); if (bad) { historico.push({ tool: m.tool, erro: 'entrada inválida: ' + bad[0] }); continue; } historico.push({ tool: m.tool, resultado: t.run(m.input) }); }
console.log(JSON.stringify(historico));
