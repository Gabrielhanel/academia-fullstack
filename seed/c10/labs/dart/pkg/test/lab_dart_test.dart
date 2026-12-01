import 'package:lab_dart/lab_dart.dart';
import 'package:test/test.dart';

void main() {
  group('totalComDesconto', () {
    test('soma sem desconto', () => expect(totalComDesconto([100, 250]), 350));
    test('aplica desconto', () => expect(totalComDesconto([10000], desconto: 15), 8500));
    test('rejeita desconto inválido', () {
      expect(() => totalComDesconto([1], desconto: 101), throwsArgumentError);
    });
  });
  group('converter', () {
    test('ok', () => expect((converter(' 42 ') as Ok).valor, 42));
    test('falha', () => expect(converter('x'), isA<Falha>()));
    test('nulo', () => expect((converter(null) as Falha).motivo, 'nulo'));
  });
}
