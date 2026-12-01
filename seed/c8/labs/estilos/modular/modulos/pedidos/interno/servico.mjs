import * as catalogo from '../../catalogo/index.mjs';
import * as clientes from '../../clientes/index.mjs';
import * as notificacoes from '../../notificacoes/index.mjs';
import * as repo from './repo.mjs';
import { DESCONTO_OURO, LIMITE_DESCONTO } from '../../../../seeds.mjs';
export function criarPedido({ clienteId, itens }) {
  if (!clientes.existe(clienteId)) throw new Error('cliente inexistente');
  let total = 0;
  for (const { sku, qtd } of itens) { const p = catalogo.preco(sku); if (p === undefined) throw new Error('sku inexistente'); if (!(qtd >= 1 && qtd <= 10)) throw new Error('quantidade inválida'); total += p * qtd; }
  const desconto = clientes.nivelDe(clienteId) === 'ouro' && total >= LIMITE_DESCONTO ? Math.round(total * DESCONTO_OURO) : 0;
  const id = repo.salvar({ clienteId, itens, total: total - desconto, desconto, status: 'pendente' });
  return { id, total: total - desconto, desconto };
}
export function pagar(id) { const p = repo.obter(id); if (!p) throw new Error('pedido inexistente'); if (p.status === 'pago') throw new Error('pedido já pago'); p.status = 'pago'; repo.salvar(p); notificacoes.avisar(`pedido ${id} pago`); }
export const obter = (id) => repo.obter(id);
