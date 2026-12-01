// Injeção de dependências com get_it: singleton, lazy, factory, escopos e substituição em testes.
import 'package:get_it/get_it.dart';
import 'package:flutter_test/flutter_test.dart';

abstract interface class Relogio { DateTime agora(); }
class RelogioReal implements Relogio { @override DateTime agora() => DateTime.now(); }
class RelogioFixo implements Relogio { RelogioFixo(this.t); final DateTime t; @override DateTime agora() => t; }
int criados = 0;
class Servico { Servico(this.relogio) { criados++; } final Relogio relogio; String saudacao() => relogio.agora().hour < 12 ? 'bom dia' : 'boa tarde'; }

void main() {
  tearDown(() async { await GetIt.I.reset(); criados = 0; });

  test('singleton, lazy singleton e factory', () {
    final g = GetIt.I;
    g.registerSingleton<Relogio>(RelogioReal());
    g.registerLazySingleton<Servico>(() => Servico(g<Relogio>()));
    final antes = criados;
    final a = g<Servico>(), b = g<Servico>();
    g.registerFactory<List<int>>(() => <int>[]);
    final f1 = g<List<int>>(), f2 = g<List<int>>();
    print('RESULTADO get_it: lazySingleton criado só no primeiro get (antes=$antes, depois=$criados); mesma instância=${identical(a, b)}; factory devolve instâncias novas=${!identical(f1, f2)}');
  });

  test('não registrado e substituição por fake', () async {
    final g = GetIt.I;
    Object? erro; try { g<Servico>(); } catch (e) { erro = e; }
    print('RESULTADO tipo não registrado: ${erro.runtimeType} → ${erro.toString().split('\n').first}');
    g.registerLazySingleton<Relogio>(() => RelogioReal());
    g.pushNewScope(scopeName: 'teste');
    g.registerSingleton<Relogio>(RelogioFixo(DateTime(2026, 1, 1, 9)));
    g.registerFactory<Servico>(() => Servico(g<Relogio>()));
    final msg = g<Servico>().saudacao();
    await g.popScope();
    print('RESULTADO escopo de teste com relógio fixo (09h): "$msg"; após popScope o relógio volta a ser ${g<Relogio>().runtimeType}');
  });
}
