/// Funções puras usadas nos testes e na publicação de exemplo.
library;

/// Soma os itens de [precos] aplicando [desconto] percentual (0 a 100).
int totalComDesconto(List<int> precos, {int desconto = 0}) {
  if (desconto < 0 || desconto > 100) {
    throw ArgumentError.value(desconto, 'desconto', 'deve estar entre 0 e 100');
  }
  final soma = precos.fold<int>(0, (a, b) => a + b);
  return soma - soma * desconto ~/ 100;
}

/// Resultado selado de uma conversão.
sealed class Conversao {
  const Conversao();
}

final class Ok extends Conversao {
  const Ok(this.valor);
  final int valor;
}

final class Falha extends Conversao {
  const Falha(this.motivo);
  final String motivo;
}

/// Converte texto em inteiro sem lançar exceções.
Conversao converter(String? texto) {
  if (texto == null) return const Falha('nulo');
  final n = int.tryParse(texto.trim());
  return n == null ? Falha('não numérico: "$texto"') : Ok(n);
}
