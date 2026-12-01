// Funções: parâmetros posicionais/nomeados/opcionais, closures, tear-offs, typedef, objetos chamáveis, funções de ordem superior.
typedef Regra = bool Function(int);
int soma(int a, int b) => a + b;
String saudar(String nome, {String tratamento = 'Sr(a).', required int vezes}) => List.filled(vezes, '$tratamento $nome').join(' | ');
String opcional(String a, [String? b, String c = 'padrão']) => '$a/${b ?? "nulo"}/$c';
class Contador { int n = 0; int call() => ++n; }
Function criarContador() { var n = 0; return () => ++n; }
void main() {
  print(saudar('Ana', vezes: 2));
  print(opcional('x')); print(opcional('x', 'y')); print(opcional('x', null, 'z'));
  try { (saudar as dynamic)('Ana'); } catch (e) { print('chamada dinâmica sem o obrigatório -> ${e.runtimeType}'); }
  final c1 = criarContador() as int Function(); final c2 = criarContador() as int Function();
  print('closures independentes: ${c1()} ${c1()} ${c1()} | ${c2()}');
  final fs = <int Function()>[]; for (var i = 0; i < 3; i++) { fs.add(() => i); }
  print('closure em for captura o valor de cada iteração: ${fs.map((f) => f()).toList()}');
  final objeto = Contador(); print('objeto chamável: ${objeto()} ${objeto()}');
  final ints = [5, 3, 8, 1];
  final Regra par = (n) => n.isEven;
  print('ordem superior: ${ints.where(par).toList()} ${ints.map((x) => x * x).reduce(soma)} ${ints.fold<int>(0, soma)}');
  print('tear-off: ${["1", "2", "3"].map(int.parse).toList()} ${ints.map(soma.runtimeType.toString().isEmpty ? (x) => x : (x) => x + 1).toList()}');
  final nomes = ['ana', 'bia']; nomes.forEach(print);
  int fatorial(int n) => n <= 1 ? 1 : n * fatorial(n - 1);
  print('fatorial(20) = ${fatorial(20)}; fatorial(21) = ${fatorial(21)} (estouro de 64 bits na VM)');
  (int, int) divmod(int a, int b) => (a ~/ b, a % b); print('divmod: ${divmod(17, 5)}');
  print('cascata: ${(StringBuffer()..write('a')..write('b')..write('c')).toString()}');
}
