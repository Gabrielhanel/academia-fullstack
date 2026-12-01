// Circuit breaker: fechado → aberto (após N falhas consecutivas) → semiaberto (uma sonda após o tempo de abertura) → fechado.
export class CircuitBreaker {
  constructor({ limiteFalhas = 5, aberturaMs = 1000, agora = () => Date.now() } = {}) { Object.assign(this, { limiteFalhas, aberturaMs, agora, estado: 'fechado', falhas: 0, abertoEm: 0, sondaEmCurso: false, chamadasReais: 0, rejeitadas: 0 }); }
  async executar(fn) {
    if (this.estado === 'aberto') {
      if (this.agora() - this.abertoEm >= this.aberturaMs && !this.sondaEmCurso) { this.estado = 'semiaberto'; this.sondaEmCurso = true; }
      else { this.rejeitadas++; throw new Error('circuito aberto'); }
    } else if (this.estado === 'semiaberto') { this.rejeitadas++; throw new Error('circuito aberto'); }   // só uma sonda por vez
    this.chamadasReais++;
    try { const r = await fn(); this.sucesso(); return r; } catch (e) { this.falha(); throw e; }
  }
  sucesso() { this.falhas = 0; this.sondaEmCurso = false; this.estado = 'fechado'; }
  falha() { this.falhas++; this.sondaEmCurso = false; if (this.estado === 'semiaberto' || this.falhas >= this.limiteFalhas) { this.estado = 'aberto'; this.abertoEm = this.agora(); } }
}
