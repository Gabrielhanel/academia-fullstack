// Árvore de widgets, elementos e render objects; const; chaves.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

int buildsConst = 0, buildsNaoConst = 0, buildsArgFixoNaoConst = 0, buildsArgFixoConst = 0;

class FilhoConst extends StatelessWidget {
  const FilhoConst({super.key});
  @override
  Widget build(BuildContext context) { buildsConst++; return const Text('c'); }
}

class FilhoN extends StatelessWidget {
  const FilhoN(this.n, this.contador, {super.key});
  final int n; final int contador; // contador: 0 = NaoConst, 1 = ArgFixoNaoConst, 2 = ArgFixoConst
  @override
  Widget build(BuildContext context) {
    switch (contador) { case 0: buildsNaoConst++; case 1: buildsArgFixoNaoConst++; case 2: buildsArgFixoConst++; }
    return Text('n$n');
  }
}

class Pai extends StatefulWidget {
  const Pai({super.key});
  @override
  State<Pai> createState() => PaiState();
}

class PaiState extends State<Pai> {
  int n = 0;
  void inc() => setState(() => n++);
  @override
  Widget build(BuildContext context) => Column(children: [
        const FilhoConst(),
        FilhoN(n, 0),                 // argumento muda a cada build
        FilhoN(0, 1),                 // argumento fixo, mas instância nova a cada build
        const FilhoN(0, 2),           // const: instância canônica, reaproveitada
        Text('pai $n'),
      ]);
}

class Item extends StatefulWidget {
  const Item(this.nome, {super.key});
  final String nome;
  @override
  State<Item> createState() => _ItemState();
}

class _ItemState extends State<Item> {
  int toques = 0;
  @override
  Widget build(BuildContext context) => GestureDetector(onTap: () => setState(() => toques++), child: Text('${widget.nome}:$toques'));
}

int contarElementos(Element raiz) { var n = 0; void v(Element e) { n++; e.visitChildren(v); } raiz.visitChildren(v); return n; }
int contarRender(Element raiz) { var n = 0; void v(Element e) { if (e is RenderObjectElement) n++; e.visitChildren(v); } raiz.visitChildren(v); return n; }

void main() {
  testWidgets('const e rebuild: 10 setState no pai', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Scaffold(body: Pai())));
    final estado = tester.state<PaiState>(find.byType(Pai));
    for (var i = 0; i < 10; i++) { estado.inc(); await tester.pump(); }
    print('RESULTADO builds após 11 construções (1 inicial + 10 setState): filho const=$buildsConst; filho com argumento novo=$buildsNaoConst; argumento fixo mas não const=$buildsArgFixoNaoConst; const com argumento fixo=$buildsArgFixoConst');
  });

  testWidgets('elementos são reaproveitados; widgets são recriados', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Text('a')));
    final e1 = tester.element(find.byType(Text)); final w1 = tester.widget(find.byType(Text));
    await tester.pumpWidget(const MaterialApp(home: Text('b')));
    final e2 = tester.element(find.byType(Text)); final w2 = tester.widget(find.byType(Text));
    print('RESULTADO mesmo tipo e posição: Element reaproveitado=${identical(e1, e2)}; Widget reaproveitado=${identical(w1, w2)}');
    await tester.pumpWidget(const MaterialApp(home: Icon(Icons.add)));
    print('RESULTADO tipo diferente na mesma posição: o Element do Text ainda está montado=${e2.mounted}');
  });

  testWidgets('chaves e estado em listas', (tester) async {
    Widget lista(List<String> nomes, {required bool comChave}) => Directionality(textDirection: TextDirection.ltr, child: Column(children: [for (final n in nomes) Item(n, key: comChave ? ValueKey(n) : null)]));
    for (final comChave in [false, true]) {
      await tester.pumpWidget(lista(['A', 'B', 'C'], comChave: comChave));
      await tester.tap(find.text('A:0')); await tester.pump(); await tester.tap(find.text('A:1')); await tester.pump();
      await tester.pumpWidget(lista(['B', 'C'], comChave: comChave));
      final textos = tester.widgetList<Text>(find.byType(Text)).map((t) => t.data).toList();
      print('RESULTADO ${comChave ? "COM" : "SEM"} chaves: após tocar A duas vezes e remover A, a tela mostra $textos');
      await tester.pumpWidget(const SizedBox());
    }
  });

  testWidgets('contagem das três árvores', (tester) async {
    await tester.pumpWidget(MaterialApp(home: Scaffold(appBar: AppBar(title: const Text('x')), body: ListView(children: [for (var i = 0; i < 3; i++) ListTile(title: Text('item $i'))]))));
    final raiz = tester.binding.rootElement!;
    print('RESULTADO MaterialApp+Scaffold+AppBar+ListView(3 ListTile): elementos=${contarElementos(raiz)}; render objects=${contarRender(raiz)}');
  });
}
