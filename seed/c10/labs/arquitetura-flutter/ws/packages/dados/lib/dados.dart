import 'package:dominio/dominio.dart';

final class ProdutoRepositorioMemoria implements ProdutoRepositorio {
  @override Future<List<String>> nomes() async => [' caneta', 'lápis', '', 'borracha '];
}
