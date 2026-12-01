// Coleções: List, Set, Map, spread, collection if/for, ordenação, custo de busca.
int medir(void Function() f) { final s = Stopwatch()..start(); f(); return s.elapsedMicroseconds; }
void main() {
  final base = [for (var i = 0; i < 5; i++) i * i];
  final extra = true;
  final lista = [0, ...base, if (extra) 99, for (final x in [1, 2]) x * 100];
  print('collection literals: $lista');
  final m = {'a': 1, 'b': 2, ...{'c': 3}};
  print('map: $m; chaves ${m.keys.toList()}; entries ${m.entries.map((e) => "${e.key}=${e.value}").join(",")}');
  final s = {3, 1, 2, 3, 1};
  print('set (sem repetição, ordem de inserção): $s');
  final pessoas = [('ana', 30), ('bia', 25), ('caio', 30)];
  pessoas.sort((a, b) => a.$2.compareTo(b.$2));
  print('sort por idade (estável?): $pessoas');
  const N = 20000, Q = 2000;
  final grande = List<int>.generate(N, (i) => i);
  final conjunto = grande.toSet();
  final consultas = List<int>.generate(Q, (i) => N - 1 - i);
  var achados = 0;
  final tLista = medir(() { for (final q in consultas) { if (grande.contains(q)) achados++; } });
  final tSet = medir(() { for (final q in consultas) { if (conjunto.contains(q)) achados++; } });
  print('$Q buscas em $N itens: List.contains ${tLista ~/ 1000} ms x Set.contains ${tSet / 1000} ms (achados $achados)');
  final fixa = List<int>.filled(3, 0, growable: false);
  try { fixa.add(1); } catch (e) { print('add em lista de tamanho fixo -> ${e.runtimeType}'); }
  final imut = List<int>.unmodifiable([1, 2]);
  try { imut.add(3); } catch (e) { print('add em unmodifiable -> ${e.runtimeType}'); }
  final lazy = grande.map((x) { return x * 2; }); // Iterable preguiçoso
  var chamadas = 0; final preguicoso = grande.map((x) { chamadas++; return x * 2; }).where((x) => x % 3 == 0).take(3).toList();
  print('Iterable preguiçoso: take(3) = $preguicoso com $chamadas chamadas de map (lazy.length=${lazy.length})');
}
