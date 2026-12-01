# Laboratório C10.3 — Kotlin e Android

**Executado em 2026-11-30** no contêiner `ghcr.io/cirruslabs/flutter:stable` (JDK 21, Android SDK 36, build-tools 36.0.0) com o Gradle 9.1.0 do volume `lab-gradle`, via `./run.sh "gradle ..."`. **Sem emulador nem dispositivo**: os testes de UI e de ciclo de vida usam o **Robolectric** (Android simulado na JVM).

## Pilha
AGP 9.0.1 (Kotlin embutido: o plugin `org.jetbrains.kotlin.android` é rejeitado), Kotlin 2.3.20 + plugin do Compose, KSP 2.3.6, Compose BOM 2025.12.00 (Material 3), Lifecycle 2.9.4, Activity Compose 1.11.0, DataStore 1.1.7, Room 2.8.3, kotlinx-coroutines 1.10.2 (+ test), JUnit 4.13.2, Robolectric 4.16, androidx.test:core 1.7.0.

## Conteúdo
`app/src/main/kotlin/...`: `Dominio.kt` (Resultado, estados selados), `PedidosViewModel.kt`, `MainActivity.kt` (Compose), `Banco.kt` (Room), `Armazenamento.kt` (DataStore). `app/src/test/kotlin/...`: ViewModel/coroutines (`runTest`), Compose (Robolectric), Room em memória, DataStore, ciclo de vida. Saídas: `saida-testes.txt`, `saida-gradle-testes-completa.txt`, `saida-builds.txt`.

## Resultados
- **Testes (11, JVM):** ViewModel: Carregando aos 50 ms → Dados; falha → Erro; `runTest` com `delay(1)` × 1.000: **1.000 ms virtuais em ≈ 106–164 ms reais**; Compose: 3 toques → "Cliques: 3"; Room: transação `substituir` ana [1200] → [1, 2], 1.003 linhas, `inserirTodos(1000)` ≈ 95 ms; DataStore: 100 incrementos concorrentes sem perda; ciclo de vida: eventos [CREATE, START, RESUME, PAUSE, RESUME, PAUSE, STOP, DESTROY] e `recreate()` cria nova instância.
- **Builds:** `assembleDebug` 24 s → APK **11.660.393 B (11,7 MB)**; `assembleRelease` (R8, minify) 112 s → APK sem assinatura **1.264.418 B (1,26 MB)**, `classes.dex` 1.222.040 B. (Primeiro build: ≈ 2 min 15 s por baixar dependências.)
- **Achados reais:** com o AGP 9 o plugin `kotlin.android` não é mais aceito ("no longer required since AGP 9.0"); `rememberSaveable` precisa do import de `runtime.saveable`.

## Não executado
Emulador/dispositivo, Hilt/KSP de DI (não incluído), Compose Preview, benchmarks e Baseline Profiles, Play/assinatura, WorkManager, modularização real em vários módulos Gradle, medição de partida/FPS. O APK de 1,26 MB é de um app mínimo e NÃO é comparável com os de Flutter/RN sem medir apps equivalentes.
