// Barramento de eventos em memória (publicar/assinar no mesmo processo) com isolamento de falhas dos assinantes.
export function criarBarramento() {
  const assinantes = new Map(); const falhas = [];
  return {
    assinar(tipo, fn) { (assinantes.get(tipo) || assinantes.set(tipo, []).get(tipo)).push(fn); },
    publicar(evento) { for (const fn of assinantes.get(evento.tipo) || []) { try { fn(evento); } catch (e) { falhas.push({ tipo: evento.tipo, erro: e.message }); } } },
    falhas: () => falhas.slice()
  };
}
