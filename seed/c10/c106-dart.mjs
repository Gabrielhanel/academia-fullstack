// Curso C10.6 da C10: Dart (disciplina: dart, área: flutter-dart).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c106-a.mjs';
import { lessonsB } from './c106-b.mjs';
import { exsets, assessment, project } from './c106-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Sintaxe, tipos e null safety', 'Funções e coleções', 'Orientação a objetos (classes, mixins, extensions)', 'Programação assíncrona (Future, async/await)', 'Streams', 'Generics', 'Isolates e concorrência', 'Records e pattern matching', 'Sealed classes', 'Boas práticas e publicação de pacotes'];
export const COVER = { 'Sintaxe, tipos e null safety': ['dt-01'], 'Funções e coleções': ['dt-02'], 'Orientação a objetos (classes, mixins, extensions)': ['dt-03'], 'Programação assíncrona (Future, async/await)': ['dt-04'], 'Streams': ['dt-05'], 'Generics': ['dt-06'], 'Isolates e concorrência': ['dt-07'], 'Records e pattern matching': ['dt-08'], 'Sealed classes': ['dt-09'], 'Boas práticas e publicação de pacotes': ['dt-10'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Dart VM', def: 'Máquina virtual que executa Dart com compilação JIT em desenvolvimento.' },
  { term: 'Hot reload', def: 'Recarga de código em execução preservando o estado, possível graças ao JIT.' },
  { term: 'Kernel', def: 'Representação intermediária do código Dart usada pelas ferramentas.' },
  { term: 'Biblioteca (library)', def: 'Unidade de código e de privacidade em Dart, normalmente um arquivo.' },
  { term: 'part / part of', def: 'Mecanismo que divide uma biblioteca em vários arquivos.' },
  { term: 'Null-aware operator', def: 'Operadores como ?., ?? e ??= que tratam valores nulos.' },
  { term: 'Zone', def: 'Contexto de execução que intercepta agendamentos e erros assíncronos.' },
  { term: 'Pub', def: 'Gerenciador de pacotes do Dart.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'dart', disciplineId: 'dart', areaId: 'flutter-dart', requires: [],
  title: 'Dart: da sintaxe e null safety a isolates, patterns e publicação de pacotes, executados no Dart 3.14',
  description: 'A linguagem do Flutter, tudo executado no Dart SDK 3.14.1 (contêiner oficial): null safety verificado pelo analisador, 7 / 2 = 3.5 e 0.1 + 0.2 != 0.3, List.contains 47 ms x Set.contains 0,869 ms, ordem do event loop (síncrono, microtasks, eventos), Future.wait 111 ms x await em laço 1.012 ms, streams single x broadcast ([A2, B3, A3]), generics reificados e o erro de Comparable<int>, isolates (fib(38) no principal trava um timer por 324 ms; em Isolate.run, 10 ms; 8 tarefas em 268 ms), records e patterns, sealed com switch exaustivo, JIT x AOT (358 x 245 ms; executável de 6,56 MB) e dart pub publish --dry-run (simulação: nada foi publicado). Projeto: pacote Dart publicável.',
  objectives: ['Escrever Dart idiomático com null safety, coleções e orientação a objetos moderna', 'Dominar o modelo assíncrono: event loop, Future, async/await e Streams', 'Usar generics, isolates, records, patterns e sealed classes com segurança', 'Aplicar boas práticas e preparar um pacote para publicação'],
  level: 'M', prereqs: ['Programação orientada a objetos (C1.5)', 'Fundamentos mobile (C10.1)', 'Docker básico (C6.1)'], hours: 12,
  syllabus: 'Sintaxe, tipos e null safety; funções e coleções; OO; assíncrono; Streams; Generics; Isolates; Records e patterns; Sealed; Boas práticas e publicação; projeto de pacote Dart.',
  versions: 'Dart SDK 3.14.1 (stable, linux_x64) na imagem oficial dart:stable; pacotes lints 6.x e test 1.x; cache de pacotes no volume lab-pub; executados em 2026-11-30 (laboratório em seed/c10/labs/dart/). Máquina de 8 núcleos sob carga variável, uma execução por medição (tempos têm ruído). Não executados: publicação no pub.dev (apenas dry-run), Flutter (C10.7), dispositivos, dart doc, cobertura, wasm, rxdart, freezed, build_runner. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Dart', 'Null safety', 'Assíncrono e streams', 'Isolates', 'Patterns e sealed', 'Pacotes'],
  modules: [
    { id: 'm1', title: 'Base da linguagem', lessons: ['dt-01', 'dt-02', 'dt-03'] },
    { id: 'm2', title: 'Assincronismo e tipos', lessons: ['dt-04', 'dt-05', 'dt-06'] },
    { id: 'm3', title: 'Dart moderno e entrega', lessons: ['dt-07', 'dt-08', 'dt-09', 'dt-10'] }
  ],
  materials: [REF.dartTour, REF.dartAsync, REF.dartIsolates, REF.dartPatterns, REF.effectiveDart].map((r) => ({ ...r })),
  projectIds: ['pacote-dart'],
  supplement: {
    glossary,
    cheatsheet: R`### Base
var/final/const/late · T? ?. ?? ?! · int 64 bits (dá a volta), / x ~/ x % · 0.1+0.2 != 0.3 · String UTF-16 (runes) · List/Set/Map + collection if/for/spread · Set.contains O(1) (0,869 x 47 ms) · Iterable preguiçoso

### OO
construtores (nomeado, factory, const) · == e hashCode juntos · mixin (último vence) · extension · extension type (custo zero) · abstract interface class / base / final / sealed · enum com membros

### Assíncrono
event loop: síncrono → microtasks → eventos · await não bloqueia · Future.wait (111 x 1.012 ms) · timeout não cancela · laço síncrono congela (410 ms) · Stream: async* (demanda), controller (buffer), single x broadcast (perde eventos) · cancele assinaturas

### Tipos
generics reificados · Comparable<Object> p/ int · List<Object> = List<int> compila, add falha · records (iguais por valor) · patterns/switch/if-case · sealed + exaustividade (sem _)

### Isolates
heap próprio, mensagens copiadas · Isolate.run para CPU (nunca E/S) · 8 tarefas 268 ms (≈ 1.080 em série) · cuidado com contexto capturado

### Entrega
lints + format + analyze + test · pubspec, README, CHANGELOG, LICENSE · semver ^ · pub publish --dry-run · JIT dev, AOT release (358 x 245 ms; 6,56 MB), JS (5,3 KB hello)`,
    mistakes: ['Usar ! para silenciar o compilador.', 'await em laço para tarefas independentes.', 'Código síncrono pesado no isolate principal.', 'Esperar que broadcast guarde eventos.', 'Curinga em switch sobre sealed.', 'Capturar contexto grande em Isolate.run.', 'Sobrescrever == sem hashCode.', 'Publicar sem LICENSE, README e CHANGELOG.'],
    prereqMap: R`**Antes deste curso:** programação orientada a objetos (C1.5), fundamentos mobile (C10.1), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Flutter (C10.7) | widgets são classes Dart; estado, async e streams em toda a UI |
| Arquitetura de apps Flutter (C10.8) | sealed, Result, streams e injeção de dependências |
| Escolha de tecnologia mobile (C10.5) | comparação de Flutter com RN e Kotlin |

Ordem interna: base → assíncrono e tipos → Dart moderno e entrega.`,
    officialRefs: [REF.dartDocs, REF.dartTour, REF.dartNull, REF.dartCollections, REF.dartClasses, REF.dartMixins, REF.dartAsync, REF.dartStreams, REF.dartGenerics, REF.dartIsolates, REF.dartRecords, REF.dartPatterns, REF.dartClassMods, REF.effectiveDart, REF.dartPublish, REF.dartTools, REF.pubDev, REF.dartTest],
    practice: ['Reproduza os erros de null safety e de exaustividade no analisador.', 'Meça List x Set com o tamanho dos seus dados.', 'Mostre a ordem do event loop com microtasks e timers.', 'Compare await em laço e Future.wait.', 'Reproduza o broadcast que perde eventos.', 'Mova um cálculo para Isolate.run e meça o atraso do timer.', 'Escreva um switch exaustivo sobre sealed sem curinga.', 'Faça o projeto integrador: pacote Dart publicável (dry-run).']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
