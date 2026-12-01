// Curso C10.3 da C10: Kotlin e Android (disciplina: kotlin-android, área: mobile).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c103-a.mjs';
import { exsets, assessment, project } from './c103-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Kotlin: sintaxe e tipos', 'Null safety', 'Classes, data classes e sealed classes', 'Android SDK: Activities e ciclo de vida', 'Jetpack Compose', 'ViewModel e estado de UI', 'Coroutines e Flow', 'Room e DataStore', 'Arquitetura Android (MVVM, UDF)', 'Injeção com Hilt', 'Modularização e performance Android'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['ka-' + String(i + 1).padStart(2, '0')]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Gradle', def: 'Sistema de build usado pelos projetos Android.' },
  { term: 'APK / AAB', def: 'Pacote instalável do Android e App Bundle enviado à Play.' },
  { term: 'Manifest', def: 'Arquivo que declara componentes, permissões e metadados do app.' },
  { term: 'Fragment', def: 'Parte reutilizável de interface com ciclo de vida próprio.' },
  { term: 'Intent', def: 'Mensagem que solicita uma ação a outro componente.' },
  { term: 'Jetpack', def: 'Conjunto de bibliotecas oficiais do Android.' },
  { term: 'LeakCanary', def: 'Biblioteca que detecta vazamentos de memória em apps Android.' },
  { term: 'Android vitals', def: 'Métricas de qualidade do Play Console como ANR e crashes.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'kotlin-android', disciplineId: 'kotlin-android', areaId: 'mobile', requires: [],
  title: 'Kotlin e Android: Compose, ViewModel, corrotinas, Room, arquitetura e performance, com testes na JVM (AGP 9, Kotlin 2.3)',
  description: 'Android nativo moderno, executado sem emulador: build com AGP 9.0.1/Gradle 9.1.0/Kotlin 2.3.20 em contêiner (o plugin kotlin.android foi rejeitado: Kotlin embutido), Compose testado com Robolectric (3 toques → "Cliques: 3"), ciclo de vida da Activity (CREATE…DESTROY, recreate cria outra instância), ViewModel com StateFlow e tempo virtual (1.000 ms virtuais em ≈ 106–164 ms), Room com Flow, transação e lote (1.000 inserções ≈ 95 ms) e DataStore (100 incrementos concorrentes sem perda), APK debug 11,7 MB e release com R8 1,26 MB. Kotlin da linguagem: números da C9.3. Hilt, WorkManager, Baseline Profiles, partida e FPS em dispositivo NÃO foram executados.',
  objectives: ['Construir apps Android com Compose, ViewModel e estado imutável e testá-los na JVM', 'Dominar o ciclo de vida, corrotinas e Flow e a persistência com Room e DataStore', 'Aplicar a arquitetura recomendada (UDF, fonte única, camadas) e a injeção de dependências', 'Medir tamanho e build e planejar performance e modularização, separando o que exige dispositivo'],
  level: 'A', prereqs: ['Kotlin no backend (C9.3)', 'Fundamentos mobile (C10.1)', 'Docker básico (C6.1)'], hours: 17,
  syllabus: 'Kotlin; null safety; classes e sealed; Activities e ciclo de vida; Compose; ViewModel; corrotinas e Flow; Room e DataStore; arquitetura; Hilt; modularização e performance; projeto de app Android.',
  versions: 'AGP 9.0.1, Gradle 9.1.0, Kotlin 2.3.20, Compose BOM 2025.12.00 (Material 3), Lifecycle 2.9.4, Activity Compose 1.11.0, Room 2.8.3 + KSP 2.3.6, DataStore 1.1.7, kotlinx-coroutines 1.10.2, Robolectric 4.16, JUnit 4.13.2, androidx.test:core 1.7.0, JDK 21 e Android SDK 36 no contêiner ghcr.io/cirruslabs/flutter:stable, executados em 2026-11-30 (laboratório em seed/c10/labs/android/). Linguagem Kotlin: C9.3 (Kotlin 2.4.21). Não executados: emulador e dispositivos, Hilt, WorkManager, Navigation Compose, Baseline Profiles, Macrobenchmark, StrictMode, AAB e assinatura, modularização em vários módulos, partida/FPS/memória. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Kotlin para Android', 'Jetpack Compose', 'Corrotinas e Flow', 'Room e DataStore', 'Arquitetura Android', 'Performance'],
  modules: [
    { id: 'm1', title: 'Kotlin para Android', lessons: ['ka-01', 'ka-02', 'ka-03'] },
    { id: 'm2', title: 'Plataforma e interface', lessons: ['ka-04', 'ka-05'] },
    { id: 'm3', title: 'Estado, concorrência e dados', lessons: ['ka-06', 'ka-07', 'ka-08'] },
    { id: 'm4', title: 'Arquitetura e injeção', lessons: ['ka-09', 'ka-10'] },
    { id: 'm5', title: 'Performance e escala', lessons: ['ka-11'] }
  ],
  materials: [REF.androidDocs, REF.compose, REF.arch, REF.room, REF.coroutines].map((r) => ({ ...r })),
  projectIds: ['app-android-compose'],
  supplement: {
    glossary,
    cheatsheet: R`### Kotlin no Android
val/var · Sequence p/ cadeias grandes (1.027,6 x 0,203 ms, C9.3) · tipos de plataforma do SDK: anule na fronteira, requireNotNull · sealed + when exaustivo · AGP 9: sem plugin kotlin.android

### Plataforma e UI
Activity: CREATE/START/RESUME/PAUSE/STOP/DESTROY · rotação recria (outra instância) · ViewModel e rememberSaveable sobrevivem · morte do processo: só saved state + persistência · Compose: estado desce, eventos sobem, hoisting, key em LazyColumn

### Estado e dados
ViewModel + StateFlow imutável · runTest + setMain (1.000 ms virtuais ≈ 106–164 ms) · dispatchers: Main sem bloqueio (ANR ≈ 5 s) · Room (KSP): Flow, @Transaction, lote ≈ 95 ms/1.000 · DataStore: 100 incrementos concorrentes = 100 · migração nunca destrutiva

### Arquitetura e entrega
UI → ViewModel → (domínio) → repositório → Room/rede · fonte única · Hilt: verificação em compilação · R8: 11,66 MB → 1,26 MB · Macrobenchmark/Baseline Profiles/StrictMode (não executados)`,
    mistakes: ['Estado em campos da Activity.', 'Confiar em onDestroy.', '!! e lateinit.', 'Bloquear a Main.', 'Expor MutableStateFlow.', 'Loop de inserts no Room.', 'Destrutiva em produção.', 'Publicar sem R8 testado.'],
    prereqMap: R`**Antes deste curso:** Kotlin no backend (C9.3), Fundamentos mobile (C10.1), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Escolha de tecnologia mobile (C10.5) | Android nativo e KMP como candidatos com números medidos |

Ordem interna: Kotlin → plataforma e UI → estado, concorrência e dados → arquitetura → performance.`,
    officialRefs: [REF.kotlinDocs, REF.androidDocs, REF.activityLifecycle, REF.compose, REF.composeState, REF.composeTesting, REF.viewModel, REF.stateHolders, REF.coroutines, REF.flow, REF.room, REF.dataStore, REF.arch, REF.hilt, REF.modular, REF.perf, REF.r8, REF.robolectric],
    practice: ['Reproduza o erro do plugin kotlin.android no AGP 9.', 'Teste um ViewModel com tempo virtual.', 'Teste um composable com Robolectric.', 'Observe o ciclo de vida e a recriação com ActivityScenario.', 'Teste um DAO do Room em memória com transação e lote.', 'Meça os APKs debug e release.', 'Escreva a verificação de dependências entre camadas.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
