// Persistência local: shared_preferences (chave-valor) e SQLite (sqflite_common_ffi): transações, parâmetros, migração.
import 'dart:io';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  setUpAll(sqfliteFfiInit);

  test('shared_preferences: tipos e persistência', () async {
    SharedPreferences.setMockInitialValues({});
    final p = await SharedPreferences.getInstance();
    await p.setInt('n', 3); await p.setString('tema', 'escuro'); await p.setStringList('tags', ['a', 'b']); await p.setBool('ok', true);
    print('RESULTADO shared_preferences: ${p.getInt('n')} ${p.getString('tema')} ${p.getStringList('tags')} ${p.getBool('ok')}; chave ausente → ${p.getString('x')}; tipo errado → ${() { try { return p.getString('n'); } catch (e) { return e.runtimeType; } }()}; chaves=${p.getKeys().toList()..sort()}');
  });

  test('SQLite: autocommit x transação x batch (disco)', () async {
    final dir = Directory.systemTemp.createTempSync('lab_sqlite_');
    final db = await databaseFactoryFfi.openDatabase('${dir.path}/a.db', options: OpenDatabaseOptions(version: 1, onCreate: (d, v) async { await d.execute('create table t (id integer primary key, v text)'); }));
    const n = 1000;
    var sw = Stopwatch()..start(); for (var i = 0; i < n; i++) { await db.insert('t', {'v': 'x$i'}); } final tAuto = sw.elapsedMilliseconds;
    await db.delete('t'); sw..reset()..start(); await db.transaction((tx) async { for (var i = 0; i < n; i++) { await tx.insert('t', {'v': 'x$i'}); } }); final tTx = sw.elapsedMilliseconds;
    await db.delete('t'); sw..reset()..start(); final b = db.batch(); for (var i = 0; i < n; i++) { b.insert('t', {'v': 'x$i'}); } await b.commit(noResult: true); final tBatch = sw.elapsedMilliseconds;
    print('RESULTADO SQLite (sqflite_common_ffi, disco, $n inserções): uma a uma ${tAuto} ms; transaction ${tTx} ms; batch ${tBatch} ms');
    await db.close(); dir.deleteSync(recursive: true);
  });

  test('SQLite: parâmetros x concatenação e migração', () async {
    final db = await databaseFactoryFfi.openDatabase(inMemoryDatabasePath, options: OpenDatabaseOptions(version: 1, onCreate: (d, v) async {
      await d.execute('create table usuario (id integer primary key, nome text, admin integer)');
      await d.insert('usuario', {'nome': 'ana', 'admin': 0}); await d.insert('usuario', {'nome': 'root', 'admin': 1});
    }));
    const entrada = "x' OR '1'='1";
    final inseguro = await db.rawQuery("select nome from usuario where nome = '$entrada'");
    final seguro = await db.rawQuery('select nome from usuario where nome = ?', [entrada]);
    print('RESULTADO injeção de SQL: concatenado devolveu ${inseguro.length} linhas (todos os usuários); com parâmetro ? devolveu ${seguro.length}');
    await db.close();
    final dir = Directory.systemTemp.createTempSync('lab_mig_'); final path = '${dir.path}/m.db';
    var d1 = await databaseFactoryFfi.openDatabase(path, options: OpenDatabaseOptions(version: 1, onCreate: (d, v) => d.execute('create table nota (id integer primary key, texto text)')));
    await d1.insert('nota', {'texto': 'antiga'}); await d1.close();
    final versoes = <String>[];
    final d2 = await databaseFactoryFfi.openDatabase(path, options: OpenDatabaseOptions(version: 2, onUpgrade: (d, de, para) async { versoes.add('$de→$para'); if (de < 2) await d.execute("alter table nota add column favorita integer not null default 0"); }));
    final r = await d2.query('nota');
    print('RESULTADO migração: onUpgrade ${versoes}; linha antiga agora tem ${r.first}');
    await d2.close(); dir.deleteSync(recursive: true);
  });
}
