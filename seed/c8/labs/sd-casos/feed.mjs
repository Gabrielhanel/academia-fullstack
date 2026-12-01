// C8.9 — Feed de notícias com Redis real (lab-redis, conjuntos ordenados): fan-out na escrita x na leitura x híbrido, com 5 "celebridades" de 5.000 seguidores.
import { conectar } from '../brokers/_resp.mjs';
const L = (...a) => console.log(...a); const f = (n, d = 1) => n.toFixed(d);
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const r = prng(99);
const U = 5000, CEL = 5, SEG = 100;      // usuários, celebridades (ids 0..4, seguidas por todos), seguidos por usuário comum
const seguindo = Array.from({ length: U }, (_, u) => { const s = new Set([...Array(CEL).keys()]); while (s.size < SEG + CEL) { const x = CEL + Math.floor(r() * (U - CEL)); if (x !== u) s.add(x); } s.delete(u); return [...s]; });
const seguidores = Array.from({ length: U }, () => []); seguindo.forEach((lst, u) => lst.forEach((a) => seguidores[a].push(u)));
const c = await conectar(26379); const mem = async () => Number((await c.cmd('INFO', 'memory')).match(/used_memory:(\d+)/)[1]);
const LIM = 200, CURTOS = 20;
const medir = async (fn, n) => { const t = []; for (let i = 0; i < n; i++) { const t0 = process.hrtime.bigint(); await fn(i); t.push(Number(process.hrtime.bigint() - t0) / 1e6); } return med(t); };
L(`== ${U} usuários; cada um segue ${SEG} comuns + ${CEL} celebridades; seguidores: celebridade ${seguidores[0].length}, usuário comum ≈ ${f(seguidores.slice(CEL).reduce((a, b) => a + b.length, 0) / (U - CEL), 0)}`);
let relogio = 1;
// 1) Fan-out na escrita: o post é inserido na linha do tempo de cada seguidor
await c.cmd('FLUSHDB'); const m0 = await mem();
const postarEscrita = async (autor) => { const id = relogio++; const cmds = seguidores[autor].flatMap((s) => [['ZADD', 'tl:' + s, id, id], ['ZREMRANGEBYRANK', 'tl:' + s, 0, -(LIM + 1)]]); for (let i = 0; i < cmds.length; i += 2000) await c.pipeline(cmds.slice(i, i + 2000)); };
const wComum = await medir((i) => postarEscrita(CEL + (i % 50)), 30); const wCel = await medir((i) => postarEscrita(i % CEL), 10);
for (let u = CEL; u < 2000; u++) await postarEscrita(u);   // popula
const lerEscrita = (u) => c.cmd('ZREVRANGE', 'tl:' + u, 0, CURTOS - 1);
const rEscrita = await medir((i) => lerEscrita(CEL + (i % 4000)), 300); const m1 = await mem();
L(`  FAN-OUT NA ESCRITA : postar comum (≈ ${seguidores[CEL].length} seguidores) ${f(wComum)} ms · postar celebridade (${seguidores[0].length} seguidores, ${seguidores[0].length * 2} comandos) ${f(wCel)} ms · ler a linha do tempo ${f(rEscrita, 2)} ms · memória +${f((m1 - m0) / 1e6)} MB`);
// 2) Fan-out na leitura: o post só vai para a lista do autor; a leitura junta as listas de quem o usuário segue
await c.cmd('FLUSHDB'); const n0 = await mem();
const postarLeitura = async (autor) => { const id = relogio++; await c.cmd('ZADD', 'ap:' + autor, id, id); await c.cmd('ZREMRANGEBYRANK', 'ap:' + autor, 0, -(LIM + 1)); };
const wL = await medir((i) => postarLeitura(i % CEL), 30); for (let u = 0; u < 2000; u++) await postarLeitura(u);
const lerLeitura = async (u) => { const rs = await c.pipeline(seguindo[u].map((a) => ['ZREVRANGE', 'ap:' + a, 0, CURTOS - 1, 'WITHSCORES'])); const todos = rs.flatMap((x) => { const o = []; for (let i = 0; i < x.length; i += 2) o.push(Number(x[i + 1])); return o; }); return todos.sort((a, b) => b - a).slice(0, CURTOS); };
const rL = await medir((i) => lerLeitura(CEL + (i % 1500)), 100); const n1 = await mem();
L(`  FAN-OUT NA LEITURA : postar (qualquer autor) ${f(wL, 2)} ms (2 comandos) · ler: ${SEG + CEL} listas em pipeline + mescla ${f(rL, 2)} ms · memória +${f((n1 - n0) / 1e6)} MB`);
// 3) Híbrido: comuns por fan-out na escrita; celebridades mescladas na leitura (5 listas)
await c.cmd('FLUSHDB'); const h0 = await mem();
const postarHib = async (autor) => { if (autor < CEL) return postarLeitura(autor); const id = relogio++; const cmds = seguidores[autor].flatMap((s) => [['ZADD', 'tl:' + s, id, id], ['ZREMRANGEBYRANK', 'tl:' + s, 0, -(LIM + 1)]]); for (let i = 0; i < cmds.length; i += 2000) await c.pipeline(cmds.slice(i, i + 2000)); };
const wHc = await medir((i) => postarHib(CEL + (i % 50)), 30); const wHcel = await medir((i) => postarHib(i % CEL), 30); for (let u = CEL; u < 2000; u++) await postarHib(u); for (let u = 0; u < CEL; u++) await postarHib(u);
const lerHib = async (u) => { const [tl, ...cel] = await c.pipeline([['ZREVRANGE', 'tl:' + u, 0, CURTOS - 1, 'WITHSCORES'], ...[...Array(CEL).keys()].map((a) => ['ZREVRANGE', 'ap:' + a, 0, CURTOS - 1, 'WITHSCORES'])]); const o = []; for (const x of [tl, ...cel]) for (let i = 0; i < x.length; i += 2) o.push(Number(x[i + 1])); return o.sort((a, b) => b - a).slice(0, CURTOS); };
const rH = await medir((i) => lerHib(CEL + (i % 1500)), 300); const h1 = await mem();
L(`  HÍBRIDO            : postar comum ${f(wHc)} ms · postar celebridade ${f(wHcel, 2)} ms · ler (1 linha do tempo + ${CEL} listas de celebridades) ${f(rH, 2)} ms · memória +${f((h1 - h0) / 1e6)} MB`);
L(`  (cada medida é a mediana de 10 a 300 repetições; um cliente, loopback, contêiner; ${LIM} itens por linha do tempo)`);
c.fechar(); process.exit(0);
