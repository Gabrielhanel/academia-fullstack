import { Dinheiro } from './Dinheiro.mjs';
// Agregado raiz: protege as invariantes e emite eventos de domínio
export class Pedido {
  #itens = []; #status = 'pendente'; #eventos = [];
  constructor({ id = null, clienteId, descontoPercentual = 0 }) { Object.assign(this, { id, clienteId }); this.descontoPercentual = descontoPercentual; }
  adicionar(sku, qtd, preco) {
    if (this.#status !== 'pendente') throw new Error('pedido não pode ser alterado');
    if (!(qtd >= 1 && qtd <= 10)) throw new Error('quantidade inválida');
    this.#itens.push({ sku, qtd, subtotal: preco.vezes(qtd) });
  }
  get bruto() { return this.#itens.reduce((a, i) => a.somar(i.subtotal), new Dinheiro(0)); }
  get desconto() { return this.bruto.centavos >= 10000 ? this.bruto.percentual(this.descontoPercentual) : new Dinheiro(0); }
  get total() { return this.bruto.menos(this.desconto); }
  get status() { return this.#status; }
  get itens() { return this.#itens.map((i) => ({ sku: i.sku, qtd: i.qtd })); }
  confirmarCriacao() { if (!this.#itens.length) throw new Error('pedido vazio'); this.#eventos.push({ tipo: 'PedidoCriado', pedidoId: this.id, total: this.total.centavos }); }
  pagar() { if (this.#status === 'pago') throw new Error('pedido já pago'); this.#status = 'pago'; this.#eventos.push({ tipo: 'PedidoPago', pedidoId: this.id }); }
  puxarEventos() { const e = this.#eventos; this.#eventos = []; return e; }
  static restaurar(dados) { const p = new Pedido({ id: dados.id, clienteId: dados.clienteId, descontoPercentual: dados.descontoPercentual }); for (const i of dados.itens) p.adicionar(i.sku, i.qtd, new Dinheiro(i.preco)); p.#status = dados.status; return p; }
}
