void main() {
  String nome = null; // ERRO: null safety
  int? x;
  print(x.isEven); // ERRO: acesso sem tratar o nulo
}
