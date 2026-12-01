// Animações implícitas e explícitas: amostragem por tempo, curvas e contagem de quadros.
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_test/flutter_test.dart';

class Explicita extends StatefulWidget { const Explicita({super.key}); @override State<Explicita> createState() => ExplicitaState(); }
class ExplicitaState extends State<Explicita> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));
  late final Animation<double> largura = Tween<double>(begin: 100, end: 300).animate(CurvedAnimation(parent: c, curve: Curves.easeIn));
  int builds = 0;
  @override void dispose() { c.dispose(); super.dispose(); }
  @override Widget build(BuildContext context) => AnimatedBuilder(animation: largura, builder: (_, __) { builds++; return Align(alignment: Alignment.topLeft, child: SizedBox(key: const Key('caixa'), width: largura.value, height: 10)); });
}

void main() {
  testWidgets('implícita: AnimatedContainer 100→300 em 200 ms (linear)', (tester) async {
    var largo = false; late StateSetter set;
    await tester.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: StatefulBuilder(builder: (c, s) { set = s; return Align(alignment: Alignment.topLeft, child: AnimatedContainer(key: const Key('c'), duration: const Duration(milliseconds: 200), width: largo ? 300 : 100, height: 10)); })));
    set(() => largo = true); await tester.pump();
    final amostras = <String>[];
    for (final ms in [0, 50, 50, 100]) { await tester.pump(Duration(milliseconds: ms)); amostras.add('${tester.getSize(find.byKey(const Key('c'))).width.toStringAsFixed(0)}'); }
    print('RESULTADO AnimatedContainer: largura em 0, 50, 100 e 200 ms = $amostras');
  });

  testWidgets('explícita: controller, curva e contagem de quadros', (tester) async {
    await tester.pumpWidget(const Directionality(textDirection: TextDirection.ltr, child: Explicita()));
    final e = tester.state<ExplicitaState>(find.byType(Explicita));
    e.c.forward(); await tester.pump();
    final amostras = <String>[]; var quadros = 0;
    while (e.c.isAnimating) { await tester.pump(const Duration(milliseconds: 16)); quadros++; if (quadros == 15 || quadros == 31) amostras.add('${(quadros * 16)} ms→${e.largura.value.toStringAsFixed(1)}'); }
    print('RESULTADO explícita 500 ms (16 ms por quadro, easeIn): $quadros quadros até terminar; amostras ${amostras}; valor final ${e.largura.value}; builds do AnimatedBuilder=${e.builds}');
    print('RESULTADO curvas em t=0,5: linear=${Curves.linear.transform(0.5).toStringAsFixed(3)} easeIn=${Curves.easeIn.transform(0.5).toStringAsFixed(3)} easeOut=${Curves.easeOut.transform(0.5).toStringAsFixed(3)} easeInOut=${Curves.easeInOut.transform(0.5).toStringAsFixed(3)} bounceOut=${Curves.bounceOut.transform(0.5).toStringAsFixed(3)}');
  });

  testWidgets('controller sem dispose vaza o Ticker', (tester) async {
    await tester.pumpWidget(const Directionality(textDirection: TextDirection.ltr, child: Explicita()));
    tester.state<ExplicitaState>(find.byType(Explicita)).c.repeat(); await tester.pump();
    await tester.pumpWidget(const SizedBox());
    print('RESULTADO animação repetida e widget removido: exceção=${tester.takeException()} (o dispose cancelou o ticker); timeDilation=$timeDilation');
  });
}
