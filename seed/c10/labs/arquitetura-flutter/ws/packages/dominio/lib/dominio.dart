/// Domínio puro: sem dependências de pacotes.
final class Preco {
  const Preco._(this.centavos);
  final int centavos;
  static Preco? de(int c) => c < 0 ? null : Preco._(c);
  @override bool operator ==(Object o) => o is Preco && o.centavos == centavos;
  @override int get hashCode => centavos.hashCode;
}

abstract interface class ProdutoRepositorio {
  Future<List<String>> nomes();
}

final class ListarProdutos {
  const ListarProdutos(this._repo);
  final ProdutoRepositorio _repo;
  Future<List<String>> call() async => (await _repo.nomes()).map((n) => n.trim()).where((n) => n.isNotEmpty).toList()..sort();
}
