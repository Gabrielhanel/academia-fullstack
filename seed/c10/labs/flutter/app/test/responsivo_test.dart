// Interfaces responsivas: classes de tamanho de janela e escolha de navegação.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

enum Classe { compacta, media, expandida }
Classe classeDe(double largura) => largura < 600 ? Classe.compacta : largura < 840 ? Classe.media : Classe.expandida;

class Raiz extends StatelessWidget {
  const Raiz({super.key});
  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (c, cs) {
        final cl = classeDe(cs.maxWidth);
        final corpo = Text('classe=${cl.name}');
        return switch (cl) {
          Classe.compacta => Scaffold(body: corpo, bottomNavigationBar: NavigationBar(destinations: const [NavigationDestination(icon: Icon(Icons.home), label: 'a'), NavigationDestination(icon: Icon(Icons.search), label: 'b')])),
          Classe.media => Scaffold(body: Row(children: [NavigationRail(selectedIndex: 0, destinations: const [NavigationRailDestination(icon: Icon(Icons.home), label: Text('a')), NavigationRailDestination(icon: Icon(Icons.search), label: Text('b'))]), Expanded(child: corpo)])),
          Classe.expandida => Scaffold(body: Row(children: [const SizedBox(width: 240, child: Text('menu lateral permanente')), Expanded(child: corpo)])),
        };
      });
}

void main() {
  testWidgets('um app, três navegações', (tester) async {
    final r = <String>[];
    for (final w in [360.0, 600.0, 839.0, 840.0, 1280.0]) {
      tester.view.physicalSize = Size(w, 800); tester.view.devicePixelRatio = 1.0;
      await tester.pumpWidget(const MaterialApp(home: Raiz()));
      final nav = find.byType(NavigationBar).evaluate().isNotEmpty ? 'NavigationBar' : find.byType(NavigationRail).evaluate().isNotEmpty ? 'NavigationRail' : 'menu lateral';
      r.add('${w.toInt()} px → ${classeDe(w).name}/$nav');
    }
    addTearDown(tester.view.reset);
    print('RESULTADO responsivo: ${r.join('; ')}');
  });

  testWidgets('texto em tela estreita com escala 2x', (tester) async {
    tester.view.physicalSize = const Size(320, 640); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
    await tester.pumpWidget(MaterialApp(builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: const TextScaler.linear(2)), child: w!), home: const Scaffold(body: Row(children: [Text('Finalizar compra agora com cartão'), Icon(Icons.check)]))));
    final e = tester.takeException();
    print('RESULTADO tela de 320 px com texto em 200%: ${e == null ? "sem overflow" : e.toString().split('\n').firstWhere((l) => l.contains('overflowed'), orElse: () => e.toString().split('\n').first)}');
  });
}
