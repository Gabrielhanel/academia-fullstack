// Sugestão "plausível" de um assistente (escrita à mão para o laboratório): parece certa, mas aceita entrada inválida e repetições.
export function duracao(txt) {
  const f = { d: 86400, h: 3600, m: 60, s: 1 };
  let total = 0;
  for (const m of String(txt).toLowerCase().matchAll(/(\d+)\s*([dhms])/g)) total += Number(m[1]) * f[m[2]];
  return total;
}
