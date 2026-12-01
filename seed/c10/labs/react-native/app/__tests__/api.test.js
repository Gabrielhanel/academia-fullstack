/** @jest-environment node */
// fetch contra servidor HTTP local real: status, timeout (AbortController), retentativa, JSON malformado.
const http = require('http');
const { fetch } = require('undici'); // no Jest o fetch do RN é um mock; undici implementa o mesmo padrão WHATWG fetch
let srv, base, chamadas = {};
beforeAll(async () => {
  srv = http.createServer((req, res) => {
    chamadas[req.url] = (chamadas[req.url] || 0) + 1;
    if (req.url === '/ok') { res.setHeader('content-type', 'application/json'); return res.end('[{"id":1},{"id":2}]'); }
    if (req.url === '/instavel') { if (chamadas[req.url] < 3) { res.statusCode = 503; return res.end('{}'); } return res.end('{"ok":true}'); }
    if (req.url === '/lento') return setTimeout(() => res.end('[]'), 300);
    if (req.url === '/quebrado') return res.end('{ nao e json');
    res.statusCode = 404; res.end('{}');
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + srv.address().port;
});
afterAll(() => srv.close());
async function pegar(path, ms = 2000) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(base + path, { signal: ac.signal }); if (!r.ok) return { ok: false, motivo: 'HTTP ' + r.status }; try { return { ok: true, dados: await r.json() }; } catch { return { ok: false, motivo: 'JSON inválido' }; } }
  catch (e) { return { ok: false, motivo: e.name === 'AbortError' ? 'timeout' : 'rede: ' + e.name }; } finally { clearTimeout(t); }
}
test('fetch: cenários', async () => {
  const r = [await pegar('/ok'), await pegar('/nada'), await pegar('/quebrado'), await pegar('/lento', 100)];
  console.log('RESULTADO fetch: /ok →', JSON.stringify(r[0]), '| /nada →', r[1].motivo, '| /quebrado →', r[2].motivo, '| /lento (prazo 100 ms) →', r[3].motivo);
  console.log('RESULTADO fetch: fetch NÃO rejeita em 404/503 (r.ok é false): só rejeita em falha de rede/abort');
});
test('retentativa em 5xx', async () => {
  let r; let n = 0;
  for (; n < 3; n++) { r = await pegar('/instavel'); if (r.ok || !r.motivo.startsWith('HTTP 5')) { n++; break; } }
  console.log('RESULTADO retentativa: ok =', r.ok, 'após', chamadas['/instavel'], 'chamadas (503, 503, 200)');
});
test('JSON grande', async () => {
  const corpo = JSON.stringify(Array.from({ length: 100000 }, (_, i) => ({ id: i, nome: 'produto ' + i, preco: i })));
  const t0 = performance.now(); const o = JSON.parse(corpo); const ms = Math.round(performance.now() - t0);
  console.log('RESULTADO JSON.parse de', (corpo.length / 1e6).toFixed(1), 'MB e', o.length, 'itens:', ms, 'ms (Node/V8; no celular roda em Hermes, não medido)');
});
