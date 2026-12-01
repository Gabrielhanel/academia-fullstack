sealed class Forma {}
class Circulo extends Forma { final double r; Circulo(this.r); }
class Quadrado extends Forma { final double l; Quadrado(this.l); }
class Triangulo extends Forma { final double b, h; Triangulo(this.b, this.h); }
double area(Forma f) => switch (f) {
  Circulo(:final r) => 3.14159 * r * r,
  Quadrado(:final l) => l * l,
}; // ERRO: Triangulo não coberto
void main() => print(area(Circulo(1)));
