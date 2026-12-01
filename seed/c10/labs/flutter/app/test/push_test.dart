// Notificações push: tratamento de payloads (modelo em Dart puro; o FCM/APNs real não foi executado).
import 'package:flutter_test/flutter_test.dart';

sealed class Msg { const Msg(this.id); final String id; }
final class Notif extends Msg { const Notif(super.id, this.titulo, this.corpo, this.rota); final String titulo, corpo; final String? rota; }
final class Silenciosa extends Msg { const Silenciosa(super.id, this.dados); final Map<String, String> dados; }
final class Invalida extends Msg { const Invalida(this.motivo) : super('?'); final String motivo; }

Msg tratar(Map<String, Object?> j) => switch (j) {
  {'messageId': String id, 'notification': {'title': String t, 'body': String b}, 'data': Map d} => Notif(id, t, b, d['rota'] as String?),
  {'messageId': String id, 'data': Map d} => Silenciosa(id, d.map((k, v) => MapEntry('$k', '$v'))),
  {'notification': _} => const Invalida('sem messageId'),
  _ => const Invalida('formato desconhecido'),
};

String? rotaDe(Msg m) => switch (m) { Notif(:final rota) when rota != null && rota.startsWith('/') => rota, _ => null };

void main() {
  test('payloads', () {
    final n = tratar({'messageId': 'm1', 'notification': {'title': 'Pedido enviado', 'body': 'Chega amanhã'}, 'data': {'rota': '/pedido/42'}});
    final s = tratar({'messageId': 'm2', 'data': {'sync': 'pedidos', 'n': 3}});
    final i1 = tratar({'notification': {'title': 'x', 'body': 'y'}});
    final i2 = tratar({'foo': 1});
    final vistos = <String>{}; final ids = ['m1', 'm2', 'm1', 'm1']; final novos = ids.where(vistos.add).toList();
    print('RESULTADO push: notificação → ${n.runtimeType} rota=${rotaDe(n)}; dados → ${s.runtimeType} ${(s as Silenciosa).dados}; sem id → ${(i1 as Invalida).motivo}; formato → ${(i2 as Invalida).motivo}; deduplicação por messageId: ${ids.length} entregas → ${novos.length} processadas');
  });
}
