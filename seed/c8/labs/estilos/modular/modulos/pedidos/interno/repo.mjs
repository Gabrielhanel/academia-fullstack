const pedidos = new Map(); let seq = 0;
export const salvar = (p) => { if (!p.id) p.id = ++seq; pedidos.set(p.id, { ...p }); return p.id; };
export const obter = (id) => pedidos.get(id);
