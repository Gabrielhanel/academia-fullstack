import { CLIENTES, CATALOGO } from '../../seeds.mjs';
const pedidos = new Map(); let seq = 0;
export const clientesRepo = { buscar: (id) => CLIENTES[id] };
export const catalogoRepo = { preco: (sku) => CATALOGO[sku] };
export const pedidosRepo = { salvar: (p) => { if (!p.id) p.id = ++seq; pedidos.set(p.id, { ...p }); return p.id; }, obter: (id) => pedidos.get(id) };
