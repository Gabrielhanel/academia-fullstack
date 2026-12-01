// Generics: limites, variância em tempo de execução, extensions genéricas, reificação.
class Caixa<T extends Comparable<Object>> { final List<T> itens = []; void add(T t) => itens.add(t); T get maior => itens.reduce((a, b) => a.compareTo(b) >= 0 ? a : b); }
T primeiro<T>(Iterable<T> xs) => xs.first;
Map<K, List<V>> agrupar<K, V>(Iterable<V> xs, K Function(V) chave) { final m = <K, List<V>>{}; for (final x in xs) { (m[chave(x)] ??= []).add(x); } return m; }
extension Soma<T extends num> on Iterable<T> { T get total => reduce((a, b) => (a + b) as T); }
void main() {
  final c = Caixa<int>()..add(3)..add(9)..add(4);
  final cs = Caixa<String>()..add('b')..add('a');
  print('maior int ${c.maior}; maior String ${cs.maior}');
  print('primeiro: ${primeiro([7, 8])}; inferido ${primeiro(["x"]).runtimeType}');
  print('agrupar: ${agrupar(["aa", "b", "cc", "d"], (s) => s.length)}');
  print('total int ${[1, 2, 3].total} (${[1, 2, 3].total.runtimeType}); double ${[1.5, 2.5].total}');
  print('Dart reifica generics: List<int> is List<String> -> ${<int>[] is List<String>}; runtimeType ${<int>[].runtimeType}; ${<String, int>{}.runtimeType}');
  List<Object> objs = <int>[1, 2]; // covariância: compila
  try { objs.add('texto'); } catch (e) { print('covariância insegura em tempo de execução: ${e.runtimeType}'); }
  final copia = List<Object>.of(<int>[1, 2]); copia.add('texto'); print('List<Object>.of(...) permite: $copia');
}
