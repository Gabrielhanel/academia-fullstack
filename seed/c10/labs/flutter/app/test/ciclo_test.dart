// Ciclo de vida do State e erros de setState.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

final log = <String>[];

class W extends StatefulWidget {
  const W(this.v, {super.key});
  final int v;
  @override
  State<W> createState() => S();
}

class S extends State<W> {
  S() { log.add('construtor do State'); }
  @override void initState() { log.add('initState'); super.initState(); }
  @override void didChangeDependencies() { log.add('didChangeDependencies'); super.didChangeDependencies(); }
  @override void didUpdateWidget(W old) { log.add('didUpdateWidget ${old.v}->${widget.v}'); super.didUpdateWidget(old); }
  @override Widget build(BuildContext context) { log.add('build'); Theme.of(context); return Text('${widget.v}'); }
  @override void deactivate() { log.add('deactivate'); super.deactivate(); }
  @override void dispose() { log.add('dispose'); super.dispose(); }
  void tocar() => setState(() {});
}

void main() {
  testWidgets('ordem do ciclo de vida', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: W(1)));
    final estado = tester.state<S>(find.byType(W));
    await tester.pumpWidget(const MaterialApp(home: W(2)));
    estado.tocar(); await tester.pump();
    await tester.pumpWidget(MaterialApp(theme: ThemeData.dark(), home: const W(2)));
    await tester.pumpWidget(const MaterialApp(home: SizedBox()));
    print('RESULTADO ciclo: ${log.join(' → ')}');
    print('RESULTADO mounted após remover = ${estado.mounted}');
    Object? erro;
    try { estado.tocar(); } catch (e) { erro = e; }
    print('RESULTADO setState após dispose: ${erro.toString().split('\n').first}');
  });
}
