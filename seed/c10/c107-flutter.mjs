// Curso C10.7 da C10: Flutter (disciplina: flutter, área: flutter-dart).
import { makeCourse } from '../courses/_lib.mjs';
import { lessonsA } from './c107-a.mjs';
import { lessonsB } from './c107-b.mjs';
import { REF, lessonsC } from './c107-c.mjs';
import { exsets, assessment, project } from './c107-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB, ...lessonsC]);
const ex = dolar(exsets);

export const TOPICS = ['Arquitetura de widgets e a árvore de elementos', 'StatelessWidget', 'StatefulWidget e ciclo de vida', 'Layout (Row, Column, Stack, Expanded)', 'Navegação e roteamento (Navigator, go_router)', 'Estado com Provider', 'Estado com Riverpod', 'Estado com Bloc/Cubit', 'Consumo de APIs REST e GraphQL', 'Persistência local (shared_preferences, sqflite, drift)', 'Firebase (Auth, Firestore, Cloud Messaging)', 'Injeção de dependências (get_it, Riverpod)', 'Clean Architecture e DDD com Flutter', 'Testes unitários, de widget e de integração', 'Animações implícitas e explícitas', 'Interfaces responsivas e adaptativas', 'Performance e Flutter DevTools', 'Notificações push', 'Platform channels e recursos nativos Android/iOS', 'Publicação na Google Play e App Store', 'CI/CD para Flutter (GitHub Actions, Codemagic, fastlane)'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['fl-' + String(i + 1).padStart(2, '0')]]));

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Hot reload', def: 'Recarga de código em execução que preserva o estado do app durante o desenvolvimento.' },
  { term: 'pubspec.yaml', def: 'Arquivo que declara metadados, dependências e assets do app Flutter.' },
  { term: 'Material 3', def: 'Sistema de design do Google usado nos widgets Material do Flutter.' },
  { term: 'Cupertino', def: 'Conjunto de widgets que imitam o estilo do iOS.' },
  { term: 'Sliver', def: 'Parte rolável de uma área que permite listas e cabeçalhos avançados.' },
  { term: 'Skia', def: 'Biblioteca gráfica usada pelo Flutter antes e junto ao Impeller.' },
  { term: 'Flavor', def: 'Variante de build do app (dev, staging, prod) com configurações próprias.' },
  { term: 'Melos', def: 'Ferramenta para gerenciar monorepos Dart e Flutter com vários pacotes.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'flutter', disciplineId: 'flutter', areaId: 'flutter-dart', requires: [],
  title: 'Flutter: widgets, estado, rede, banco, arquitetura, testes, desempenho e entrega, executados com Flutter 3.44 e builds Android',
  description: 'Flutter do widget ao lançamento, com tudo o que dá para executar sem dispositivo, executado no contêiner oficial (Flutter 3.44.0, Dart 3.12, Android SDK): const (1 build contra 11) e chaves (B:2 contra B:0) nas três árvores; ordem do ciclo de vida e setState após dispose; flex 233,33/466,67 px, overflow de 100 e de 636 px; go_router (go x push, redirect, deep link); Provider, Riverpod e Bloc (12 builds contra 2 com select/buildWhen); API com resultados selados e retentativa; SQLite (5.826 ms x 245 ms x 32 ms); Firebase em fakes; get_it; Clean Architecture com regra de dependência verificada; 43 testes e 92,2% de cobertura; animações (32 quadros), layout adaptativo, lista virtualizada e RepaintBoundary (+10 x +0); MethodChannel; APK debug 146 MB, release 43,4 MB, arm64 15,3 MB, AAB 43,7 MB, assinatura verificada; workflow validado no actionlint. Dispositivos, lojas, Firebase real, push e DevTools não foram executados.',
  objectives: ['Dominar widgets, ciclo de vida e layout e medir reconstruções em testes', 'Gerenciar estado (Provider, Riverpod, Bloc), rede, persistência e navegação com segurança', 'Arquitetar, testar e medir apps Flutter (Clean Architecture, DI, testes, desempenho, tamanho)', 'Preparar a entrega: animações, adaptação a telas, canais nativos, publicação e CI/CD'],
  level: 'A', prereqs: ['Dart (C10.6)', 'Fundamentos mobile (C10.1)', 'Docker básico (C6.1)'], hours: 30,
  syllabus: 'Widgets e três árvores; Stateless e Stateful; layout; navegação; estado com Provider, Riverpod e Bloc; REST e GraphQL; persistência; Firebase; DI; Clean Architecture; testes; animações; responsividade; desempenho; push; canais nativos; publicação; CI/CD; projeto de app completo.',
  versions: 'Flutter 3.44.0 (Dart 3.12) na imagem oficial ghcr.io/cirruslabs/flutter:stable (Android SDK incluído; build com NDK 28.2 e CMake 3.22.1 instalados no primeiro build); provider, flutter_riverpod, flutter_bloc, bloc_test, go_router, http, shared_preferences, sqflite_common_ffi, get_it, fake_cloud_firestore e firebase_auth_mocks nas versões resolvidas pelo pub (any) em 2026-11-30; actionlint (rhysd/actionlint:latest); volumes lab-flutter-pub e lab-gradle (removidos ao fim da onda). Laboratório em seed/c10/labs/flutter/ (app/ com 43 testes; app_build/ com os builds). Máquina de 8 núcleos, uma execução por medição (valores de tempo variam com a carga). Não executados: dispositivos, emuladores e simuladores, DevTools, Impeller x Skia em dispositivo, integration_test, golden tests, Firebase real (apenas fakes), FCM/APNs, Play Console/App Store/TestFlight, iOS e macOS, drift, Codemagic, fastlane, workflow no GitHub. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Widgets e layout', 'Gerenciamento de estado', 'Rede e persistência', 'Arquitetura e testes', 'Desempenho e tamanho', 'Entrega (Android, CI/CD)'],
  modules: [
    { id: 'm1', title: 'Widgets e layout', lessons: ['fl-01', 'fl-02', 'fl-03', 'fl-04'] },
    { id: 'm2', title: 'Navegação, estado e dados', lessons: ['fl-05', 'fl-06', 'fl-07', 'fl-08', 'fl-09', 'fl-10'] },
    { id: 'm3', title: 'Backend, arquitetura e testes', lessons: ['fl-11', 'fl-12', 'fl-13', 'fl-14'] },
    { id: 'm4', title: 'Interface avançada e plataforma', lessons: ['fl-15', 'fl-16', 'fl-17', 'fl-18', 'fl-19'] },
    { id: 'm5', title: 'Entrega', lessons: ['fl-20', 'fl-21'] }
  ],
  materials: [REF.flutterDocs, REF.flutterArch, REF.flutterTesting, REF.flutterPerf, REF.flutterAndroidRelease].map((r) => ({ ...r })),
  projectIds: ['app-flutter-completo'],
  supplement: {
    glossary,
    cheatsheet: R`### Widgets
Widget (descrição, barata) → Element (reaproveitado, guarda State) → RenderObject · const: 1 build x 11 · keys em listas com estado (B:2 x B:0) · build puro · extrair classes, não métodos · MediaQuery.sizeOf

### State
initState → didChangeDependencies → build → didUpdateWidget → deactivate → dispose · mounted após await · dispose de controllers/subscriptions

### Layout
restrições descem, tamanhos sobem, pai posiciona · Expanded/Flexible · ListView em Column → Expanded · overflow: Flexible/Wrap/rolagem · testar 320 px e fonte 200%

### Navegação e estado
go (substitui) x push (empilha) · redirect + refreshListenable · extra não sobrevive a deep link · Provider: watch/select/read · Riverpod: ProviderScope, ref.watch/read/listen, select, overrides · Bloc: Cubit/Bloc, buildWhen, bloc_test · 12 builds x 2

### Dados
Resultado selado · prazos · retentativa só 5xx/timeout · GraphQL: verificar errors · JSON grande em isolate · SQLite: batch 32 ms x 5.826 ms · parâmetros ? · migrações · segredos em armazenamento seguro

### Arquitetura e testes
domínio puro → portas → dados (DTO) → apresentação · regra de dependência por teste · get_it só na raiz · testes: unitário, widget (headless), integração (dispositivo) · fakes ≠ segurança (Security Rules)

### Desempenho e entrega
medir em profile no dispositivo · ListView.builder · RepaintBoundary (+10 x +0) · APK 43,4 MB / arm64 15,3 MB / AAB 43,7 MB · apksigner: não publicar com CN=Android Debug · versionCode crescente · símbolos guardados · CI: format, analyze, test, build; segredos protegidos`,
    mistakes: ['Esquecer const e chaves em listas com estado.', 'setState após dispose e context após await.', 'ListView direto em Column e overflow com fonte grande.', 'watch onde select bastava.', 'Confiar no status 200 do GraphQL e retentar 4xx.', 'Gravar linhas sem transação e concatenar SQL.', 'Achar que fakes validam segurança.', 'Medir desempenho em debug.', 'Publicar com o certificado de debug.', 'Segredos no app ou no repositório.'],
    prereqMap: R`**Antes deste curso:** Dart (C10.6), Fundamentos mobile (C10.1), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Arquitetura de apps Flutter (C10.8) | camadas, módulos, injeção e testes em escala |
| Escolha de tecnologia mobile (C10.5) | Flutter como candidato com números medidos |
| IA e carreira (C11) | portfólio e entrevistas com projeto completo |

Ordem interna: widgets e layout → navegação, estado e dados → backend, arquitetura e testes → interface avançada → entrega.`,
    officialRefs: [REF.flutterDocs, REF.flutterArch, REF.flutterWidgets, REF.flutterLayout, REF.flutterConstraints, REF.flutterNav, REF.goRouter, REF.flutterState, REF.provider, REF.riverpod, REF.bloc, REF.flutterNetworking, REF.flutterPersist, REF.flutterSqlite, REF.firebaseFlutter, REF.getIt, REF.cleanArch, REF.flutterTesting, REF.flutterAnimations, REF.flutterAdaptive, REF.flutterPerf, REF.flutterDevtools, REF.fcmFlutter, REF.platformChannels, REF.flutterAndroidRelease, REF.flutterIosRelease, REF.flutterCd, REF.ghActions],
    practice: ['Meça builds com e sem const e com e sem chaves.', 'Reproduza o overflow e o ListView em Column e corrija.', 'Meça watch x select no seu gerenciador de estado.', 'Escreva uma API local, trate 404/503/timeout e meça a retentativa.', 'Compare gravações em SQLite com e sem batch e migre o esquema.', 'Escreva o teste da regra de dependência entre camadas.', 'Teste layout em 320 a 1280 px com fonte 200%.', 'Construa AAB/APK, verifique a assinatura e valide o workflow de CI.', 'Faça o projeto integrador: app Flutter completo.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
