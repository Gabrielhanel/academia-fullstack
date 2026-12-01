// Navigator 1.0 (push/pop) e go_router (rotas declarativas, parâmetros, redirect, deep link).
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

class Obs extends NavigatorObserver {
  final eventos = <String>[];
  @override void didPush(Route<dynamic> r, Route<dynamic>? p) => eventos.add('push ${r.settings.name}');
  @override void didPop(Route<dynamic> r, Route<dynamic>? p) => eventos.add('pop ${r.settings.name}');
  @override void didReplace({Route<dynamic>? newRoute, Route<dynamic>? oldRoute}) => eventos.add('replace ${oldRoute?.settings.name}->${newRoute?.settings.name}');
}

GoRouter criar({required bool Function() logado, String inicial = '/', List<NavigatorObserver> obs = const []}) => GoRouter(
      initialLocation: inicial,
      observers: obs,
      redirect: (ctx, st) => (!logado() && st.matchedLocation.startsWith('/conta')) ? '/login?volta=${Uri.encodeComponent(st.uri.toString())}' : null,
      routes: [
        GoRoute(path: '/', builder: (_, __) => const Text('home')),
        GoRoute(path: '/login', builder: (_, st) => Text('login volta=${st.uri.queryParameters['volta']}')),
        GoRoute(path: '/produto/:id', builder: (_, st) => Text('produto ${st.pathParameters['id']} cor=${st.uri.queryParameters['cor']}')),
        GoRoute(path: '/conta', builder: (_, __) => const Text('conta')),
      ],
    );

void main() {
  testWidgets('Navigator: push e pop', (tester) async {
    final obs = Obs();
    await tester.pumpWidget(MaterialApp(navigatorObservers: [obs], initialRoute: '/', routes: {
      '/': (c) => Scaffold(body: TextButton(onPressed: () => Navigator.of(c).pushNamed('/detalhe'), child: const Text('abrir'))),
      '/detalhe': (c) => Scaffold(appBar: AppBar(), body: const Text('detalhe')),
    }));
    await tester.tap(find.text('abrir')); await tester.pumpAndSettle();
    final naPilha = find.byType(Scaffold, skipOffstage: false).evaluate().length;
    await tester.pageBack(); await tester.pumpAndSettle();
    print('RESULTADO Navigator: eventos=${obs.eventos}; Scaffolds na árvore com 2 rotas=$naPilha (a rota de baixo continua montada); após voltar=${find.byType(Scaffold, skipOffstage: false).evaluate().length}');
  });

  testWidgets('go_router: go x push, parâmetros, redirect, deep link', (tester) async {
    var logado = false;
    final obs = Obs();
    final r = criar(logado: () => logado, obs: [obs]);
    await tester.pumpWidget(MaterialApp.router(routerConfig: r));
    r.go('/produto/42?cor=azul'); await tester.pumpAndSettle();
    print('RESULTADO parâmetros: ${tester.widget<Text>(find.byType(Text)).data}; pode voltar após go=${r.canPop()}');
    r.push('/produto/7'); await tester.pumpAndSettle();
    print('RESULTADO após push: ${tester.widget<Text>(find.byType(Text)).data}; pode voltar=${r.canPop()}');
    r.pop(); await tester.pumpAndSettle();
    r.go('/conta'); await tester.pumpAndSettle();
    print('RESULTADO redirect (deslogado): ${tester.widget<Text>(find.byType(Text)).data}');
    logado = true; r.go('/conta'); await tester.pumpAndSettle();
    print('RESULTADO logado: ${tester.widget<Text>(find.byType(Text)).data}');
    final r2 = criar(logado: () => true, inicial: '/produto/99?cor=verde');
    await tester.pumpWidget(MaterialApp.router(routerConfig: r2)); await tester.pumpAndSettle();
    print('RESULTADO deep link inicial: ${tester.widget<Text>(find.byType(Text)).data}');
  });
}
