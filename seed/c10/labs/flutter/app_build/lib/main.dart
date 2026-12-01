import 'package:flutter/material.dart';

void main() => runApp(const AppContador());

class AppContador extends StatelessWidget {
  const AppContador({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Lab Flutter',
        theme: ThemeData(colorSchemeSeed: Colors.deepPurple, useMaterial3: true),
        home: const Contador(),
      );
}

class Contador extends StatefulWidget {
  const Contador({super.key});
  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  int _n = 0;
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Contador')),
        body: Center(child: Text('$_n', style: Theme.of(context).textTheme.headlineMedium)),
        floatingActionButton: FloatingActionButton(onPressed: () => setState(() => _n++), child: const Icon(Icons.add)),
      );
}
