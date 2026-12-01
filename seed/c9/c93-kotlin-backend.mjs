// Curso C9.3 da C9: Kotlin no backend (disciplina: kotlin-be).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c93-a.mjs';
import { exsets, assessment, project } from './c93-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Kotlin para backend', 'Coroutines', 'Ktor', 'Arquitetura de aplicações Java/Kotlin'];
export const COVER = { 'Kotlin para backend': ['kt-01'], 'Coroutines': ['kt-02'], 'Ktor': ['kt-03'], 'Arquitetura de aplicações Java/Kotlin': ['kt-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Kotlin/JVM', def: 'Kotlin compilado para bytecode da JVM, interoperável com bibliotecas Java.' },
  { term: 'Job', def: 'Representa o ciclo de vida de uma corrotina e permite cancelá-la.' },
  { term: 'CoroutineScope', def: 'Escopo que delimita a vida das corrotinas e propaga falhas e cancelamento.' },
  { term: 'StateFlow / SharedFlow', def: 'Fluxos quentes de estado e de eventos compartilhados entre coletores.' },
  { term: 'Channel', def: 'Fila suspensa para comunicação entre corrotinas.' },
  { term: 'K2', def: 'Compilador atual do Kotlin, mais rápido e com análise de tipos aprimorada.' },
  { term: 'ktlint / detekt', def: 'Ferramentas de estilo e de análise estática para Kotlin.' },
  { term: 'Netty', def: 'Motor de rede assíncrono usado como padrão pelo Ktor.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'kotlin-be', disciplineId: 'kotlin-be', areaId: 'jvm', requires: [],
  title: 'Kotlin no backend: linguagem, coroutines, Ktor e arquitetura Java/Kotlin, executados com Kotlin 2.4 e JDK 21',
  description: 'Kotlin para serviços, tudo compilado e executado (Kotlin 2.4.21, kotlinx.coroutines 1.11.0, Ktor 3.6.2, JDK 21 Temurin em contêiner; 8 núcleos): null safety e tipos de plataforma (NPE na atribuição); List x Sequence (OOM com 10 milhões; 1.027,6 ms x 0,203 ms com 2 milhões); 1 milhão de corrotinas em 8,5 s e 479 MB; Thread.sleep no Default 2.524 ms x delay 112 ms; coroutineScope x supervisorScope; cancelamento cooperativo; Flow com buffer e conflate; var x Mutex x atômico; Ktor no ar em 2,6 s, 795 req/s com delay x ≈ 80 req/s com Thread.sleep; Spring com Kotlin (allopen, jpa) e decisão corrotinas x threads virtuais. Projeto: serviço Kotlin com Ktor.',
  objectives: ['Escrever Kotlin idiomático para backend e lidar com nulidade e interoperabilidade com Java', 'Usar corrotinas com concorrência estruturada, cancelamento e dispatchers adequados', 'Montar serviços Ktor sem bloquear as threads do servidor', 'Decidir a arquitetura Java/Kotlin, Spring com Kotlin e corrotinas x threads virtuais'],
  level: 'M', prereqs: ['Java (C9.1)', 'Spring (C9.2)', 'Docker básico (C6.1)'], hours: 6,
  syllabus: 'Kotlin para backend; coroutines; Ktor; arquitetura de aplicações Java/Kotlin; projeto de serviço Kotlin com Ktor.',
  versions: 'Kotlin 2.4.21 (kotlin-maven-plugin), kotlinx.coroutines 1.11.0, Ktor 3.6.2 (Netty), OpenJDK Temurin 21, Maven 3.9 em contêiner maven:3.9-eclipse-temurin-21 com cache no volume lab-m2, executados em 2026-11-30 (laboratório em seed/c9/labs/kotlin/). Contêiner de 1 GB, máquina de 8 núcleos sob carga variável, gerador de carga Node na mesma máquina. Não executados: Spring com Kotlin (allopen/jpa), kotlinx.serialization, plugins do Ktor (autenticação, StatusPages), testApplication, Channel, StateFlow/SharedFlow, MockK, ktlint/detekt, Exposed/R2DBC. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Kotlin idiomático', 'Coroutines', 'Ktor', 'Interoperabilidade Java/Kotlin', 'Arquitetura JVM'],
  modules: [
    { id: 'm1', title: 'Linguagem e corrotinas', lessons: ['kt-01', 'kt-02'] },
    { id: 'm2', title: 'Ktor e arquitetura', lessons: ['kt-03', 'kt-04'] }
  ],
  materials: [REF.kotlinDocs, REF.coroutines, REF.ktor, REF.kotlinSpring, REF.kotlinJava].map((r) => ({ ...r })),
  projectIds: ['servico-kotlin-ktor'],
  supplement: {
    glossary,
    cheatsheet: R`### Linguagem
val/var · tipos anuláveis (?. ?: !!) · tipos de plataforma de Java (declare String?) · data class · sealed + when exaustivo · extensões · lazy · classes finais por padrão · List (ansiosa) x Sequence (preguiçosa)

### Coroutines
suspend · launch/async/withContext · Dispatchers.Default (CPU, nunca bloquear) · IO (E/S bloqueante) · limitedParallelism(n) · coroutineScope x supervisorScope · cancelamento cooperativo (isActive/delay) · relançar CancellationException · withTimeout · Flow (buffer, conflate) · atômicos > Mutex em operações minúsculas

### Ktor
routing + plugins · manipuladores suspend · NUNCA Thread.sleep/JDBC no laço de eventos · withContext(IO.limitedParallelism(n)) = pool Hikari · testApplication

### Java/Kotlin
@JvmStatic/@JvmOverloads/@Throws · suspend → CompletableFuture · kotlin-spring (allopen) + kotlin-jpa + -Xjsr305=strict · entidade ≠ data class · corrotinas x threads virtuais

### Medidos
List 10M OOM · 2M: 1.027,6 x 0,203 ms · 1M corrotinas 479 MB · Default 2.524 x delay 112 ms · var 161.063/1M · Mutex 18.541 ms x atômico 153 · Ktor 795 x 80 req/s`,
    mistakes: ['Assumir que valores de Java são não nulos.', 'Bloquear Dispatchers.Default ou o laço do Netty.', 'Engolir CancellationException.', 'var compartilhada entre corrotinas.', 'GlobalScope sem dono.', 'data class como entidade JPA.', 'Esquecer allopen com Spring.', 'Comparar frameworks em aplicações de escopos diferentes.'],
    prereqMap: R`**Antes deste curso:** Java (C9.1), Spring (C9.2), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Testes na JVM (C9.4) | runTest, MockK e testes do Ktor/Spring em Kotlin |
| Arquitetura e System Design (C8) | modelos de concorrência e limites aplicados |
| Mobile (C10) | Kotlin e corrotinas no Android |

Ordem interna: linguagem → corrotinas → Ktor → arquitetura.`,
    officialRefs: [REF.kotlinDocs, REF.kotlinNull, REF.kotlinJava, REF.kotlinSealed, REF.coroutines, REF.cancellation, REF.flowDocs, REF.ktor, REF.ktorServer, REF.kotlinSpring, REF.allopen, REF.kotlinMaven],
    practice: ['Reproduza o NPE do tipo de plataforma e corrija com String?.', 'Compare List e Sequence com 2 milhões de elementos.', 'Meça o custo de 100 mil corrotinas.', 'Compare bloquear o Default, usar IO e delay.', 'Demonstre coroutineScope x supervisorScope e o cancelamento cooperativo.', 'Suba um servidor Ktor e meça delay x Thread.sleep.', 'Configure kotlin-spring e kotlin-jpa em um projeto Spring.', 'Faça o projeto integrador: serviço Kotlin com Ktor.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
