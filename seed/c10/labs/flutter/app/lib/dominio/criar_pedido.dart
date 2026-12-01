import 'dinheiro.dart';
import 'pedido.dart';
import 'pedido_repositorio.dart';
import 'resultado.dart';

/// Caso de uso: valida as regras e persiste por meio da porta.
final class CriarPedido {
  const CriarPedido(this._repo);
  final PedidoRepositorio _repo;

  Future<Resultado<Pedido>> call(int id, List<({String sku, int quantidade, int precoCentavos})> entrada) async {
    final itens = <Item>[];
    for (final e in entrada) {
      final preco = Dinheiro.deCentavos(e.precoCentavos);
      if (preco == null) return Falha('preço negativo em ${e.sku}');
      itens.add(Item(e.sku, e.quantidade, preco));
    }
    final r = Pedido.criar(PedidoId(id), itens);
    if (r is Falha<Pedido>) return r;
    final pedido = (r as Ok<Pedido>).valor;
    final salvo = await _repo.salvar(pedido);
    return switch (salvo) { Ok() => Ok(pedido), Falha(:final motivo) => Falha(motivo) };
  }
}
