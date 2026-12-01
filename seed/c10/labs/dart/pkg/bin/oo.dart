// Classes, construtores, mixins, extensions, enums com membros, class modifiers.
mixin Auditavel { final List<String> log = []; void registrar(String e) => log.add(e); }
abstract interface class Repositorio<T> { Future<T?> buscar(int id); }
class Conta with Auditavel {
  Conta(this._saldo) : assert(_saldo >= 0);
  Conta.vazia() : this(0);
  factory Conta.de(Map<String, Object?> json) => Conta((json['saldo'] as num).toInt());
  int _saldo;
  int get saldo => _saldo;
  void depositar(int v) { if (v <= 0) throw ArgumentError('valor deve ser positivo'); _saldo += v; registrar('dep:$v'); }
  Conta operator +(Conta o) => Conta(_saldo + o._saldo);
  @override String toString() => 'Conta($_saldo)';
  @override bool operator ==(Object o) => o is Conta && o._saldo == _saldo;
  @override int get hashCode => _saldo.hashCode;
}
extension Dinheiro on int { String get reais => 'R\$ ${(this / 100).toStringAsFixed(2)}'; }
extension type const Id(int valor) { bool get valido => valor > 0; }
enum Nivel { baixo(1), medio(5), alto(10); const Nivel(this.peso); final int peso; Nivel get proximo => values[(index + 1) % values.length]; }
class Memoria implements Repositorio<String> { @override Future<String?> buscar(int id) async => id == 1 ? 'um' : null; }
void main() async {
  final c = Conta(100)..depositar(50);
  print('$c; log ${c.log}; ${(Conta(1) + Conta(2))}; ==: ${Conta(5) == Conta(5)}; vazia ${Conta.vazia()}; de JSON ${Conta.de({"saldo": 12.9})}');
  try { c.depositar(-1); } on ArgumentError catch (e) { print('ArgumentError: ${e.message}'); }
  print('extension: ${12345.reais}; extension type: Id(0).valido=${Id(0).valido}, Id(3).valido=${Id(3).valido}; runtimeType de Id(3) = ${Id(3).runtimeType}');
  print('enum: ${Nivel.alto.proximo} peso ${Nivel.medio.peso}; ${Nivel.values.map((n) => n.name)}');
  print('interface: ${await Memoria().buscar(1)} / ${await Memoria().buscar(2)}');
  Object o = c;
  print('${o is Auditavel} ${o is Conta}');
}
