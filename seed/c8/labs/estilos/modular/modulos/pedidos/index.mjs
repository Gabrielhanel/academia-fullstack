import * as s from './interno/servico.mjs';
import * as n from '../notificacoes/index.mjs';
export const criarApp = () => ({ criarPedido: s.criarPedido, pagar: s.pagar, obter: s.obter, notificacoes: n.lista });
