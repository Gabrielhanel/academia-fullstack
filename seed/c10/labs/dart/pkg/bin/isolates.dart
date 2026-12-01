// Isolates: paralelismo real sem memória compartilhada; custo de cópia de mensagens; cuidado com o contexto capturado.
import 'dart:async';
import 'dart:isolate';
import 'dart:typed_data';

int fib(int n) => n < 2 ? n : fib(n - 1) + fib(n - 2);
Future<int> cpu(int n) => Isolate.run(() => fib(n));

Future<int> maiorIntervalo(Future<void> Function() carga) async {
  var maior = 0; final w = Stopwatch()..start();
  final t = Timer.periodic(const Duration(milliseconds: 10), (_) { if (w.elapsedMilliseconds > maior) maior = w.elapsedMilliseconds; w..reset()..start(); });
  await carga();
  await Future<void>.delayed(const Duration(milliseconds: 40)); // dá ao timer a chance de registrar o atraso
  t.cancel(); return maior;
}

Future<void> copiaLista() async {
  final grande = List<int>.generate(2000000, (i) => i);
  final sw = Stopwatch()..start(); final r = await Isolate.run(() => grande.length);
  print('List de 2.000.000 inteiros enviada por cópia: ${sw.elapsedMilliseconds} ms (len $r)');
}
Future<void> copiaBytes() async {
  final bytes = Uint8List(50 * 1024 * 1024);
  final sw = Stopwatch()..start(); await Isolate.run(() => bytes.length);
  print('Uint8List de 50 MB (cópia): ${sw.elapsedMilliseconds} ms');
}
Future<void> transferivel() async {
  final bytes = Uint8List(50 * 1024 * 1024);
  final sw = Stopwatch()..start();
  final tt = TransferableTypedData.fromList([bytes]);
  final n = await Isolate.run(() => tt.materialize().lengthInBytes);
  print('Mesmos 50 MB com TransferableTypedData (inclui a cópia para criar o objeto): ${sw.elapsedMilliseconds} ms ($n bytes)');
}
Future<void> estado() async {
  var contador = 0;
  final r = await Isolate.run(() { contador++; return contador; });
  print('Isolate.run incrementou sua cópia ($r), mas o contador do principal continua $contador');
  try { await Isolate.run(() => throw StateError('erro no isolate')); } catch (e) { print('erro propagado ao chamador: ${e.runtimeType}'); }
}

void main() async {
  const N = 36;
  var sw = Stopwatch()..start(); final um = fib(N);
  print('fib($N) no isolate principal: ${sw.elapsedMilliseconds} ms (=$um)');
  for (final k in [1, 2, 4, 8]) {
    sw..reset()..start();
    await Future.wait([for (var i = 0; i < k; i++) cpu(N)]);
    print('$k tarefa(s) fib($N) em $k isolate(s): ${sw.elapsedMilliseconds} ms');
  }
  print('--- o isolate principal continua respondendo? (Timer.periodic de 10 ms) ---');
  final bloqueado = await maiorIntervalo(() async { await Future<void>.delayed(const Duration(milliseconds: 5)); fib(N + 2); });
  final livre = await maiorIntervalo(() => cpu(N + 2).then((_) {}));
  print('maior intervalo entre ticks: fib(${N + 2}) no isolate principal $bloqueado ms x em Isolate.run $livre ms');
  print('--- custo de mensagens ---');
  await copiaLista(); await copiaBytes(); await transferivel();
  print('--- estado não é compartilhado ---');
  await estado();
}
