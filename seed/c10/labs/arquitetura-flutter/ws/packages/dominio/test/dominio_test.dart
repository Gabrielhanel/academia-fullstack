import 'package:dominio/dominio.dart';
import 'package:test/test.dart';
class Fake implements ProdutoRepositorio { @override Future<List<String>> nomes() async => ['b', ' a', '']; }
void main() { test('lista ordenada e sem vazios', () async => expect(await ListarProdutos(Fake())(), ['a', 'b'])); test('preço', () => expect(Preco.de(-1), isNull)); }
