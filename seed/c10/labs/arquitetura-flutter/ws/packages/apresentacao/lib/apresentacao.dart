import 'package:dados/dados.dart';
import 'package:dominio/dominio.dart';

Future<String> tela() async => (await ListarProdutos(ProdutoRepositorioMemoria())()).join(', ');
