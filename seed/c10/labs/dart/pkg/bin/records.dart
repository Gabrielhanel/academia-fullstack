// Records, patterns, switch expressions, sealed e exhaustividade (Dart 3).
sealed class Forma {}
final class Circulo extends Forma { Circulo(this.r); final double r; }
final class Retangulo extends Forma { Retangulo(this.l, this.a); final double l, a; }
final class Quadrado extends Forma { Quadrado(this.l); final double l; }
double area(Forma f) => switch (f) { Circulo(:final r) => 3.14159 * r * r, Retangulo(:final l, :final a) => l * a, Quadrado(:final l) => l * l };
({int min, int max}) limites(List<int> xs) => (min: xs.reduce((a, b) => a < b ? a : b), max: xs.reduce((a, b) => a > b ? a : b));
String descrever(Object? o) => switch (o) {
  null => 'nulo',
  int n when n < 0 => 'negativo $n',
  int n => 'int $n',
  String s when s.isEmpty => 'texto vazio',
  String s => 'texto "$s"',
  [] => 'lista vazia',
  [var x] => 'um item: $x',
  [var x, ...var resto] => 'cabeça $x, resto ${resto.length}',
  {'tipo': 'ponto', 'x': int x, 'y': int y} => 'ponto ($x,$y)',
  (int a, int b) => 'par $a,$b',
  _ => 'outro ${o.runtimeType}',
};
void main() {
  print('áreas: ${[Circulo(1), Retangulo(2, 3), Quadrado(2)].map(area).map((a) => a.toStringAsFixed(2)).toList()}');
  final (:min, :max) = limites([4, 9, 2]); print('record nomeado desestruturado: $min..$max; acesso ${limites([1, 5]).max}');
  final r1 = (1, 'a'), r2 = (1, 'a'); print('records têm igualdade estrutural: ${r1 == r2}; hash iguais ${r1.hashCode == r2.hashCode}');
  for (final o in [null, -3, 7, '', 'oi', <int>[], [5], [1, 2, 3], {'tipo': 'ponto', 'x': 1, 'y': 2}, (3, 4), 3.5]) print('  ${descrever(o)}');
  final json = {'nome': 'Ana', 'idade': 30, 'tags': ['a', 'b']};
  if (json case {'nome': String nome, 'idade': int idade, 'tags': [var primeira, ...]}) print('if-case: $nome, $idade, $primeira');
  var (a, b) = (1, 2); (a, b) = (b, a); print('troca sem temporária: $a $b');
}
