// Casos de uso: dependem de PORTAS (objetos com métodos), nunca de adaptadores concretos
import { Pedido } from '../dominio/Pedido.mjs';
import { Dinheiro } from '../dominio/Dinheiro.mjs';
export const criarCasosDeUso = ({ repositorio, catalogo, clientes, notificador }) => ({
  criarPedido({ clienteId, itens }) {
    const c = clientes.buscar(clienteId); if (!c) throw new Error('cliente inexistente');
    const p = new Pedido({ clienteId, descontoPercentual: c.nivel === 'ouro' ? 0.1 : 0 });
    for (const { sku, qtd } of itens) { const preco = catalogo.preco(sku); if (preco === undefined) throw new Error('sku inexistente'); p.adicionar(sku, qtd, new Dinheiro(preco)); }
    p.id = repositorio.proximoId(); p.confirmarCriacao(); repositorio.salvar(p, itens.map((i) => ({ ...i, preco: catalogo.preco(i.sku) })));
    return { id: p.id, total: p.total.centavos, desconto: p.desconto.centavos };
  },
  pagar(id) { const p = repositorio.obter(id); if (!p) throw new Error('pedido inexistente'); p.pagar(); repositorio.salvar(p); for (const e of p.puxarEventos()) if (e.tipo === 'PedidoPago') notificador.avisar(`pedido ${id} pago`); },
  obter(id) { const p = repositorio.obter(id); return p && { id: p.id, status: p.status, total: p.total.centavos }; }
});
