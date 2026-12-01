// Desempenho de construção: ListView x ListView.builder, const e RepaintBoundary (contagens e tempo de teste; sem GPU).
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

int construidos = 0;
class Linha extends StatelessWidget { const Linha(this.i, {super.key}); final int i; @override Widget build(BuildContext c) { construidos++; return SizedBox(height: 50, child: Text('linha $i')); } }

void main() {
  testWidgets('lista de 10.000 itens: children x builder', (tester) async {
    tester.view.physicalSize = const Size(400, 600); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
    const n = 10000;
    construidos = 0; var sw = Stopwatch()..start();
    await tester.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: ListView(children: [for (var i = 0; i < n; i++) Linha(i)])));
    final tCh = sw.elapsedMilliseconds; final cCh = construidos;
    await tester.pumpWidget(const SizedBox());
    construidos = 0; sw..reset()..start();
    await tester.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: ListView.builder(itemCount: n, itemBuilder: (_, i) => Linha(i))));
    final tB = sw.elapsedMilliseconds; final cB = construidos;
    print('RESULTADO lista de $n itens (viewport 600 px, itens de 50 px): ListView(children) criou $cCh linhas em $tCh ms de teste; ListView.builder criou $cB linhas em $tB ms');
    construidos = 0;
    await tester.drag(find.byType(ListView), const Offset(0, -5000)); await tester.pump();
    print('RESULTADO após rolar 5.000 px, o builder construiu mais $construidos linhas e mantém ${find.byType(Linha).evaluate().length} na árvore');
  });

  for (final comBoundary in [false, true]) {
    testWidgets('RepaintBoundary: ${comBoundary ? "com" : "sem"} (irmão muda 10 vezes)', (tester) async {
      var pintou = 0;
      final cp = _Pintor(() => pintou++);
      late StateSetter s; var n = 0;
      await tester.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: StatefulBuilder(builder: (c, st) { s = st; return Column(children: [Text('$n'), comBoundary ? RepaintBoundary(child: cp) : cp]); })));
      final base = pintou;
      for (var i = 0; i < 10; i++) { s(() => n++); await tester.pump(); }
      print('RESULTADO ${comBoundary ? "COM" : "SEM"} RepaintBoundary: o CustomPaint pintou $base vez na carga e +${pintou - base} vezes nas 10 atualizações do Text irmão');
    });
  }
}

class _Pintor extends StatelessWidget { const _Pintor(this.f); final void Function() f; @override Widget build(BuildContext c) => CustomPaint(painter: _P(f), size: const Size(50, 50)); }
class _P extends CustomPainter { _P(this.f); final void Function() f; @override void paint(Canvas c, Size s) { f(); } @override bool shouldRepaint(covariant CustomPainter old) => false; }
