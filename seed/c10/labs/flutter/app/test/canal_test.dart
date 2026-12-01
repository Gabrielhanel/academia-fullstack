// Platform channels: MethodChannel com a plataforma simulada no teste.
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  const canal = MethodChannel('lab.academia/bateria');
  final mensageiro = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;

  test('chamada, erro da plataforma e plugin ausente', () async {
    mensageiro.setMockMethodCallHandler(canal, (call) async {
      switch (call.method) {
        case 'nivel': return 87;
        case 'info': return {'modelo': 'Pixel', 'api': 36, 'tags': ['a', 'b'], 'args': call.arguments};
        case 'falha': throw PlatformException(code: 'SEM_PERMISSAO', message: 'permissão negada');
      }
      return null;
    });
    final nivel = await canal.invokeMethod<int>('nivel');
    final info = await canal.invokeMapMethod<String, Object?>('info', {'x': 1});
    Object? erro; try { await canal.invokeMethod('falha'); } on PlatformException catch (e) { erro = '${e.code}: ${e.message}'; }
    mensageiro.setMockMethodCallHandler(canal, null);
    Object? ausente; try { await canal.invokeMethod('nivel'); } catch (e) { ausente = e.runtimeType; }
    print('RESULTADO MethodChannel: nivel=$nivel; info=$info; erro=$erro; sem handler → $ausente');
  });

  test('codec padrão: tipos suportados', () {
    const codec = StandardMessageCodec();
    final bytes = codec.encodeMessage(<String, Object?>{'i': 1, 'd': 1.5, 's': 'é', 'l': [1, 2], 'n': null, 'b': true})!;
    final volta = codec.decodeMessage(bytes);
    Object? erro; try { codec.encodeMessage(DateTime(2026)); } catch (e) { erro = e.runtimeType; }
    print('RESULTADO StandardMessageCodec: ${bytes.lengthInBytes} bytes; ida e volta=$volta; DateTime (tipo não suportado) → $erro');
  });
}
