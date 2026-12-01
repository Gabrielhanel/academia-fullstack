// Gerenciamento de estado: Provider, Riverpod e Bloc/Cubit. Mesmo problema: dois campos (a, b); um widget só usa "a". Conta rebuilds quando "b" muda 10 vezes.
import 'package:bloc_test/bloc_test.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart' hide Consumer;

class Estado {
  const Estado(this.a, this.b);
  final int a, b;
  Estado copyWith({int? a, int? b}) => Estado(a ?? this.a, b ?? this.b);
  @override bool operator ==(Object o) => o is Estado && o.a == a && o.b == b;
  @override int get hashCode => Object.hash(a, b);
  @override String toString() => 'Estado($a, $b)';
}

Widget app(Widget filho) => Directionality(textDirection: TextDirection.ltr, child: filho);

// Provider
class Modelo extends ChangeNotifier {
  int a = 0, b = 0;
  void incA() { a++; notifyListeners(); }
  void incB() { b++; notifyListeners(); }
}

// Riverpod
class EstadoNotifier extends Notifier<Estado> {
  @override Estado build() => const Estado(0, 0);
  void incA() => state = state.copyWith(a: state.a + 1);
  void incB() => state = state.copyWith(b: state.b + 1);
  void igual() => state = Estado(state.a, state.b);
}
final estadoProvider = NotifierProvider<EstadoNotifier, Estado>(EstadoNotifier.new);

// Bloc/Cubit
class EstadoCubit extends Cubit<Estado> {
  EstadoCubit() : super(const Estado(0, 0));
  void incA() => emit(state.copyWith(a: state.a + 1));
  void incB() => emit(state.copyWith(b: state.b + 1));
  void igual() => emit(Estado(state.a, state.b));
}

abstract class Evento {}
class Somar extends Evento { Somar(this.n); final int n; }
class ContaBloc extends Bloc<Evento, int> {
  ContaBloc() : super(0) { on<Somar>((e, emit) => emit(state + e.n)); }
}

void main() {
  testWidgets('Provider: watch x select', (tester) async {
    var watch = 0, select = 0;
    await tester.pumpWidget(ChangeNotifierProvider(create: (_) => Modelo(), child: app(Column(children: [
      Builder(builder: (c) { watch++; return Text('w${c.watch<Modelo>().a}'); }),
      Builder(builder: (c) { select++; return Text('s${c.select<Modelo, int>((m) => m.a)}'); }),
    ]))));
    final m = tester.element(find.byType(Column)).read<Modelo>();
    for (var i = 0; i < 10; i++) { m.incB(); await tester.pump(); }
    m.incA(); await tester.pump();
    print('RESULTADO Provider: 1 build inicial + 10 mudanças de b + 1 de a → watch<Modelo> reconstruiu $watch vezes; select(a) reconstruiu $select vezes');
  });

  testWidgets('Riverpod: watch x select', (tester) async {
    var watch = 0, select = 0;
    await tester.pumpWidget(ProviderScope(child: app(Column(children: [
      Consumer(builder: (c, ref, _) { watch++; return Text('w${ref.watch(estadoProvider).a}'); }),
      Consumer(builder: (c, ref, _) { select++; return Text('s${ref.watch(estadoProvider.select((s) => s.a))}'); }),
    ]))));
    final container = ProviderScope.containerOf(tester.element(find.byType(Column)));
    final n = container.read(estadoProvider.notifier);
    for (var i = 0; i < 10; i++) { n.incB(); await tester.pump(); }
    n.incA(); await tester.pump();
    n.igual(); await tester.pump();
    print('RESULTADO Riverpod: watch(provider) reconstruiu $watch vezes; watch(provider.select(a)) $select vezes; estado final ${container.read(estadoProvider)} (emitir um estado igual não notifica)');
  });

  testWidgets('Bloc: BlocBuilder x buildWhen', (tester) async {
    var todos = 0, filtrado = 0;
    final cubit = EstadoCubit();
    await tester.pumpWidget(BlocProvider.value(value: cubit, child: app(Column(children: [
      BlocBuilder<EstadoCubit, Estado>(builder: (c, s) { todos++; return Text('t${s.a}'); }),
      BlocBuilder<EstadoCubit, Estado>(buildWhen: (p, c) => p.a != c.a, builder: (c, s) { filtrado++; return Text('f${s.a}'); }),
    ]))));
    for (var i = 0; i < 10; i++) { cubit.incB(); await tester.pumpAndSettle(); }
    cubit.incA(); await tester.pumpAndSettle();
    cubit.igual(); await tester.pumpAndSettle();
    print('RESULTADO Bloc/Cubit: BlocBuilder sem filtro reconstruiu $todos vezes; com buildWhen(a mudou) $filtrado vezes (emit de estado igual é ignorado)');
  });

  blocTest<EstadoCubit, Estado>('Cubit emite a sequência esperada', build: () => EstadoCubit(), act: (c) { c..incA()..incB()..igual()..incA(); }, expect: () => [const Estado(1, 0), const Estado(1, 1), const Estado(2, 1)]);
  blocTest<ContaBloc, int>('Bloc processa eventos em ordem', build: () => ContaBloc(), act: (b) { b..add(Somar(2))..add(Somar(3)); }, expect: () => [2, 5]);
}
