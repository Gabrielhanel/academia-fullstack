import { CLIENTES, CATALOGO } from '../../seeds.mjs';
import { Pedido } from '../dominio/Pedido.mjs';
export const clientesMemoria = { buscar: (id) => CLIENTES[id] };
export const catalogoMemoria = { preco: (sku) => CATALOGO[sku] };
export function repositorioMemoria() {
  const m = new Map(); let seq = 0;
  return { proximoId: () => ++seq,
    salvar(p, itensComPreco) { const antigo = m.get(p.id); m.set(p.id, { id: p.id, clienteId: p.clienteId, descontoPercentual: p.descontoPercentual, status: p.status, itens: itensComPreco || antigo.itens }); },
    obter(id) { const d = m.get(id); return d && Pedido.restaurar(d); } };
}
export function notificadorMemoria() { const caixa = []; return { avisar: (m) => caixa.push(m), lista: () => caixa.slice() }; }
