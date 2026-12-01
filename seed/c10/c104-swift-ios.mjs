// Curso C10.4 da C10: Swift e iOS (complementar) (disciplina: ios, área: mobile).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c104-a.mjs';
import { exsets, assessment, project } from './c104-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Swift: sintaxe e optionals', 'SwiftUI essencial', 'Ciclo de vida de apps iOS', 'Concorrência com async/await em Swift'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['ios-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Xcode', def: 'IDE oficial da Apple para desenvolver apps iOS e macOS, disponível só no macOS.' },
  { term: 'Swift Package Manager', def: 'Gerenciador de pacotes e build do Swift.' },
  { term: 'TestFlight', def: 'Serviço da Apple para distribuir builds de teste.' },
  { term: 'Info.plist', def: 'Arquivo de configuração do app com as justificativas de permissões.' },
  { term: 'Core Data / SwiftData', def: 'Frameworks de persistência de objetos da Apple.' },
  { term: 'Keychain', def: 'Armazenamento seguro de segredos do iOS.' },
  { term: 'Combine', def: 'Framework reativo da Apple para fluxos de valores ao longo do tempo.' },
  { term: 'Swift Testing', def: 'Biblioteca de testes moderna do Swift com @Test e #expect.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'ios', disciplineId: 'ios', areaId: 'mobile', requires: [],
  title: 'Swift e iOS (complementar): linguagem e concorrência executadas no Swift 6.0.3; SwiftUI e ciclo de vida pela documentação oficial',
  description: 'Introdução complementar ao ecossistema Apple. Executado no contêiner oficial swift:6.0 (Swift 6.0.3, Linux): optionals (compilador reprova String?.count), struct x class, enums, throws, async/await, TaskGroup (101 ms contra 1.006 ms), actor (100.000 de 100.000), cancelamento e o erro de data race do modo Swift 6. SwiftUI e o ciclo de vida do iOS são descritos pela documentação oficial e NÃO foram executados (sem macOS, Xcode ou dispositivo).',
  objectives: ['Escrever Swift seguro com optionals, enums, tipos de valor e erros', 'Compreender o fluxo de dados da SwiftUI e o ciclo de vida de apps iOS', 'Usar concorrência estruturada, actors e Sendable', 'Separar claramente o que foi executado do que foi documentado'],
  level: 'M', prereqs: ['Fundamentos mobile (C10.1)', 'Programação orientada a objetos (C1.5)'], hours: 5,
  syllabus: 'Swift: sintaxe e optionals; SwiftUI essencial; ciclo de vida de apps iOS; concorrência com async/await; projeto de módulo Swift concorrente.',
  versions: 'Swift 6.0.3 (swift:6.0, Linux x86_64), Swift Package Manager e Swift Testing 6.0.3, executados em 2026-11-30 (laboratório em seed/c10/labs/swift/). NÃO executados: SwiftUI, UIKit, Combine, Core Data/SwiftData, Xcode, simulador, dispositivos, App Store/TestFlight, URLSession completa. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Swift', 'SwiftUI (conceitos)', 'Ciclo de vida iOS', 'Concorrência em Swift'],
  modules: [{ id: 'm1', title: 'Linguagem e interface', lessons: ['ios-01', 'ios-02'] }, { id: 'm2', title: 'Ciclo de vida e concorrência', lessons: ['ios-03', 'ios-04'] }],
  materials: [REF.swiftBook, REF.swiftUI, REF.swiftConc, REF.uikitLifecycle].map((r) => ({ ...r })),
  projectIds: ['modulo-swift-concorrente'],
  supplement: {
    glossary,
    cheatsheet: R`### Swift
let/var · Optional: guard let, ??, map, compactMap (evite !) · throws/try/do-catch · struct (copia) x class (compartilha) · enum com valores associados + switch exaustivo · protocolos · ARC (weak)

### SwiftUI (não executada)
View = struct com body · @State, @Binding, @Observable, @Environment · .task · NavigationStack · lógica fora do body

### Ciclo de vida (não executado)
scenePhase: active/inactive/background · salvar cedo · BGTaskScheduler sem hora garantida · app pode ser encerrado sem aviso

### Concorrência (executada)
async/await · TaskGroup 101 x 1.006 ms · actor 100.000/100.000 · cancelamento cooperativo (CancellationError) · Sendable e Swift 6: data race = erro de compilação`,
    mistakes: ['Force unwrap generalizado.', 'Classes mutáveis compartilhadas entre tarefas.', 'Lógica no body da View.', 'Confiar em callbacks de encerramento.', 'Ignorar o cancelamento.', 'Ciclos de referência.'],
    prereqMap: R`**Antes deste curso:** Fundamentos mobile (C10.1), POO (C1.5).

| Este curso prepara para | Por quê |
|---|---|
| Escolha de tecnologia mobile (C10.5) | comparação com Flutter, RN e Kotlin |

Ordem interna: linguagem → SwiftUI → ciclo de vida → concorrência.`,
    officialRefs: [REF.swiftBook, REF.swiftOptionals, REF.swiftConc, REF.swiftMigration, REF.swiftUI, REF.scenePhase, REF.uikitLifecycle, REF.swiftTesting, REF.hig],
    practice: ['Reproduza o erro de optional no compilador.', 'Compare struct e class.', 'Meça sequencial x TaskGroup.', 'Implemente um actor e prove que não perde incrementos.', 'Reproduza o erro de data race do Swift 6.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
