// Consumo de APIs: servidor HTTP local real, JSON, erros, retentativas, prazo e GraphQL (resposta 200 com "errors").
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:isolate';
import 'package:http/http.dart' as http;
import 'package:flutter_test/flutter_test.dart';

sealed class Resultado<T> { const Resultado(); }
final class Ok<T> extends Resultado<T> { const Ok(this.valor); final T valor; }
final class Falha<T> extends Resultado<T> { const Falha(this.motivo); final String motivo; }

class Produto {
  Produto(this.id, this.nome, this.preco);
  final int id; final String nome; final int preco;
  static Produto? tente(Object? j) => switch (j) { {'id': int id, 'nome': String n, 'preco': int p} => Produto(id, n, p), _ => null };
}

Future<Resultado<List<Produto>>> listar(http.Client c, Uri u, {Duration prazo = const Duration(seconds: 2)}) async {
  try {
    final r = await c.get(u).timeout(prazo);
    if (r.statusCode != 200) return Falha('HTTP ${r.statusCode}');
    final j = jsonDecode(r.body);
    if (j is! List) return const Falha('formato inesperado');
    final itens = j.map(Produto.tente).toList();
    if (itens.contains(null)) return Falha('item inválido (${itens.where((e) => e == null).length} de ${itens.length})');
    return Ok(itens.cast<Produto>());
  } on TimeoutException { return const Falha('timeout'); }
  on SocketException catch (e) { return Falha('sem conexão: ${e.runtimeType}'); }
}

Future<Resultado<T>> comRetentativa<T>(Future<Resultado<T>> Function() f, {int max = 3}) async {
  late Resultado<T> r;
  for (var i = 1; i <= max; i++) {
    r = await f();
    if (r is Ok<T> || (r is Falha<T> && !r.motivo.startsWith('HTTP 5') && r.motivo != 'timeout')) return r;
    await Future.delayed(Duration(milliseconds: 10 * i));
  }
  return r;
}

// O closure é criado em uma função com escopo mínimo: só a string entra no contexto enviado ao isolate.
Future<int> decodificarEmIsolate(String corpo) => Isolate.run(() => (jsonDecode(corpo) as List).length);

void main() {
  late HttpServer srv; late Uri base; var chamadas = <String, int>{};
  setUp(() async {
    chamadas = {};
    srv = await HttpServer.bind('127.0.0.1', 0); base = Uri.parse('http://127.0.0.1:${srv.port}');
    srv.listen((req) async {
      chamadas[req.uri.path] = (chamadas[req.uri.path] ?? 0) + 1;
      final res = req.response; res.headers.contentType = ContentType.json;
      switch (req.uri.path) {
        case '/produtos': res.write(jsonEncode([{'id': 1, 'nome': 'a', 'preco': 100}, {'id': 2, 'nome': 'b', 'preco': 250}]));
        case '/invalido': res.write(jsonEncode([{'id': 1, 'nome': 'a', 'preco': 100}, {'id': 'x'}]));
        case '/instavel': if ((chamadas['/instavel']!) < 3) { res.statusCode = 503; } else { res.write(jsonEncode([{'id': 3, 'nome': 'c', 'preco': 9}])); }
        case '/lento': await Future.delayed(const Duration(milliseconds: 300)); res.write('[]');
        case '/grande': res.write(jsonEncode([for (var i = 0; i < 100000; i++) {'id': i, 'nome': 'produto $i', 'preco': i}]));
        case '/graphql': final corpo = jsonDecode(await utf8.decoder.bind(req).join()) as Map; res.write(jsonEncode({'data': {'produto': null}, 'errors': [{'message': 'Produto não encontrado', 'path': ['produto']}], 'echo': corpo['query']}));
        default: res.statusCode = 404;
      }
      await res.close();
    });
  });
  tearDown(() => srv.close(force: true));

  test('sucesso, erros e formato', () async {
    final c = http.Client();
    final ok = await listar(c, base.resolve('/produtos'));
    final inv = await listar(c, base.resolve('/invalido'));
    final nf = await listar(c, base.resolve('/nada'));
    final lento = await listar(c, base.resolve('/lento'), prazo: const Duration(milliseconds: 100));
    print('RESULTADO API: /produtos → ${(ok as Ok<List<Produto>>).valor.map((p) => p.nome).toList()}; /invalido → ${(inv as Falha).motivo}; /nada → ${(nf as Falha).motivo}; /lento (prazo 100 ms) → ${(lento as Falha).motivo}');
    srv.close(force: true); final off = await listar(c, base.resolve('/produtos'));
    print('RESULTADO servidor desligado → ${(off as Falha).motivo}');
    c.close();
  });

  test('retentativa em 503', () async {
    final c = http.Client();
    final r = await comRetentativa(() => listar(c, base.resolve('/instavel')));
    print('RESULTADO retentativa: resultado=${r is Ok ? "ok" : "falha"} após ${chamadas['/instavel']} chamadas (503, 503, 200)');
    final r2 = await comRetentativa(() => listar(c, base.resolve('/nada')));
    print('RESULTADO 404 não é retentado: ${(r2 as Falha).motivo} com ${chamadas['/nada']} chamada');
    c.close();
  });

  test('JSON grande: decodificar no isolate principal x em outro isolate', () async {
    final corpo = (await http.get(base.resolve('/grande'))).body;
    final sw = Stopwatch()..start(); final a = jsonDecode(corpo) as List; final tMain = sw.elapsedMilliseconds;
    sw..reset()..start(); final n = await decodificarEmIsolate(corpo); final tIso = sw.elapsedMilliseconds;
    print('RESULTADO JSON de ${(corpo.length / 1e6).toStringAsFixed(1)} MB e ${a.length} itens: jsonDecode no principal ${tMain} ms; em Isolate.run ${tIso} ms (inclui criar o isolate, copiar a string e devolver o resultado: $n itens)');
  });

  test('GraphQL: HTTP 200 com errors', () async {
    final r = await http.post(base.resolve('/graphql'), headers: {'content-type': 'application/json'}, body: jsonEncode({'query': '{ produto(id: 9) { nome } }'}));
    final j = jsonDecode(r.body) as Map;
    print('RESULTADO GraphQL: status HTTP ${r.statusCode}; data=${j['data']}; errors=${(j['errors'] as List).length} (${(j['errors'] as List).first['message']}) → o status 200 não basta, é preciso olhar "errors"');
  });
}
