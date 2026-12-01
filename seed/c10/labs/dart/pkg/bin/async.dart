// Event loop: ordem de execução, Future, async/await, erros, Future.wait.
import 'dart:async';
Future<int> trabalho(int ms, int v) async { await Future.delayed(Duration(milliseconds: ms)); return v; }
void main() async {
  print('--- ordem do event loop ---');
  final ordem = <String>[];
  Timer.run(() => ordem.add('Timer.run (fila de eventos)'));
  Future(() => ordem.add('Future() (fila de eventos)'));
  Future.microtask(() => ordem.add('microtask 1'));
  scheduleMicrotask(() => ordem.add('microtask 2'));
  Future.value(1).then((_) => ordem.add('Future.value().then (microtask)'));
  ordem.add('código síncrono');
  await Future.delayed(const Duration(milliseconds: 20));
  for (var i = 0; i < ordem.length; i++) print('${i + 1}. ${ordem[i]}');
  print('--- sequencial x paralelo (10 tarefas de 100 ms) ---');
  var sw = Stopwatch()..start();
  for (var i = 0; i < 10; i++) { await trabalho(100, i); }
  print('sequencial: ${sw.elapsedMilliseconds} ms');
  sw..reset()..start();
  final r = await Future.wait([for (var i = 0; i < 10; i++) trabalho(100, i)]);
  print('Future.wait: ${sw.elapsedMilliseconds} ms (resultados ${r.length})');
  print('--- erros ---');
  try { await Future<void>.error(StateError('falha')); } catch (e) { print('capturado: $e'); }
  final f = Future<int>.delayed(const Duration(milliseconds: 50), () => throw 'tarde');
  try { await f.timeout(const Duration(milliseconds: 10)); } on TimeoutException catch (e) { print('timeout: ${e.runtimeType}'); }
  try { await Future.wait([trabalho(10, 1), Future<int>.error('boom')]); } catch (e) { print('Future.wait falha com o primeiro erro: $e'); }
  print('--- bloqueio do event loop ---');
  var maiorAtraso = 0; var ultimo = Stopwatch()..start();
  final t = Timer.periodic(const Duration(milliseconds: 10), (_) { final a = ultimo.elapsedMilliseconds; if (a > maiorAtraso) maiorAtraso = a; ultimo..reset()..start(); });
  await Future.delayed(const Duration(milliseconds: 100));
  print('maior intervalo com loop livre: $maiorAtraso ms');
  maiorAtraso = 0;
  int s = 0; final b = Stopwatch()..start(); while (b.elapsedMilliseconds < 400) { s++; } // código síncrono pesado
  await Future.delayed(const Duration(milliseconds: 50));
  print('maior intervalo depois de 400 ms de laço síncrono: $maiorAtraso ms (s=${s > 0})');
  t.cancel();
}
