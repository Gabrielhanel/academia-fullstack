/// Objeto de valor: dinheiro em centavos (inteiro), imutável, com igualdade por valor.
final class Dinheiro implements Comparable<Dinheiro> {
  const Dinheiro._(this.centavos);
  const Dinheiro.zero() : centavos = 0;
  final int centavos;

  static Dinheiro? deCentavos(int c) => c < 0 ? null : Dinheiro._(c);
  Dinheiro operator +(Dinheiro o) => Dinheiro._(centavos + o.centavos);
  Dinheiro vezes(int n) => Dinheiro._(centavos * n);

  @override int compareTo(Dinheiro o) => centavos.compareTo(o.centavos);
  @override bool operator ==(Object o) => o is Dinheiro && o.centavos == centavos;
  @override int get hashCode => centavos.hashCode;
  @override String toString() => 'R\$ ${(centavos / 100).toStringAsFixed(2)}';
}
