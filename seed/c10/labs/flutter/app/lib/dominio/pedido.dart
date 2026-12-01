import 'dinheiro.dart';
import 'resultado.dart';

extension type const PedidoId(int valor) {}

final class Item {
  const Item(this.sku, this.quantidade, this.preco);
  final String sku;
  final int quantidade;
  final Dinheiro preco;
}

/// Entidade com invariantes: ao menos um item e quantidades positivas.
final class Pedido {
  const Pedido._(this.id, this.itens);
  final PedidoId id;
  final List<Item> itens;

  static Resultado<Pedido> criar(PedidoId id, List<Item> itens) {
    if (itens.isEmpty) return const Falha('pedido sem itens');
    if (itens.any((i) => i.quantidade <= 0)) return const Falha('quantidade deve ser positiva');
    return Ok(Pedido._(id, List.unmodifiable(itens)));
  }

  Dinheiro get total => itens.fold(const Dinheiro.zero(), (s, i) => s + i.preco.vezes(i.quantidade));
}
