import 'package:flutter_bloc/flutter_bloc.dart';
import '../dominio/criar_pedido.dart';
import '../dominio/pedido.dart';
import '../dominio/resultado.dart';

sealed class PedidoEstado {
  const PedidoEstado();
}

final class Inicial extends PedidoEstado { const Inicial(); }
final class Salvando extends PedidoEstado { const Salvando(); }
final class Criado extends PedidoEstado {
  const Criado(this.totalTexto);
  final String totalTexto;
  @override bool operator ==(Object o) => o is Criado && o.totalTexto == totalTexto;
  @override int get hashCode => totalTexto.hashCode;
}
final class Erro extends PedidoEstado {
  const Erro(this.mensagem);
  final String mensagem;
  @override bool operator ==(Object o) => o is Erro && o.mensagem == mensagem;
  @override int get hashCode => mensagem.hashCode;
}

class PedidoCubit extends Cubit<PedidoEstado> {
  PedidoCubit(this._criar) : super(const Inicial());
  final CriarPedido _criar;

  Future<void> criar(int id, List<({String sku, int quantidade, int precoCentavos})> itens) async {
    emit(const Salvando());
    final r = await _criar(id, itens);
    emit(switch (r) { Ok<Pedido>(:final valor) => Criado(valor.total.toString()), Falha<Pedido>(:final motivo) => Erro(motivo) });
  }
}
