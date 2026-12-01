import * as servico from '../negocio/pedidoService.mjs';
export const criarApp = () => ({ criarPedido: servico.criarPedido, pagar: servico.pagar, obter: servico.obter, notificacoes: () => servico.avisos.slice() });
