// C10.5 — Escolha de tecnologia mobile. Aulas mc-01 a mc-03. Dados: laboratórios das C10.2, C10.3, C10.4, C10.7 e KMP (C10.5); tudo sem dispositivos.
const R = String.raw;
export const REF = {
  flutter: { title: 'Flutter — Documentação', url: 'https://docs.flutter.dev/', kind: 'doc' },
  rn: { title: 'React Native — Documentação', url: 'https://reactnative.dev/docs/getting-started', kind: 'doc' },
  expo: { title: 'Expo — Documentação', url: 'https://docs.expo.dev/', kind: 'doc' },
  androidDocs: { title: 'Android Developers — Documentação', url: 'https://developer.android.com/docs', kind: 'doc' },
  compose: { title: 'Jetpack Compose — Documentação', url: 'https://developer.android.com/develop/ui/compose', kind: 'guia' },
  swift: { title: 'The Swift Programming Language', url: 'https://docs.swift.org/swift-book/', kind: 'guia' },
  kmp: { title: 'Kotlin Multiplatform — Documentação', url: 'https://kotlinlang.org/docs/multiplatform.html', kind: 'doc' },
  cmp: { title: 'Compose Multiplatform — Documentação', url: 'https://www.jetbrains.com/compose-multiplatform/', kind: 'doc' },
  kmpIos: { title: 'Kotlin Multiplatform — Create your Compose Multiplatform app', url: 'https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html', kind: 'guia' },
  adr: { title: 'Architectural Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guia' },
  capacitor: { title: 'Capacitor — Documentação', url: 'https://capacitorjs.com/docs', kind: 'doc' },
  hig: { title: 'Apple — Human Interface Guidelines', url: 'https://developer.apple.com/design/human-interface-guidelines/', kind: 'guia' },
  material3: { title: 'Material Design 3', url: 'https://m3.material.io/', kind: 'doc' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'mc-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['Flutter', 'React Native', 'Kotlin nativo', 'comparação', 'matriz de decisão', 'tamanho', 'testes', 'evidências'],
  title: 'Flutter x React Native x Kotlin nativo: o que cada laboratório mediu (e o que não permite comparar)',
  objectives: ['Comparar as três abordagens com as medições reais dos laboratórios C10.2, C10.3 e C10.7, declarando as ressalvas', 'Aplicar uma matriz de critérios com eliminatórios e pesos', 'Separar evidência medida de opinião e de dado ausente', 'Escolher por contexto (equipe, produto, prazo) em vez de ranking'],
  intro: R`**Esta aula usa os números que os laboratórios do curso realmente produziram e é explícita sobre o que eles NÃO comparam.** **Mesmo "app mínimo" (contador/lista), três pilhas, sem dispositivo: **Flutter** (3.44.0): APK release com todas as ABIs **43,4 MB**, só arm64 **15,3 MB**, AAB **43,7 MB**, debug **146 MB**; **Android nativo com Compose** (AGP 9.0.1): release com R8 **1,26 MB**, debug **11,7 MB**; **React Native/Expo** (SDK 58): bundle JS Hermes **1,49 MB** (o APK/IPA NÃO foi construído: exigiria EAS ou toolchain nativa). Nenhum aparelho foi usado: partida, FPS e memória são desconhecidos nas três.**`,
  theory: R`### O que foi medido em cada pilha (mesmo tipo de app mínimo)
| Medição | Flutter (C10.7) | React Native/Expo (C10.2) | Android nativo, Compose (C10.3) |
|---|---|---|---|
| **Versões** | **Flutter 3.44.0, Dart 3.12** | **Expo SDK 58, RN 0.88.1, React 19.3.1** | **Kotlin 2.3.20, AGP 9.0.1, Compose BOM 2025.12** |
| **Artefato de release** | **APK 43.422.980 B (todas as ABIs); arm64 15.259.654 B; AAB 43.703.662 B** | **bundle JS Hermes 1.491.911 B (Android), 1.486.947 B (iOS); APK/IPA: não medido** | **APK sem assinatura 1.264.418 B (R8)** |
| **Artefato de debug** | **146.130.804 B** | **não medido** | **11.660.393 B** |
| **Tempo de build** | **1º: 253 s (SDK/NDK); release 53 s; sem mudança 5,4 s; AAB 22,6 s** | **expo export ≈ 17,5 s (Android)** | **1º ≈ 2 min 15 s; debug 24 s; release R8 112 s** |
| **Suíte de testes** | **43 testes em 13,7 s (com cobertura)** | **13 testes em ≈ 3 s** | **11 testes JVM em 1 min 14 s a 1 min 57 s (inclui build e Robolectric)** |
| **Re-renders (mesmo cenário "a e b")** | **watch 12 x select/buildWhen 2; const 1 x 11** | **Context 11; React.memo 1 x 11** | **recomposição local (chamador 1 vez)** |
| **Instalação do ambiente** | **imagem Docker 7,08 GB (inclui Android SDK)** | **npm install 47 s + expo install 50 s; node_modules 672 MB** | **mesma imagem + Gradle/dependências ≈ 2 min** |

### O que essa tabela NÃO permite concluir
1. **Tamanho não é comparável entre as colunas:** **o Flutter leva o próprio motor (libflutter.so 11,6 MB em arm64); o Android nativo usa o runtime do sistema e o R8 remove o que não é usado; o RN leva Hermes e o runtime nativo (não medido: a coluna mostra só o bundle JS). Um app real com mais funções cresce em todas as pilhas; as diferenças relativas mudam.**
2. **Os apps não têm a mesma funcionalidade:** **contador (Flutter), contador+lista (RN) e contador+ViewModel+Room+DataStore (Compose) — o nativo tem MAIS funcionalidade e mesmo assim o menor APK, mas isso não prova que "nativo é menor" em geral.**
3. **Sem dispositivo:** **partida, fluidez (FPS), memória, bateria e acessibilidade real são desconhecidas nas três. Os benchmarks que circulam na internet dependem de aparelho, versão e app e mudam a cada release.**
4. **Tempos de build são de UMA máquina com cache diferente em cada caso** (contêiner, volume Gradle): servem para ordens de grandeza.
5. **Re-renders:** **são contagens determinísticas do mesmo cenário lógico em cada modelo (Provider/Riverpod/Bloc, Context/memo, Compose), úteis para entender mecanismos, não para ranquear.**

### Critérios de decisão (com o que o curso ensinou sobre cada um)
| Critério | Pergunta | Evidência disponível |
|---|---|---|
| **Equipe e contratação** | **Que linguagens a equipe domina? Dart, TypeScript/React, Kotlin/Swift?** | **depende da empresa; mercado: consulte vagas locais** |
| **Funcionalidades nativas** | **Câmera avançada, Bluetooth, Health, widgets, Live Activities, SDKs proprietários?** | **canais (C10.7/19), Expo Modules/TurboModules (C10.2/9) e APIs nativas diretas; novas APIs chegam primeiro ao nativo** |
| **Fidelidade de plataforma e acessibilidade** | **Quão "nativa" a interface deve parecer e se comportar?** | **Flutter desenha tudo (precisa implementar o comportamento); RN usa views nativas; nativo é o padrão** |
| **Compartilhamento** | **Quanto se quer reaproveitar entre Android, iOS e web?** | **Flutter e RN: UI e lógica; KMP: lógica (aula 2)** |
| **Desempenho** | **Animações pesadas, listas enormes, processamento local?** | **não medido: prototipar o caso difícil em dispositivo** |
| **Tamanho e partida** | **Mercados com redes lentas e aparelhos modestos?** | **medir um app equivalente nas pilhas candidatas** |
| **Ecossistema e manutenção** | **Bibliotecas maduras, atualizações, risco de abandono?** | **atualizações de SDK/AGP exigem trabalho (AGP 9 rejeitou um plugin; expo-doctor acusou patch)** |
| **Time-to-market e custo** | **Quanto custa manter duas bases?** | **estimativa da empresa** |
| **Publicação e OTA** | **Correções sem passar pela loja?** | **RN/Expo: EAS Update (C10.2/12, com limites); Flutter e nativo: nova versão (ou soluções de terceiros)** |

### Matriz com eliminatórios e pesos
**1. Liste requisitos *eliminatórios* (sem eles a opção sai: ex.: "precisa do SDK de pagamento só nativo"). 2. Dê pesos aos critérios restantes com a equipe. 3. Pontue cada opção com EVIDÊNCIA (medição, protótipo, documentação), anotando "sem evidência" quando for o caso. 4. Calcule, discuta as incertezas e prototipe o requisito mais arriscado antes de decidir. 5. Registre em um ADR (aula 3).** **Nos exercícios você implementa a matriz com eliminatórios e o cálculo de razões com a bandeira "comparável?".**

### Cenários típicos (orientação, não regra)
- **Equipe web/TypeScript, app de formulários e listas, correções rápidas: React Native + Expo (OTA).**
- **UI de marca idêntica nas plataformas, equipe disposta a Dart, mesma aparência em tablets/desktop/web: Flutter.**
- **Muitos recursos nativos, melhor integração com o sistema, vida longa e foco em uma plataforma (ou duas equipes): nativo (Compose + SwiftUI).**
- **Lógica complexa compartilhada entre Android, iOS e servidor Kotlin: KMP com UI nativa (aula 2).**
- **Conteúdo web simples: PWA/Capacitor (C10.1/2).**

### Boas práticas
- **Decida com um protótipo do requisito mais difícil, medido em dispositivo.**
- **Compare apps equivalentes e declare as ressalvas.**
- **Considere equipe e manutenção tanto quanto desempenho.**
- **Registre a decisão e as evidências em um ADR e revise.**
- **Planeje o custo de atualizações de SDK/framework.**

### Executado e não executado
**Executado:** **builds, testes e medições dos laboratórios C10.2, C10.3 e C10.7 (sem dispositivos).** **Não executado:** **partida, FPS, memória, bateria, apps equivalentes nas três pilhas, APK/IPA do RN.**`,
  concepts: [
    { term: 'Matriz de decisão', def: 'Tabela que pontua opções por critérios ponderados.' },
    { term: 'Requisito eliminatório', def: 'Condição que, se não atendida, exclui uma opção.' },
    { term: 'App equivalente', def: 'Apps das várias pilhas com a mesma funcionalidade, necessário para comparações justas.' },
    { term: 'Protótipo de risco', def: 'Implementação rápida do requisito mais difícil para validar uma escolha.' },
    { term: 'Fidelidade de plataforma', def: 'Quanto a interface e o comportamento seguem as convenções do sistema.' },
    { term: 'Lock-in', def: 'Dependência que torna cara a troca de tecnologia.' },
    { term: 'OTA', def: 'Atualização de código sem nova versão da loja.' },
    { term: 'Ordem de grandeza', def: 'Estimativa de tamanho relativo sem precisão exata.' }
  ],
  examples: R`**Analogia:** **escolher o meio de transporte para uma viagem.** **Um dado de consumo de combustível de três carros diferentes em estradas diferentes não diz qual é melhor para a SUA viagem: é preciso saber a rota, a carga e o motorista. Medir um percurso equivalente é o que permite comparar.**

**Exemplo concreto (medido, com ressalvas):** **Compose release com R8 1,26 MB; Flutter arm64 15,3 MB; RN bundle JS 1,49 MB (APK não medido): os três não são comparáveis diretamente.**`,
  code: [{ title: 'Matriz com eliminatórios (conceitual; implementada nos exercícios)', lang: 'javascript', code: R`const eliminada = (op) => requisitosEliminatorios.some((r) => !op.atende[r]);
const nota = (op) => criterios.reduce((s, c) => s + c.peso * (op.notas[c.nome] ?? 0), 0);
const ranking = opcoes.filter((o) => !eliminada(o)).map((o) => ({ nome: o.nome, nota: nota(o) })).sort((a, b) => b.nota - a.nota);`, notes: [{ l: 1, t: 'Eliminatórios saem antes de pontuar.' }, { l: 2, t: 'Nota sem evidência vale 0 e deve ser sinalizada.' }] }],
  bestPractices: ['Compare apps equivalentes e declare as ressalvas.', 'Use eliminatórios e pesos acordados.', 'Prototipe o requisito mais arriscado no dispositivo.', 'Considere equipe e manutenção.', 'Registre evidências em um ADR.', 'Revise a decisão periodicamente.', 'Desconfie de benchmarks genéricos.'],
  mistakes: ['Ranquear por tamanho de apps diferentes.', 'Decidir por moda.', 'Ignorar a equipe.', 'Não prototipar o caso difícil.', 'Esquecer o custo de atualizações.', 'Comparar sem dispositivo e chamar de desempenho.', 'Não registrar a decisão.'],
  market: R`**Defender uma escolha de tecnologia com evidências e ressalvas** **é o que se espera de líderes técnicos e de qualquer entrevista de arquitetura mobile.**`,
  summary: R`Medido sem dispositivos: Flutter 3.44.0 (APK release 43,4 MB com todas as ABIs, 15,3 MB arm64, AAB 43,7 MB, debug 146 MB; primeiro build 253 s); Android nativo com Compose (APK release com R8 1,26 MB, debug 11,7 MB; release em 112 s); React Native/Expo SDK 58 (bundle Hermes 1,49 MB; APK/IPA não medido). Os apps e as pilhas não são equivalentes e nada mediu partida, FPS ou memória, então os números ilustram mecanismos e não ranqueiam. A decisão usa requisitos eliminatórios, pesos, evidências e um protótipo do requisito mais difícil, registrados em um ADR. Apps equivalentes, APK/IPA do RN e métricas de dispositivo não foram executados.`,
  refs: [REF.flutter, REF.rn, REF.compose, REF.expo, REF.adr],
  cards: [
    { q: 'Por que não ranquear pelos tamanhos medidos?', a: 'Os apps e as pilhas não são equivalentes (motor próprio no Flutter, Hermes no RN, runtime do sistema no nativo) e o RN não teve APK medido.' },
    { q: 'O que são requisitos eliminatórios?', a: 'Condições que excluem uma opção antes de pontuar os critérios.' },
    { q: 'Como validar a escolha de forma confiável?', a: 'Prototipando o requisito mais difícil em dispositivo real e medindo apps equivalentes.' },
    { q: 'Quando o RN com Expo é atraente?', a: 'Equipe web/React, OTA de correções (com limites) e apps de formulários e listas.' }
  ]
}),
L({
  id: 'mc-02', moduleId: 'm1', order: 2, minutes: 85, tags: ['Kotlin Multiplatform', 'Compose Multiplatform', 'expect/actual', 'lógica compartilhada', 'iOS', 'macOS', 'alvos'],
  title: 'Kotlin Multiplatform e Compose Multiplatform: o que compartilhar, o que o laboratório executou (JVM e JS) e o que exige macOS',
  objectives: ['Explicar o modelo do KMP (commonMain, alvos, expect/actual) e do Compose Multiplatform', 'Decidir o que compartilhar (lógica, dados, UI) e o que manter nativo', 'Interpretar a execução do mesmo código e dos mesmos testes em JVM e JavaScript', 'Saber quais alvos exigem macOS e o que não foi executado'],
  intro: R`**O Kotlin Multiplatform (KMP) compila um módulo Kotlin para vários alvos: JVM/Android, iOS (Kotlin/Native), JavaScript/Wasm e desktop; o Compose Multiplatform leva a UI declarativa do Compose a iOS, desktop e web.** **Executado no contêiner (Kotlin 2.3.20, Gradle 9.1.0): o MESMO código de domínio (§Dinheiro§, §Resultado§ selado, descontos, um §Flow§ com §delay§) e os MESMOS testes de §commonTest§ rodaram na **JVM 21.0.9** e em **JavaScript (Node)** com resultados idênticos (total §R$ 37.00§, desconto §15%§, "pedido sem itens", 1.000 itens em 1.000 ms virtuais). O alvo **iOS não foi executado** (exige macOS e Xcode).**`,
  theory: R`### O modelo do KMP
**Um projeto KMP organiza o código em *source sets*: §commonMain§ (código comum, só com bibliotecas multiplataforma), §jvmMain§/§androidMain§/§iosMain§/§jsMain§ (específicos) e §commonTest§.** **O compartilhado usa o que é comum; o que depende da plataforma é declarado com §expect§ no comum e implementado com §actual§ em cada alvo.** **No laboratório: §expect fun plataforma(): String§ em §commonMain§, com §actual§ em §jvmMain§ (§"JVM " + java.version§) e §jsMain§ (§"JavaScript (Node)"§).** **Bibliotecas multiplataforma maduras: kotlinx.coroutines, kotlinx.serialization, kotlinx-datetime, Ktor Client, SQLDelight, Room KMP, Koin.**

### O que o laboratório executou (§:shared:allTests§)
| Alvo | Resultado dos testes |
|---|---|
| **JVM (Java 21.0.9)** | **total R$ 37.00; desconto(10000, vip) = 15%; vazio → "pedido sem itens"; Flow: 1.000 itens, 1.000 ms virtuais** |
| **JavaScript (Node)** | **os mesmos resultados** |
| **iOS (Kotlin/Native)** | **NÃO executado: exige macOS e Xcode** |
**Build e testes: 1 min 23 s (inclui baixar Node e dependências).** **Isso demonstra o ponto central: a regra de negócio (valor, descontos, resultados, coroutines) escrita uma vez, verificada pelos mesmos testes em duas plataformas diferentes.** **Observação técnica: §@JvmInline value class§ só existe na JVM; em código comum use §@JvmInline§ com §kotlin.jvm.JvmInline§ (aceito em comum) ou classes comuns; no JS/Native a value class é compilada de outra forma (o comportamento é o mesmo).**

### O que compartilhar
| Camada | Compartilhar? | Observações |
|---|---|---|
| **Domínio e regras de negócio** | **Sim (o melhor retorno)** | **Kotlin puro, testes uma vez (como o laboratório)** |
| **Rede e serialização** | **Sim** | **Ktor Client + kotlinx.serialization** |
| **Persistência** | **Sim (com cuidado)** | **SQLDelight, Room KMP, DataStore KMP** |
| **ViewModel/estado** | **Sim** | **ViewModel e StateFlow em KMP (Jetpack Lifecycle multiplataforma)** |
| **UI** | **Opcional** | **Compose Multiplatform (compartilhar) ou UI nativa por plataforma (SwiftUI + Compose)** |
| **Recursos de plataforma** | **Não: nativo** | **câmera, notificações, permissões, widgets, integrações do sistema** |
**Modelos de adoção: (1) *lógica compartilhada + UI nativa* (menor risco, melhor fidelidade, duas UIs); (2) *Compose Multiplatform* (UI única também no iOS: concorrente do Flutter; desktop e web também).** **O iOS consome o módulo como um *framework* nativo (§XCFramework§/§CocoaPods§/SPM) que o Swift chama; tipos Kotlin aparecem com convenções (nulabilidade, enums e sealed como classes, coroutines como funções §async§ via interop/SKIE: ver documentação oficial).**

### Compose Multiplatform
**Compartilha a UI declarativa do Compose em Android, iOS (estável nas versões recentes: confira o status vigente), desktop (JVM) e web (Wasm).** **Renderiza com o motor gráfico Skia (como o Flutter), não com views nativas: fidelidade de plataforma e acessibilidade dependem da implementação do framework (Material 3 em todo lugar; componentes Cupertino de terceiros).** **Comparação com Flutter: Kotlin (ecossistema JVM/Android, KMP) x Dart; Flutter tem mais tempo de maturidade em iOS/web/desktop; CMP herda o Compose do Android.** **Não executado aqui: o laboratório usou só a lógica compartilhada.**

### Custos e riscos
- **Curva do build (Gradle, alvos, Kotlin/Native) e tempos de compilação do iOS (macOS obrigatório).**
- **Bibliotecas Android-only não servem no comum: procure alternativas KMP.**
- **Debug no iOS (Xcode e lldb com Kotlin/Native) e integração com equipes iOS.**
- **Memória e concorrência em Kotlin/Native seguem o novo gerenciador de memória (coletor de lixo): detalhes na documentação.**
- **Versões de Kotlin, AGP e bibliotecas em movimento: atualizar com testes (o AGP 9 mudou o plugin Android/KMP: lição do C10.3).**

### Quando escolher
**KMP: já há time Kotlin/Android e backend Kotlin (C9.3), regras complexas que se repetem em iOS e Android, desejo de manter UI nativa; Compose Multiplatform: quer UI única mas prefere Kotlin a Dart.** **Não adote por moda: prototipe o módulo compartilhado, meça o tempo de build em macOS e valide a integração com o iOS.**

### Executado e não executado
**Executado:** **módulo KMP com JVM e JS, expect/actual, testes comuns, Flow com tempo virtual.** **Não executado:** **alvos iOS/Native, Compose Multiplatform, SQLDelight/Room KMP, Ktor Client, integração com Xcode, medição de build em macOS.**`,
  concepts: [
    { term: 'Kotlin Multiplatform', def: 'Tecnologia que compila módulos Kotlin para vários alvos compartilhando código comum.' },
    { term: 'commonMain', def: 'Source set com o código compartilhado entre todos os alvos.' },
    { term: 'expect/actual', def: 'Mecanismo para declarar no comum uma API implementada por plataforma.' },
    { term: 'Kotlin/Native', def: 'Compilador que gera binários nativos, usado para iOS.' },
    { term: 'Compose Multiplatform', def: 'Compose da JetBrains para Android, iOS, desktop e web.' },
    { term: 'XCFramework', def: 'Pacote de framework da Apple que o Kotlin gera para consumo pelo Swift.' },
    { term: 'SQLDelight', def: 'Biblioteca multiplataforma que gera código Kotlin a partir de SQL.' },
    { term: 'Alvo (target)', def: 'Plataforma para a qual um módulo KMP é compilado.' }
  ],
  examples: R`**Analogia:** **a receita compartilhada e o empratamento local.** **A receita (regras de negócio) é a mesma em todas as cozinhas e testada uma vez; cada restaurante (Android, iOS) decide o prato e a apresentação (UI), ou todos usam o mesmo prato padrão (Compose Multiplatform).**

**Exemplo concreto (executado):** **commonTest em JVM 21.0.9 e em JavaScript (Node): total R$ 37.00, desconto 15%, 1.000 itens em 1.000 ms virtuais; iOS não executado (macOS).**`,
  code: [{ title: 'expect/actual (Dominio.kt, Plataforma.kt)', lang: 'kotlin', code: R`// commonMain
expect fun plataforma(): String
// jvmMain
actual fun plataforma(): String = "JVM " + System.getProperty("java.version")
// jsMain
actual fun plataforma(): String = "JavaScript (Node)"`, notes: [{ l: 2, t: 'Declaração comum.' }, { l: 4, t: 'Uma implementação por alvo.' }] }],
  bestPractices: ['Compartilhe domínio, rede e estado; mantenha integrações de plataforma nativas.', 'Teste o código comum em todos os alvos.', 'Use bibliotecas multiplataforma.', 'Prototipe o iOS cedo em macOS.', 'Decida entre UI nativa e Compose Multiplatform pelo contexto.', 'Atualize Kotlin e plugins em conjunto.', 'Documente expect/actual.'],
  mistakes: ['Compartilhar código dependente de Android.', 'Adotar sem testar o iOS.', 'UI compartilhada sem considerar fidelidade e acessibilidade.', 'Bibliotecas JVM-only no comum.', 'Ignorar o tempo de build.', 'Misturar versões incompatíveis.', 'Esperar que KMP elimine toda a camada nativa.'],
  market: R`**KMP cresce em equipes com Android/Kotlin e backend Kotlin;** **saber o que compartilhar e o que manter nativo** **é pergunta frequente.**`,
  summary: R`O Kotlin Multiplatform compila módulos para vários alvos com commonMain, source sets por plataforma e expect/actual; o Compose Multiplatform leva a UI do Compose a iOS, desktop e web. Executado (Kotlin 2.3.20): o mesmo domínio (Dinheiro, Resultado selado, descontos, Flow) e os mesmos testes comuns rodaram na JVM 21.0.9 e em JavaScript (Node) com resultados idênticos (R$ 37.00, 15%, "pedido sem itens", 1.000 ms virtuais), em 1 min 23 s. O iOS (Kotlin/Native, Xcode) e o Compose Multiplatform não foram executados. Compartilhe domínio, rede e estado; mantenha integrações de plataforma nativas.`,
  refs: [REF.kmp, REF.cmp, REF.kmpIos, REF.compose],
  cards: [
    { q: 'O que é expect/actual?', a: 'Declaração comum (expect) implementada em cada alvo (actual).' },
    { q: 'O que o laboratório executou do KMP?', a: 'O mesmo domínio e os mesmos testes em JVM e JavaScript; o iOS exige macOS e não foi executado.' },
    { q: 'O que compartilhar primeiro?', a: 'Domínio e regras de negócio, depois rede e estado; UI é opcional.' },
    { q: 'Qual a diferença entre KMP e Compose Multiplatform?', a: 'KMP compartilha código Kotlin; Compose Multiplatform compartilha também a UI.' }
  ]
}),
L({
  id: 'mc-03', moduleId: 'm2', order: 3, minutes: 85, tags: ['ADR', 'critérios', 'decisão', 'riscos', 'protótipo', 'custo total', 'governança'],
  title: 'Critérios de decisão e ADR para mobile: como registrar a escolha, as evidências, os riscos e a revisão',
  objectives: ['Estruturar um ADR de tecnologia mobile com contexto, critérios, opções, evidências, decisão e consequências', 'Definir um plano de validação (protótipo, métricas, prazos) e gatilhos de revisão', 'Estimar custo total de propriedade e riscos sem inventar números', 'Escrever um ADR apoiado nas medições do curso e nas suas ressalvas'],
  intro: R`**Uma decisão de tecnologia mobile tem vida longa e custo alto de reversão: registre-a para que o time (e quem chegar depois) entenda o porquê.** **O ADR (*Architectural Decision Record*, C8.8/6) captura contexto, opções, critérios, evidências, decisão e consequências. Esta aula monta um ADR completo usando as medições reais dos laboratórios C10.2 a C10.7 e deixa claro o que continua sem evidência: partida, fluidez e memória em dispositivo, e apps equivalentes.**`,
  theory: R`### Estrutura de um ADR de tecnologia mobile
1. **Título e status** (proposto, aceito, substituído) e **data**.
2. **Contexto:** **produto, usuários e dispositivos-alvo, equipe e habilidades, prazos, integrações nativas necessárias, restrições (conformidade, loja, mercado).**
3. **Requisitos e critérios:** **eliminatórios e ponderados (aula 1).**
4. **Opções consideradas:** **Flutter, React Native/Expo, nativo (Compose + SwiftUI), KMP com UI nativa, Compose Multiplatform, WebView/PWA... com o que cada uma implica.**
5. **Evidências:** **o que foi medido (com método e ressalvas), o que foi lido na documentação, o que é opinião da equipe, e o que NÃO se sabe.**
6. **Decisão e justificativa.**
7. **Consequências:** **positivas, negativas, riscos, custos de atualização e de saída.**
8. **Plano de validação e revisão:** **protótipo de risco, métricas de sucesso, data/gatilhos de revisão.**

### Evidências deste curso (resumo com ressalvas)
| Evidência | Valor | Ressalva |
|---|---|---|
| **Flutter: APK release (todas as ABIs / arm64) / AAB** | **43,4 / 15,3 / 43,7 MB** | **app mínimo; sem dispositivo** |
| **Compose: APK release com R8** | **1,26 MB** | **app mínimo com mais funções; não equivalente** |
| **RN/Expo: bundle JS Hermes** | **1,49 MB** | **APK/IPA não medido** |
| **Re-renders (cenário a/b)** | **Flutter 12→2; RN Context 11, memo 1 x 11; Compose local** | **mecanismos, não ranking** |
| **Suítes de teste** | **43 em 13,7 s; 13 em ≈ 3 s; 11 JVM em 1 min 14 s a 1 min 57 s** | **máquina única, caches diferentes** |
| **KMP: domínio e testes em JVM e JS** | **resultados idênticos em 1 min 23 s** | **iOS não executado (macOS)** |
| **Swift/iOS (linguagem e concorrência)** | **TaskGroup 101 ms contra 1.006 ms; actor sem perdas** | **SwiftUI e ciclo de vida não executados** |
| **Armadilhas de manutenção reais** | **AGP 9 rejeitou o plugin kotlin.android; expo-doctor acusou patch; RNTL assíncrono; fetch do RN mock no Jest** | **mostram o custo de atualizações em todas as pilhas** |

### Plano de validação (protótipo de risco)
**Antes de aceitar, escolha 1 a 3 requisitos que mais ameaçam a decisão e implemente-os no dispositivo-alvo de menor desempenho, nas pilhas candidatas finalistas, com métricas e critérios de aprovação escritos antes:** **partida a frio (p. ex. < X ms: o valor X é definido por você e medido), fluidez (quadros perdidos em uma lista de N itens), uso de memória, tamanho do app instalado, tempo para integrar um SDK nativo crítico, produtividade (tempo para implementar a mesma tela), acessibilidade com leitores de tela.** **Registre resultados e decida; os números do curso NÃO substituem essa etapa.**

### Custo total e riscos (sem inventar números)
- **Equipe: número de times (uma base ou duas), curva de aprendizado, contratação (consulte o mercado local).**
- **Manutenção: frequência de atualizações do framework/SDK (medido: cada pilha teve fricção), dependências de terceiros, plugins sem manutenção.**
- **Plataforma: APIs novas do iOS/Android (ficam disponíveis primeiro no nativo; em frameworks, por plugins).**
- **Saída: o que custaria migrar (lógica em KMP/Dart/TypeScript reaproveitável? UI?).**
- **Riscos: lock-in, mudanças de roadmap do fornecedor, escassez de profissionais, desempenho não validado, acessibilidade.**
**Cada risco com probabilidade/impacto qualitativos e mitigação.**

### Gatilhos de revisão
**Revise a decisão se: um requisito eliminatório novo aparecer; métricas de dispositivo reprovarem; a equipe mudar; a manutenção do framework degradar; custos ultrapassarem o orçamento; 12 meses sem revisão.** **ADRs substituídos permanecem no histórico.**

### Antipadrões
- **ADR escrito depois da decisão para justificá-la.**
- **Benchmarks de terceiros sem contexto como "evidência".**
- **Pontuação sem evidência ou sem pesos acordados.**
- **Ignorar equipe e contratação.**
- **Decidir sem protótipo do caso difícil.**
- **ADR que ninguém revisa.**

### Modelo mínimo
§§§
# ADR-007: Tecnologia do app mobile
Status: proposto · Data: 2026-12-01
## Contexto
...
## Opções
1. Flutter  2. React Native/Expo  3. Nativo (Compose + SwiftUI)  4. KMP + UI nativa
## Evidências (medidas, com ressalvas) e lacunas
...
## Decisão
...
## Consequências, riscos e plano de validação/revisão
...
§§§

### Executado e não executado
**Executado:** **as medições dos laboratórios C10.2–C10.7 que alimentam as evidências.** **Não executado:** **protótipos em dispositivo, apps equivalentes, métricas de partida/FPS/memória, avaliação de produtividade e de contratação.**`,
  concepts: [
    { term: 'ADR', def: 'Registro de decisão arquitetural com contexto, alternativas, decisão e consequências.' },
    { term: 'Protótipo de risco', def: 'Implementação do requisito mais difícil para validar a escolha.' },
    { term: 'Custo total de propriedade', def: 'Soma dos custos de construir, manter e evoluir uma solução.' },
    { term: 'Gatilho de revisão', def: 'Condição que obriga a reavaliar uma decisão.' },
    { term: 'Evidência', def: 'Dado medido ou documentado que sustenta uma decisão.' },
    { term: 'Lacuna de evidência', def: 'Ponto relevante da decisão que ainda não foi medido.' },
    { term: 'Status do ADR', def: 'Situação do registro: proposto, aceito ou substituído.' },
    { term: 'Lock-in', def: 'Dependência que encarece a troca de tecnologia.' }
  ],
  examples: R`**Analogia:** **o diário de bordo do navio.** **O comandante registra a rota escolhida, as cartas consultadas, as incertezas do clima e quando reavaliar; quem assumir o turno entende por que seguiram por ali e sabe quando mudar de rumo.**

**Exemplo concreto (do curso):** **o ADR cita APK de 43,4/15,3/1,26 MB e o bundle de 1,49 MB com as ressalvas, e lista como lacunas partida, FPS e memória em dispositivo.**`,
  code: [{ title: 'Validador mínimo de ADR (conceitual; implementado nos exercícios)', lang: 'javascript', code: R`const obrigatorios = ['titulo', 'status', 'contexto', 'opcoes', 'evidencias', 'lacunas', 'decisao', 'consequencias', 'revisao'];
const faltando = obrigatorios.filter((c) => !adr[c] || (Array.isArray(adr[c]) && adr[c].length === 0));`, notes: [{ l: 2, t: 'Sem lacunas declaradas, o ADR esconde o que não se sabe.' }] }],
  bestPractices: ['Registre ANTES de executar a decisão.', 'Evidências com método e ressalvas; lacunas explícitas.', 'Protótipo do requisito mais arriscado no dispositivo.', 'Critérios eliminatórios e pesos acordados.', 'Riscos com mitigação e gatilhos de revisão.', 'Mantenha o histórico de ADRs.', 'Revise periodicamente.'],
  mistakes: ['ADR retroativo para justificar.', 'Evidências sem fonte.', 'Sem lacunas declaradas.', 'Sem plano de validação.', 'Ignorar custo de saída.', 'Decisão sem dono.', 'Não revisar.'],
  market: R`**ADRs bem escritos são prática de equipes maduras e são avaliados em entrevistas de arquitetura e liderança técnica.**`,
  summary: R`Um ADR de tecnologia mobile registra título e status, contexto, critérios (eliminatórios e ponderados), opções (Flutter, RN/Expo, nativo, KMP, Compose Multiplatform, web), evidências com método e ressalvas, lacunas, decisão, consequências, riscos e plano de validação e revisão. As evidências do curso: APKs de Flutter (43,4/15,3/43,7 MB), Compose (1,26 MB) e bundle do RN (1,49 MB), suítes de teste e re-renders, KMP em JVM e JS, concorrência em Swift e armadilhas reais de manutenção; as lacunas são partida, FPS, memória em dispositivo e apps equivalentes. Protótipos em dispositivo e métricas de produtividade não foram executados.`,
  refs: [REF.adr, REF.kmp, REF.flutter, REF.rn, REF.compose],
  cards: [
    { q: 'Quando escrever o ADR?', a: 'Antes de executar a decisão, e revisá-lo por gatilhos.' },
    { q: 'O que são lacunas de evidência?', a: 'O que ainda não foi medido (ex.: partida, FPS e memória em dispositivo).' },
    { q: 'O que o protótipo de risco valida?', a: 'O requisito mais ameaçador da decisão, no dispositivo-alvo de menor desempenho.' },
    { q: 'Por que registrar o custo de saída?', a: 'Porque trocar de tecnologia depois é caro; o ADR documenta esse risco.' }
  ]
})
];
