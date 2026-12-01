# Laboratório C10.7 — Flutter

**Executado em 2026-11-30** no contêiner oficial `ghcr.io/cirruslabs/flutter:stable` (**Flutter 3.44.0, Dart 3.12, Android SDK incluído**), via `./flutter.sh "<comando>"` (volumes `lab-flutter-pub` e `lab-gradle`, removidos ao fim da onda). Sem dispositivo, emulador, macOS nem contas.

## Conteúdo
- `app/`: 43 testes (unitários e de widget) em `test/` (árvore, ciclo de vida, layout, navegação, estado, API, persistência, Firebase em fakes, DI, arquitetura, animação, responsivo, desempenho, canais, push). Saídas: `saida-testes.txt` (linhas RESULTADO) e `saida-testes-completa.txt`.
- `app_build/`: app contador (com `MainActivity.kt` de canal) usado em `builds.sh` → `saida-builds.txt` (APK debug 146,1 MB; release 43,4 MB; arm64 15,3 MB; AAB 43,7 MB; ofuscado 41,9 MB + 4,16 MB de símbolos; web 41,8 MB; assinatura verificada com apksigner).
- `ci/flutter-ci.yml`: workflow validado com `rhysd/actionlint` (sem mensagens).

## Resultados-chave
`flutter test --coverage`: 43 testes passam em 13,7 s sem carga (2 min 33 s e 1 falha de tempo sob carga alta); cobertura 59/64 = 92,2%; `flutter analyze` sem problemas. const 1 x 11 builds; chaves [B:2, C:0] x [B:0, C:0]; watch 12 x select 2; SQLite 5.826/245/32 ms; RepaintBoundary +10 x +0.

## Não executado
Dispositivos/emuladores, DevTools, Impeller x Skia, integration_test, golden, Firebase real (só fakes: não verificam Security Rules), FCM/APNs, lojas, iOS/macOS, drift, Codemagic, fastlane, workflow no GitHub. Medidas de tempo: uma execução, máquina com carga variável.
