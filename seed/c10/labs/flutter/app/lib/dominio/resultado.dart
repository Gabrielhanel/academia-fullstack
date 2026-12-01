/// Resultado tipado: sucesso ou falha esperada, sem exceções.
sealed class Resultado<T> {
  const Resultado();
}

final class Ok<T> extends Resultado<T> {
  const Ok(this.valor);
  final T valor;
}

final class Falha<T> extends Resultado<T> {
  const Falha(this.motivo);
  final String motivo;
}
