import { clientesRepo, catalogoRepo, pedidosRepo } from '../dados/repositorios.mjs';
import { DESCONTO_OURO, LIMITE_DESCONTO } from '../../seeds.mjs';
export const avisos = [];
export function criarPedido({ clienteId, itens }) {
  const c = clientesRepo.buscar(clienteId); if (!c) throw new Error('cliente inexistente');
  let total = 0;
  for (const { sku, qtd } of itens) { const p = catalogoRepo.preco(sku); if (p === undefined) throw new Error('sku inexistente'); if (!(qtd >= 1 && qtd <= 10)) throw new Error('quantidade inválida'); total += p * qtd; }
  const desconto = c.nivel === 'ouro' && total >= LIMITE_DESCONTO ? Math.round(total * DESCONTO_OURO) : 0;
  const id = pedidosRepo.salvar({ clienteId, itens, total: total - desconto, desconto, status: 'pendente' });
  return { id, total: total - desconto, desconto };
}
export function pagar(id) { const p = pedidosRepo.obter(id); if (!p) throw new Error('pedido inexistente'); if (p.status === 'pago') throw new Error('pedido já pago'); p.status = 'pago'; pedidosRepo.salvar(p); avisos.push(`pedido ${id} pago`); }
export const obter = (id) => pedidosRepo.obter(id);
