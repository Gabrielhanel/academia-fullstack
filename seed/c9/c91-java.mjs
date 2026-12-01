// Curso C9.1 da C9: Java (disciplina: java).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c91-a.mjs';
import { lessonsB } from './c91-b.mjs';
import { exsets, assessment, project } from './c91-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Sintaxe', 'Orientação a objetos', 'Collections', 'Generics', 'Streams', 'Multithreading', 'Concorrência (java.util.concurrent)', 'JVM e garbage collection', 'Tuning da JVM'];
export const COVER = { 'Sintaxe': ['jv-01'], 'Orientação a objetos': ['jv-02'], 'Collections': ['jv-03'], 'Generics': ['jv-04'], 'Streams': ['jv-05'], 'Multithreading': ['jv-06'], 'Concorrência (java.util.concurrent)': ['jv-07'], 'JVM e garbage collection': ['jv-08'], 'Tuning da JVM': ['jv-09'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'JDK / JRE / JVM', def: 'Kit de desenvolvimento, ambiente de execução e máquina virtual que executa o bytecode.' },
  { term: 'Classpath', def: 'Lista de diretórios e JARs em que a JVM procura classes.' },
  { term: 'JAR', def: 'Arquivo compactado com classes e recursos Java.' },
  { term: 'LTS', def: 'Versão de suporte de longo prazo do Java (por exemplo 17 e 21).' },
  { term: 'Warm-up', def: 'Período inicial em que o desempenho é menor até a JIT compilar o código quente.' },
  { term: 'Imutabilidade', def: 'Propriedade de objetos que não mudam depois de criados, segura entre threads.' },
  { term: 'Backpressure', def: 'Sinal para reduzir o ritmo de quem produz quando o consumidor não acompanha.' },
  { term: 'Conjunto vivo', def: 'Memória ocupada por objetos alcançáveis após uma coleta completa.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'java', disciplineId: 'java', areaId: 'jvm', requires: [],
  title: 'Java 21: linguagem moderna, coleções, generics, streams, concorrência, JVM e tuning, com tudo executado no JDK',
  description: 'Java do básico ao tuning, com cada exemplo compilado e executado no OpenJDK Temurin 21.0.13.1 em contêiner oficial (8 núcleos; GC com 1 GB e 4 CPUs): records, interfaces seladas e switch com padrões; ordem de inicialização e equals/hashCode; coleções (ArrayList get 4 ms x LinkedList 727 ms; HashMap com hash constante 10,6 s x 25 ms); generics e apagamento; streams (boxing 1.238 ms x IntStream 26 ms; parallel 5,3 s → 1,2 s em CPU e mais lento em trabalho trivial); corridas de dados (int correto em 2 de 5 execuções, volatile 0 de 5, LongAdder 125 ms); executores e threads virtuais (10.000 tarefas de 100 ms: 125 s com 8 threads x 455 ms); GC (Serial, Parallel, G1, ZGC; contêiner de 1 GB escolhe SerialGC e heap de 256 MB); tuning (-Xmx256m: 85% do tempo em GC). Projeto: serviço Java concorrente.',
  objectives: ['Escrever Java 21 moderno com records, sealed e padrões', 'Escolher coleções pela complexidade e evitar armadilhas de hashCode', 'Usar generics e streams com compreensão do apagamento, do boxing e do paralelo', 'Escrever código concorrente correto com executores, threads virtuais e atômicos', 'Entender o GC e fazer tuning guiado por medições'],
  level: 'I', prereqs: ['Lógica de programação (C1)', 'Docker básico (C6.1)'], hours: 14,
  syllabus: 'Sintaxe; orientação a objetos; collections; generics; streams; multithreading; java.util.concurrent; JVM e garbage collection; tuning da JVM; projeto de serviço Java concorrente.',
  versions: 'OpenJDK Temurin 21.0.13.1 LTS (imagem oficial eclipse-temurin:21-jdk no Docker Hub, baixada pela onda) em 2026-11-30, executado em contêiner; sem JDK no host. Laboratório em seed/c9/labs/java/ (rodar.sh, gc.sh, programas em src/). Máquina de 8 núcleos sob carga variável; testes de GC com --memory 1g --cpus 4 e uma execução por configuração. Medições com System.nanoTime e mediana de repetições, sem JMH. Não executados: JMH, JFR, jcmd/jmap/heap dumps, Shenandoah, GraalVM/native image, JPMS, StructuredTaskScope. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Java 21', 'Coleções e generics', 'Streams', 'Concorrência', 'JVM e GC', 'Tuning'],
  modules: [
    { id: 'm1', title: 'A linguagem e as bibliotecas centrais', lessons: ['jv-01', 'jv-02', 'jv-03', 'jv-04'] },
    { id: 'm2', title: 'Streams e concorrência', lessons: ['jv-05', 'jv-06', 'jv-07'] },
    { id: 'm3', title: 'JVM, GC e tuning', lessons: ['jv-08', 'jv-09'] }
  ],
  materials: [REF.devJava, REF.javaApi, REF.jep444, REF.gcTuning, REF.jcip].map((r) => ({ ...r })),
  projectIds: ['servico-java-concorrente'],
  supplement: {
    glossary,
    cheatsheet: R`### Linguagem
java Arquivo.java (JDK 11+) · record (equals/hashCode/toString) · sealed + switch exaustivo · pattern matching e guardas · BigDecimal para dinheiro · equals, não == · cache de Integer (−128..127) · Math.addExact · try-with-resources

### OO
override (dinâmico) x overload (estático) · não chame métodos sobrescrevíveis em construtores · equals + hashCode juntos · composição > herança · cópia defensiva

### Collections / Generics / Streams
ArrayList (get O(1)) · ArrayDeque (fila/pilha) · LinkedList raramente · HashMap: hashCode bom, chave imutável · removeIf · PECS (extends produz, super consome) · apagamento · sem tipos brutos · IntStream (sem boxing) · parallel só com muito CPU por elemento · groupingBy/partitioningBy

### Concorrência
++ não é atômico · volatile = visibilidade, não atomicidade · synchronized, Atomic*, LongAdder · ordem global de locks · CPU: pool ≈ núcleos · E/S: threads virtuais (uma por tarefa, sem pool) · CompletableFuture + executor próprio · ConcurrentHashMap.merge · Semaphore

### JVM / GC / tuning
Serial, Parallel, G1 (padrão server), ZGC · contêiner pequeno → Serial e heap = 25% · MaxRAMPercentage · heap = 2–4x o conjunto vivo · -Xlog:gc*, HeapDumpOnOutOfMemoryError, ExitOnOutOfMemoryError · meça, mude uma coisa, registre

### Medidos (JDK 21 Temurin)
ArrayList 4 ms x LinkedList 727 ms · hash constante 10,6 s x 25 ms · Stream<Integer> 1.238 ms x IntStream 26 ms · int simples correto 2/5, volatile 0/5, LongAdder 125 ms · 125 s (8 threads) x 455 ms (virtuais) · Xmx256m 85% em GC`,
    mistakes: ['== em strings e Integer.', 'equals sem hashCode.', 'hashCode ruim em chaves de mapa.', 'Tipos brutos e wildcards mal usados.', 'Stream<Integer> para somas e parallel() por reflexo.', 'volatile para contadores e testes de concorrência que "passam".', 'Pools de threads para E/S em escala e tarefas bloqueantes no commonPool.', 'Tuning de culto e heap apertado.'],
    prereqMap: R`**Antes deste curso:** Lógica de programação (C1), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Spring (C9.2) | injeção de dependência, JPA e web sobre a linguagem e as coleções |
| Kotlin no backend (C9.3) | interoperabilidade com a JVM, coroutines x threads virtuais |
| Testes na JVM (C9.4) | JUnit, Mockito e testes de concorrência |

Ordem interna: linguagem → coleções e generics → streams → concorrência → JVM e tuning.`,
    officialRefs: [REF.devJava, REF.javaApi, REF.jls, REF.jvms, REF.jep395, REF.jep409, REF.jep441, REF.jep444, REF.jep439, REF.genericsTutorial, REF.collectionsTutorial, REF.streamsTutorial, REF.concurrencyTutorial, REF.jmm, REF.virtualThreadsGuide, REF.gcTuning, REF.javaCmd, REF.jcip, REF.temurin],
    practice: ['Rode um arquivo Java em contêiner sem instalar o JDK.', 'Modele variantes com sealed e records e um switch exaustivo.', 'Meça ArrayList x LinkedList e um HashMap com hashCode ruim.', 'Reproduza a corrida de contadores e corrija com LongAdder.', 'Compare pool de threads e threads virtuais em tarefas bloqueantes.', 'Varie o -Xmx e meça a sobrecarga de GC.', 'Faça o projeto integrador: serviço Java concorrente.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
