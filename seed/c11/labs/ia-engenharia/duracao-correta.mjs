export function duracao(txt) {
  const s = String(txt).trim().toLowerCase().replace(/\s+/g, '');
  if (!s || !/^(\d+[dhms])+$/.test(s)) throw new Error('duração inválida');
  const f = { d: 86400, h: 3600, m: 60, s: 1 }; const vistos = new Set(); let total = 0;
  for (const [, n, u] of s.matchAll(/(\d+)([dhms])/g)) { if (vistos.has(u)) throw new Error('duração inválida'); vistos.add(u); total += Number(n) * f[u]; }
  return total;
}
