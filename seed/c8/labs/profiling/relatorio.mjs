// C8.7 — Aplicação com ponto quente: versão ingênua x otimizada. Usada pelo perfil de CPU (node --cpu-prof) e pela medição.
export function gerarVendas(n, semente = 11) {
  let s = semente; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  return Array.from({ length: n }, (_, i) => ({ id: i, cliente: 'c' + Math.floor(r() * n / 4), valor: Math.round(r() * 10000) / 100 }));
}
// Ingênua: deduplica clientes com Array.includes (O(n²)), reordena a cada inserção e serializa a cada linha.
export function relatorioIngenuo(vendas) {
  const clientes = []; const totais = {};
  for (const v of vendas) { if (!clientes.includes(v.cliente)) clientes.push(v.cliente); totais[v.cliente] = (totais[v.cliente] || 0) + v.valor; }
  const linhas = clientes.map((c) => JSON.stringify({ cliente: c, total: Math.round(totais[c] * 100) / 100 }));
  return linhas.sort().join('\n');
}
// Otimizada: Map para totais, uma ordenação, uma serialização por cliente sem JSON.stringify repetido.
export function relatorioOtimizado(vendas) {
  const totais = new Map();
  for (const v of vendas) totais.set(v.cliente, (totais.get(v.cliente) || 0) + v.valor);
  const linhas = []; for (const [c, t] of totais) linhas.push('{"cliente":"' + c + '","total":' + Math.round(t * 100) / 100 + '}');
  return linhas.sort().join('\n');
}
