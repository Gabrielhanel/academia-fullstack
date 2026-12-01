// Streams: single-subscription x broadcast, async*, transformações, pausa e backpressure.
import 'dart:async';
Stream<int> contar(int n, {int ms = 1}) async* { for (var i = 1; i <= n; i++) { await Future.delayed(Duration(milliseconds: ms)); yield i; } }
void main() async {
  print('--- operadores ---');
  print(await contar(10).where((x) => x.isEven).map((x) => x * x).toList());
  print('soma ${await contar(100).fold<int>(0, (a, b) => a + b)}; primeiro>5: ${await contar(10).firstWhere((x) => x > 5)}');
  print('--- single-subscription x broadcast ---');
  final c = StreamController<int>();
  final s1 = c.stream;
  s1.listen((_) {});
  try { s1.listen((_) {}); } catch (e) { print('segunda escuta em stream comum: ${e.runtimeType}'); }
  final b = StreamController<int>.broadcast();
  final recebidos = <String>[];
  b.add(1); // ninguém escutando: perdido
  b.stream.listen((v) => recebidos.add('A$v')); b.add(2);
  b.stream.listen((v) => recebidos.add('B$v')); b.add(3);
  await Future.delayed(Duration.zero);
  print('broadcast: $recebidos (o evento 1 foi perdido)');
  print('--- consumidor lento: pausa e memória ---');
  final ctl = StreamController<int>();
  var bufferMax = 0; var consumidos = 0;
  final sub = ctl.stream.listen((v) async { consumidos++; });
  for (var i = 0; i < 100000; i++) { ctl.add(i); }
  print('adicionados 100000 antes de qualquer entrega: buffer interno cresce (consumidos até agora: $consumidos)');
  await Future.delayed(const Duration(milliseconds: 20));
  print('depois de ceder ao event loop: consumidos $consumidos');
  await sub.cancel(); await ctl.close();
  print('--- pausa/retomada ---');
  final registro = <int>[];
  final sub2 = contar(6).listen(registro.add);
  await Future.delayed(const Duration(milliseconds: 3)); sub2.pause();
  final ao = registro.length; await Future.delayed(const Duration(milliseconds: 30));
  print('em pausa: ${registro.length - ao} novos itens durante 30 ms (a produção também espera: async* só continua quando há demanda)');
  sub2.resume(); await sub2.asFuture<void>().timeout(const Duration(seconds: 1));
  print('final: $registro');
  print('--- erros e asyncExpand ---');
  final e = Stream<int>.fromIterable([1, 2, 3]).map((x) { if (x == 2) throw FormatException('x=2'); return x; });
  final vistos = <String>[]; await e.handleError((Object er) => vistos.add('erro $er')).forEach((v) => vistos.add('ok $v'));
  print(vistos);
}
