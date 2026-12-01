import 'dart:convert';
import '../dominio/pedido.dart';
import '../dominio/pedido_repositorio.dart';
import '../dominio/resultado.dart';
import 'pedido_dto.dart';

/// Implementação em memória que guarda JSON (como um cache/banco local), via DTO.
final class PedidoRepositorioMemoria implements PedidoRepositorio {
  final _tabela = <int, String>{};
  int gravacoes = 0;

  @override
  Future<Resultado<void>> salvar(Pedido p) async {
    gravacoes++;
    _tabela[p.id.valor] = jsonEncode(PedidoDto.deDominio(p).toJson());
    return const Ok(null);
  }

  @override
  Future<Pedido?> buscar(PedidoId id) async {
    final bruto = _tabela[id.valor];
    if (bruto == null) return null;
    final dto = PedidoDto.tente(jsonDecode(bruto));
    final r = dto?.paraDominio();
    return r is Ok<Pedido> ? r.valor : null;
  }
}
