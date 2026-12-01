// Tipos, null safety, final/const/late e números (Dart 3.x).
void main() {
  int a = 7;
  double b = 2;
  num n = a / b; // "/" sempre devolve double
  print('7 / 2 = $n (${n.runtimeType}); 7 ~/ 2 = ${a ~/ 2}; 7 % 3 = ${a % 3}; -7 % 3 = ${-7 % 3}; (-7).remainder(3) = ${(-7).remainder(3)}');
  print('0.1 + 0.2 = ${0.1 + 0.2}; (0.1+0.2 == 0.3) = ${0.1 + 0.2 == 0.3}');
  print('int máximo da VM = ${9223372036854775807}; +1 = ${9223372036854775807 + 1}');
  String? talvez = DateTime.now().millisecond >= 0 ? null : 'x';
  print('talvez?.length = ${talvez?.length}; talvez ?? "padrão" = ${talvez ?? "padrão"}');
  late final String caro = (() { print('  (late: calculando uma vez)'); return 'valor'; })();
  print('antes de ler o late'); print(caro); print(caro);
  const lista = [1, 2, 3];
  final copia = List<int>.of(lista);
  copia.add(4);
  print('const lista = $lista; cópia mutável = $copia');
  try { (lista as List<int>).add(9); } catch (e) { print('add em const -> ${e.runtimeType}'); }
  Object o = 'texto';
  if (o is String) print('promoção de tipo: ${o.toUpperCase()}');
  var x = 5; // inferido int
  print('var x = 5 -> ${x.runtimeType}; dynamic d = 5; d = "s" -> aceita; Object? aceita tudo');
  print('"${'abc'}" == "abc": ${'abc' == 'abc'}; identical: ${identical('abc', 'abc')}');
  print('runes de "é😀": ${"é😀".runes.length}; length UTF-16: ${"é😀".length}');
}
