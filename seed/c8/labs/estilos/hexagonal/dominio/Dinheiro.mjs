// Objeto de valor: centavos inteiros, imutável
export class Dinheiro {
  #c; constructor(centavos) { if (!Number.isInteger(centavos) || centavos < 0) throw new Error('valor inválido'); this.#c = centavos; Object.freeze(this); }
  get centavos() { return this.#c; }
  somar(o) { return new Dinheiro(this.#c + o.centavos); }
  vezes(n) { return new Dinheiro(this.#c * n); }
  menos(o) { return new Dinheiro(this.#c - o.centavos); }
  percentual(p) { return new Dinheiro(Math.round(this.#c * p)); }
  igual(o) { return this.#c === o.centavos; }
}
