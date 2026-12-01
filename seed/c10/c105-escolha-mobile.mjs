// Curso C10.5 da C10: Escolha de tecnologia mobile (disciplina: mob-compare, área: mobile).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c105-a.mjs';
import { exsets, assessment, project } from './c105-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Flutter vs React Native vs Kotlin nativo', 'Kotlin Multiplatform e Compose Multiplatform', 'Critérios de decisão e ADR para mobile'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['mc-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Flutter', def: 'Framework da Google que desenha a interface com motor próprio em Dart.' },
  { term: 'React Native', def: 'Framework que cria views nativas a partir de componentes React em JavaScript.' },
  { term: 'Jetpack Compose', def: 'Toolkit declarativo de interface do Android em Kotlin.' },
  { term: 'SwiftUI', def: 'Framework declarativo de interface da Apple.' },
  { term: 'PWA', def: 'Aplicação web instalável com recursos de app.' },
  { term: 'Time-to-market', def: 'Tempo até colocar um produto no mercado.' },
  { term: 'Custo de saída', def: 'Esforço de migrar de uma tecnologia para outra.' },
  { term: 'Benchmark', def: 'Medição comparativa de desempenho em condições definidas.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'mob-compare', disciplineId: 'mob-compare', areaId: 'mobile', requires: [],
  title: 'Escolha de tecnologia mobile: Flutter, React Native, Kotlin nativo e KMP, com as evidências dos laboratórios e suas ressalvas',
  description: 'Como decidir sem ranquear por moda: matriz com requisitos eliminatórios e pesos, evidências com ressalvas e ADR. Usa as medições reais dos laboratórios da C10, todas SEM dispositivo e de apps não equivalentes: Flutter 3.44 (APK release 43,4 MB; arm64 15,3 MB; AAB 43,7 MB), Compose nativo (release com R8 1,26 MB), React Native/Expo (bundle Hermes 1,49 MB; APK não medido), suítes de teste e re-renders, e Kotlin Multiplatform (mesmo código e testes em JVM e JavaScript; iOS exige macOS e não foi executado). Partida, FPS e memória em dispositivo são lacunas declaradas.',
  objectives: ['Comparar Flutter, React Native e nativo com critérios e evidências, declarando as ressalvas', 'Entender o que o KMP e o Compose Multiplatform compartilham e o que exigem do host', 'Escrever e validar um ADR de tecnologia mobile com plano de validação e gatilhos de revisão', 'Reconhecer lacunas de evidência e como fechá-las com protótipos em dispositivo'],
  level: 'A', prereqs: ['Fundamentos mobile (C10.1)', 'React Native (C10.2)', 'Kotlin e Android (C10.3)', 'Flutter (C10.7)'], hours: 4,
  syllabus: 'Flutter x React Native x Kotlin nativo; Kotlin Multiplatform e Compose Multiplatform; critérios de decisão e ADR para mobile; projeto de ADR.',
  versions: 'Dados dos laboratórios: Flutter 3.44.0 (C10.7), Expo SDK 58/React Native 0.88.1 (C10.2), AGP 9.0.1/Kotlin 2.3.20/Compose BOM 2025.12 (C10.3), Swift 6.0.3 (C10.4) e o laboratório próprio de Kotlin Multiplatform 2.3.20 (JVM e JavaScript em Node; seed/c10/labs/kmp/), todos executados em 2026-11-30 SEM dispositivos. Não executados: partida, FPS, memória e bateria em dispositivo; apps equivalentes nas pilhas; APK/IPA do RN; alvos iOS do KMP (exigem macOS); Compose Multiplatform. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Análise de trade-offs', 'ADR', 'Kotlin Multiplatform', 'Evidências e ressalvas'],
  modules: [{ id: 'm1', title: 'Opções e compartilhamento', lessons: ['mc-01', 'mc-02'] }, { id: 'm2', title: 'Decisão registrada', lessons: ['mc-03'] }],
  materials: [REF.flutter, REF.rn, REF.compose, REF.kmp, REF.adr].map((r) => ({ ...r })),
  projectIds: ['adr-tecnologia-mobile'],
  supplement: {
    glossary,
    cheatsheet: R`### Evidências medidas (sem dispositivo, apps NÃO equivalentes)
Flutter: APK release 43,4 MB (todas as ABIs) · 15,3 MB (arm64) · AAB 43,7 MB · debug 146 MB · 1º build 253 s
Compose (R8): 1,26 MB release · 11,7 MB debug · release 112 s
RN/Expo: bundle Hermes 1,49 MB (APK não medido) · expo export ≈ 17,5 s
Testes: Flutter 43 em 13,7 s · RN 13 em ≈ 3 s · Android 11 JVM em 1–2 min
KMP: mesmo código e testes em JVM e JS (1 min 23 s); iOS exige macOS

### Decisão
eliminatórios → pesos → evidências com ressalvas → protótipo do requisito mais arriscado em dispositivo → ADR (contexto, opções, evidências, lacunas, decisão, consequências, revisão)

### KMP
commonMain + expect/actual · compartilhe domínio, rede, estado · UI nativa ou Compose Multiplatform · iOS = macOS/Xcode`,
    mistakes: ['Ranquear por tamanhos de apps diferentes.', 'Decidir por moda.', 'Ignorar equipe e manutenção.', 'Não prototipar o caso difícil.', 'ADR retroativo.', 'Sem lacunas declaradas.', 'Esperar que KMP elimine o nativo.', 'Não revisar a decisão.'],
    prereqMap: R`**Antes deste curso:** C10.1, C10.2, C10.3 e C10.7 (dados e conceitos).

| Este curso prepara para | Por quê |
|---|---|
| IA e carreira (C11) | entrevistas de arquitetura e liderança técnica |

Ordem interna: opções e evidências → KMP → ADR.`,
    officialRefs: [REF.flutter, REF.rn, REF.expo, REF.androidDocs, REF.compose, REF.swift, REF.kmp, REF.cmp, REF.adr, REF.hig, REF.material3],
    practice: ['Monte a matriz com eliminatórios para um produto seu.', 'Meça um app equivalente nas pilhas finalistas em um aparelho.', 'Rode o mesmo teste de domínio em dois alvos KMP.', 'Escreva e valide o ADR.', 'Defina gatilhos de revisão.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
