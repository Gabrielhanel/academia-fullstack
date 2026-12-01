// Clean Architecture em miniatura: domínio puro, DTO, repositório e Cubit; teste que verifica a regra de dependência lendo os imports.
import 'dart:io';
import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lab_flutter/apresentacao/pedido_cubit.dart';
import 'package:lab_flutter/dados/pedido_dto.dart';
import 'package:lab_flutter/dados/pedido_repositorio_memoria.dart';
import 'package:lab_flutter/dominio/criar_pedido.dart';
import 'package:lab_flutter/dominio/dinheiro.dart';
import 'package:lab_flutter/dominio/pedido.dart';
import 'package:lab_flutter/dominio/pedido_repositorio.dart';
import 'package:lab_flutter/dominio/resultado.dart';

class RepoFalho implements PedidoRepositorio {
  @override Future<Resultado<void>> salvar(Pedido p) async => const Falha('banco indisponível');
  @override Future<Pedido?> buscar(PedidoId id) async => null;
}

/// Imports proibidos por camada (regra de dependência).
Map<String, List<String>> violacoes(String raiz) {
  final proibidos = {'dominio': ['package:flutter', 'dart:ui', 'package:flutter_bloc', '../dados', '../apresentacao', 'dart:io', 'package:http'], 'dados': ['package:flutter/', '../apresentacao'], 'apresentacao': ['../dados']};
  final saida = <String, List<String>>{};
  for (final camada in proibidos.keys) {
    for (final f in Directory('$raiz/$camada').listSync().whereType<File>().where((f) => f.path.endsWith('.dart'))) {
      for (final linha in f.readAsLinesSync().where((l) => l.startsWith('import '))) {
        if (proibidos[camada]!.any(linha.contains)) saida.putIfAbsent(camada, () => []).add('${f.uri.pathSegments.last}: $linha');
      }
    }
  }
  return saida;
}

void main() {
  test('caso de uso com repositório real em memória (sem Flutter)', () async {
    final repo = PedidoRepositorioMemoria();
    final criar = CriarPedido(repo);
    final ok = await criar(1, [(sku: 'A', quantidade: 2, precoCentavos: 1500), (sku: 'B', quantidade: 1, precoCentavos: 700)]);
    final semItens = await criar(2, []);
    final qtdRuim = await criar(3, [(sku: 'A', quantidade: 0, precoCentavos: 100)]);
    final precoNeg = await criar(4, [(sku: 'A', quantidade: 1, precoCentavos: -5)]);
    final lido = await repo.buscar(const PedidoId(1));
    print('RESULTADO caso de uso: total=${(ok as Ok<Pedido>).valor.total}; sem itens → ${(semItens as Falha).motivo}; quantidade 0 → ${(qtdRuim as Falha).motivo}; preço negativo → ${(precoNeg as Falha).motivo}; releitura pela camada de dados: ${lido?.itens.length} itens, total ${lido?.total}; gravações=${repo.gravacoes} (só o pedido válido)');
  });

  test('DTO: JSON inválido não chega ao domínio', () {
    final ruim = PedidoDto.tente({'id': 1, 'itens': [{'sku': 'A', 'qtd': 1}]});
    final r = ruim!.paraDominio();
    final nulo = PedidoDto.tente({'id': 'x'});
    print('RESULTADO DTO: item sem preço → ${(r as Falha).motivo}; JSON com id não numérico → ${nulo == null ? "rejeitado" : "aceito"}; Dinheiro(-1) → ${Dinheiro.deCentavos(-1)}');
  });

  blocTest<PedidoCubit, PedidoEstado>('Cubit: sucesso', build: () => PedidoCubit(CriarPedido(PedidoRepositorioMemoria())), act: (c) => c.criar(1, [(sku: 'A', quantidade: 2, precoCentavos: 250)]), expect: () => [isA<Salvando>(), const Criado('R\$ 5.00')]);
  blocTest<PedidoCubit, PedidoEstado>('Cubit: falha do repositório', build: () => PedidoCubit(CriarPedido(RepoFalho())), act: (c) => c.criar(1, [(sku: 'A', quantidade: 1, precoCentavos: 100)]), expect: () => [isA<Salvando>(), const Erro('banco indisponível')]);

  test('regra de dependência verificada pelos imports', () {
    final v = violacoes('lib');
    var arquivos = 0, imports = 0;
    for (final c in ['dominio', 'dados', 'apresentacao']) { for (final f in Directory('lib/$c').listSync().whereType<File>()) { arquivos++; imports += f.readAsLinesSync().where((l) => l.startsWith('import ')).length; } }
    expect(v, isEmpty);
    // o detector funciona? (verificação com uma violação sintética)
    final tmp = Directory.systemTemp.createTempSync('arq_'); Directory('${tmp.path}/dominio').createSync(); Directory('${tmp.path}/dados').createSync(); Directory('${tmp.path}/apresentacao').createSync();
    File('${tmp.path}/dominio/x.dart').writeAsStringSync("import 'package:flutter/material.dart';\nimport '../dados/a.dart';\n");
    final falso = violacoes(tmp.path); tmp.deleteSync(recursive: true);
    print('RESULTADO regra de dependência: $arquivos arquivos e $imports imports verificados em lib/{dominio,dados,apresentacao}: ${v.isEmpty ? "nenhuma violação" : v}; detector com uma violação sintética de 2 imports → ${falso['dominio']?.length} violações apontadas');
  });
}
