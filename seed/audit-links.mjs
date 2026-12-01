// Reabre TODAS as URLs citadas nas ondas C1–C11 (GET real; curl como segunda tentativa) sem alterar nenhum cache. Uso: node seed/audit-links.mjs
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const ex = promisify(execFile);
const urls = new Map();
for (let n = 1; n <= 11; n++) {
  const m = await import('./c' + n + '/index.mjs'); const list = await m['loadC' + n]();
  for (const { W } of list) {
    const add = (r) => { if (r && r.url) urls.set(r.url, (urls.get(r.url) || 0) + 1); };
    W.lessons.forEach((l) => l.refs.forEach(add)); (W.course.supplement.officialRefs || []).forEach(add); (W.course.materials || []).forEach(add);
  }
}
const lista = [...urls.keys()]; const bad = []; let i = 0;
const check = async (u) => {
  try { const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'academia-v2-ref-check/1.0' }, signal: AbortSignal.timeout(25000) }); if (r.ok) return true; } catch {}
  try { const { stdout } = await ex('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '-L', '--max-time', '40', '-A', 'academia-v2-ref-check/1.0', u]); return stdout.trim() === '200'; } catch { return false; }
};
await Promise.all(Array.from({ length: 10 }, async () => { while (i < lista.length) { const u = lista[i++]; if (!(await check(u))) bad.push(u); } }));
console.log(lista.length + ' URLs únicas; ' + (lista.length - bad.length) + ' abertas com HTTP 200; ' + bad.length + ' com problema');
bad.forEach((u) => console.log('✖', u));
process.exit(bad.length ? 1 : 0);
