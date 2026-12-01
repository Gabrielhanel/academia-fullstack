// Restrições de layout: Row/Expanded, overflow, viewport sem altura, LayoutBuilder, escala de texto.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

Widget raiz(Widget filho) => Directionality(textDirection: TextDirection.ltr, child: MediaQuery(data: const MediaQueryData(), child: filho));

void main() {
  testWidgets('Row, Expanded e flex', (tester) async {
    tester.view.physicalSize = const Size(800, 600); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
    await tester.pumpWidget(raiz(Row(children: [
      Expanded(flex: 1, child: Container(key: const Key('a'))),
      Expanded(flex: 2, child: Container(key: const Key('b'))),
      SizedBox(key: const Key('c'), width: 100, height: 10),
    ])));
    String w(String k) => tester.getSize(find.byKey(Key(k))).width.toStringAsFixed(2);
    print('RESULTADO Row de 800 px: SizedBox 100 px; restante 700 px dividido em flex 1:2 → a=${w('a')} b=${w('b')} c=${w('c')}');
  });

  testWidgets('overflow e viewport sem altura', (tester) async {
    tester.view.physicalSize = const Size(800, 600); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
    await tester.pumpWidget(raiz(Row(children: [for (var i = 0; i < 3; i++) const SizedBox(width: 300, height: 10)])));
    final e1 = tester.takeException();
    print('RESULTADO overflow: ${e1.toString().split('\n').firstWhere((l) => l.contains('overflowed'), orElse: () => e1.toString())}');
    final erros = <String>[]; final antigo = FlutterError.onError;
    FlutterError.onError = (d) => erros.add(d.exceptionAsString().split('\n').first);
    await tester.pumpWidget(raiz(Column(children: [ListView(children: const [Text('x')])])));
    FlutterError.onError = antigo; tester.takeException();
    print('RESULTADO ListView em Column: ${erros.isEmpty ? "sem erro" : erros.first} (${erros.length} erros relatados em cascata)');
    await tester.pumpWidget(raiz(Column(children: [Expanded(child: ListView(children: const [Text('x')]))])));
    print('RESULTADO ListView em Expanded: exceção=${tester.takeException()}');
  });

  testWidgets('LayoutBuilder e restrições', (tester) async {
    tester.view.physicalSize = const Size(800, 600); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
    BoxConstraints? c1, c2, c3;
    await tester.pumpWidget(raiz(Column(children: [
      SizedBox(width: 300, height: 200, child: LayoutBuilder(builder: (_, c) { c1 = c; return const SizedBox(); })),
      Align(child: LayoutBuilder(builder: (_, c) { c2 = c; return const SizedBox(); })),
      Flexible(child: LayoutBuilder(builder: (_, c) { c3 = c; return const SizedBox(); })),
    ])));
    print('RESULTADO restrições recebidas: SizedBox(300x200) → $c1 | Align → $c2 | Flexible em Column → $c3');
  });

  testWidgets('escala de texto', (tester) async {
    Future<double> largura(double escala) async {
      await tester.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: MediaQuery(data: MediaQueryData(textScaler: TextScaler.linear(escala)), child: const Align(alignment: Alignment.topLeft, child: Text('Finalizar compra', key: Key('t'), style: TextStyle(fontSize: 14))))));
      return tester.getSize(find.byKey(const Key('t'))).width;
    }
    final a = await largura(1.0), b = await largura(2.0);
    print('RESULTADO largura do texto "Finalizar compra" (14 px): escala 1,0 → ${a.toStringAsFixed(1)} px; escala 2,0 → ${b.toStringAsFixed(1)} px');
  });
}
