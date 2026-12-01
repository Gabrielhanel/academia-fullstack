import '../dominio/dinheiro.dart';
import '../dominio/pedido.dart';
import '../dominio/resultado.dart';

/// DTO: formato do JSON da API, separado da entidade do domínio.
final class PedidoDto {
  const PedidoDto(this.id, this.itens);
  final int id;
  final List<Map<String, Object?>> itens;

  Map<String, Object?> toJson() => {'id': id, 'itens': itens};

  static PedidoDto? tente(Object? j) => switch (j) {
        {'id': int id, 'itens': List itens} when itens.every((e) => e is Map<String, Object?>) => PedidoDto(id, itens.cast<Map<String, Object?>>()),
        _ => null,
      };

  static PedidoDto deDominio(Pedido p) => PedidoDto(p.id.valor, [for (final i in p.itens) {'sku': i.sku, 'qtd': i.quantidade, 'precoCentavos': i.preco.centavos}]);

  Resultado<Pedido> paraDominio() {
    final itens = <Item>[];
    for (final m in this.itens) {
      final preco = switch (m) { {'precoCentavos': int c} => Dinheiro.deCentavos(c), _ => null };
      if (m case {'sku': String sku, 'qtd': int qtd} when preco != null) { itens.add(Item(sku, qtd, preco)); } else { return Falha('item inválido: $m'); }
    }
    return Pedido.criar(PedidoId(id), itens);
  }
}
