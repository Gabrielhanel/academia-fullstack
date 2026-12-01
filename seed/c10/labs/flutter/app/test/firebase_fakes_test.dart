// Firebase com FAKES em memória (fake_cloud_firestore e firebase_auth_mocks). Não há projeto Firebase, rede, regras de segurança nem emulador.
import 'package:fake_cloud_firestore/fake_cloud_firestore.dart';
import 'package:firebase_auth_mocks/firebase_auth_mocks.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('Firestore: coleções, consultas, tempo real e transação (fake)', () async {
    final db = FakeFirebaseFirestore();
    final pedidos = db.collection('pedidos');
    for (var i = 0; i < 6; i++) { await pedidos.add({'cliente': i.isEven ? 'ana' : 'bia', 'total': (i + 1) * 100, 'status': i < 4 ? 'novo' : 'pago'}); }
    final novos = await pedidos.where('status', isEqualTo: 'novo').where('cliente', isEqualTo: 'ana').orderBy('total', descending: true).get();
    final eventos = <int>[];
    final sub = pedidos.where('status', isEqualTo: 'novo').snapshots().listen((s) => eventos.add(s.docs.length));
    await Future<void>.delayed(Duration.zero);
    await pedidos.add({'cliente': 'caio', 'total': 50, 'status': 'novo'});
    final ana = (await pedidos.where('cliente', isEqualTo: 'ana').get()).docs.first.reference;
    await db.runTransaction((tx) async { final s = await tx.get(ana); tx.update(ana, {'total': (s['total'] as int) + 1}); });
    await Future<void>.delayed(Duration.zero); await sub.cancel();
    print('RESULTADO Firestore (fake): where+where+orderBy → ${novos.docs.map((d) => d['total']).toList()}; snapshots em tempo real (tamanho a cada mudança) → $eventos; total do doc após a transação=${(await ana.get())['total']}; total de documentos=${(await pedidos.get()).size}');
  });

  test('Auth: login e estado (mock)', () async {
    final auth = MockFirebaseAuth(mockUser: MockUser(uid: 'u1', email: 'ana@exemplo.com'));
    final estados = <String?>[];
    final sub = auth.authStateChanges().listen((u) => estados.add(u?.email));
    await Future<void>.delayed(Duration.zero);
    final cred = await auth.signInWithEmailAndPassword(email: 'ana@exemplo.com', password: 'senha-de-teste');
    await Future<void>.delayed(Duration.zero);
    await auth.signOut(); await Future<void>.delayed(Duration.zero); await sub.cancel();
    print('RESULTADO Auth (mock): usuário=${cred.user?.email}; authStateChanges → $estados');
  });
}
