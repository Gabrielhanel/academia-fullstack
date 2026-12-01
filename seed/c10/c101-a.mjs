// C10.1 — Fundamentos mobile. Aulas mf-01 a mf-06.
const R = String.raw;
export const REF = {
  androidLifecycle: { title: 'Android — O ciclo de vida da atividade', url: 'https://developer.android.com/guide/components/activities/activity-lifecycle', kind: 'doc' },
  androidProcess: { title: 'Android — Processos e ciclo de vida do app', url: 'https://developer.android.com/guide/components/activities/process-lifecycle', kind: 'doc' },
  iosLifecycle: { title: 'Apple — Managing your app’s life cycle', url: 'https://developer.apple.com/documentation/uikit/managing-your-app-s-life-cycle', kind: 'doc' },
  material3: { title: 'Material Design 3', url: 'https://m3.material.io/', kind: 'doc' },
  hig: { title: 'Apple — Human Interface Guidelines', url: 'https://developer.apple.com/design/human-interface-guidelines/', kind: 'guia' },
  wcagContrast: { title: 'W3C — Understanding Contrast (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html', kind: 'doc' },
  androidPerms: { title: 'Android — Permissões em tempo de execução', url: 'https://developer.android.com/training/permissions/requesting', kind: 'doc' },
  androidPermsBP: { title: 'Android — Práticas recomendadas de permissões', url: 'https://developer.android.com/training/permissions/usage-notes', kind: 'doc' },
  iosPrivacy: { title: 'Apple — Human Interface Guidelines: Privacy', url: 'https://developer.apple.com/design/human-interface-guidelines/privacy', kind: 'doc' },
  offlineFirst: { title: 'Android — Build an offline-first app', url: 'https://developer.android.com/topic/architecture/data-layer/offline-first', kind: 'guia' },
  workManager: { title: 'Android — WorkManager', url: 'https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started', kind: 'doc' },
  idempotencyKey: { title: 'IETF — The Idempotency-Key HTTP Header Field', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/', kind: 'doc' },
  awsBackoff: { title: 'AWS Builders’ Library — Timeouts, retries and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/', kind: 'guia' },
  crdt: { title: 'CRDT.tech — Conflict-free Replicated Data Types', url: 'https://crdt.tech/', kind: 'doc' },
  sqlite: { title: 'SQLite — Write-Ahead Logging', url: 'https://www.sqlite.org/wal.html', kind: 'doc' },
  nodeSqlite: { title: 'Node.js — node:sqlite', url: 'https://nodejs.org/api/sqlite.html', kind: 'doc' },
  androidArch: { title: 'Android — Guia de arquitetura de apps', url: 'https://developer.android.com/topic/architecture', kind: 'guia' },
  androidModular: { title: 'Android — Guia de modularização', url: 'https://developer.android.com/topic/modularization', kind: 'guia' },
  reactNative: { title: 'React Native — Documentação', url: 'https://reactnative.dev/docs/getting-started', kind: 'doc' },
  flutter: { title: 'Flutter — Documentação', url: 'https://docs.flutter.dev/', kind: 'doc' },
  kmp: { title: 'Kotlin Multiplatform — Documentação', url: 'https://kotlinlang.org/docs/multiplatform.html', kind: 'doc' },
  capacitor: { title: 'Capacitor — Documentação', url: 'https://capacitorjs.com/docs', kind: 'doc' },
  playPolicy: { title: 'Google Play — Políticas do desenvolvedor', url: 'https://support.google.com/googleplay/android-developer/answer/16810878', kind: 'doc' },
  appStoreGuidelines: { title: 'Apple — App Store Review Guidelines', url: 'https://developer.apple.com/app-store/review/guidelines/', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'mf-01', moduleId: 'm1', order: 1, minutes: 75, tags: ['ciclo de vida', 'Activity', 'iOS', 'process death', 'background', 'estado'],
  title: 'Ciclo de vida de apps: estados, morte do processo e por que o app nunca está "sempre rodando"',
  objectives: ['Descrever os estados de uma atividade Android e de um app iOS e as transições entre eles', 'Explicar por que o sistema encerra processos e o que isso exige do código (salvar e restaurar estado)', 'Distinguir mudança de configuração, segundo plano e morte do processo', 'Modelar o ciclo de vida como máquina de estados e testar a lógica sem dispositivo'],
  intro: R`**Em um celular o sistema operacional manda no app, não o contrário.** **Ele pausa, congela e mata processos para economizar bateria e memória, e o app precisa estar pronto para voltar de onde parou.** **Esta aula descreve o ciclo de vida de Android e iOS a partir da documentação oficial e modela a lógica como uma máquina de estados; nada foi executado em dispositivo (o laboratório não tem emulador): a lógica é testada nos exercícios em JavaScript.**`,
  theory: R`### O princípio: o sistema decide
**Um app móvel não controla quando vive.** **O usuário troca de app, recebe uma ligação, gira a tela, entra em modo avião; o sistema reclama memória matando processos em segundo plano (os de menor prioridade primeiro).** **Consequência de projeto: nenhuma informação importante pode existir só em memória.** **Dados que o usuário digitou, o ponto em que estava e as ações pendentes precisam ser persistidos (estado salvo, banco local), e o app deve restaurá-los ao voltar.**

### Android: Activity e seus callbacks
**Uma §Activity§ é uma tela (ou ponto de entrada).** **Estados e callbacks (documentação oficial):**
| Callback | Quando | Uso típico |
|---|---|---|
| §onCreate§ | **a atividade é criada** | **inflar UI, restaurar estado salvo** |
| §onStart§ | **fica visível** | **iniciar o que é visual** |
| §onResume§ | **em primeiro plano, interativa** | **retomar câmera, animações, sensores** |
| §onPause§ | **perde o foco (ainda pode estar visível)** | **pausar o que consome recurso; salvar rascunho rápido** |
| §onStop§ | **não está mais visível** | **liberar recursos pesados; persistir** |
| §onDestroy§ | **é destruída (ou o processo morre sem chamar)** | **limpeza final (não confie nela para salvar)** |
**Armadilha clássica: §onDestroy§ NÃO é garantido (o processo pode ser morto sem aviso).** **Salve em §onPause§/§onStop§ ou continuamente (a cada alteração).** **Três situações diferentes, três tratamentos:**
1. **Mudança de configuração (rotação, tema escuro, idioma, tamanho de janela):** **a atividade é DESTRUÍDA E RECRIADA por padrão; os dados em memória do §ViewModel§ sobrevivem; o estado de UI efêmero usa §onSaveInstanceState§/§SavedStateHandle§.**
2. **Segundo plano:** **a atividade passa por §onStop§; o processo continua vivo por um tempo; ao voltar, §onRestart§/§onStart§/§onResume§.**
3. **Morte do processo:** **o sistema mata o processo em segundo plano; ao voltar, o Android recria a atividade com o estado salvo (§Bundle§), mas TODA a memória foi perdida (singletons, caches, §ViewModel§ comum).** **É o cenário mais testado por quem desenvolve só no emulador: use "Don't keep activities" nas opções de desenvolvedor, ou §adb shell am kill§, para reproduzir.**
**Componentes de longa duração: §Service§ (e *foreground services* com notificação), §WorkManager§ para trabalho persistente e garantido (aula 5), §BroadcastReceiver§.** **Desde as versões recentes o Android restringe execução em segundo plano (Doze, App Standby, limites de serviços): não presuma que um temporizador em memória vai disparar.**

### iOS: estados do app e cenas
**Estados clássicos do §UIApplication§: *not running*, *inactive* (visível, sem receber eventos: ligação, transição), *active* (em primeiro plano), *background* (executando em segundo plano por tempo limitado), *suspended* (na memória, sem executar; pode ser encerrado sem aviso).** **Com cenas (§UIScene§, iPad com várias janelas) o ciclo passa a ser por cena: §sceneWillEnterForeground§, §sceneDidBecomeActive§, §sceneWillResignActive§, §sceneDidEnterBackground§.** **Em SwiftUI usa-se §@Environment(\.scenePhase)§ com os valores §.active§, §.inactive§, §.background§.** **Ao entrar em segundo plano o app tem pouco tempo (da ordem de segundos; o sistema define) para salvar o estado: use §beginBackgroundTask§ para trabalho curto, e §BGTaskScheduler§ para tarefas agendadas (sem hora garantida).** **O iOS também encerra apps suspensos sem aviso: não existe §onDestroy§ garantido.**

### O ciclo nas pilhas multiplataforma
- **React Native:** **§AppState§ (§active§, §background§, §inactive§ no iOS) e eventos de montagem/desmontagem dos componentes; o ciclo nativo continua existindo por baixo.**
- **Flutter:** **§AppLifecycleState§ (§resumed§, §inactive§, §hidden§, §paused§, §detached§) via §WidgetsBindingObserver§; o §State§ de um widget tem seu próprio ciclo (§initState§, §dispose§).**
- **Kotlin Multiplatform / Compose:** **o ciclo é o da plataforma; bibliotecas oferecem observadores comuns.**
**Em todas, "segundo plano" não é "encerrado": e, de volta, o app pode estar com a memória intacta (retomada rápida), com o processo recriado (partida a frio) ou com o estado restaurado pelo sistema.**

### Partida a frio, morna e quente
**Partida a frio: o processo não existe (primeira abertura ou morto).** **Morna: o processo existe, mas a atividade/cena precisa ser recriada.** **Quente: tudo na memória, só volta ao primeiro plano.** **O usuário só percebe o tempo da partida a frio; orçamento de partida (por exemplo, primeira tela útil em poucos segundos) e evitar trabalho pesado na inicialização são práticas recomendadas pelas plataformas (não medidas aqui, sem dispositivo).**

### Máquina de estados e testes
**Modelar o ciclo como uma máquina de estados torna a lógica testável sem dispositivo:** **estados (§CRIADA§, §VISIVEL§, §ATIVA§, §PAUSADA§, §PARADA§, §DESTRUIDA§), eventos (§start§, §resume§, §pause§, §stop§, §destroy§, §processKilled§) e regras (transições inválidas são erro).** **Testes de lógica (o que salvar em cada transição) rodam na JVM ou em Node; testes de ciclo real exigem emulador/dispositivo (instrumentados) ou ferramentas como o Robolectric (não executado aqui).**

### Boas práticas
- **Fonte da verdade fora da UI: banco local ou repositório; a UI observa.**
- **Estado de UI em §ViewModel§ (sobrevive à rotação) + §SavedStateHandle§ (sobrevive à morte do processo) para o pequeno e necessário.**
- **Não inicie trabalho na UI que deveria sobreviver à tela: use §WorkManager§ / tarefas em segundo plano suportadas.**
- **Libere recursos (câmera, sensores, ouvintes, conexões) ao sair do primeiro plano.**
- **Teste a morte do processo e a rotação a cada versão.**
- **Nunca presuma §onDestroy§/§applicationWillTerminate§ para salvar.**

### Executado e não executado
**Executado:** **nada em dispositivo.** **A máquina de estados é exercitada nos desafios em JavaScript.** **Não executado: emuladores, Robolectric, adb, instrumentação, partida a frio medida, restrições de segundo plano reais.**`,
  concepts: [
    { term: 'Activity', def: 'Componente Android que representa uma tela e tem ciclo de vida gerenciado pelo sistema.' },
    { term: 'Morte do processo', def: 'Encerramento do processo do app pelo sistema, perdendo toda a memória.' },
    { term: 'Mudança de configuração', def: 'Alteração como rotação ou idioma que recria a atividade por padrão.' },
    { term: 'ScenePhase', def: 'Estado de uma cena SwiftUI: ativa, inativa ou em segundo plano.' },
    { term: 'Partida a frio', def: 'Abertura do app sem processo existente, a mais lenta e mais perceptível.' },
    { term: 'SavedStateHandle', def: 'Mecanismo que preserva pequenas porções de estado de UI entre mortes do processo.' },
    { term: 'Segundo plano', def: 'Condição em que o app não está visível e tem execução limitada pelo sistema.' },
    { term: 'Máquina de estados', def: 'Modelo com estados, eventos e transições permitidas, útil para testar ciclos.' }
  ],
  examples: R`**Analogia:** **o balcão de uma biblioteca com poucos assentos.** **Seu app é o leitor com um livro aberto; o bibliotecário (o sistema) pode pedir o lugar a qualquer momento, e quando o leitor volta o livro foi guardado. Se o leitor deixou um marcador (estado salvo), retoma na página; se confiou na memória, recomeça do início.**

**Exemplo concreto (modelo):** **o usuário preenche um formulário, atende uma ligação e o sistema mata o processo; ao voltar, §onCreate§ recebe o §Bundle§ com os campos e o §ViewModel§ novo busca o rascunho no banco: o formulário reaparece. Sem isso, o campo volta vazio. (Descrição conceitual; não executado em dispositivo.)**`,
  code: [
    { title: 'Estado de UI que sobrevive à morte do processo (Kotlin, conceitual)', lang: 'kotlin', code: R`class FormViewModel(private val saved: SavedStateHandle, private val repo: RascunhoRepo) : ViewModel() {
    val titulo = saved.getStateFlow("titulo", "")
    fun alterar(t: String) { saved["titulo"] = t }               // sobrevive à morte do processo
    fun salvarRascunho() = viewModelScope.launch { repo.salvar(titulo.value) }   // dado importante vai ao banco
}`, notes: [{ l: 2, t: 'SavedStateHandle: só dados pequenos de UI.' }, { l: 3, t: 'Dados do usuário: persistência real, não só estado.' }] },
    { title: 'Observando a fase da cena em SwiftUI (Swift, conceitual)', lang: 'swift', code: R`@Environment(\.scenePhase) private var fase
var body: some View {
    Text("Olá").onChange(of: fase) { _, nova in
        if nova == .background { salvarRascunho() }   // pouco tempo: salve rápido
    }
}`, notes: [{ l: 3, t: 'Reage às mudanças de fase.' }, { l: 4, t: 'Não existe garantia de chamada ao encerrar.' }] }
  ],
  bestPractices: ['Trate o app como descartável: persista o que importa assim que muda.', 'Use ViewModel para rotação e SavedStateHandle para morte do processo.', 'Libere câmera, sensores e ouvintes ao sair do primeiro plano.', 'Nunca confie em onDestroy ou applicationWillTerminate para salvar.', 'Use WorkManager/BGTaskScheduler para trabalho que precisa sobreviver.', 'Teste rotação e morte do processo em cada versão.', 'Mantenha a inicialização leve para reduzir a partida a frio.'],
  mistakes: ['Guardar dados do usuário só em variáveis e singletons.', 'Salvar no onDestroy.', 'Supor que o app em segundo plano continua executando.', 'Testar só no emulador sem forçar a morte do processo.', 'Iniciar trabalho longo na UI sem mecanismo persistente.', 'Esquecer de cancelar ouvintes e sensores.', 'Bloquear a thread principal na inicialização.'],
  market: R`**Perguntas sobre ciclo de vida, rotação e morte do processo aparecem em toda entrevista mobile;** **responder com SavedStateHandle, repositório persistente e partida a frio** **mostra quem já teve estado perdido em produção.**`,
  summary: R`O sistema operacional controla a vida do app móvel: pausa, congela e mata processos. No Android, a atividade passa por onCreate, onStart, onResume, onPause, onStop e onDestroy (não garantido); rotação recria a atividade (o ViewModel sobrevive), segundo plano chega ao onStop e a morte do processo apaga a memória e exige estado salvo e dados persistidos. No iOS, o app alterna entre inativo, ativo, segundo plano e suspenso, por cena (scenePhase em SwiftUI), com pouco tempo para salvar e sem término garantido. React Native e Flutter expõem AppState e AppLifecycleState sobre o ciclo nativo. A lógica pode ser modelada como máquina de estados e testada sem dispositivo; nada disso foi executado em dispositivo neste laboratório.`,
  refs: [REF.androidLifecycle, REF.androidProcess, REF.iosLifecycle, REF.workManager, REF.reactNative, REF.flutter],
  cards: [
    { q: 'Por que não salvar dados importantes só no onDestroy?', a: 'Porque o processo pode ser morto sem chamar onDestroy; persista continuamente ou em onPause/onStop.' },
    { q: 'O que sobrevive à rotação e o que sobrevive à morte do processo?', a: 'ViewModel sobrevive à rotação; SavedStateHandle e o banco sobrevivem à morte do processo.' },
    { q: 'Quais são os estados de um app iOS?', a: 'Não executando, inativo, ativo, segundo plano e suspenso (por cena, com UIScene).' },
    { q: 'Como reproduzir a morte do processo?', a: 'Opção "Don\'t keep activities" ou adb shell am kill com o app em segundo plano.' }
  ]
},
{
  id: 'mf-02', moduleId: 'm1', order: 2, minutes: 70, tags: ['nativo', 'híbrido', 'cross-platform', 'React Native', 'Flutter', 'KMP', 'WebView', 'PWA'],
  title: 'Nativo, híbrido e cross-platform: o que cada abordagem compartilha, o que custa e como classificar',
  objectives: ['Classificar tecnologias móveis em nativo, WebView/híbrido, cross-platform com UI nativa, com renderizador próprio e lógica compartilhada', 'Entender o que cada uma compartilha (UI, lógica, dados) e o que continua específico da plataforma', 'Identificar os custos reais: acesso a APIs novas, desempenho, tamanho, equipe, atualização', 'Montar uma matriz de critérios sem inventar números'],
  intro: R`**A pergunta "qual tecnologia mobile usar?" tem respostas em categorias, não em marcas.** **Esta aula estabelece o vocabulário (nativo, WebView/híbrido, cross-platform) e a matriz de critérios que a C10.5 aplicará com medições reais de Flutter, React Native e Kotlin. Aqui nada é medido: classificamos por arquitetura, e os números ficam para quando o laboratório puder produzir.**`,
  theory: R`### As cinco abordagens
| Abordagem | Exemplos | Como a UI aparece | O que se compartilha |
|---|---|---|---|
| **Nativa** | **Kotlin + Jetpack Compose/Views (Android); Swift + SwiftUI/UIKit (iOS)** | **componentes da própria plataforma** | **nada (duas bases)** |
| **Web em contêiner (híbrida clássica)** | **Cordova, Ionic + Capacitor (WebView), PWA instalada** | **HTML/CSS/JS em uma WebView** | **quase tudo (UI e lógica web)** |
| **Cross-platform com UI nativa** | **React Native (+ Expo), NativeScript** | **JavaScript descreve componentes que viram views nativas** | **lógica e grande parte da UI** |
| **Cross-platform com renderizador próprio** | **Flutter (Skia/Impeller), Compose Multiplatform (no iOS)** | **o framework desenha cada pixel por conta própria** | **lógica e UI quase inteira** |
| **Lógica compartilhada, UI nativa** | **Kotlin Multiplatform (KMP)** | **UI nativa por plataforma (ou Compose Multiplatform)** | **regras, rede, dados** |
**Nenhuma é "a certa": cada uma troca fidelidade e acesso nativo por reaproveitamento.** **"Híbrido" costuma designar tanto a web em contêiner quanto, em linguagem informal, qualquer cross-platform: sempre pergunte como a tela é desenhada.**

### Como cada uma desenha e executa
- **Nativa:** **compila para o código da plataforma (ART/bytecode no Android, binário nativo no iOS) e usa os componentes do sistema; acessa APIs novas no dia do lançamento.**
- **WebView:** **o app é um navegador embutido; plugins fazem a ponte para APIs nativas (câmera, arquivos).** **Barato para equipes web; limitado em desempenho de animação e em "sensação nativa".** **PWA dispensa a loja, mas tem suporte desigual a recursos (push no iOS, por exemplo, depende da versão e da instalação na tela inicial; verifique a documentação atual).**
- **React Native:** **o código JavaScript roda em um motor (Hermes) e descreve uma árvore de componentes; a arquitetura nova (JSI, Fabric, TurboModules) permite comunicação direta com o nativo sem a antiga ponte assíncrona; os componentes renderizados são views nativas reais.**
- **Flutter:** **código Dart compilado (AOT em release) para ARM; a árvore de widgets é desenhada pelo próprio motor gráfico, sem usar os componentes do sistema (aparência idêntica em todas as plataformas, mas com o custo de reimplementar comportamentos de plataforma).**
- **KMP:** **o módulo compartilhado em Kotlin compila para JVM/Android e para binário nativo/framework no iOS; a interface fica nativa (SwiftUI/Compose) ou compartilhada com Compose Multiplatform.**

### O que sempre continua específico
**Mesmo no cross-platform mais completo, certos assuntos têm código ou configuração por plataforma:** **permissões e manifestos (§AndroidManifest.xml§, §Info.plist§: aula 4), ícones e splash, assinatura e publicação (Play Console, App Store Connect: C10.2/C10.7), notificações push (FCM/APNs), integrações profundas (Widgets, Live Activities, Siri, Health), builds nativos (Gradle, Xcode, CocoaPods/SwiftPM), comportamento em segundo plano.** **Por isso "escreva uma vez, rode em qualquer lugar" vale para a maior parte da UI e da lógica, não para todo o app.**

### Custos que não aparecem no tutorial
1. **APIs novas da plataforma:** **chegam ao nativo no lançamento; no cross-platform dependem de plugins/módulos (de terceiros ou próprios) e de atualização do framework.**
2. **Dependência de pacotes:** **plugins abandonados quebram com novas versões do SO ou do framework.**
3. **Tamanho do app:** **o runtime (motor JS, motor gráfico) é incluído: costuma aumentar o pacote em relação ao nativo mínimo (a medição depende do app; a C10.5 mede apps mínimos de cada tecnologia no laboratório).**
4. **Desempenho:** **animações pesadas, listas enormes e processamento intenso expõem diferenças; para a maioria dos apps de formulário e listas, todas as abordagens bastam (afirmação geral; não medida aqui).**
5. **Equipe:** **habilidades existentes (web, Kotlin, Swift, Dart) pesam mais que benchmarks.**
6. **Acessibilidade e fidelidade:** **componentes nativos herdam acessibilidade e comportamento do sistema; renderizadores próprios precisam implementar cada um (o Flutter faz via árvore de semântica).**
7. **Atualização e ciclo de release:** **as lojas exigem revisão; OTA (atualização de JavaScript sem loja) existe em React Native/Expo dentro das regras das lojas; Flutter e nativo exigem nova versão (soluções de terceiros existem).**

### Matriz de critérios (sem notas inventadas)
**Em vez de dar notas, registre para cada critério o que importa e a evidência:** **tempo até a primeira versão; equipe disponível; necessidade de APIs nativas específicas; exigência de desempenho gráfico; requisitos de acessibilidade e fidelidade de plataforma; offline e dados; vida útil e manutenção; custo de contratação.** **A C10.5 usa essa matriz com medições do laboratório (tempo de build, tamanho de pacote exportado, tempo de testes) e um ADR (C8.8/06).**

### Casos típicos (orientação, não regra)
- **App corporativo de formulários, equipe web:** **React Native/Expo ou Capacitor.**
- **UI muito personalizada idêntica nas plataformas, equipe disposta a Dart:** **Flutter.**
- **Apps que usam intensamente câmera, sensores, Health, Widgets, ARKit/CameraX:** **nativo (ou KMP com UI nativa).**
- **Lógica complexa compartilhada entre Android, iOS e backend Kotlin:** **KMP.**
- **Conteúdo e formulários simples sem recursos nativos:** **PWA.**

### Executado e não executado
**Executado:** **nada nesta aula (conceitual).** **Medições comparativas ficam para a C10.5 e só serão registradas se executadas; qualquer afirmação de desempenho aqui é geral e rotulada.**`,
  concepts: [
    { term: 'Nativo', def: 'App escrito na linguagem e no SDK oficiais da plataforma.' },
    { term: 'WebView', def: 'Componente que embute um navegador dentro de um app.' },
    { term: 'Cross-platform', def: 'Base de código única compartilhada entre Android e iOS.' },
    { term: 'Renderizador próprio', def: 'Motor gráfico do framework que desenha a interface sem usar componentes do sistema.' },
    { term: 'Hermes', def: 'Motor JavaScript otimizado para React Native.' },
    { term: 'Kotlin Multiplatform', def: 'Tecnologia que compartilha código Kotlin entre plataformas, mantendo UI nativa ou compartilhada.' },
    { term: 'PWA', def: 'Aplicação web instalável com recursos de app, sem passar pela loja.' },
    { term: 'OTA', def: 'Atualização de partes do app sem uma nova versão pela loja.' }
  ],
  examples: R`**Analogia:** **o restaurante e as cozinhas.** **Nativo é ter uma cozinha dedicada para cada país (sabor local perfeito, custo duplo); WebView é servir marmita padrão em todos; React Native é uma receita única com ingredientes locais; Flutter é levar a própria cozinha completa para cada país; KMP é compartilhar o preparo e deixar o empratamento local.**

**Exemplo concreto (conceitual):** **uma startup com 3 desenvolvedores web e um app de pedidos escolhe Expo (reuso de TypeScript e React); um banco com widgets, Health e Wallet mantém Swift e Kotlin com um módulo KMP de regras de negócio.**`,
  code: [
    { title: 'A mesma tela em três abordagens (conceitual)', lang: 'kotlin', code: R`// Nativo Android (Compose): Text("Olá") — componente da plataforma
// React Native:  <Text>Olá</Text>   — view nativa criada pelo framework
// Flutter:       Text('Olá')        — widget desenhado pelo motor próprio`, notes: [{ l: 1, t: 'Cada linha é um modelo mental diferente de renderização.' }] }
  ],
  bestPractices: ['Classifique pela forma como a UI é desenhada, não pela marca.', 'Liste o que continua específico de plataforma antes de prometer reuso.', 'Meça tamanho e desempenho no seu caso em vez de confiar em benchmarks genéricos.', 'Considere equipe, contratação e manutenção tanto quanto desempenho.', 'Planeje plugins e atualizações do framework como parte do custo.', 'Documente a decisão em um ADR com a matriz de critérios.', 'Prototipe a funcionalidade mais difícil antes de decidir.'],
  mistakes: ['Escolher por moda ou por benchmark de aplicativo de exemplo.', 'Supor 100% de reuso.', 'Ignorar APIs nativas que o produto exige.', 'Desprezar a habilidade da equipe.', 'Tratar WebView como equivalente a nativo em animação e fidelidade.', 'Depender de plugins sem manutenção.', 'Não prever o custo de atualização de versões do framework.'],
  market: R`**Entrevistas pedem a comparação de abordagens com critérios, não preferências;** **conhecer o que cada uma compartilha e o que continua nativo** **é mais valioso que defender uma tecnologia.**`,
  summary: R`As abordagens móveis se dividem em nativa (duas bases), web em contêiner (WebView/PWA), cross-platform com UI nativa (React Native), com renderizador próprio (Flutter) e lógica compartilhada com UI nativa (Kotlin Multiplatform). Todas mantêm código específico de plataforma (permissões, assinatura, push, builds, integrações profundas) e cobram custos: APIs novas via plugins, dependências, runtime no pacote, equipe e atualização. A escolha se faz por uma matriz de critérios com evidências; a C10.5 a aplicará com medições do laboratório. Nenhuma medição foi feita nesta aula.`,
  refs: [REF.reactNative, REF.flutter, REF.kmp, REF.capacitor, REF.androidArch],
  cards: [
    { q: 'Qual a diferença entre React Native e Flutter na renderização?', a: 'React Native cria views nativas a partir de JavaScript; Flutter desenha a interface com seu próprio motor gráfico.' },
    { q: 'O que o Kotlin Multiplatform compartilha?', a: 'Regras, rede e dados em Kotlin; a UI pode ser nativa ou compartilhada com Compose Multiplatform.' },
    { q: 'O que continua específico de plataforma no cross-platform?', a: 'Permissões e manifestos, assinatura e publicação, push, builds e integrações profundas.' },
    { q: 'Por que não decidir só por benchmark?', a: 'Equipe, APIs nativas, manutenção e custo de atualização pesam mais para a maioria dos apps.' }
  ]
},
{
  id: 'mf-03', moduleId: 'm1', order: 3, minutes: 75, tags: ['Material Design', 'Human Interface Guidelines', 'acessibilidade', 'contraste', 'toque', 'navegação'],
  title: 'Guidelines de plataforma: Material Design, Human Interface e acessibilidade, com o contraste calculado',
  objectives: ['Distinguir as convenções de Material Design 3 e das Human Interface Guidelines (navegação, alvos de toque, tipografia)', 'Calcular a razão de contraste WCAG e saber os limiares para texto normal, grande e componentes', 'Aplicar acessibilidade móvel: leitores de tela, tamanho de fonte, alvos de toque, movimento reduzido', 'Decidir quando seguir a plataforma e quando adotar um design próprio'],
  intro: R`**Usuários aprendem as convenções da plataforma e esperam que seus apps as sigam: onde fica o botão de voltar, como se navega entre abas, quão grande é um alvo de toque.** **Esta aula resume as guidelines oficiais (Material Design 3 e Human Interface Guidelines) e a acessibilidade, e traz um resultado calculado: o cinza #777 sobre branco falha no limite de 4,5:1 por apenas 0,02; o azul de sistema do iOS (#007AFF) sobre branco, só 4,02:1, não serve para texto pequeno.**`,
  theory: R`### Por que seguir guidelines
**Guidelines codificam o que milhões de usuários já sabem: padrões de navegação, gestos, tipografia, espaçamento, ícones, estados e retorno visual.** **Seguir reduz a curva de aprendizado e o risco de reprovação em revisões; ignorar sem motivo gera atrito.** **Divergir é legítimo para marca e diferenciação, mas deve ser consciente.**

### Material Design 3 (Android e além)
- **Componentes e tokens:** **cores por papéis (§primary§, §onPrimary§, §surface§, §error§...), esquemas gerados a partir de uma cor de semente, *dynamic color* no Android 12+ (cores do papel de parede), tipografia por escalas (§display§, §headline§, §title§, §body§, §label§), formas com cantos arredondados, elevação tonal.**
- **Navegação:** **barra de navegação inferior (3 a 5 destinos), *navigation rail* em telas médias, *navigation drawer* em telas grandes; botão/gesto de voltar do sistema é global.**
- **Layouts adaptativos:** **classes de tamanho de janela (compact, medium, expanded) para celulares, dobráveis e tablets.**
- **Alvos de toque:** **no mínimo 48 × 48 dp.**
- **Movimento e estados:** **ripple, estados de foco/pressionado/desabilitado, transições com durações e curvas padrão.**

### Human Interface Guidelines (iOS)
- **Navegação:** **barra de abas inferior (até 5), pilha de navegação com botão de voltar e gesto de deslizar da borda esquerda, *sheets* modais, títulos grandes.**
- **Alvos de toque:** **no mínimo 44 × 44 pt.**
- **Tipografia:** **estilos dinâmicos do sistema (*Dynamic Type*), fonte San Francisco; o texto cresce com a preferência do usuário.**
- **Áreas seguras:** **respeite *safe areas* (notch, Dynamic Island, indicador de início).**
- **Aparência:** **modo claro/escuro, materiais translúcidos, SF Symbols, ações destrutivas em vermelho com confirmação.**
- **Gestos e controles do sistema:** **não sobrescreva gestos de borda; use controles padrão (alertas, *pickers*, menus).**

### Diferenças que importam no dia a dia
| Aspecto | Android (Material) | iOS (HIG) |
|---|---|---|
| **Voltar** | **botão/gesto de sistema universal** | **botão na barra + gesto de borda** |
| **Abas** | **barra inferior com ícone e rótulo** | **barra de abas inferior** |
| **Ação principal** | **FAB ou botão preenchido** | **botão na barra de navegação ou no conteúdo** |
| **Menus** | **overflow (três pontos), menus de contexto** | **menus de contexto, ações em folha** |
| **Alvo mínimo** | **48 dp** | **44 pt** |
| **Textos de erro e confirmação** | **Snackbar, diálogos** | **Alertas, folhas de ação** |
**Frameworks cross-platform oferecem componentes adaptativos (Flutter: §Cupertino§ e §Material§; React Native usa componentes nativos; KMP/Compose Multiplatform exige decisões explícitas).** **Uma opção é a interface única de marca, com comportamentos de plataforma respeitados (voltar, gestos, teclado, seleção de texto).**

### Acessibilidade móvel
**Princípios do WCAG aplicados ao celular e as APIs de cada plataforma:**
- **Leitores de tela: TalkBack (Android) e VoiceOver (iOS) leem a *árvore de acessibilidade*; todo controle precisa de nome, papel e estado (rótulo no botão-ícone, ordem de foco coerente, agrupamento).**
- **Tamanho de texto: respeitar a escala do usuário (sp no Android, Dynamic Type no iOS); testar com 200% sem cortar conteúdo.**
- **Alvos de toque e espaçamento (48 dp / 44 pt).**
- **Contraste suficiente (abaixo).**
- **Não depender só da cor (ícone e texto além do vermelho/verde); legendas e alternativas para áudio e vídeo; respeitar "reduzir movimento".**
- **Teclado/switch control e foco visível; tempo suficiente em temporizadores.**

### Contraste calculado (executado)
**A fórmula WCAG compara a luminância relativa de duas cores: (L1 + 0,05) / (L2 + 0,05).** **Limiares (AA): 4,5:1 para texto normal, 3:1 para texto grande e componentes de interface.** **Cálculos do laboratório (node, exatos):**
| Par | Razão | Texto normal | Texto grande |
|---|---|---|---|
| **preto sobre branco** | **21,00:1** | **ok** | **ok** |
| **roxo primário (#6750A4) do Material 3 sobre branco** | **6,44:1** | **ok** | **ok** |
| **cinza #777777 sobre branco** | **4,48:1** | **FALHA** | **ok** |
| **cinza #767676 sobre branco** | **4,54:1** | **ok** | **ok** |
| **cinza #999999 sobre branco** | **2,85:1** | **FALHA** | **FALHA** |
| **azul de sistema do iOS #007AFF sobre branco** | **4,02:1** | **FALHA** | **ok** |
| **vermelho de sistema do iOS #FF3B30 sobre branco** | **3,55:1** | **FALHA** | **ok** |
**Lição: a diferença entre #777 e #767676 é imperceptível a olho, mas muda o resultado (4,48 contra 4,54); as cores de sistema do iOS são pensadas para controles e texto grande; para texto pequeno use as variações de maior contraste ou ajuste.** **Verifique também o modo escuro e estados desabilitados.**

### Quando divergir
**Divirja para marca e diferenciação, mas mantenha:** **navegação previsível, voltar e gestos do sistema, alvos e contraste acessíveis, tipografia que escala, estados claros.** **Em Flutter e KMP, "tema próprio" é custo contínuo: cada novo componente exige implementar acessibilidade e comportamentos.**

### Executado e não executado
**Executado:** **cálculo de contraste (node).** **Não executado:** **TalkBack/VoiceOver, testes de acessibilidade em dispositivo, Dynamic Type/escala de fonte reais, ferramentas Accessibility Scanner e Accessibility Inspector.**`,
  concepts: [
    { term: 'Material Design 3', def: 'Sistema de design do Google com tokens de cor, tipografia, formas e componentes.' },
    { term: 'Human Interface Guidelines', def: 'Diretrizes de design da Apple para suas plataformas.' },
    { term: 'Dynamic color', def: 'Recurso do Android 12+ que gera o esquema de cores a partir do papel de parede.' },
    { term: 'Dynamic Type', def: 'Recurso do iOS que escala a tipografia conforme a preferência do usuário.' },
    { term: 'Razão de contraste', def: 'Relação entre as luminâncias de duas cores usada pelo WCAG.' },
    { term: 'Área segura', def: 'Região da tela livre de recortes e barras do sistema.' },
    { term: 'TalkBack / VoiceOver', def: 'Leitores de tela do Android e do iOS.' },
    { term: 'Alvo de toque', def: 'Área tocável de um controle, com mínimos de 48 dp no Android e 44 pt no iOS.' }
  ],
  examples: R`**Analogia:** **a sinalização de trânsito.** **Todo motorista entende placas padronizadas; um app que as reinventa sem motivo gera hesitação. Mas o seu carro pode ter cor própria (marca): o que não pode mudar é o significado do sinal vermelho.**

**Exemplo concreto (executado):** **texto secundário #777 sobre branco foi calculado em 4,48:1, abaixo do mínimo de 4,5:1 do WCAG AA, enquanto #767676 dá 4,54:1.**`,
  code: [
    { title: 'Razão de contraste WCAG (contraste.mjs)', lang: 'javascript', code: R`const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
console.log(razao('#777777', '#FFFFFF').toFixed(2));   // 4.48`, notes: [{ l: 1, t: 'Linearização sRGB.' }, { l: 3, t: 'A cor mais clara sempre no numerador.' }] }
  ],
  bestPractices: ['Siga as convenções de navegação e voltar de cada plataforma.', 'Respeite alvos de 48 dp / 44 pt e áreas seguras.', 'Verifique o contraste de todos os pares de cor, inclusive no modo escuro.', 'Rotule controles para TalkBack e VoiceOver e teste com eles.', 'Deixe o texto escalar com a preferência do usuário.', 'Não use só a cor para transmitir significado.', 'Documente os desvios deliberados das guidelines.'],
  mistakes: ['Cinza claro em texto secundário.', 'Botões-ícone sem rótulo de acessibilidade.', 'Fontes com tamanho fixo.', 'Gestos que conflitam com os do sistema.', 'Alvos de toque minúsculos.', 'Copiar o visual de iOS no Android (e vice-versa) sem adaptar o comportamento.', 'Ignorar o modo escuro.'],
  market: R`**Acessibilidade e conformidade com guidelines são critérios de revisão em lojas e de contratos públicos;** **saber calcular e justificar contraste e alvos de toque** **diferencia desenvolvedores que entregam produto de quem entrega telas.**`,
  summary: R`Material Design 3 (tokens de cor, dynamic color, barra de navegação, alvos de 48 dp) e as Human Interface Guidelines (abas, pilha de navegação, Dynamic Type, safe areas, alvos de 44 pt) codificam as convenções que os usuários esperam; a acessibilidade exige rótulos para TalkBack/VoiceOver, texto escalável e contraste. Calculado: preto sobre branco 21:1; roxo #6750A4 6,44:1; #777 sobre branco 4,48:1 (falha o AA de 4,5:1) e #767676 4,54:1; #999 2,85:1; #007AFF 4,02:1 e #FF3B30 3,55:1 (só texto grande). Leitores de tela e testes em dispositivo não foram executados.`,
  refs: [REF.material3, REF.hig, REF.wcagContrast, REF.androidArch],
  cards: [
    { q: 'Quais os alvos de toque mínimos de Android e iOS?', a: '48 × 48 dp no Material e 44 × 44 pt nas HIG.' },
    { q: 'Quais os limiares AA de contraste do WCAG?', a: '4,5:1 para texto normal e 3:1 para texto grande e componentes.' },
    { q: 'Por que o #777 sobre branco falha?', a: 'A razão calculada é 4,48:1, abaixo de 4,5:1 (o #767676 dá 4,54:1).' },
    { q: 'O que o leitor de tela lê?', a: 'A árvore de acessibilidade: nome, papel e estado de cada controle.' }
  ]
},
{
  id: 'mf-04', moduleId: 'm2', order: 4, minutes: 70, tags: ['permissões', 'privacidade', 'Android', 'iOS', 'LGPD', 'estado', 'degradação graciosa'],
  title: 'Permissões: fluxo de pedido, estados, acesso limitado e design que funciona quando o usuário diz não',
  objectives: ['Descrever o modelo de permissões em tempo de execução do Android e as autorizações do iOS', 'Modelar o estado de uma permissão como máquina de estados e tratar "negado para sempre"', 'Projetar pedidos no momento certo, com contexto, e degradação graciosa', 'Relacionar permissões a privacidade, LGPD e políticas das lojas'],
  intro: R`**Câmera, localização, contatos, notificações: cada permissão é uma decisão do usuário sobre os próprios dados, e o app deve funcionar (de forma reduzida) quando ela é negada.** **O pedido ruim, no momento errado, é um dos principais motivos de rejeição pelos usuários: e, em ambas as plataformas, depois de duas negações o sistema não pergunta mais.** **Esta aula é baseada na documentação oficial; sem dispositivo, a lógica de estados é modelada nos exercícios.**`,
  theory: R`### Dois modelos, a mesma ideia
**Em ambas as plataformas, recursos sensíveis exigem consentimento do usuário em tempo de execução, e o usuário pode revogar a qualquer momento nas configurações.**

### Android
- **Declaração no §AndroidManifest.xml§ (§<uses-permission android:name="android.permission.CAMERA" />§) e, para permissões *perigosas*, pedido em tempo de execução (§registerForActivityResult(RequestPermission)§ / API do Activity Result).**
- **Permissões normais (internet, vibração) são concedidas na instalação, sem pergunta.**
- **Fluxo recomendado (documentação oficial):** **(1) verifique se já concedida; (2) se o sistema indicar que o usuário deve ver uma justificativa (§shouldShowRequestPermissionRationale§), explique em uma tela própria; (3) peça; (4) trate o resultado.**
- **Opções do usuário em versões recentes:** **"Enquanto o app está em uso", "Somente desta vez" (Android 11+), "Não permitir"; localização: aproximada x precisa (Android 12+); em segundo plano exige permissão separada.**
- **Revogação automática de permissões de apps não usados por meses (Android 11+).**
- **Notificações: §POST_NOTIFICATIONS§ em tempo de execução (Android 13+).**
- **Mídia: seletor de fotos (*photo picker*) evita pedir acesso a toda a galeria; acesso parcial a mídia em versões novas.**
- **Depois de negações repetidas, o sistema deixa de exibir o diálogo: o app só pode orientar o usuário às configurações.**

### iOS
- **Texto de justificativa obrigatório no §Info.plist§ (chaves como §NSCameraUsageDescription§, §NSLocationWhenInUseUsageDescription§): sem ele o app falha ao pedir; revisão da loja rejeita texto vago.**
- **O sistema mostra o diálogo UMA vez por recurso; depois de negado, só o usuário reverte, em Ajustes.**
- **Estados típicos: não determinado, restrito (controle parental/MDM), negado, autorizado; fotos têm "acesso limitado" (seleção); localização: "ao usar", "sempre", precisa x aproximada.**
- **Rastreamento entre apps exige *App Tracking Transparency* (§ATTrackingManager§).**
- **Notificações: autorização via §UNUserNotificationCenter§; provisória (silenciosa) e crítica têm regras próprias.**

### Máquina de estados de uma permissão
**Qualquer tela que dependa de uma permissão precisa tratar todos os estados:**
| Estado | Significado | O que a UI faz |
|---|---|---|
| **Desconhecido** | **nunca pedida** | **mostrar o contexto e o botão "Permitir"** |
| **Concedida** | **uso liberado** | **executar a função** |
| **Concedida parcialmente** | **limitada/aproximada/somente uso** | **funcionar com o que há; oferecer ampliar** |
| **Negada (pode pedir)** | **o usuário recusou uma vez** | **explicar o benefício e pedir de novo quando fizer sentido** |
| **Negada permanentemente / restrita** | **o sistema não perguntará mais** | **oferecer alternativa e atalho para as Configurações** |
**Nunca bloqueie o app inteiro por uma permissão opcional.** **Pergunte *quando a funcionalidade for usada* (just-in-time), não na abertura (o usuário ainda não entende o porquê).**

### Pré-pedido (priming) e alternativas
- **Tela própria explicando o benefício ("Para escanear o código precisamos da câmera") antes do diálogo do sistema: o diálogo do sistema só deve ser disparado depois do "sim" do usuário, preservando a única chance no iOS.**
- **Alternativas sem permissão:** **seletor de fotos do sistema, entrada manual de endereço no lugar de localização, compartilhar arquivo pelo seletor de documentos (acesso por intermediação do sistema).**
- **Menor privilégio: aproximada em vez de precisa se bastar; "ao usar" em vez de "sempre"; seletor em vez de acesso total.**

### Privacidade, LGPD e lojas
**Coletar dados pessoais exige base legal, finalidade clara e minimização (LGPD: C7).** **As lojas exigem declaração de coleta de dados (*Data safety* no Google Play, *privacy nutrition labels* na App Store), política de privacidade e justificativas coerentes com o uso real; permissões desnecessárias levam à rejeição.** **SDKs de terceiros (analytics, anúncios) coletam dados: sua responsabilidade e sua declaração.**

### Frameworks cross-platform
**React Native/Expo (§expo-camera§, §expo-location§: pedido via §requestPermissionsAsync§) e Flutter (§permission_handler§) abstraem a API, mas as declarações no manifesto e no §Info.plist§ (ou nos plugins de configuração do Expo) continuam necessárias.** **Teste os dois sistemas: o comportamento de "negado" e "uma vez só" difere.**

### Boas práticas
- **Peça no contexto, explique o benefício, aceite o "não".**
- **Peça o mínimo e o mais restrito possível.**
- **Trate todos os estados, inclusive a revogação com o app aberto.**
- **Registre decisões e não insista em loop de pedidos.**
- **Textos de uso do iOS claros e específicos.**
- **Alinhe a declaração das lojas ao código (inclusive SDKs).**

### Executado e não executado
**Executado:** **nada em dispositivo; o laboratório não tem SDKs.** **O comportamento descrito vem da documentação oficial; os estados são exercitados nos desafios em JavaScript.** **Não executado: diálogos de permissão, revogação, acesso limitado, ATT, políticas de revisão das lojas.**`,
  concepts: [
    { term: 'Permissão em tempo de execução', def: 'Autorização pedida ao usuário quando o recurso é usado, e não na instalação.' },
    { term: 'Just-in-time', def: 'Estratégia de pedir a permissão no momento em que a funcionalidade é usada.' },
    { term: 'Acesso limitado', def: 'Concessão parcial, como seleção de fotos ou localização aproximada.' },
    { term: 'Negado permanentemente', def: 'Estado em que o sistema não exibe mais o diálogo e só as configurações revertem.' },
    { term: 'Info.plist', def: 'Arquivo de configuração do app iOS com as justificativas de uso de recursos sensíveis.' },
    { term: 'Priming', def: 'Tela própria que explica o benefício antes do diálogo do sistema.' },
    { term: 'Menor privilégio', def: 'Princípio de pedir apenas o acesso estritamente necessário.' },
    { term: 'Data safety', def: 'Declaração do Google Play sobre os dados coletados e compartilhados pelo app.' }
  ],
  examples: R`**Analogia:** **o convidado que pede a chave da casa.** **Se pede na porta, sem dizer para quê, o dono hesita; se explica "preciso da cozinha para preparar o jantar" e pede só a chave da cozinha, a resposta é sim. E, se o dono disser não, o jantar pode ser servido no jardim (degradação graciosa).**

**Exemplo concreto (modelo):** **um app de entrega abre o mapa com a localização aproximada e só pede a precisa quando o usuário toca "usar minha posição exata"; se negar, oferece digitar o endereço. Descrição conceitual; não executada em dispositivo.**`,
  code: [
    { title: 'Pedido just-in-time com degradação (Kotlin, conceitual)', lang: 'kotlin', code: R`val pedir = registerForActivityResult(ActivityResultContracts.RequestPermission()) { concedida ->
    if (concedida) abrirScanner() else mostrarEntradaManual()   // alternativa sem a permissão
}
fun aoTocarEscanear() = when {
    temPermissao(CAMERA) -> abrirScanner()
    deveExplicar(CAMERA) -> mostrarExplicacao { pedir.launch(CAMERA) }
    else -> pedir.launch(CAMERA)
}`, notes: [{ l: 2, t: 'O "não" é um caminho previsto.' }, { l: 6, t: 'Explica antes de pedir de novo.' }] },
    { title: 'Justificativa no Info.plist (conceitual)', lang: 'xml', code: R`<key>NSCameraUsageDescription</key>
<string>Usamos a câmera para ler o QR code da sua mesa.</string>`, notes: [{ l: 2, t: 'Texto específico: vago leva à rejeição.' }] }
  ],
  bestPractices: ['Peça quando a funcionalidade for usada e explique o benefício antes.', 'Peça o menor privilégio possível (aproximada, ao usar, seletor).', 'Trate negado, concedido parcialmente e negado permanentemente.', 'Ofereça alternativa sem a permissão e atalho para as configurações.', 'Escreva justificativas específicas no iOS.', 'Alinhe a declaração das lojas com o uso real, inclusive dos SDKs.', 'Teste em Android e iOS: o comportamento difere.'],
  mistakes: ['Pedir todas as permissões na abertura.', 'Bloquear o app inteiro por uma permissão opcional.', 'Reabrir o diálogo em loop.', 'Texto de justificativa vago ou genérico.', 'Pedir permissão em segundo plano sem necessidade.', 'Ignorar a revogação com o app aberto.', 'Esquecer a coleta feita por SDKs de terceiros.'],
  market: R`**Permissões e privacidade geram reprovações em loja e perda de instalações;** **projetar o pedido just-in-time e o "não" gracioso** **é prática de produto que desenvolvedores seniores levam a sério.**`,
  summary: R`Permissões móveis são consentimentos em tempo de execução que o usuário pode revogar. No Android, declaram-se no manifesto e pedem-se em tempo de execução (com opções "somente desta vez", localização aproximada e permissão separada em segundo plano; POST_NOTIFICATIONS no Android 13+); no iOS exige-se texto de justificativa no Info.plist e o diálogo aparece uma vez. O estado de uma permissão tem cinco casos (desconhecido, concedida, parcial, negada e negada permanentemente), todos tratáveis com alternativas e atalho às configurações. Aplicam-se menor privilégio, pedido no contexto e declarações coerentes às lojas e à LGPD. Nada foi executado em dispositivo.`,
  refs: [REF.androidPerms, REF.androidPermsBP, REF.iosPrivacy, REF.playPolicy, REF.appStoreGuidelines],
  cards: [
    { q: 'Quando pedir uma permissão?', a: 'No momento em que a funcionalidade é usada, explicando o benefício antes (just-in-time).' },
    { q: 'O que fazer quando a permissão é negada permanentemente?', a: 'Oferecer alternativa e um atalho para as configurações do sistema.' },
    { q: 'Qual a exigência do iOS para permissões?', a: 'Texto de justificativa no Info.plist; o diálogo aparece uma única vez por recurso.' },
    { q: 'O que significa menor privilégio?', a: 'Pedir só o necessário: localização aproximada, "ao usar" e seletores em vez de acesso total.' }
  ]
},
{
  id: 'mf-05', moduleId: 'm2', order: 5, minutes: 100, tags: ['offline-first', 'sincronização', 'outbox', 'idempotência', 'backoff', 'jitter', 'conflitos', 'SQLite'],
  title: 'Offline-first e sincronização: outbox, lotes, idempotência, conflitos e retentativas, medidos',
  objectives: ['Projetar um app em que o banco local é a fonte da verdade e a rede é uma otimização', 'Implementar o padrão outbox com envio em lote e chaves de idempotência', 'Comparar políticas de conflito (LWW, mesclagem por campo, versão otimista, CRDT) e suas perdas', 'Evitar a tempestade de retentativas com backoff exponencial e jitter'],
  intro: R`**Offline-first parte de uma premissa honesta: a rede móvel falha o tempo todo (túneis, elevadores, áreas sem sinal, modo avião).** **O app grava localmente, mostra o resultado imediatamente e sincroniza quando puder.** **Medido no laboratório (Node e SQLite reais, servidor HTTP local): 1.000 gravações em disco levam 3.904 ms em autocommit e 5 ms em uma transação; 2.000 operações enviadas uma a uma levam 42,3 s, e em lotes de 500, 93 ms.**`,
  theory: R`### Offline-first: o banco local é a fonte da verdade
**Em um app offline-first, a UI lê e escreve SOMENTE no banco local (SQLite/Room/Core Data/Realm/Drift); uma camada de sincronização reconcilia o banco local com o servidor em segundo plano.** **Benefícios:** **resposta imediata, funciona sem rede, resiliente a falhas, economiza bateria e dados.** **Custos:** **complexidade (conflitos, migração de esquema local, exclusões, versionamento da API) e consistência eventual.** **O guia oficial de arquitetura do Android recomenda esta abordagem (repositório como fonte única de verdade).**

### As quatro peças da sincronização
1. **Escrita local + outbox (caixa de saída):** **cada alteração do usuário grava o dado e uma linha na tabela §outbox§ na MESMA transação.** **A outbox guarda operação, payload e uma chave de idempotência.**
2. **Envio (push):** **um trabalhador (WorkManager no Android, BGTaskScheduler no iOS ou um laço com o app aberto) lê a outbox em ordem, envia em lote e marca como enviada.**
3. **Recebimento (pull):** **busca incremental desde o último cursor (§updated_since§, ETag, token de sincronização), aplica no banco local, trata exclusões (*tombstones*).**
4. **Reconciliação:** **política para conflitos (abaixo).**

### Custo de gravar (medido)
**1.000 inserções em um SQLite em disco com §synchronous=full§:** **autocommit (cada §insert§ é uma transação com fsync): 3.904 ms; as mesmas 1.000 em uma transação: 5 ms (≈ 781 vezes mais rápido).** **Em um celular o armazenamento é outro, mas o princípio vale: agrupe gravações em transações, e use §WAL§ (journal write-ahead) quando a leitura concorrente importa.** **Não medido em dispositivo.**

### Enviar em lote (medido)
**Servidor HTTP local com 20 ms de latência por requisição; 2.000 operações na outbox:**
| Tamanho do lote | Requisições | Tempo |
|---|---|---|
| **1** | **2.000** | **42.348 ms** |
| **50** | **40** | **852 ms** |
| **500** | **4** | **93 ms** |
**A latência por requisição domina: lotes reduzem o número de idas e voltas (e o gasto de rádio e bateria).** **Limite os lotes pelo tamanho de payload e pelo que o servidor aceita; retorne resultado por item (sucesso parcial).**

### Idempotência: reenviar sem duplicar
**Se a resposta se perde, o cliente não sabe se o servidor aplicou o lote: ele reenvia.** **Sem proteção, o pagamento é cobrado duas vezes.** **Medido (lógica): lote de 100 pagamentos aplicado, resposta perdida, mesmo lote reenviado: SEM chave de idempotência, 200 aplicados; COM chave, 100.** **Solução: o cliente gera uma chave única por operação (UUID/ULID) na criação (§Idempotency-Key§: rascunho da IETF); o servidor guarda as chaves já processadas por um período e devolve o resultado original.** **Operações naturalmente idempotentes (PUT com o estado completo) são mais simples que as incrementais (§+1§).**

### Conflitos: quatro políticas (modelo, 1.000 registros, dois clientes)
| Política | Edições descartadas | Observação |
|---|---|---|
| **LWW (*last write wins*) por registro** | **1.000 de 2.000** | **uma edição inteira some em todo conflito** |
| **LWW com carimbo do cliente, relógio de B 5 s atrasado** | **a edição mais recente perdeu em 1.000 de 1.000 (neste cenário)** | **relógios de celular erram: nunca use o horário do cliente para ordenar** |
| **Mesclagem por campo** | **328 de 2.000 (só quando o mesmo campo é editado)** | **bom quando os campos são independentes** |
| **Versão otimista (§If-Match§/ETag → 409)** | **0 silenciosas; 1.000 devolvidas ao cliente** | **exige UI/regra para resolver** |
**Os números vêm de um modelo determinístico (semente fixa), não de um sistema real: ilustram a lógica de cada política.** **CRDTs (contadores, conjuntos, registros por campo com relógio lógico, texto colaborativo) garantem convergência sem coordenação, ao custo de metadados e de modelagem (crdt.tech); servidores com *vector clocks* e *hybrid logical clocks* são alternativas a LWW com relógio de parede.** **Escolha por tipo de dado: contadores e conjuntos → CRDT; entidades editadas por um dono → LWW por campo; transações financeiras → rejeitar conflitos (versão) e reconciliar no servidor.**

### Retentativas: backoff, jitter e a tempestade (simulação)
**Se 1.000 clientes perdem o servidor por 10 s e depois o servidor aceita 200 req/s (simulação discreta em passos de 1 s):**
| Estratégia | Pedidos totais | Pico depois da volta | Todos atendidos |
|---|---|---|---|
| **fixa a cada 1 s** | **13.000** | **1.000 req/s** | **14 s** |
| **exponencial (1, 2, 4... 60 s) sem jitter** | **6.400** | **1.000 req/s (ondas sincronizadas)** | **> 120 s** |
| **exponencial com jitter total** | **5.236** | **159 req/s** | **41 s** |
**O backoff sem jitter faz todos os clientes tentarem nos mesmos instantes (ondas de 1.000 pedidos); o jitter espalha as tentativas: menos pedidos, sem picos e recuperação mais rápida que o backoff puro.** **A fixa de 1 s parece rápida porque o cenário é simples (14 s), mas aplica 13.000 pedidos, sobrecarregando um servidor que se recupera: em sistemas reais com mais clientes, é o que derruba serviços de novo (AWS Builders' Library).** **Regras: backoff exponencial com jitter e teto, número máximo de tentativas, respeitar §Retry-After§, distinguir erros retentáveis (5xx, timeout) de definitivos (4xx), e circuit breaker (C8.7).**

### Quando sincronizar (mobile)
**Ao abrir o app e ao voltar ao primeiro plano; quando a conectividade volta (mas não confie em "tem rede": use tentativas, pois portais cativos e redes sem internet mentem); periodicamente com trabalho em segundo plano (WorkManager: restrições de rede e bateria, retentativa com backoff; iOS: BGTaskScheduler, sem hora garantida); por push silencioso como gatilho (não como transporte).** **Mostre o estado ao usuário: "pendente", "sincronizado", "erro, tentando de novo".**

### Outros cuidados
- **Migrações do banco local (versões do app com esquemas diferentes); versionar o protocolo de sincronização.**
- **Exclusões: *soft delete* (tombstone) com expurgo posterior.**
- **IDs gerados no cliente (UUID/ULID) para criar offline sem esperar o servidor.**
- **Limite de armazenamento local e limpeza.**
- **Segurança: banco criptografado quando necessário (SQLCipher/Keychain/Keystore: C7), tokens no armazenamento seguro, sessão expirada offline.**
- **Testes: simular rede ruim (latência, perda, duplicação, reordenação) e relógio errado.**

### Executado e não executado
**Executado:** **gravação local em SQLite (autocommit x transação), outbox em lote contra servidor HTTP local, simulação de conflitos e de retentativas, deduplicação por chave.** **Não executado:** **rede móvel real, WorkManager/BGTaskScheduler, Room/Core Data, CRDTs, servidores de sincronização reais, banco criptografado.**`,
  concepts: [
    { term: 'Offline-first', def: 'Arquitetura em que o banco local é a fonte da verdade e a rede é usada para sincronizar.' },
    { term: 'Outbox', def: 'Tabela local de operações pendentes de envio, gravada na mesma transação do dado.' },
    { term: 'Chave de idempotência', def: 'Identificador único da operação que permite ao servidor ignorar reenvios.' },
    { term: 'Last-write-wins', def: 'Política de conflito em que a última gravação sobrescreve as anteriores.' },
    { term: 'CRDT', def: 'Estrutura de dados replicada que converge sem coordenação central.' },
    { term: 'Backoff exponencial', def: 'Aumento progressivo do intervalo entre tentativas após cada falha.' },
    { term: 'Jitter', def: 'Aleatoriedade adicionada ao intervalo de retentativa para evitar sincronização entre clientes.' },
    { term: 'Tombstone', def: 'Marca de exclusão mantida para propagar a remoção na sincronização.' }
  ],
  examples: R`**Analogia:** **o caderno de pedidos do garçom.** **Ele anota tudo no caderno (banco local), entrega a comanda à cozinha quando passa (sincronização) e, se a cozinha não ouvir, repete o pedido; por isso cada comanda tem número (chave de idempotência) para que o prato não saia duas vezes. Se dois garçons alteram a mesma mesa, a regra da casa (política de conflito) decide.**

**Exemplo concreto (executado):** **2.000 operações da outbox: 42.348 ms em lote de 1 (2.000 requisições) e 93 ms em lote de 500 (4 requisições); o reenvio de 100 pagamentos aplicou 200 sem chave e 100 com chave.**`,
  code: [
    { title: 'Outbox na mesma transação (offline.mjs)', lang: 'javascript', code: R`db.exec('begin');
ins.run('nota', JSON.stringify(nota));                       // dado local
outbox.run('op-' + uuid, 'nota.criar', JSON.stringify(nota)); // intenção de envio, com chave de idempotência
db.exec('commit');                                             // ou ambos ou nenhum`, notes: [{ l: 1, t: 'Atomicidade: nunca dado sem outbox.' }, { l: 3, t: 'A chave nasce no cliente.' }] },
    { title: 'Backoff exponencial com jitter total', lang: 'javascript', code: R`const espera = (tentativa) => Math.random() * Math.min(60, 2 ** (tentativa - 1)) + 1;   // segundos
// tentativa 1: 1–2 s; 2: 1–3 s; 3: 1–5 s; ...; teto: 1–61 s`, notes: [{ l: 1, t: 'O sorteio dispersa os clientes no tempo.' }] }
  ],
  bestPractices: ['Faça a UI ler e escrever só no banco local.', 'Grave dado e outbox na mesma transação e agrupe gravações.', 'Envie em lotes e trate sucesso parcial por item.', 'Gere chaves de idempotência no cliente e deduplique no servidor.', 'Nunca ordene por relógio do cliente; use versões, relógios lógicos ou a ordem do servidor.', 'Use backoff exponencial com jitter e teto, e respeite Retry-After.', 'Mostre o estado de sincronização e teste com rede ruim.'],
  mistakes: ['Gravar linha a linha sem transação.', 'Confiar em "tem conexão" para decidir enviar.', 'Retentar sem chave de idempotência (cobrança duplicada).', 'LWW com carimbo do relógio do celular.', 'Retentativa fixa e agressiva.', 'Esquecer exclusões (tombstones) e migrações do banco local.', 'Usar push como transporte confiável.'],
  market: R`**Offline-first e sincronização são temas de entrevistas sênior de mobile;** **citar outbox, idempotência, lotes e jitter com números** **demonstra experiência com redes reais.**`,
  summary: R`Em um app offline-first o banco local é a fonte da verdade e a sincronização roda em segundo plano com outbox gravada na mesma transação, envio em lote, recebimento incremental e política de conflitos. Medido: 1.000 gravações em SQLite em disco levam 3.904 ms em autocommit e 5 ms em uma transação; 2.000 operações com 20 ms de latência levam 42.348 ms em lote de 1, 852 ms em lote de 50 e 93 ms em lote de 500; reenviar 100 pagamentos aplica 200 sem chave de idempotência e 100 com. Modelos: LWW descarta 1.000 de 2.000 edições, mesclagem por campo 328, versão otimista devolve 409 sem perda silenciosa; na simulação de retentativas, o backoff sem jitter cria ondas de 1.000 req/s e o jitter reduz o pico a 159. Rede e dispositivos reais não foram usados.`,
  refs: [REF.offlineFirst, REF.workManager, REF.idempotencyKey, REF.awsBackoff, REF.crdt, REF.sqlite, REF.nodeSqlite],
  cards: [
    { q: 'O que é o padrão outbox?', a: 'Gravar o dado e a operação pendente na mesma transação local e enviá-la depois, com chave de idempotência.' },
    { q: 'Por que usar jitter no backoff?', a: 'Sem ele os clientes tentam em ondas sincronizadas (1.000 req/s no modelo); com jitter o pico caiu para 159 req/s.' },
    { q: 'Por que não ordenar conflitos pelo relógio do cliente?', a: 'Relógios de celular erram; o LWW com relógio atrasado descarta a edição mais recente.' },
    { q: 'Quanto os lotes reduziram o tempo da sincronização?', a: 'De 42.348 ms (lote 1) para 852 ms (50) e 93 ms (500) para 2.000 operações com 20 ms de latência.' }
  ]
},
{
  id: 'mf-06', moduleId: 'm2', order: 6, minutes: 80, tags: ['arquitetura mobile', 'modularização', 'camadas', 'UDF', 'feature flags', 'releases', 'observabilidade', 'compatibilidade'],
  title: 'Arquitetura mobile em escala: camadas, modularização, fluxo unidirecional, releases em etapas e compatibilidade entre versões',
  objectives: ['Organizar um app em camadas (UI, domínio, dados) com dependências em uma só direção', 'Modularizar por feature e entender o custo de build e o ganho de propriedade', 'Planejar lançamentos em etapas, feature flags, configuração remota e compatibilidade com versões antigas', 'Definir observabilidade e orçamentos de qualidade (crashes, ANR, partida, tamanho)'],
  intro: R`**Um app com 5 telas e um app com 500 diferem em quem trabalha nele, em quanto demora compilar e em como se lança uma correção: no celular, uma versão ruim fica instalada por semanas e a API do servidor precisa atender versões antigas.** **Esta aula reúne as práticas de arquitetura de apps grandes (guia oficial do Android, padrões de modularização) e as aplica em um verificador de regras de dependência nos exercícios; sem medição em dispositivo.**`,
  theory: R`### Camadas e a regra de dependência
**A arquitetura recomendada pelo guia oficial do Android (que também descreve bem iOS e multiplataforma):**
1. **Camada de UI:** **telas e componentes (Compose/SwiftUI/Flutter/React) que exibem um estado e enviam eventos; sem regras de negócio.**
2. **Camada de domínio (opcional):** **casos de uso e regras de negócio em código puro, sem dependência de framework (fácil de testar e compartilhar com KMP).**
3. **Camada de dados:** **repositórios (fonte única de verdade) que combinam fontes locais (banco) e remotas (API), com mapeamento de modelos.**
**Regra de dependência: UI → domínio → dados (interfaces); nunca o inverso; a UI não conhece a API nem o banco.** **Benefícios: testes unitários rápidos, trocas de infraestrutura e leitura mais simples.**

### Fluxo unidirecional de dados (UDF)
**O estado desce e os eventos sobem:** **o §ViewModel§/§Bloc§/§store§ mantém um *estado de UI imutável*; a UI é uma função desse estado; ações do usuário viram eventos que produzem um novo estado.** **Vantagens:** **previsibilidade, depuração (reproduzir uma sequência de eventos), testes sem UI.** **Variantes: MVVM com §StateFlow§, MVI (reducers), Redux/Zustand, Bloc/Cubit, Riverpod (as aulas de cada plataforma detalham).**

### Modularização
**Dividir o app em módulos Gradle/targets SwiftPM/pacotes (Dart/Melos):**
- **por camada (§:data§, §:domain§, §:ui§) e/ou por feature (§:feature:checkout§, §:feature:perfil§), mais módulos de núcleo (§:core:network§, §:core:design§, §:core:testing§).**
- **Ganhos:** **compilação incremental e paralela (cada módulo recompila só se mudou), fronteiras explícitas, propriedade por equipe, reuso, carregamento sob demanda (dynamic feature delivery).** **Custos:** **configuração, gestão de dependências entre módulos, mais cerimônia para pequenas equipes.** **Regra: modularize quando a dor aparecer (tempo de build, conflitos entre equipes), não antes.**
- **Regras de dependência entre módulos (como em C9.2/04): feature não depende de feature; feature depende de core e de contratos (API) de outros módulos; sem ciclos.** **Ferramentas verificam isso (Gradle, Konsist, ArchUnit para JVM; lints em Dart): os exercícios modelam o verificador.**

### Injeção de dependências
**Construtor em vez de globais; contêineres (Hilt/Koin no Android, Swinject/Factory no iOS, get_it/Riverpod no Flutter, módulos/Context no RN) apenas para ligar a composição.** **Em testes, substitua dependências por fakes.**

### Dados, rede e tempo de vida
**Repositórios expõem fluxos (§Flow§/streams) observáveis; cache e persistência por trás; erros como tipos (§Result§), nunca como strings.** **Cancelamento acompanha a tela (escopos de corrotina/§Task§).** **Paginação e listas virtualizadas.** **Autenticação com renovação de token e armazenamento seguro (C4/C7).**

### Lançamento: versões antigas continuam vivas
**Em mobile você não controla a atualização do usuário: dezenas de versões do app existem ao mesmo tempo.** **Consequências para o backend e para o processo:**
- **Compatibilidade de API:** **evoluções aditivas, versionamento, tolerância a campos novos/ausentes, desativação planejada de versões (C4).**
- **Atualização forçada:** **mecanismo para exigir a versão mínima (por configuração remota) em caso de falha crítica ou de segurança.**
- **Lançamento em etapas (*staged rollout*):** **liberar para 1%, 5%, 20%, 100% observando crashes e métricas; as duas lojas oferecem isso (Play: percentual; App Store: liberação em fases de 7 dias).**
- **Feature flags e configuração remota:** **desacoplar *deploy* de *release*: ligar/desligar funcionalidades sem nova versão, testes A/B, *kill switch* para recursos que quebram.**
- **Trens de release:** **calendário fixo (por exemplo, a cada 2 semanas) com ramo de estabilização; correções críticas fora do trem (*hotfix*).**
- **OTA (React Native/Expo, Shorebird no Flutter) para correções de JavaScript/Dart dentro das regras das lojas.**
- **Revisão das lojas (horas a dias): inclua esse prazo no planejamento.**

### Observabilidade e orçamentos
**Métricas centrais (documentadas pelas plataformas): taxa de *crash-free sessions/users*, ANR (aplicativo não responde, Android), tempo de partida (frio/morno), tempo até a primeira tela útil, uso de memória, consumo de bateria, tamanho de download/instalação, taxa de erro de rede, adoção por versão.** **Ferramentas: Firebase Crashlytics, Sentry, Play Console/Android vitals, Xcode Organizer/MetricKit, OpenTelemetry (C4).** **Orçamentos (*budgets*) viram critérios de release: por exemplo, não liberar se o *crash-free* cair abaixo do limite acordado (números definidos por produto; não medidos aqui).** **Logs com cuidado com dados pessoais (LGPD).**

### Qualidade e testes
**Pirâmide: muitos testes unitários (domínio, ViewModels, repositórios com fakes), alguns de integração (banco, API simulada), poucos de UI/instrumentados (emulador/dispositivo) e *screenshot tests*.** **CI com cache de dependências, build incremental e testes em paralelo (C6.2).** **Análise estática (detekt/ktlint, SwiftLint, dart analyze/lints) como porta de qualidade.**

### Decisões de escala
**Monorepo (Gradle composite, Melos, Nx/Turborepo) versus repositórios por app: monorepo facilita refatorações e versões únicas, exige ferramentas e CI robustos.** **Design system compartilhado.** **Internacionalização e acessibilidade como requisitos de módulos.** **Segurança: ofuscação (R8/ProGuard), *certificate pinning* com cuidado, detecção de root é parcial, segredos nunca no app (C7).**

### Executado e não executado
**Executado:** **nada em dispositivo; a regra de dependência entre módulos é modelada nos desafios.** **Não executado: builds modulares, Crashlytics, rollout em etapas, métricas em dispositivos.**`,
  concepts: [
    { term: 'Regra de dependência', def: 'Restrição de que as camadas dependam apenas das mais internas, nunca o contrário.' },
    { term: 'Fluxo unidirecional de dados', def: 'Padrão em que o estado desce para a UI e os eventos sobem ao produtor do estado.' },
    { term: 'Modularização', def: 'Divisão do app em módulos com fronteiras e dependências explícitas.' },
    { term: 'Staged rollout', def: 'Liberação gradual de uma versão para percentuais crescentes de usuários.' },
    { term: 'Feature flag', def: 'Chave de configuração remota que liga ou desliga uma funcionalidade sem nova versão.' },
    { term: 'Atualização forçada', def: 'Mecanismo que exige uma versão mínima do app para continuar usando.' },
    { term: 'Crash-free users', def: 'Proporção de usuários que não sofreram falhas fatais em um período.' },
    { term: 'ANR', def: 'Evento Android em que o app deixa de responder por tempo excessivo.' }
  ],
  examples: R`**Analogia:** **a rede de lojas de uma cidade.** **Cada loja (módulo) tem seu gerente e estoque; a central (core) fornece padrões; ninguém abre a porta dos fundos de outra loja (dependência entre features). Uma nova coleção chega a poucas lojas primeiro (rollout em etapas) e, se vender mal, volta à central sem afetar o resto (feature flag).**

**Exemplo concreto (modelo):** **app com módulos §:feature:checkout§, §:feature:perfil§, §:core:network§, §:core:design§: o verificador reprova um import de §:feature:perfil§ em §:feature:checkout§ e um ciclo §:core:network§ → §:core:design§ → §:core:network§. (Modelado nos exercícios; sem build real.)**`,
  code: [
    { title: 'Estado imutável e eventos (UDF, Kotlin conceitual)', lang: 'kotlin', code: R`data class ListaUi(val carregando: Boolean = true, val itens: List<Item> = emptyList(), val erro: String? = null)
sealed interface Evento { data object Atualizar : Evento; data class Excluir(val id: String) : Evento }
class ListaViewModel(private val repo: ItensRepo) : ViewModel() {
    private val _ui = MutableStateFlow(ListaUi()); val ui: StateFlow<ListaUi> = _ui
    fun on(e: Evento) = when (e) { Evento.Atualizar -> carregar(); is Evento.Excluir -> excluir(e.id) }
}`, notes: [{ l: 1, t: 'Um único estado de UI imutável.' }, { l: 5, t: 'Toda mudança passa por eventos.' }] },
    { title: 'Flag remota com valor padrão seguro', lang: 'kotlin', code: R`val novoCheckout = remoteConfig.getBoolean("novo_checkout", default = false)
if (novoCheckout) CheckoutV2() else CheckoutV1()    // kill switch: desligar sem nova versão`, notes: [{ l: 1, t: 'O padrão é o caminho antigo e seguro.' }] }
  ],
  bestPractices: ['Mantenha UI, domínio e dados separados com dependências em uma direção.', 'Use estado imutável e fluxo unidirecional.', 'Modularize quando o build ou as equipes pedirem, com regras de dependência verificadas.', 'Desacople deploy de release com feature flags e configuração remota.', 'Libere em etapas e acompanhe crash-free, ANR e partida.', 'Projete a API para tolerar versões antigas e tenha atualização forçada.', 'Defina orçamentos de qualidade como critérios de release.'],
  mistakes: ['Regras de negócio dentro de telas.', 'Modularizar cedo demais ou sem regras de dependência.', 'Ciclos entre módulos.', 'Lançar para 100% de uma vez.', 'Quebrar a compatibilidade da API sem atualização forçada.', 'Flags sem dono nem prazo de remoção.', 'Não monitorar crashes por versão.'],
  market: R`**Arquitetura em escala (camadas, modularização, rollout e compatibilidade)** **diferencia desenvolvedores mobile plenos de seniores em entrevistas;** **citar os custos da modularização mostra experiência.**`,
  summary: R`Apps grandes se organizam em UI, domínio e dados com dependência em uma direção, estado imutável e fluxo unidirecional, injeção por construtor e repositórios como fonte única de verdade. A modularização por camada e feature melhora o build e a propriedade, com custo de configuração e regras de dependência sem ciclos. Como várias versões do app coexistem, planejam-se APIs compatíveis, atualização forçada, lançamento em etapas, feature flags, trens de release e OTA onde permitido, com observabilidade (crash-free, ANR, partida, tamanho) e orçamentos como critérios. Nada foi executado em dispositivo; a regra de dependência é modelada nos exercícios.`,
  refs: [REF.androidArch, REF.androidModular, REF.offlineFirst, REF.reactNative, REF.flutter],
  cards: [
    { q: 'Qual a regra de dependência entre camadas?', a: 'UI depende do domínio e este dos dados por interfaces; nunca o inverso.' },
    { q: 'Por que o mobile exige compatibilidade com versões antigas?', a: 'O usuário controla a atualização: várias versões do app coexistem por semanas ou meses.' },
    { q: 'Para que servem feature flags remotas?', a: 'Desacoplar deploy de release, fazer testes A/B e desligar uma funcionalidade sem nova versão.' },
    { q: 'Quando modularizar?', a: 'Quando o tempo de build ou os conflitos entre equipes justificarem, não antes.' }
  ]
}
];
