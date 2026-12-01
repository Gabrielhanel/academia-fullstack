import 'pedido.dart';
import 'resultado.dart';

/// Porta do domínio: a infraestrutura a implementa.
abstract interface class PedidoRepositorio {
  Future<Resultado<void>> salvar(Pedido p);
  Future<Pedido?> buscar(PedidoId id);
}
