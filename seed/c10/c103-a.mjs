// C10.3 — Kotlin e Android. Aulas ka-01 a ka-11. Medições: Kotlin 2.3.20 / AGP 9.0.1 / Compose BOM 2025.12 (Robolectric na JVM) e C9.3 (Kotlin 2.4.21). Sem emulador.
const R = String.raw;
export const REF = {
  kotlinDocs: { title: 'Kotlin — Documentation', url: 'https://kotlinlang.org/docs/home.html', kind: 'doc' },
  kotlinNull: { title: 'Kotlin — Null safety', url: 'https://kotlinlang.org/docs/null-safety.html', kind: 'doc' },
  kotlinClasses: { title: 'Kotlin — Classes', url: 'https://kotlinlang.org/docs/classes.html', kind: 'doc' },
  kotlinSealed: { title: 'Kotlin — Sealed classes and interfaces', url: 'https://kotlinlang.org/docs/sealed-classes.html', kind: 'doc' },
  coroutines: { title: 'Kotlin — Coroutines guide', url: 'https://kotlinlang.org/docs/coroutines-guide.html', kind: 'guia' },
  flow: { title: 'Kotlin — Asynchronous Flow', url: 'https://kotlinlang.org/docs/flow.html', kind: 'doc' },
  androidDocs: { title: 'Android Developers — Documentação', url: 'https://developer.android.com/docs', kind: 'doc' },
  activityLifecycle: { title: 'Android — Activity lifecycle', url: 'https://developer.android.com/guide/components/activities/activity-lifecycle', kind: 'doc' },
  compose: { title: 'Jetpack Compose — Documentação', url: 'https://developer.android.com/develop/ui/compose', kind: 'guia' },
  composeState: { title: 'Jetpack Compose — State and Jetpack Compose', url: 'https://developer.android.com/develop/ui/compose/state', kind: 'guia' },
  composeTesting: { title: 'Jetpack Compose — Testing', url: 'https://developer.android.com/develop/ui/compose/testing', kind: 'guia' },
  viewModel: { title: 'Android — ViewModel overview', url: 'https://developer.android.com/topic/libraries/architecture/viewmodel', kind: 'guia' },
  stateHolders: { title: 'Android — State holders and UI state', url: 'https://developer.android.com/topic/architecture/ui-layer/stateholders', kind: 'guia' },
  room: { title: 'Android — Room', url: 'https://developer.android.com/training/data-storage/room', kind: 'guia' },
  dataStore: { title: 'Android — DataStore', url: 'https://developer.android.com/topic/libraries/architecture/datastore', kind: 'guia' },
  arch: { title: 'Android — Guide to app architecture', url: 'https://developer.android.com/topic/architecture', kind: 'guia' },
  hilt: { title: 'Android — Dependency injection with Hilt', url: 'https://developer.android.com/training/dependency-injection/hilt-android', kind: 'guia' },
  modular: { title: 'Android — Guide to Android app modularization', url: 'https://developer.android.com/topic/modularization', kind: 'guia' },
  perf: { title: 'Android — App performance', url: 'https://developer.android.com/topic/performance', kind: 'guia' },
  r8: { title: 'Android — Shrink, obfuscate, and optimize your app (R8)', url: 'https://developer.android.com/build/shrink-code', kind: 'guia' },
  robolectric: { title: 'Robolectric', url: 'https://robolectric.org/', kind: 'doc' },
  ksp: { title: 'Kotlin — KSP', url: 'https://kotlinlang.org/docs/ksp-overview.html', kind: 'doc' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'ka-01', moduleId: 'm1', order: 1, minutes: 75, tags: ['Kotlin', 'val', 'var', 'tipos', 'funções', 'extensões', 'Sequence', 'inferência'],
  title: 'Kotlin: sintaxe e tipos para Android (valores medidos na C9.3, Kotlin 2.4.21)',
  objectives: ['Escrever Kotlin idiomático com val/var, funções, lambdas, extensões e coleções', 'Escolher entre List e Sequence pelo custo medido', 'Entender o que o compilador gera (classes finais, getters) e as consequências no Android', 'Conhecer o que muda no Android: AGP 9 e o Kotlin embutido'],
  intro: R`**Kotlin é a linguagem preferida do Android desde 2019.** **A linguagem foi estudada e MEDIDA na C9.3 (Kotlin 2.4.21, JVM): uma cadeia de coleções com 10 milhões de elementos estourou o heap com §List§ e respondeu com §Sequence§; com 2 milhões, 1.027,6 ms contra 0,203 ms; e as classes são finais por padrão. Esta aula não repete esses experimentos: aplica-os ao Android, onde um achado novo apareceu na construção do laboratório: **com o AGP 9 o plugin §org.jetbrains.kotlin.android§ é REJEITADO** ("no longer required for Kotlin support since AGP 9.0").**`,
  theory: R`### Sintaxe essencial (revisão do que a C9.3 mediu)
**§val§ (somente leitura) e §var§; tipos inferidos; funções de expressão única (§fun dobro(x: Int) = x * 2§); parâmetros nomeados e padrão; *lambdas* (§{ x -> x * 2 }§ e §it§); funções de extensão; *string templates* (§"Cliques: $n"§); §when§ como expressão; desestruturação; §object§/§companion object§.** **Detalhes e medições: C9.3/1 (null safety, tipos de plataforma, data class, sealed, extensões, delegação §by lazy§).**

### Coleções: List x Sequence (medido na C9.3)
| Cenário | List | Sequence |
|---|---|---|
| **10.000.000 elementos (heap de 247 MB)** | **§OutOfMemoryError§** | **§[4, 16, 36]§** |
| **2.000.000 elementos** | **1.027,6 ms** | **0,203 ms** |
**No Android o heap por app é limitado (dezenas a centenas de MB conforme o aparelho) e o coletor interrompe a interface: alocar listas intermediárias grandes em cadeias de §map/filter§ causa picos de memória e quadros perdidos. Use §Sequence§ para cadeias longas sobre muitos dados; para listas pequenas (a maioria das telas) §List§ é mais simples.**

### Classes finais por padrão e o Android
**Classes e métodos Kotlin são §final§ por padrão (medido: §true§ na C9.3).** **No Android isso interessa a: (1) ferramentas que geram *proxies* ou subclasses (Mockito em classes finais exige o mock-maker inline; frameworks de DI como o Hilt trabalham por geração de código em compilação, sem proxies); (2) a otimização do R8, que se beneficia de classes finais; (3) o plugin §allopen§ não é necessário em apps Android comuns.**

### Interoperabilidade com Java no Android
**O SDK do Android é escrito em Java: os valores que ele devolve são *tipos de plataforma* (§String!§) — a C9.3 mediu que atribuir um §null§ de uma API Java a um §String§ não nulo lança §NullPointerException§ NA ATRIBUIÇÃO.** **Exemplos reais: §Intent.getStringExtra()§, §Bundle.getString()§, §findViewById§: declare o tipo anulável (§String?§) na fronteira com as APIs do framework e use as anotações §@Nullable§/§@NonNull§ do AndroidX (o Kotlin as respeita).**

### Build: AGP 9 e Kotlin (executado)
**No laboratório (AGP 9.0.1, Gradle 9.1.0, Kotlin 2.3.20): o plugin §org.jetbrains.kotlin.android§ foi REJEITADO: "The 'org.jetbrains.kotlin.android' plugin is no longer required for Kotlin support since AGP 9.0. Solution: Remove the plugin from this project's build file."** **Remover o plugin e o bloco §kotlin { compilerOptions }§ resolveu; o plugin do Compose (§org.jetbrains.kotlin.plugin.compose§) e o KSP continuam separados. Lição: versões de AGP, Gradle e Kotlin andam juntas; leia as notas de versão antes de atualizar.** **Primeira compilação: ≈ 2 min 15 s (download de dependências); depois, §assembleDebug§ em 24 s.**

### Kotlin Multiplatform e outras opções (visão)
**Kotlin Multiplatform compartilha lógica com iOS (C10.5); Compose Multiplatform compartilha UI; coroutines e Flow (aula 7) funcionam em todas as plataformas.** **Não executados aqui.**

### Estilo e ferramentas
**§ktlint§/§detekt§ para estilo e análise; o *Android Lint* (§gradle lint§) e as inspeções do Android Studio verificam problemas específicos de Android (não executados).** **Convenções oficiais: kotlinlang.org/docs/coding-conventions.**

### Boas práticas
- **val e dados imutáveis; funções pequenas; extensões para clareza.**
- **Sequence para cadeias longas; List para o resto.**
- **Tipos anuláveis explícitos na fronteira com APIs Java do framework.**
- **Versões de AGP, Gradle e Kotlin atualizadas em conjunto.**
- **Estilo e análise estática no CI.**

### Executado e não executado
**Executado:** **build com AGP 9.0.1 e Kotlin 2.3.20 (plugin rejeitado e corrigido); os números de List x Sequence e de classes finais são da C9.3 (Kotlin 2.4.21).** **Não executado:** **ktlint/detekt, Android Lint, Kotlin Multiplatform.**`,
  concepts: [
    { term: 'val / var', def: 'Declarações de variável somente leitura e mutável em Kotlin.' },
    { term: 'Sequence', def: 'Coleção preguiçosa que evita listas intermediárias em cadeias de operações.' },
    { term: 'Função de extensão', def: 'Função que adiciona um método a um tipo existente sem herdar dele.' },
    { term: 'Tipo de plataforma', def: 'Tipo vindo de Java cuja nulidade o compilador Kotlin não conhece.' },
    { term: 'AGP', def: 'Android Gradle Plugin, que compila e empacota apps Android.' },
    { term: 'KSP', def: 'Kotlin Symbol Processing, processador de símbolos usado por Room e Hilt.' },
    { term: 'Lambda', def: 'Função anônima passada como valor.' },
    { term: 'Kotlin embutido', def: 'Suporte a Kotlin integrado ao AGP 9, sem plugin separado.' }
  ],
  examples: R`**Analogia:** **a linha de produção com e sem esteira intermediária.** **Com List, cada etapa empilha todas as peças em uma bancada (memória); com Sequence, cada peça passa por todas as etapas antes de a próxima começar.**

**Exemplo concreto (executado):** **AGP 9.0.1 rejeitou o plugin kotlin.android; List de 2 milhões: 1.027,6 ms e Sequence: 0,203 ms (C9.3).**`,
  code: [{ title: 'build.gradle.kts do módulo com AGP 9 (sem o plugin kotlin.android)', lang: 'kotlin', code: R`plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")   // Compose continua separado
    id("com.google.devtools.ksp")
}`, notes: [{ l: 1, t: 'O Kotlin vem embutido no AGP 9.' }] }],
  bestPractices: ['Imutabilidade e funções pequenas.', 'Sequence para cadeias grandes.', 'Anuláveis explícitos na fronteira com APIs Java.', 'Atualize AGP, Gradle e Kotlin juntos.', 'Estilo e análise no CI.', 'Evite alocações em laços de UI.', 'Prefira extensões a utilitários estáticos.'],
  mistakes: ['Cadeias de List em dados grandes.', 'Tipos não nulos para APIs do framework.', 'Misturar versões de AGP/Gradle/Kotlin.', 'Aplicar o plugin kotlin.android no AGP 9.', 'Usar !! para calar o compilador.', 'Esquecer que classes são finais ao mockar.', 'Ignorar o heap limitado do Android.'],
  market: R`**Kotlin é o requisito número um de vagas Android;** **mostrar List x Sequence medido e a fronteira com APIs Java** **demonstra domínio além da sintaxe.**`,
  summary: R`Kotlin é a linguagem do Android; a C9.3 mediu List x Sequence (OOM com 10 milhões; 1.027,6 ms x 0,203 ms com 2 milhões) e classes finais por padrão, e o SDK do Android devolve tipos de plataforma que exigem anuláveis explícitos. No laboratório (AGP 9.0.1, Gradle 9.1.0, Kotlin 2.3.20), o plugin org.jetbrains.kotlin.android foi rejeitado por já vir embutido no AGP 9; o primeiro build levou ≈ 2 min 15 s e o assembleDebug 24 s. ktlint/detekt, Android Lint e Kotlin Multiplatform não foram executados.`,
  refs: [REF.kotlinDocs, REF.kotlinNull, REF.androidDocs],
  cards: [
    { q: 'Quando usar Sequence?', a: 'Em cadeias longas sobre muitos dados (2 milhões: 1.027,6 ms com List e 0,203 ms com Sequence).' },
    { q: 'O que mudou no AGP 9 sobre o plugin do Kotlin?', a: 'O plugin kotlin.android não é mais aceito: o Kotlin vem embutido.' },
    { q: 'Por que anular tipos da API do Android?', a: 'São tipos de plataforma do Java; atribuir null a um tipo não nulo lança NPE na atribuição.' },
    { q: 'O que o KSP faz?', a: 'Processa símbolos para gerar código, como em Room e Hilt.' }
  ]
}),
L({
  id: 'ka-02', moduleId: 'm1', order: 2, minutes: 70, tags: ['null safety', 'tipos anuláveis', 'safe call', 'elvis', 'platform types', 'smart cast', 'Android'],
  title: 'Null safety em Kotlin no Android: anuláveis, ?., ?:, smart cast e a fronteira com o framework',
  objectives: ['Usar tipos anuláveis, ?., ?:, !! e smart casts com segurança', 'Tratar valores do framework Android (Bundle, Intent, findViewById) como anuláveis', 'Evitar !! e lateinit mal usado', 'Modelar ausência com tipos (Result/sealed) em vez de null quando fizer sentido'],
  intro: R`**O Kotlin move os §NullPointerException§ para a compilação — exceto na fronteira com o Java. A C9.3 mediu: §val v: String = System.getenv("X")§ lançou NPE NA ATRIBUIÇÃO ("getenv(...) must not be null") e §String?§ com §?:§ tratou o §null§; §c?.length§ → §null§, com elvis → §-1§ e §c!!.length§ → NPE.** **No Android a mesma fronteira existe em todo o SDK.**`,
  theory: R`### Anuláveis e operadores (medido na C9.3)
**§String§ nunca é §null§; §String?§ pode. Operadores: §?.§ (chamada segura: devolve §null§), §?:§ (elvis: valor padrão), §!!§ (asserção: lança NPE), §as?§ (cast seguro), smart cast após §if (x != null)§ ou §x?.let { }§.** **O código §val n: Int = c.length§ com §c: String?§ NÃO compila ("Only safe (?.) or non-null asserted (!!.) calls are allowed").**

### A fronteira com o SDK do Android
**Valores do SDK são *tipos de plataforma*: §bundle.getString("id")§ devolve §String!§ (pode ser nulo); §intent.extras§, §getSystemService§ (retorna §Any?§), §findViewById§ (§T?§ nas versões atuais), §Context§ de callbacks.** **Regras: (1) declare §String?§ ao receber; (2) valide e converta para um tipo não nulo cedo (§val id = bundle.getString("id") ?: return§); (3) use o tipado §getSystemService(Context.BATTERY_SERVICE) as BatteryManager§ (como no canal do Flutter: C10.7/19) ou o §getSystemService<T>()§.** **As anotações do AndroidX (§@Nullable§/§@NonNull§) são respeitadas pelo Kotlin.**

### Armadilhas
- **§lateinit var§: promete inicializar antes do uso; falha com §UninitializedPropertyAccessException§ se não cumprir (fragmentos e injeção); prefira construtores e delegação §by lazy§ (calculada uma vez: medido na C9.3).**
- **§!!§ em código de produção: vira crash; prefira §?:§ com retorno antecipado, §requireNotNull§ (mensagem clara) ou §checkNotNull§.**
- **Genéricos e tipos anuláveis: §List<String?>§ x §List<String>?§.**
- **Serialização (JSON) pode produzir §null§ onde o tipo diz não nulo (bibliotecas por reflexão): valide.**
- **§Parcelable§/§Bundle§ do estado salvo após *process death* chegam anuláveis (aula 4).**

### Modelar ausência com tipos
**Quando "não existe" tem causas diferentes (não encontrado, sem rede, sem permissão), §null§ perde informação: use §sealed interface Resultado§ (como no laboratório: §Ok§/§Falha§) e §when§ exaustivo.** **Para opcionais simples, §null§ é idiomático.**

### Testando
**Teste os caminhos nulos (entrada ausente, cadeia segura, valores padrão) com JUnit; use §requireNotNull§ nos testes para falhar com mensagem clara; verifique as anotações com o Android Lint (não executado).**

### Boas práticas
- **Anuláveis explícitos na fronteira; converta cedo para não nulos.**
- **Evite !! e lateinit sem necessidade; prefira construtores e by lazy.**
- **Use sealed/Result quando a ausência tem causa.**
- **Valide dados externos (JSON, Intent, deep links).**
- **Teste os caminhos nulos.**

### Roteiro de revisão de nulidade
- **Onde o app recebe dados de fora (Intent, Bundle, deep link, JSON, SDK)? Cada ponto converte para tipos não nulos logo na entrada?**
- **Há §!!§ ou §lateinit§ que poderiam ser construtor, §by lazy§ ou §?:§?**
- **As mensagens de §requireNotNull§ explicam o dado inválido e o contexto (id da tela, nome do parâmetro)?**
- **Existem testes com entradas ausentes, vazias e malformadas, e o app mostra um estado de erro em vez de falhar?**
- **O estado salvo após a morte do processo é validado antes de ser usado (ele chega anulável e pode estar desatualizado)?**
- **A ausência com causa distinta (sem rede, sem permissão) usa um tipo selado em vez de null?**
- **Há código de teste que cobre o fluxo "app aberto por link com parâmetro inválido"?**

### Executado e não executado
**Executado (C9.3):** **NPE de tipo de plataforma, ?., ?:, !!, by lazy.** **Executado (C10.3):** **compilação do módulo com tipos anuláveis (Resultado sealed).** **Não executado:** **Android Lint de nulidade, processo morto real.**`,
  concepts: [
    { term: 'Chamada segura (?.)', def: 'Operador que devolve null se o receptor for nulo.' },
    { term: 'Elvis (?:)', def: 'Operador que fornece um valor alternativo quando a expressão é nula.' },
    { term: 'Smart cast', def: 'Conversão automática de tipo após uma verificação.' },
    { term: 'lateinit', def: 'Modificador que adia a inicialização de uma propriedade var não nula.' },
    { term: 'requireNotNull', def: 'Função que lança IllegalArgumentException com mensagem se o valor for nulo.' },
    { term: 'Tipo de plataforma', def: 'Tipo de uma API Java sem informação de nulidade.' },
    { term: 'by lazy', def: 'Delegação que calcula o valor na primeira leitura e o reutiliza.' },
    { term: 'Resultado selado', def: 'Hierarquia de sucesso e falhas esperadas usada no lugar de null ou exceções.' }
  ],
  examples: R`**Analogia:** **a portaria do prédio.** **Quem vem de fora (o SDK) pode chegar sem crachá; na portaria (a fronteira) você pergunta, trata a ausência e só então libera para dentro, onde todos têm crachá (tipos não nulos).**

**Exemplo concreto (executado na C9.3):** **String recebendo null de getenv → NPE na atribuição; String? com ?: → "ausente".**`,
  code: [{ title: 'Converter cedo na fronteira', lang: 'kotlin', code: R`fun abrir(b: Bundle?) {
    val id = b?.getString("pedidoId") ?: return          // String? → String (ou sai)
    val qtd = requireNotNull(b.getInt("qtd", -1).takeIf { it > 0 }) { "qtd inválida" }
    carregar(id, qtd)
}`, notes: [{ l: 2, t: 'Saída antecipada com elvis.' }, { l: 3, t: 'Mensagem clara em vez de !!.' }] }],
  bestPractices: ['Anuláveis na fronteira e conversão cedo.', 'requireNotNull com mensagem.', 'Evite !! e lateinit.', 'sealed para ausência com causa.', 'Valide dados externos.', 'Teste os caminhos nulos.', 'Use anotações do AndroidX.'],
  mistakes: ['!! generalizado.', 'lateinit sem garantia.', 'Confiar em tipos não nulos de JSON por reflexão.', 'Ignorar estado salvo anulável.', 'getSystemService sem cast seguro.', 'null para tudo.', 'Smart cast em propriedades mutáveis.'],
  market: R`**Crashes por NPE são ainda causa comum em apps Android;** **demonstrar a fronteira e as alternativas ao !!** **é critério em revisões.**`,
  summary: R`Kotlin leva o null para o sistema de tipos: ?., ?:, !! e smart cast; mas o SDK do Android devolve tipos de plataforma (na C9.3, atribuir null de getenv a String lançou NPE na atribuição e String? com ?: tratou o caso). Converta cedo com ?: e requireNotNull, evite !! e lateinit, valide JSON e estado salvo e use sealed quando a ausência tem causa. Android Lint de nulidade e process death real não foram executados.`,
  refs: [REF.kotlinNull, REF.androidDocs, REF.kotlinDocs],
  cards: [
    { q: 'Por que o SDK do Android exige cuidado com null?', a: 'Seus valores são tipos de plataforma Java: o compilador não sabe se podem ser nulos.' },
    { q: 'O que usar no lugar de !!?', a: '?: com saída antecipada ou requireNotNull com mensagem.' },
    { q: 'Qual o risco do lateinit?', a: 'UninitializedPropertyAccessException se for usado antes de inicializar.' },
    { q: 'Quando usar sealed em vez de null?', a: 'Quando a ausência tem causas distintas (não encontrado, sem rede, sem permissão).' }
  ]
}),
L({
  id: 'ka-03', moduleId: 'm1', order: 3, minutes: 70, tags: ['data class', 'sealed', 'enum', 'object', 'estado de UI', 'when exaustivo', 'equals'],
  title: 'Classes, data classes e sealed classes: modelos de dados e estados de UI exaustivos, executados',
  objectives: ['Usar data classes (equals/copy/componentes) e entender sua igualdade estrutural', 'Modelar estados de UI e resultados com sealed interface e when exaustivo', 'Usar object, enum class e value class apropriadamente', 'Evitar data class em entidades com identidade e coleções mutáveis em estados'],
  intro: R`**Modelos de dados e estados de tela são o coração de um app Android moderno.** **Executado no laboratório (Kotlin 2.3.20/AGP 9.0.1): o estado §PedidosUi§ (§Carregando§, §Dados(itens)§, §Erro(mensagem)§) é uma §sealed interface§; o §when§ sobre ele em Compose é exaustivo (sem §else§); e o ViewModel emitiu a sequência §[Carregando, Dados]§ verificada em teste. A C9.3 mediu igualdade estrutural, §copy§ e desestruturação das data classes.**`,
  theory: R`### data class
§§§
data class Pedido(val id: Long, val cliente: String?, val itens: List<Int> = emptyList())
§§§
**Gera §equals§/§hashCode§ (estrutural), §toString§, §copy§ e §componentN§ (desestruturação). Medido na C9.3: dois §Pedido(1, "ana", [1, 2])§ são §==§; §copy(cliente = "bia")§ cria outra.** **Exige ao menos um parâmetro no construtor primário; prefira §val§ e coleções somente leitura. Cuidado: igualdade usa TODAS as propriedades do construtor (não use data class para entidades com identidade/estado mutável, como as de JPA e entidades Room com campos gerados: aqui usamos §@Entity data class§ com §@PrimaryKey§ imutável, o que é o padrão do Room).**

### sealed interface e estados de UI (executado)
§§§
sealed interface PedidosUi {
    data object Carregando : PedidosUi
    data class Dados(val itens: List<String>) : PedidosUi
    data class Erro(val mensagem: String) : PedidosUi
}
when (val s = ui) { PedidosUi.Carregando -> ...; is PedidosUi.Dados -> ...; is PedidosUi.Erro -> ... }   // exaustivo
§§§
**O compilador garante que todos os casos são tratados; adicionar um subtipo quebra os §when§ incompletos.** **Estados mutuamente exclusivos eliminam combinações impossíveis (§isLoading§ e §error§ ao mesmo tempo): mesma ideia do estado selado do Dart (C10.6/9) e do enum do Swift (C10.4/1).** **No laboratório, o resultado do repositório também é sealed (§Resultado.Ok§/§Falha§) e o ViewModel o converte em §PedidosUi§ (aula 6).**

### object, enum class, value class
- **§object§: singleton; §data object§ (Kotlin 1.9+): singleton com §toString§ legível — usado em §Carregando§.**
- **§enum class§: conjunto fixo e simples de constantes (com propriedades e métodos).**
- **§@JvmInline value class§: tipo "embrulho" sem custo em tempo de execução para IDs tipados (§PedidoId§).**
- **§companion object§: membros "estáticos"; §@JvmStatic§ para Java.**
- **Interfaces com implementação padrão e delegação (§by§) para composição.**

### Imutabilidade e coleções em estados
**Estados de UI devem ser imutáveis: §List§ somente leitura (visão; a instância pode ser mutável) e §copy§ ao atualizar.** **O Compose decide recomposições comparando estados (aula 5): uma §data class§ com igualdade estrutural evita recomposições inúteis; uma coleção mutável alterada "por dentro" não dispara atualização. Marcadores de estabilidade (§@Immutable§, §@Stable§, §kotlinx.collections.immutable§) ajudam o compilador do Compose (não executados).**

### Testando modelos e estados
**Testes de unidade na JVM, sem Android: igualdade, §copy§, transições de estado (como os 3 testes de ViewModel do laboratório: Carregando aos 50 ms, Dados no final, Erro na falha).** **Rápidos (milissegundos) e determinísticos.**

### Boas práticas
- **data class imutável para dados; sealed para estados e resultados.**
- **when exaustivo sem else.**
- **Evite data class com identidade/estado mutável; cuidado com coleções mutáveis.**
- **value class para IDs tipados.**
- **Teste as transições de estado.**

### Roteiro de revisão de modelos e estados
- **Cada tela tem UM tipo selado de estado, sem flags independentes?**
- **Todos os §when§ sobre ele são exaustivos e sem §else§?**
- **As data classes são imutáveis e as coleções expostas são somente leitura?**
- **Há testes das transições (Carregando → Dados, Carregando → Erro) e de §copy§/igualdade?**
- **IDs importantes usam §value class§ para não serem trocados?**
- **As entidades do Room são §data class§ simples, sem lógica de negócio e sem campos mutáveis ocultos?**

### Executado e não executado
**Executado:** **sealed interface PedidosUi e Resultado, ViewModel com testes de sequência.** **Executado (C9.3):** **igualdade e copy de data class.** **Não executado:** **annotations de estabilidade do Compose e relatório de compilador.**`,
  concepts: [
    { term: 'data class', def: 'Classe de dados com equals, hashCode, toString, copy e componentes gerados.' },
    { term: 'sealed interface', def: 'Interface com subtipos conhecidos, permitindo when exaustivo.' },
    { term: 'data object', def: 'Singleton com toString legível, usado como estado sem dados.' },
    { term: 'value class', def: 'Classe que embrulha um valor sem custo em tempo de execução.' },
    { term: 'copy', def: 'Método que cria uma cópia de uma data class alterando propriedades.' },
    { term: 'Estado de UI', def: 'Representação imutável do que a tela deve exibir.' },
    { term: 'Estabilidade (Compose)', def: 'Propriedade que permite ao Compose pular recomposições de tipos sem alterações.' },
    { term: 'when exaustivo', def: 'when sem else que o compilador exige cobrir todos os casos.' }
  ],
  examples: R`**Analogia:** **o semáforo.** **O estado de UI é a luz do semáforo: vermelho, amarelo ou verde, nunca duas ao mesmo tempo. O sealed é a garantia de que o painel só tem essas três luzes e que cada carro (when) sabe o que fazer com cada uma.**

**Exemplo concreto (executado):** **ViewModel: aos 50 ms → Carregando; final → Dados(itens=[a, b]); estados observados [Carregando, Dados]; falha → Erro(sem rede).**`,
  code: [{ title: 'Estado selado e when exaustivo (Dominio.kt / MainActivity.kt)', lang: 'kotlin', code: R`sealed interface PedidosUi { data object Carregando : PedidosUi; data class Dados(val itens: List<String>) : PedidosUi; data class Erro(val mensagem: String) : PedidosUi }
when (val s = ui) {
    PedidosUi.Carregando -> Text("Carregando")
    is PedidosUi.Dados -> Column { s.itens.forEach { Text(it) } }
    is PedidosUi.Erro -> Text("Erro: DOLAR{s.mensagem}")
}`, notes: [{ l: 2, t: 'Sem else: novos estados quebram a compilação aqui.' }] }],
  bestPractices: ['Estados selados e imutáveis.', 'when exaustivo sem else.', 'copy para atualizar.', 'value class para IDs.', 'Cuidado com coleções mutáveis em estados.', 'Teste as transições.', 'Evite data class para entidades com identidade mutável.'],
  mistakes: ['Flags independentes (isLoading, hasError).', 'else escondendo novos estados.', 'MutableList dentro do estado.', 'data class com propriedades mutáveis no corpo.', 'Igualdade assumida sem testar.', 'Estados gigantes.', 'Usar enum para estados com dados.'],
  market: R`**Sealed + when exaustivo é o padrão de estados do Android moderno;** **é pergunta frequente sobre arquitetura de UI.**`,
  summary: R`Data classes dão igualdade estrutural, copy e componentes (medido na C9.3); sealed interfaces com data object e data class modelam estados de UI e resultados com when exaustivo. No laboratório PedidosUi (Carregando, Dados, Erro) e Resultado (Ok, Falha) são selados, o Compose faz when sem else e o ViewModel foi testado: Carregando aos 50 ms, Dados no fim e Erro na falha. Estados devem ser imutáveis, com coleções somente leitura. Relatórios de estabilidade do Compose não foram executados.`,
  refs: [REF.kotlinClasses, REF.kotlinSealed, REF.stateHolders],
  cards: [
    { q: 'Por que when sem else sobre sealed?', a: 'O compilador exige todos os casos: novos estados quebram a compilação.' },
    { q: 'O que o data object traz?', a: 'Um singleton com toString legível, bom para estados sem dados.' },
    { q: 'Por que estados imutáveis?', a: 'O Compose decide recomposições comparando estados; mutações internas não são detectadas.' },
    { q: 'Quando evitar data class?', a: 'Em entidades com identidade e estado mutável.' }
  ]
}),
L({
  id: 'ka-04', moduleId: 'm2', order: 4, minutes: 85, tags: ['Activity', 'ciclo de vida', 'Lifecycle', 'process death', 'recreate', 'configuração', 'Robolectric'],
  title: 'Android SDK: Activities e ciclo de vida, com a ordem de callbacks e a recriação medidas no Robolectric',
  objectives: ['Descrever os estados e callbacks de uma Activity e a diferença entre rotação, segundo plano e morte do processo', 'Observar o ciclo de vida com lifecycle-aware components', 'Preservar estado com ViewModel, rememberSaveable e SavedStateHandle', 'Testar o ciclo de vida sem dispositivo com ActivityScenario'],
  intro: R`**A Activity é a tela (ou ponto de entrada) de um app Android, e o sistema controla sua vida (C10.1/1).** **Executado com Robolectric (Android simulado na JVM; §ActivityScenario§): a sequência de eventos observada foi **[CREATE, START, RESUME, PAUSE, RESUME, PAUSE, STOP, DESTROY]** (registrando o observador com a Activity em RESUMED; depois STARTED, de volta a RESUMED, §recreate()§ e destruição) e o §recreate()§ criou **outra instância** da Activity.**`,
  theory: R`### Estados e callbacks
**§onCreate§ (criada: inflar UI/§setContent§, restaurar estado), §onStart§ (visível), §onResume§ (em primeiro plano e interativa), §onPause§ (perde o foco), §onStop§ (não visível), §onDestroy§ (destruída; NÃO garantido na morte do processo).** **(Tabela completa: C10.1/1.)** **No Compose: §setContent { ... }§ no §onCreate§.**

### Medido: eventos e recriação (§CicloEDadosTest§)
**Com §ActivityScenario.launch(MainActivity::class.java)§ e um §LifecycleEventObserver§ registrado com a Activity já em RESUMED, o observador recebe a reprodução dos eventos passados e depois os novos:**
| Ação do teste | Eventos recebidos |
|---|---|
| **registrar o observador (RESUMED)** | **CREATE, START, RESUME (reprodução)** |
| **§moveToState(STARTED)§** | **PAUSE** |
| **§moveToState(RESUMED)§** | **RESUME** |
| **§recreate()§ (rotação/mudança de configuração)** | **PAUSE, STOP, DESTROY (da instância ANTIGA; a nova Activity é outra: identidade diferente: §true§)** |
**Total observado: §[CREATE, START, RESUME, PAUSE, RESUME, PAUSE, STOP, DESTROY]§.** **Conclusão: uma mudança de configuração (rotação, tema escuro, idioma, tamanho de janela) DESTRÓI e RECRIA a Activity por padrão; tudo que estiver em campos dela se perde.**

### Três situações, três tratamentos (C10.1/1)
1. **Mudança de configuração:** **a Activity é recriada. §ViewModel§ sobrevive; §rememberSaveable§ e §SavedStateHandle§ também; §remember§ comum se perde.**
2. **Segundo plano:** **STOP; o processo costuma continuar vivo; ao voltar: START/RESUME.**
3. **Morte do processo:** **o sistema mata o processo em segundo plano; ao voltar, recria a Activity com o estado salvo (§Bundle§/SavedStateHandle) mas TODA a memória foi perdida (singletons, caches, ViewModel).** **Teste com "Não manter atividades" ou §adb shell am kill§ (não executados aqui).**
**Regra: nada importante pode viver só na memória: persista dados do usuário (Room/DataStore: aula 8) e restaure o estado de UI com saved state.**

### Lifecycle-aware components
**Em vez de lógica nos callbacks, use *observers*: §lifecycle.addObserver(LifecycleEventObserver { _, e -> ... })§, §repeatOnLifecycle(STARTED)§ para coletar Flows só quando visível (economiza bateria), §collectAsStateWithLifecycle()§ no Compose (usado no laboratório).** **Componentes como câmera, localização e sensores devem se atrelar ao ciclo (iniciar em START/RESUME e liberar em STOP/PAUSE).**

### Intents, back stack e tarefas
**Navegação entre Activities por §Intent§ (explícito/implícito), §launchMode§, back stack, deep links (App Links com §intent-filter§ e verificação de domínio: não executados). Em apps modernos prefere-se *single-Activity* com navegação do Compose (Navigation) ou Fragments.** **Permissões e componentes exportados: §android:exported§ explícito (o laboratório declara §exported="true"§ só na Activity principal com intent-filter LAUNCHER).**

### Segundo plano e serviços
**Restrições de execução em segundo plano (Doze, App Standby): trabalho persistente e garantido com WorkManager; *foreground services* com notificação para tarefas visíveis ao usuário.** **Não executados aqui.**

### Testando sem dispositivo
**Robolectric roda código Android na JVM (simulação do framework): bom para ciclo de vida, Compose e Room (aulas 5 e 8); não substitui testes em dispositivo para hardware, desempenho e OEMs. Testes instrumentados (§androidTest§, Espresso, Compose test no emulador, Gradle Managed Devices) não foram executados.**

### Boas práticas
- **Trate a Activity como descartável; estado em ViewModel e saved state.**
- **Use lifecycle-aware (repeatOnLifecycle/collectAsStateWithLifecycle).**
- **Persista os dados do usuário; teste a morte do processo.**
- **Single-Activity com navegação declarativa.**
- **Declare exported explicitamente.**
- **Teste o ciclo com ActivityScenario.**

### Executado e não executado
**Executado:** **ActivityScenario com Robolectric: eventos e recriação.** **Não executado:** **morte do processo, dispositivos, WorkManager, deep links, testes instrumentados.**`,
  concepts: [
    { term: 'Activity', def: 'Componente Android que representa uma tela com ciclo de vida gerenciado pelo sistema.' },
    { term: 'Mudança de configuração', def: 'Alteração como rotação ou idioma que recria a Activity.' },
    { term: 'Process death', def: 'Encerramento do processo do app pelo sistema, perdendo a memória.' },
    { term: 'Lifecycle observer', def: 'Objeto que reage aos eventos de ciclo de vida sem lógica nos callbacks.' },
    { term: 'repeatOnLifecycle', def: 'API que executa um bloco só enquanto o ciclo de vida está em um estado mínimo.' },
    { term: 'ActivityScenario', def: 'API de teste que inicia e controla uma Activity.' },
    { term: 'Robolectric', def: 'Framework que simula o Android na JVM para testes de unidade.' },
    { term: 'Back stack', def: 'Pilha de telas visitadas pelo usuário.' }
  ],
  examples: R`**Analogia:** **o quarto de hotel.** **Ao mudar de quarto (rotação) tudo que não está na mala (ViewModel/saved state) fica para trás; se o hotel fecha (morte do processo), só o que foi para o cofre (banco) permanece.**

**Exemplo concreto (executado):** **eventos [CREATE, START, RESUME, PAUSE, RESUME, PAUSE, STOP, DESTROY]; recreate() criou outra instância.**`,
  code: [{ title: 'Observar o ciclo e testá-lo (CicloEDadosTest.kt)', lang: 'kotlin', code: R`val sc = ActivityScenario.launch(MainActivity::class.java)
sc.onActivity { a -> a.lifecycle.addObserver(LifecycleEventObserver { _, e -> log += e.name.removePrefix("ON_") }) }
sc.moveToState(Lifecycle.State.STARTED); sc.moveToState(Lifecycle.State.RESUMED)
sc.recreate()      // rotação: nova instância`, notes: [{ l: 4, t: 'A Activity antiga recebe PAUSE, STOP e DESTROY.' }] }],
  bestPractices: ['Activity descartável; estado fora dela.', 'Lifecycle-aware components.', 'Persista dados importantes.', 'Teste recriação e morte do processo.', 'Single-Activity.', 'exported explícito.', 'WorkManager para trabalho persistente.'],
  mistakes: ['Guardar estado em campos da Activity.', 'Confiar em onDestroy para salvar.', 'Coletar Flows sem ciclo de vida.', 'Singletons com dados do usuário.', 'Ignorar a morte do processo.', 'Trabalho longo na UI.', 'exported implícito.'],
  market: R`**Ciclo de vida e process death são o assunto nº 1 das entrevistas Android;** **mostrar os eventos medidos e a recriação** **evidencia experiência.**`,
  summary: R`A Activity é destruída e recriada em mudanças de configuração; com Robolectric, o observador recebeu [CREATE, START, RESUME, PAUSE, RESUME, PAUSE, STOP, DESTROY] ao mover para STARTED, voltar a RESUMED e recriar, e recreate() produziu outra instância. ViewModel, rememberSaveable e SavedStateHandle sobrevivem à recriação; apenas saved state e persistência sobrevivem à morte do processo. Use componentes sensíveis ao ciclo (repeatOnLifecycle, collectAsStateWithLifecycle). Morte do processo, WorkManager, deep links e testes instrumentados não foram executados.`,
  refs: [REF.activityLifecycle, REF.robolectric, REF.androidDocs],
  cards: [
    { q: 'O que acontece com a Activity ao girar a tela?', a: 'É destruída e recriada (outra instância); ViewModel e saved state sobrevivem.' },
    { q: 'Por que não salvar em onDestroy?', a: 'Na morte do processo ele não é chamado; persista continuamente.' },
    { q: 'Para que serve repeatOnLifecycle?', a: 'Coletar Flows só enquanto a UI está visível, economizando bateria.' },
    { q: 'Como testar o ciclo sem dispositivo?', a: 'ActivityScenario com Robolectric (simulação na JVM).' }
  ]
}),
L({
  id: 'ka-05', moduleId: 'm2', order: 5, minutes: 85, tags: ['Jetpack Compose', 'composable', 'recomposição', 'remember', 'rememberSaveable', 'state hoisting', 'Material 3', 'testes'],
  title: 'Jetpack Compose: composables, estado, recomposição, rememberSaveable e testes sem dispositivo (Robolectric)',
  objectives: ['Escrever composables e entender composição, recomposição e estado (remember, rememberSaveable)', 'Aplicar state hoisting e fluxo unidirecional', 'Testar composables com createComposeRule e Robolectric', 'Reconhecer o que o laboratório não mediu (desempenho de recomposição em dispositivo)'],
  intro: R`**Compose descreve a UI como funções do estado: quando o estado muda, o runtime recompõe só o que depende dele.** **Executado (Compose BOM 2025.12, Robolectric): um §Contador§ com §rememberSaveable§ mostrou "Cliques: 0" e, após 3 toques, "Cliques: 3" (§createComposeRule§, §performClick§); o chamador fora do estado compôs **1** vez após 2 cliques (a recomposição ficou restrita ao §Contador§); e a tela de pedidos em estado de erro foi verificada. O desempenho em dispositivo NÃO foi medido.**`,
  theory: R`### Composables
§§§
@Composable fun Contador(inicial: Int = 0) {
    var n by rememberSaveable { mutableIntStateOf(inicial) }
    Column(Modifier.padding(16.dp)) {
        Text("Cliques: $n", Modifier.testTag("n"))
        Button(onClick = { n++ }, Modifier.testTag("somar")) { Text("Somar") }
    }
}
§§§
**Funções §@Composable§ emitem UI; devem ser *rápidas e sem efeitos colaterais* (podem ser chamadas muitas vezes, em qualquer ordem, até em paralelo). Modifiers (§Modifier.padding(...)§) configuram layout e comportamento; a ordem importa (como na SwiftUI: C10.4/2). Layout: §Column§, §Row§, §Box§, §LazyColumn§ (virtualizada: o §ListView.builder§/FlatList do Compose), §Scaffold§, Material 3.**

### Estado e recomposição
- **§mutableStateOf§ (§mutableIntStateOf§ para primitivos) + §remember§: o estado sobrevive às recomposições.**
- **§rememberSaveable§: também sobrevive à recriação da Activity (rotação) e ao process death (se serializável: Bundle).** **Medido na aula 4: a Activity é recriada em rotação; §remember§ se perderia.**
- **Recomposição: quando o valor lido muda, o Compose reexecuta apenas os composables que o leram (e pula os que têm entradas estáveis e iguais).** **Medido: o §setContent { comps++; Contador(inicial = 5) }§ do teste compôs o chamador **1** vez após 2 cliques; a leitura de §n§ fica dentro do §Contador§: a recomposição é local.** **(Contagem em Robolectric; o custo real por recomposição em um dispositivo não foi medido.)**
- **Efeitos: §LaunchedEffect(chave)§ (corrotina atrelada à composição, usado em §TelaPedidos§ para §vm.carregar()§), §DisposableEffect§, §SideEffect§; nunca faça efeitos no corpo do composable.**
- **§collectAsStateWithLifecycle()§ lê um §StateFlow§ como estado de Compose respeitando o ciclo (aula 6).**

### State hoisting e fluxo unidirecional
**Composables sem estado recebem *valor* e *callback* (§valor: Int, onSomar: () -> Unit§); o estado sobe ao primeiro ancestral comum ou ao ViewModel (aula 6): "estado desce, eventos sobem" (C10.1/6; C10.7/3).** **Benefícios: reuso, testabilidade (previews e testes sem estado interno) e uma única fonte de verdade.**

### Listas e estabilidade
**§LazyColumn§ com §items(lista, key = { it.id })§ (chaves estáveis, como em Flutter/RN: C10.7/1 e C10.2/1) e itens leves.** **Tipos *estáveis* (imutáveis) permitem pular recomposições; coleções §List§ do Kotlin são tratadas como instáveis pelo compilador sem ajuda (§kotlinx.collections.immutable§, §@Immutable§, configuração de estabilidade/*strong skipping* nas versões recentes): não executado.** **Evite alocar objetos e lambdas pesados dentro de composables em listas.**

### Testes de Compose (executados)
**§createComposeRule()§ + §onNodeWithTag("n").assertTextEquals(...)§ + §performClick()§ rodam sob Robolectric na JVM (sem emulador): medido, 3 toques → "Cliques: 3".** **Boas práticas: testar por *semântica* (texto, tags, descrições de conteúdo: o mesmo que leitores de tela usam: C10.1/3), não por posição; estados via parâmetros (hoisting); previews (§@Preview§) para iterar visualmente (não executados).** **Testes em dispositivo (instrumentados) e *screenshot tests* (Paparazzi/Roborazzi) não foram executados.**

### Interop e Material 3
**§AndroidView§/§ComposeView§ misturam Views e Compose; tema Material 3 (§MaterialTheme§, *dynamic color* no Android 12+), tipografia e acessibilidade (alvos de 48 dp: C10.1/3) acompanham.**

### Boas práticas
- **Composables pequenos, sem efeitos, com estado elevado.**
- **rememberSaveable para estado de UI que deve sobreviver à rotação.**
- **LazyColumn com chaves estáveis.**
- **Teste por semântica; previews.**
- **Meça recomposições e desempenho em dispositivo (Layout Inspector, Compose compiler metrics).**

### Executado e não executado
**Executado:** **contador, TelaPedidos, recomposição local e testes (Robolectric).** **Não executado:** **Previews, Layout Inspector, métricas do compilador, screenshot tests, desempenho em dispositivo.**`,
  concepts: [
    { term: 'Composable', def: 'Função anotada com @Composable que descreve parte da UI.' },
    { term: 'Recomposição', def: 'Reexecução de composables cujo estado lido mudou.' },
    { term: 'remember', def: 'Função que guarda um valor entre recomposições.' },
    { term: 'rememberSaveable', def: 'Variante de remember que sobrevive à recriação da Activity.' },
    { term: 'State hoisting', def: 'Padrão de mover o estado para o chamador, deixando o composable sem estado.' },
    { term: 'LaunchedEffect', def: 'Efeito que executa uma corrotina atrelada à composição.' },
    { term: 'createComposeRule', def: 'Regra de teste que hospeda composables e fornece APIs de interação.' },
    { term: 'LazyColumn', def: 'Lista vertical virtualizada do Compose.' }
  ],
  examples: R`**Analogia:** **a planilha com fórmulas.** **Trocar o valor de uma célula (estado) recalcula só as células que dependem dela (recomposição); as outras ficam como estão.**

**Exemplo concreto (executado):** **3 toques → "Cliques: 3"; o chamador compôs 1 vez após 2 cliques.**`,
  code: [{ title: 'Teste de Compose na JVM (ComposeTest.kt)', lang: 'kotlin', code: R`@RunWith(RobolectricTestRunner::class) @Config(sdk = [34])
class ComposeTest {
    @get:Rule val rule = createComposeRule()
    @Test fun contador() {
        rule.setContent { Contador() }
        repeat(3) { rule.onNodeWithTag("somar").performClick() }
        rule.onNodeWithTag("n").assertTextEquals("Cliques: 3")
    }
}`, notes: [{ l: 1, t: 'Robolectric simula o Android na JVM.' }, { l: 6, t: 'Verifica por semântica.' }] }],
  bestPractices: ['Composables sem efeitos; state hoisting.', 'rememberSaveable para estado de UI.', 'Chaves estáveis em LazyColumn.', 'Testes por semântica.', 'Estabilidade de tipos.', 'Meça em dispositivo.', 'Use previews.'],
  mistakes: ['Efeitos no corpo do composable.', 'remember para estado que deve sobreviver à rotação.', 'Listas sem chaves.', 'Coleções mutáveis no estado.', 'Lógica pesada em composables.', 'Testar por posição.', 'Ler estado alto demais (recomposição ampla).'],
  market: R`**Compose é o padrão de UI Android;** **explicar recomposição, estabilidade e hoisting** **é o que se avalia em vagas atuais.**`,
  summary: R`Compose descreve a UI como funções do estado: mutableStateOf com remember sobrevive à recomposição e rememberSaveable também à recriação da Activity; a recomposição é local a quem lê o estado (o chamador compôs 1 vez após 2 cliques no teste). State hoisting e fluxo unidirecional dão composables reutilizáveis e testáveis; LazyColumn precisa de chaves estáveis. Em Robolectric, 3 toques levaram a "Cliques: 3". Previews, Layout Inspector, métricas do compilador, screenshot tests e desempenho em dispositivo não foram executados.`,
  refs: [REF.compose, REF.composeState, REF.composeTesting, REF.robolectric],
  cards: [
    { q: 'Qual a diferença entre remember e rememberSaveable?', a: 'rememberSaveable também sobrevive à recriação da Activity e ao process death.' },
    { q: 'O que é state hoisting?', a: 'Mover o estado para o chamador/ViewModel, deixando o composable com valor e callbacks.' },
    { q: 'Como testar um composable sem emulador?', a: 'createComposeRule com Robolectric (testes de unidade na JVM).' },
    { q: 'Por que usar key em LazyColumn?', a: 'Para o Compose identificar os itens e preservar o estado ao reordenar ou remover.' }
  ]
}),
L({
  id: 'ka-06', moduleId: 'm3', order: 6, minutes: 80, tags: ['ViewModel', 'StateFlow', 'estado de UI', 'viewModelScope', 'UDF', 'testes', 'Dispatchers.setMain'],
  title: 'ViewModel e estado de UI: StateFlow, viewModelScope e testes determinísticos com tempo virtual, executados',
  objectives: ['Implementar um ViewModel que expõe StateFlow de estado de UI imutável', 'Usar viewModelScope e entender cancelamento ao sair da tela', 'Testar com runTest, StandardTestDispatcher e tempo virtual', 'Evitar vazamentos (contexto, Views) e estados duplicados'],
  intro: R`**O ViewModel guarda o estado da tela e sobrevive às mudanças de configuração (aula 4).** **Executado (JVM): o §PedidosViewModel§ com §MutableStateFlow§ emitiu §[Carregando, Dados]§; aos 50 ms de um repositório de 100 ms o estado ainda era §Carregando§ (tempo virtual do §runTest§); falha → §Erro(sem rede)§; e um §Flow§ de 1.000 itens com §delay(1)§ cada levou **1.000 ms virtuais em ≈ 106–164 ms reais**.**`,
  theory: R`### O papel do ViewModel
§§§
class PedidosViewModel(private val repo: PedidosRepositorio) : ViewModel() {
    private val _ui = MutableStateFlow<PedidosUi>(PedidosUi.Carregando)
    val ui: StateFlow<PedidosUi> = _ui.asStateFlow()
    fun carregar() { _ui.value = PedidosUi.Carregando; viewModelScope.launch { _ui.value = when (val r = repo.listar()) { is Resultado.Ok -> PedidosUi.Dados(r.valor); is Resultado.Falha -> PedidosUi.Erro(r.motivo) } } }
}
§§§
- **Guarda o estado de UI e a lógica de apresentação; NÃO conhece Views/Composables nem Context de Activity (vazamento).**
- **Sobrevive à rotação; é descartado quando a tela sai definitivamente (§onCleared§ cancela o §viewModelScope§).**
- **Expõe §StateFlow§ (estado, sempre tem valor, quente) e eventos de uma vez com §Channel§/§SharedFlow§ ou como estado consumido.**
- **Dependências por construtor (§ViewModelProvider.Factory§ ou Hilt: aula 10).**

### StateFlow e coleta segura
**§StateFlow<T>§ guarda o último valor e emite só quando muda (§==§): estado igual não notifica (como no Riverpod/Bloc: C10.7/7–8).** **No Compose: §collectAsStateWithLifecycle()§; em Views: §repeatOnLifecycle(STARTED) { flow.collect { } }§.** **Estados derivados: §stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), inicial)§ (mantém o fluxo vivo 5 s após o último coletor, cobrindo a rotação).**

### viewModelScope e cancelamento
**Corrotinas lançadas em §viewModelScope§ são canceladas em §onCleared§ (concorrência estruturada: C9.3/2).** **Cancelamento é cooperativo: laços sem suspensão ignoram o cancel (medido na C9.3).** **Trabalho que deve sobreviver à tela (sincronização, upload) NÃO vai no viewModelScope: use WorkManager.**

### Testes determinísticos (executados)
- **§Dispatchers.setMain(StandardTestDispatcher())§ em §@Before§ e §resetMain()§ em §@After§ (o §Dispatchers.Main§ não existe em testes JVM).**
- **§runTest(dispatcher)§ controla o tempo: §advanceTimeBy(50)§ e §advanceUntilIdle()§.**
- **Medido: com o repositório falso de 100 ms: aos 50 ms o estado era **Carregando**; após §advanceUntilIdle()§: **Dados(itens=[a, b])**; estados observados **[Carregando, Dados]**; **1** chamada ao repositório.**
- **Tempo virtual: §contador(1000)§ (1 ms de delay por item): **1.000 ms virtuais em ≈ 106–164 ms reais**: o teste não espera o tempo real.**
- **Repositório falso (§RepositorioFalso§) injetado; resultados enfileirados: falha → §Erro("sem rede")§.**
**Bibliotecas úteis (não usadas): Turbine (testar Flows), MockK.**

### Armadilhas
- **Vazar Context/View/Composable no ViewModel (use §AndroidViewModel§ só se precisar do Application, ou injete abstrações).**
- **Estado duplicado entre ViewModel e UI.**
- **Expor §MutableStateFlow§ (exponha §StateFlow§ via §asStateFlow()§).**
- **Disparar o carregamento no composable sem controle (§LaunchedEffect(Unit)§ recarrega a cada recriação da composição inicial: preferir carregar no §init§ do ViewModel ou condicionar).** **No laboratório o §LaunchedEffect(Unit) { vm.carregar() }§ é didático; em produção avalie.**
- **Eventos de navegação como estado persistente (repetem na rotação).**

### Boas práticas
- **Um ViewModel por tela; StateFlow imutável; dependências por construtor.**
- **viewModelScope para trabalho ligado à tela; WorkManager para o persistente.**
- **Coleta com lifecycle.**
- **Testes com runTest e tempo virtual.**
- **Sem referências a UI no ViewModel.**

### Executado e não executado
**Executado:** **ViewModel, StateFlow, runTest, tempo virtual, falha.** **Não executado:** **Hilt ViewModel, Turbine, SavedStateHandle em teste instrumentado, WorkManager.**`,
  concepts: [
    { term: 'ViewModel', def: 'Componente que guarda o estado da tela e sobrevive a mudanças de configuração.' },
    { term: 'StateFlow', def: 'Fluxo quente que guarda o último valor e emite só quando muda.' },
    { term: 'viewModelScope', def: 'Escopo de corrotinas cancelado quando o ViewModel é descartado.' },
    { term: 'runTest', def: 'Função de teste de corrotinas com tempo virtual.' },
    { term: 'StandardTestDispatcher', def: 'Dispatcher de teste que enfileira tarefas até serem avançadas.' },
    { term: 'WhileSubscribed', def: 'Política de compartilhamento que mantém o fluxo vivo enquanto há coletores.' },
    { term: 'onCleared', def: 'Callback chamado quando o ViewModel é descartado.' },
    { term: 'Tempo virtual', def: 'Relógio simulado em testes que avança sem esperar tempo real.' }
  ],
  examples: R`**Analogia:** **o gerente do turno e o relógio de ensaio.** **O ViewModel é o gerente que mantém a ficha da tela (estado) mesmo quando o salão muda de layout (rotação); no ensaio, o relógio corre mil vezes mais rápido (tempo virtual), mas o gerente reage como se fosse tempo real.**

**Exemplo concreto (executado):** **estados [Carregando, Dados]; aos 50 ms: Carregando; Flow de 1.000 itens: 1.000 ms virtuais em ≈ 106–164 ms reais.**`,
  code: [{ title: 'Teste com tempo virtual (PedidosTest.kt)', lang: 'kotlin', code: R`@Before fun antes() { Dispatchers.setMain(StandardTestDispatcher()) }
@Test fun carrega() = runTest(dispatcher) {
    val vm = PedidosViewModel(RepositorioFalso(ArrayDeque(listOf(Resultado.Ok(listOf("a", "b")))), atrasoMs = 100))
    vm.carregar(); advanceTimeBy(50)      // ainda Carregando
    advanceUntilIdle()                    // Dados
}`, notes: [{ l: 1, t: 'Main não existe na JVM: substitua.' }, { l: 4, t: 'Controle total do tempo.' }] }],
  bestPractices: ['StateFlow imutável exposto como somente leitura.', 'viewModelScope para trabalho da tela.', 'Sem referências a UI no ViewModel.', 'Testes com setMain e runTest.', 'stateIn com WhileSubscribed(5_000).', 'Eventos de uma vez fora do estado persistente.', 'WorkManager para trabalho que sobrevive.'],
  mistakes: ['Expor MutableStateFlow.', 'Context de Activity no ViewModel.', 'Esquecer o setMain nos testes.', 'Testar com delays reais.', 'Estado duplicado.', 'Trabalho persistente em viewModelScope.', 'Navegação como estado.'],
  market: R`**ViewModel + StateFlow + testes com tempo virtual é o núcleo da arquitetura Android moderna;** **é demonstração direta de testabilidade.**`,
  summary: R`O ViewModel guarda o estado de UI imutável em StateFlow, usa viewModelScope (cancelado em onCleared) e sobrevive à rotação. Em testes JVM com Dispatchers.setMain e runTest: aos 50 ms de um repositório de 100 ms o estado era Carregando, depois Dados(itens=[a, b]) com 1 chamada ao repositório (sequência [Carregando, Dados]); falha virou Erro(sem rede); e 1.000 ms virtuais de um Flow com delay(1) custaram ≈ 106–164 ms reais. Evite vazar UI no ViewModel, expor MutableStateFlow e usar viewModelScope para trabalho persistente. Hilt, Turbine e WorkManager não foram executados.`,
  refs: [REF.viewModel, REF.stateHolders, REF.coroutines, REF.arch],
  cards: [
    { q: 'O que sobrevive à rotação: remember ou ViewModel?', a: 'O ViewModel (e rememberSaveable); remember comum se perde.' },
    { q: 'Por que Dispatchers.setMain nos testes?', a: 'O Main do Android não existe na JVM; o teste o substitui por um dispatcher controlável.' },
    { q: 'O que o runTest faz com delays?', a: 'Usa tempo virtual: 1.000 ms virtuais levaram ≈ 106–164 ms reais.' },
    { q: 'Onde rodar trabalho que deve sobreviver à tela?', a: 'No WorkManager, não no viewModelScope.' }
  ]
}),
L({
  id: 'ka-07', moduleId: 'm3', order: 7, minutes: 85, tags: ['coroutines', 'Flow', 'Dispatchers', 'cancelamento', 'StateFlow', 'callbackFlow', 'estruturada'],
  title: 'Coroutines e Flow no Android: dispatchers, concorrência estruturada, cancelamento e Flows (medições da C9.3 e testes aqui)',
  objectives: ['Escolher dispatchers (Main, IO, Default) e nunca bloquear a thread principal', 'Aplicar concorrência estruturada e cancelamento cooperativo no Android', 'Usar Flow, StateFlow e SharedFlow e suas operações', 'Testar Flows e tempo com runTest'],
  intro: R`**Corrotinas são o modelo de concorrência do Android: código sequencial que suspende sem bloquear threads.** **A C9.3 mediu (JVM): 1 milhão de corrotinas ≈ 479 MB; §Thread.sleep(100)§ × 200 no §Default§ levou 2.524 ms contra 112 ms com §delay§; §coroutineScope§ cancela irmãs e §supervisorScope§ não; laço sem suspensão ignora o cancel. No Android a regra de ouro é: **nunca bloquear a thread principal (um bloqueio de ≥ 5 s causa ANR)**; aqui executamos o lado de testes: 1.000 ms virtuais em ≈ 106–164 ms reais.**`,
  theory: R`### Dispatchers no Android
- **§Dispatchers.Main§: thread principal (UI): só trabalho curto; é onde o Compose e o ViewModel iniciam (§viewModelScope§ usa §Main.immediate§).**
- **§Dispatchers.Default§: CPU (≈ núcleos de threads).**
- **§Dispatchers.IO§: E/S bloqueante (rede, arquivo, banco: Room já usa threads próprias).**
- **§withContext(Dispatchers.IO) { ... }§ muda de contexto e volta; funções suspensas devem ser *main-safe* (seguras de chamar da Main): o chamador não precisa saber.**
**Medido na C9.3 (8 núcleos): bloquear o Default com 200 × §Thread.sleep(100)§: 2.524 ms; IO: 408 ms; §limitedParallelism(200)§: 234 ms; §delay§: 112 ms — a lição se aplica ao Android: bloqueie só em IO, prefira APIs suspensas e dimensione o paralelismo pelos recursos (conexões, banco).**

### Concorrência estruturada e cancelamento
**Corrotinas pertencem a escopos (§viewModelScope§, §lifecycleScope§, §rememberCoroutineScope§, §LaunchedEffect§); sair da tela cancela o escopo e seus filhos: sem vazamento de tarefas. Evite §GlobalScope§.** **§coroutineScope { }§ (uma falha cancela as irmãs) x §supervisorScope { }§ (filhos independentes): medido na C9.3 ("irmã cancelada" x "irmã sobreviveu").** **§async/await§ para paralelismo dentro de um escopo: duas chamadas independentes em paralelo (§val a = async { x() }; val b = async { y() }; a.await() + b.await()§).** **Cancelamento é cooperativo: laços longos devem checar §isActive§/§ensureActive()§ ou suspender; relance §CancellationException§ (não a engula em §catch (Exception)§).**

### Flow, StateFlow e SharedFlow
- **§Flow<T>§: fluxo frio (executa a cada coleta): bom para consultas; operadores §map§, §filter§, §debounce§, §distinctUntilChanged§, §flatMapLatest§ (cancela a busca anterior: busca digitada), §combine§, §catch§, §onEach§, §buffer§, §conflate§.**
- **§StateFlow<T>§: estado quente com valor atual (aula 6).**
- **§SharedFlow<T>§: eventos quentes (com *replay* opcional); §stateIn§/§shareIn§ convertem Flows frios em quentes.**
- **§callbackFlow { }§: adapta APIs com callbacks (sensores, localização) a Flow, com §awaitClose { }§ para limpar.**
**Medido na C9.3: Flow com produtor rápido e consumidor lento: sem buffer 1.221 ms, §buffer§ 1.097 ms, §conflate§ 150 ms processando 14 de 100 itens: escolha pela semântica (UI de estado pode conflatar; eventos não).** **Neste laboratório: §contador(1000)§ coletado com §toList()§ no §runTest§: 1.000 itens, **1.000 ms virtuais** (tempo real ≈ 106–164 ms).**

### Estado compartilhado
**A C9.3 mediu (100 corrotinas × 10.000 incrementos): §var§ sem proteção 161.063 de 1.000.000; §Mutex§ correto mas 18.541 ms; §AtomicInteger§ 153 ms.** **No Android: confine o estado (ViewModel + StateFlow com §update { }§ atômico), use atômicos para contadores e evite estado mutável compartilhado.** **O §DataStore§ (aula 8) serializa as atualizações: medido, 100 incrementos concorrentes sem perda.**

### ANR e a thread principal
**O sistema mostra "App não está respondendo" (ANR) quando a thread principal não processa eventos por cerca de 5 s (entrada) ou serviços/broadcasts demoram demais.** **Causas: E/S ou parsing pesado na Main, §runBlocking§ na Main, travas/deadlocks, consultas de banco na Main (Room exige §allowMainThreadQueries()§ para permitir: usado só em teste no laboratório).** **StrictMode em debug detecta E/S na Main (não executado).**

### Testando
**§runTest§, §StandardTestDispatcher§/§UnconfinedTestDispatcher§, §advanceTimeBy§, §TestScope§, Turbine para Flows (não usado); injete os dispatchers (não use Dispatchers.IO fixo em classes testáveis).** **Evite §Thread.sleep§ e delays reais.**

### Boas práticas
- **Nunca bloquear a Main; IO só para E/S bloqueante.**
- **Escopos ligados ao ciclo de vida; evitar GlobalScope.**
- **Relançar CancellationException; checar isActive em laços.**
- **flatMapLatest para buscas; debounce na digitação.**
- **Injetar dispatchers; testar com tempo virtual.**
- **Estado confinado e atualizações atômicas.**

### Executado e não executado
**Executado (C9.3):** **custo de corrotinas, dispatchers, cancelamento, Flow, Mutex x atômico.** **Executado (C10.3):** **tempo virtual com runTest, DataStore concorrente.** **Não executado:** **ANR/StrictMode, callbackFlow com sensores, Turbine.**`,
  concepts: [
    { term: 'Dispatcher', def: 'Define em que threads uma corrotina executa (Main, IO, Default).' },
    { term: 'Main-safe', def: 'Função suspensa que pode ser chamada da thread principal sem bloqueá-la.' },
    { term: 'ANR', def: 'Estado de aplicativo não responde, causado por bloqueio da thread principal.' },
    { term: 'flatMapLatest', def: 'Operador que cancela o fluxo anterior ao chegar um novo valor.' },
    { term: 'SharedFlow', def: 'Fluxo quente para múltiplos coletores, usado para eventos.' },
    { term: 'callbackFlow', def: 'Construtor que adapta APIs de callbacks a Flow.' },
    { term: 'lifecycleScope', def: 'Escopo de corrotinas atrelado ao ciclo de vida de uma Activity ou Fragment.' },
    { term: 'StrictMode', def: 'Ferramenta de depuração que detecta operações proibidas na thread principal.' }
  ],
  examples: R`**Analogia:** **o balcão único e os ajudantes.** **A thread principal é o único atendente do balcão: se ele sai para buscar algo no estoque (E/S), a fila trava e o cliente reclama (ANR). Os dispatchers são ajudantes; o atendente pede e continua atendendo (suspende sem bloquear).**

**Exemplo concreto (executado):** **Flow de 1.000 itens com delay(1): 1.000 ms virtuais em ≈ 106–164 ms reais; DataStore: 100 incrementos concorrentes sem perda.**`,
  code: [{ title: 'Paralelismo estruturado e busca com Flow', lang: 'kotlin', code: R`suspend fun carregar() = coroutineScope {
    val a = async { repoA.buscar() }; val b = async { repoB.buscar() }
    a.await() + b.await()
}
val resultados = consulta.debounce(300).distinctUntilChanged().flatMapLatest { repo.buscar(it) }
    .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())`, notes: [{ l: 2, t: 'Paralelo dentro de um escopo.' }, { l: 5, t: 'Busca anterior cancelada a cada digitação.' }] }],
  bestPractices: ['Nunca bloquear a Main.', 'Escopos do ciclo de vida.', 'Injetar dispatchers.', 'Relançar CancellationException.', 'flatMapLatest e debounce em buscas.', 'Estado confinado.', 'Testar com tempo virtual.'],
  mistakes: ['runBlocking na Main.', 'GlobalScope.', 'Engolir CancellationException.', 'Dispatchers fixos em classes de domínio.', 'Thread.sleep em testes.', 'Coletar Flows sem ciclo de vida.', 'Estado mutável compartilhado.'],
  market: R`**Corrotinas e Flow são o centro das entrevistas Android modernas;** **justificar dispatchers e cancelamento com números** **mostra experiência real.**`,
  summary: R`No Android as corrotinas rodam em escopos do ciclo de vida, nunca bloqueando a thread principal (ANR após ≈ 5 s). A C9.3 mediu 2.524 ms contra 112 ms ao bloquear o Default em vez de suspender, a diferença entre coroutineScope e supervisorScope, o cancelamento cooperativo e o custo do Mutex (18.541 ms) contra o atômico (153 ms). Flows (frio, StateFlow, SharedFlow, callbackFlow) com flatMapLatest e debounce servem a buscas; nos testes aqui, 1.000 ms virtuais de um Flow custaram ≈ 106–164 ms reais e o DataStore serializou 100 incrementos concorrentes sem perda. StrictMode, ANR real, callbackFlow com sensores e Turbine não foram executados.`,
  refs: [REF.coroutines, REF.flow, REF.arch],
  cards: [
    { q: 'O que causa um ANR?', a: 'Bloquear a thread principal por cerca de 5 s ou mais (E/S, parsing pesado, runBlocking).' },
    { q: 'Para que serve o flatMapLatest?', a: 'Cancelar a busca anterior quando chega um novo termo.' },
    { q: 'Por que injetar dispatchers?', a: 'Para testar com dispatchers de teste e tempo virtual.' },
    { q: 'Qual a vantagem do tempo virtual no runTest?', a: '1.000 ms virtuais rodaram em ≈ 106–164 ms reais.' }
  ]
}),
L({
  id: 'ka-08', moduleId: 'm3', order: 8, minutes: 85, tags: ['Room', 'DataStore', 'SQLite', 'KSP', 'transações', 'Flow', 'migração', 'persistência'],
  title: 'Room e DataStore: persistência com Flow, transações e atualizações concorrentes, executadas na JVM',
  objectives: ['Definir entidades, DAOs e banco com Room (KSP) e consultar com Flow', 'Usar transações e inserções em lote e entender o custo', 'Usar DataStore (Preferences) no lugar de SharedPreferences e confirmar atualizações atômicas', 'Planejar migrações e conhecer os limites do teste na JVM'],
  intro: R`**Room é a camada de SQLite do Jetpack; DataStore guarda preferências e pequenos objetos de forma assíncrona e consistente.** **Executado (Robolectric, JVM; Room 2.8.3 + KSP 2.3.6): um DAO com §Flow§ devolveu §[1200]§ antes e §[1, 2]§ depois de uma §@Transaction§ §substituir§, com 1.003 linhas no total, e §inserirTodos(1000)§ levou ≈ **95 ms**; o DataStore gravou o tema "escuro" e processou **100 incrementos concorrentes sem perda** (último = 100).**`,
  theory: R`### Room
§§§
@Entity(tableName = "pedido") data class PedidoEntidade(@PrimaryKey(autoGenerate = true) val id: Long = 0, val cliente: String, val total: Long)
@Dao interface PedidoDao { @Insert suspend fun inserir(p: PedidoEntidade): Long
    @Query("SELECT * FROM pedido WHERE cliente = :cliente ORDER BY id") fun porCliente(cliente: String): Flow<List<PedidoEntidade>>
    @Transaction suspend fun substituir(cliente: String, ps: List<PedidoEntidade>) { apagar(cliente); inserirTodos(ps) } }
@Database(entities = [PedidoEntidade::class], version = 1) abstract class Banco : RoomDatabase() { abstract fun pedidos(): PedidoDao }
§§§
**O KSP gera as implementações em tempo de compilação e VERIFICA as consultas SQL (erros de SQL viram erros de build). Funções §suspend§ rodam em threads de E/S do Room (main-safe); consultas que devolvem §Flow§ **reemitem quando as tabelas mudam** (reativas).** **Medido: §porCliente("ana")§ → §[1200]§; após §substituir§ (apaga e reinsere em UMA transação) → §[1, 2]§; total de linhas 1.003 (2 iniciais + 2 substituídas... + 1.000 em lote − 1 apagada).** **Parâmetros nas consultas (§:cliente§) são SEMPRE parametrizados (sem concatenação: injeção de SQL: C10.7/10).**

### Transações e lote (medido)
**§@Transaction§ garante atomicidade (tudo ou nada); §@Insert suspend fun inserirTodos(List)§ usa uma transação implícita: medido **≈ 95 ms para 1.000 inserções** (JVM/Robolectric; compare com a C10.7/10: SQLite uma a uma 5.826 ms, transação 245 ms, batch 32 ms: no Room, evite loops de §inserir§ unitário).** **Os valores em dispositivo diferem (armazenamento, WAL: o Room usa o modo WAL por padrão); não foram medidos.**

### Migrações
**Mudou o esquema? Aumente §version§ e forneça uma §Migration(1, 2)§ (SQL: §ALTER TABLE ... ADD COLUMN§) ou *AutoMigration* (com §exportSchema = true§ e o esquema JSON versionado). §fallbackToDestructiveMigration()§ APAGA os dados: só em dev.** **Teste migrações com o §MigrationTestHelper§ (instrumentado: não executado; o laboratório usou §exportSchema = false§).** **Regras (C10.7/10): uma migração por salto, nunca editar as publicadas, testar a partir de cada versão anterior.**

### DataStore
**§DataStore<Preferences>§ (chave-valor tipado: §stringPreferencesKey§, §intPreferencesKey§) e *Proto DataStore* (objetos tipados com Protobuf).** **API assíncrona: §data: Flow<Preferences>§ e §edit { }§ (transacional e serializada).** **Medido: tema padrão "claro"; após §definirTema("escuro")§ → "escuro"; 100 chamadas concorrentes de §incrementar()§ (cada uma lê e grava dentro de §edit§) deram **100** sem perda (comparar: §var§ sem proteção perdeu 84% na C9.3).** **Substitui o SharedPreferences (síncrono, sem garantias de consistência e com risco de ANR).** **Segredos não vão no DataStore em texto: use o Keystore/EncryptedSharedPreferences-equivalentes (não executados).**

### Escolha
| Dado | Solução |
|---|---|
| **Preferências simples** | **DataStore Preferences** |
| **Objetos tipados pequenos** | **Proto DataStore** |
| **Dados relacionais e consultas** | **Room** |
| **Arquivos** | **armazenamento interno/MediaStore** |
| **Segredos** | **Keystore (criptografia de hardware)** |
**Offline-first (C10.1/5): Room como fonte única de verdade + sincronização (WorkManager) e outbox.**

### Testes
**Banco em memória (§Room.inMemoryDatabaseBuilder§) com Robolectric na JVM (executado: 1 teste, transação e Flow); DataStore com arquivo temporário (executado).** **Em dispositivo: testes instrumentados com o banco real; migrações; desempenho em armazenamento real (não executados).** **§allowMainThreadQueries()§ só em testes.**

### Boas práticas
- **Room com Flow como fonte única; DAOs pequenos.**
- **Transações e lotes em vez de laços de insert.**
- **Migrações versionadas e testadas; nunca destrutivas em produção.**
- **DataStore no lugar de SharedPreferences.**
- **Consultas parametrizadas e índices para consultas frequentes.**
- **Testes em memória e instrumentados.**

### Executado e não executado
**Executado:** **Room (Flow, transação, lote), DataStore (leitura, escrita, concorrência) na JVM.** **Não executado:** **migrações, AutoMigration, Proto DataStore, banco em dispositivo, criptografia.**`,
  concepts: [
    { term: 'Room', def: 'Biblioteca do Jetpack que abstrai o SQLite com entidades, DAOs e verificação em compilação.' },
    { term: 'DAO', def: 'Interface que declara as operações de acesso a dados.' },
    { term: 'DataStore', def: 'Armazenamento assíncrono de preferências e objetos tipados do Jetpack.' },
    { term: '@Transaction', def: 'Anotação que executa o método em uma transação atômica.' },
    { term: 'Migration', def: 'Passo de alteração do esquema entre versões do banco.' },
    { term: 'KSP', def: 'Processamento de símbolos do Kotlin usado pelo Room para gerar código.' },
    { term: 'Fonte única de verdade', def: 'Componente responsável por um dado, evitando cópias divergentes.' },
    { term: 'WAL', def: 'Modo de journaling do SQLite com leitura concorrente.' }
  ],
  examples: R`**Analogia:** **o arquivo com fichário e o caderno de anotações.** **Room é o arquivo com fichas e índices (e avisa quem observa quando uma ficha muda); DataStore é o caderno de preferências com uma caneta só: quem quer escrever espera a vez (100 incrementos sem perda).**

**Exemplo concreto (executado):** **ana: [1200] → [1, 2] após a transação; 1.003 linhas; 1.000 inserções ≈ 95 ms; DataStore: 100 incrementos concorrentes = 100.**`,
  code: [{ title: 'Preferências com DataStore (Armazenamento.kt)', lang: 'kotlin', code: R`class Preferencias(private val store: DataStore<Preferences>) {
    private val vezes = intPreferencesKey("vezes")
    suspend fun incrementar(): Int { var novo = 0; store.edit { novo = (it[vezes] ?: 0) + 1; it[vezes] = novo }; return novo }
}`, notes: [{ l: 3, t: 'edit é transacional e serializado.' }] }],
  bestPractices: ['Room como fonte única com Flow.', 'Transações e lotes.', 'Migrações testadas.', 'DataStore em vez de SharedPreferences.', 'Consultas parametrizadas.', 'Banco em memória nos testes.', 'Nunca destrutivo em produção.'],
  mistakes: ['Laço de inserts unitários.', 'fallbackToDestructiveMigration em produção.', 'Consultas na thread principal.', 'SharedPreferences para tudo.', 'Segredos em texto no DataStore.', 'Sem índices.', 'Esquema sem versão exportada.'],
  market: R`**Room + Flow + DataStore é o conjunto padrão de persistência Android;** **migrações e transações são cobradas em revisões.**`,
  summary: R`Room (KSP) gera os DAOs e verifica o SQL em compilação, com Flow reativo e @Transaction atômica; no laboratório (JVM/Robolectric) ana passou de [1200] a [1, 2] pela transação, o banco chegou a 1.003 linhas e 1.000 inserções em lote levaram ≈ 95 ms. O DataStore gravou o tema e processou 100 incrementos concorrentes sem perda. Migrações precisam de version e Migration testadas (nunca destrutivas). Migrações, Proto DataStore, banco em dispositivo e criptografia não foram executados.`,
  refs: [REF.room, REF.dataStore, REF.ksp, REF.robolectric],
  cards: [
    { q: 'O que o KSP faz no Room?', a: 'Gera os DAOs e verifica as consultas SQL em compilação.' },
    { q: 'Por que usar DataStore em vez de SharedPreferences?', a: 'É assíncrono, transacional e consistente (100 incrementos concorrentes = 100).' },
    { q: 'Como inserir muitas linhas no Room?', a: 'Com @Insert de lista (transação implícita), não um laço de inserts (1.000 em ≈ 95 ms).' },
    { q: 'Quando usar fallbackToDestructiveMigration?', a: 'Só em desenvolvimento; apaga os dados.' }
  ]
}),
L({
  id: 'ka-09', moduleId: 'm4', order: 9, minutes: 85, tags: ['MVVM', 'UDF', 'camadas', 'repositório', 'domínio', 'arquitetura Android', 'fonte única de verdade'],
  title: 'Arquitetura Android: MVVM e fluxo unidirecional de dados (UDF) com camadas de UI, domínio e dados',
  objectives: ['Aplicar as camadas da arquitetura recomendada (UI, domínio opcional, dados) e a regra de dependência', 'Implementar UDF: estado desce, eventos sobem, com uma fonte única de verdade', 'Estruturar repositórios com Room e rede (offline-first) e casos de uso', 'Relacionar com as arquiteturas de Flutter e RN já vistas'],
  intro: R`**O guia oficial do Android recomenda camadas (UI, domínio opcional, dados), fonte única de verdade, fluxo unidirecional e estado de UI imutável.** **No laboratório essas peças aparecem em miniatura e foram testadas: repositório por interface (§PedidosRepositorio§ com um falso em testes), ViewModel com estado selado, tela Compose com §when§ exaustivo, Room e DataStore na camada de dados — 11 testes na JVM passaram.**`,
  theory: R`### As camadas
| Camada | Responsabilidade | No laboratório |
|---|---|---|
| **UI** | **desenhar o estado e enviar eventos** | **§Contador§, §TelaPedidos§ (Compose); §MainActivity§** |
| **State holder** | **estado de UI e lógica de apresentação** | **§PedidosViewModel§ (StateFlow)** |
| **Domínio (opcional)** | **casos de uso/regras reutilizáveis** | **(não incluído; ver C10.7/13)** |
| **Dados** | **repositórios, fontes locais e remotas** | **§PedidosRepositorio§, §Banco§/§PedidoDao§ (Room), §Preferencias§ (DataStore)** |
**Regra de dependência: UI → (domínio) → dados; a UI nunca fala com o banco ou a rede diretamente.** **A mesma estrutura de C10.7/13 e C10.8: no Flutter, Cubit/Riverpod; em RN, hooks/stores; aqui, ViewModel.**

### Fluxo unidirecional (UDF)
**Eventos sobem (clique → ViewModel), estado desce (ViewModel → UI), com um estado de UI IMUTÁVEL e selado (aula 3).** **O repositório é a fonte única de verdade: o Room emite Flows e o ViewModel os transforma em estado (§stateIn§).** **Efeitos de uma vez (navegação, mensagem) por canais/consumo de estado, não como estado persistente (repetiriam na rotação).**

### Repositório offline-first
**O repositório expõe §Flow§ do banco local; uma sincronização em segundo plano (WorkManager) atualiza o banco a partir da rede e envia a *outbox* (C10.1/5).** **A UI só lê o Room.** **Medido: o Room emitiu a mudança de transação ([1200] → [1, 2]) e o ViewModel converte resultados em estados; a rede e o WorkManager não foram executados.** **Estratégias de cache e invalidação: C10.8/4.**

### Casos de uso (domínio)
**Camada opcional: use quando há regras de negócio reaproveitadas por vários ViewModels (§CalcularFrete§), com §operator fun invoke()§; evite casos de uso pass-through (C10.8/3).** **Domínio em Kotlin puro (sem Android) testável na JVM.**

### Testes por camada
- **ViewModel: JVM, repositório falso, tempo virtual (medido).**
- **Repositório/DAO: Room em memória (medido).**
- **UI: Compose com Robolectric (medido) e testes instrumentados.**
- **Arquitetura: testes de dependências (Konsist, ArchUnit: não executados; ideia da C10.7/13).**

### Erros e estado
**Erros esperados como tipos (§Resultado§ sealed), traduzidos em estados de UI; exceções para o inesperado; falhas de rede não destroem o conteúdo já mostrado (estado "Dados com erro de atualização").**

### Navegação e escopo
**Navigation Compose (rotas tipadas), ViewModel por destino (§hiltViewModel()§ ou factory), estado compartilhado entre telas por um ViewModel de escopo maior ou repositório; deep links e proteção de rotas (C10.7/5; C10.2/3).** **Não executados.**

### Boas práticas
- **Camadas e regra de dependência; fonte única de verdade.**
- **Estado de UI imutável e selado; UDF.**
- **Repositórios por interface; fakes nos testes.**
- **Offline-first com Room como fonte e sincronização em segundo plano.**
- **Casos de uso só com regra.**
- **Teste cada camada e verifique as dependências.**

### Roteiro de revisão da arquitetura
- **A UI conhece apenas ViewModels e estados, nunca DAOs ou clientes de rede?**
- **Cada dado tem um repositório como fonte única e o Room (ou a rede) não é acessado de dois lugares?**
- **O estado de UI é imutável e as ações do usuário são funções do ViewModel?**
- **Existe um teste para cada camada (ViewModel com fake, DAO em memória, Compose por semântica)?**
- **A sincronização de rede e a outbox rodam em segundo plano (WorkManager) e a UI continua lendo só o banco local?**
- **As dependências entre módulos e camadas são verificadas em CI?**

### Executado e não executado
**Executado:** **ViewModel, repositório falso, Room e DataStore, testes de cada camada.** **Não executado:** **camada de domínio, sincronização em rede, Navigation Compose, testes de arquitetura.**`,
  concepts: [
    { term: 'UDF', def: 'Fluxo unidirecional de dados em que o estado desce e os eventos sobem.' },
    { term: 'MVVM', def: 'Padrão em que a View observa um ViewModel que expõe estado e recebe eventos.' },
    { term: 'Fonte única de verdade', def: 'Componente responsável por um dado, evitando cópias divergentes.' },
    { term: 'Camada de dados', def: 'Conjunto de repositórios e fontes de dados da aplicação.' },
    { term: 'Caso de uso', def: 'Classe que encapsula uma operação de negócio reutilizável.' },
    { term: 'Offline-first', def: 'Arquitetura em que o banco local é a fonte da verdade e a rede sincroniza.' },
    { term: 'State holder', def: 'Objeto que mantém e produz o estado de UI, como o ViewModel.' },
    { term: 'Outbox', def: 'Tabela local de operações pendentes de envio ao servidor.' }
  ],
  examples: R`**Analogia:** **a cozinha com pass-through.** **O cliente (UI) faz o pedido (evento); o chef de turno (ViewModel) combina as peças e entrega o prato (estado); o estoque (Room) é a fonte da verdade e o fornecedor (rede) o reabastece em segundo plano.**

**Exemplo concreto (executado):** **11 testes JVM passaram cobrindo ViewModel, Compose, Room, DataStore e ciclo de vida.**`,
  code: [{ title: 'UDF mínima (PedidosViewModel.kt + MainActivity.kt)', lang: 'kotlin', code: R`class PedidosViewModel(private val repo: PedidosRepositorio) : ViewModel() { val ui: StateFlow<PedidosUi>; fun carregar() { /* evento */ } }
@Composable fun TelaPedidos(vm: PedidosViewModel) {
    val ui by vm.ui.collectAsStateWithLifecycle()      // estado desce
    LaunchedEffect(Unit) { vm.carregar() }              // evento sobe
}`, notes: [{ l: 3, t: 'Coleta respeitando o ciclo de vida.' }] }],
  bestPractices: ['Camadas e fonte única.', 'UDF com estado imutável.', 'Repositórios por interface.', 'Offline-first.', 'Casos de uso só com regra.', 'Testes por camada.', 'Verifique as dependências.'],
  mistakes: ['UI acessando banco/rede.', 'Estado duplicado.', 'Casos de uso pass-through.', 'Eventos como estado.', 'ViewModel gigante.', 'Sem fakes.', 'Ignorar o offline.'],
  market: R`**Arquitetura é o núcleo das entrevistas Android seniores;** **UDF e offline-first são o vocabulário esperado.**`,
  summary: R`A arquitetura recomendada tem UI, state holder (ViewModel), domínio opcional e dados, com fluxo unidirecional, estado de UI imutável e uma fonte única de verdade (o Room, no offline-first). No laboratório as camadas existem em miniatura (Compose, PedidosViewModel, PedidosRepositorio com fake, Room e DataStore) e foram testadas em 11 testes JVM; domínio, sincronização de rede, Navigation Compose e testes de arquitetura não foram executados.`,
  refs: [REF.arch, REF.stateHolders, REF.viewModel, REF.room],
  cards: [
    { q: 'O que é UDF?', a: 'Estado desce da fonte para a UI e eventos sobem da UI para a lógica.' },
    { q: 'Qual a fonte única de verdade no offline-first?', a: 'O banco local (Room), sincronizado com a rede em segundo plano.' },
    { q: 'Quando criar uma camada de domínio?', a: 'Quando há regras reaproveitadas por vários ViewModels; evite pass-through.' },
    { q: 'Como testar cada camada?', a: 'ViewModel com fakes e tempo virtual; Room em memória; Compose com Robolectric.' }
  ]
}),
L({
  id: 'ka-10', moduleId: 'm4', order: 10, minutes: 80, tags: ['Hilt', 'Dagger', 'injeção de dependências', 'KSP', 'escopos', 'testes', 'ViewModel'],
  title: 'Injeção de dependências com Hilt: componentes, escopos, módulos e testes (documentação oficial; sem execução)',
  objectives: ['Explicar a injeção por construtor e o grafo gerado em compilação por Dagger/Hilt', 'Usar @HiltAndroidApp, @AndroidEntryPoint, @Inject, @Module/@Provides/@Binds e escopos', 'Injetar ViewModels e substituir dependências em testes', 'Comparar com a injeção manual e com get_it/Riverpod'],
  intro: R`**Hilt é a biblioteca de injeção de dependências recomendada para Android, construída sobre o Dagger: o grafo é gerado e verificado EM COMPILAÇÃO (erros de dependência viram erros de build, não de execução).** **IMPORTANTE: o Hilt NÃO foi incluído nem executado no laboratório (só Room usou o KSP); a injeção foi feita por construtor manual (§PedidosViewModel(repo)§ com §RepositorioFalso§ nos testes). Esta aula vem da documentação oficial; a lógica de injeção é a mesma validada em Dart/Flutter (C10.7/12 e C10.8/5).**`,
  theory: R`### Por que injetar
**O mesmo princípio de toda a C10: dependa de interfaces e receba as dependências por construtor; assim os testes substituem as reais por falsas (medido: §PedidosViewModel§ testado com §RepositorioFalso§).** **O custo manual cresce com o grafo: montar fábricas de ViewModels, escopos por Activity/app e ciclos de vida. Hilt automatiza.**

### Hilt em resumo
- **§@HiltAndroidApp class App : Application()§: gera o componente raiz.**
- **§@AndroidEntryPoint§ em Activity/Fragment/Service: permite §@Inject§ de campos.**
- **§@HiltViewModel class PedidosViewModel @Inject constructor(private val repo: PedidosRepositorio) : ViewModel()§ e §hiltViewModel()§ no Compose.**
- **Módulos: §@Module @InstallIn(SingletonComponent::class) abstract class Binds { @Binds abstract fun repo(impl: PedidosRepositorioImpl): PedidosRepositorio }§; §@Provides§ para objetos que você não controla (Room, Retrofit, DataStore).**
- **Escopos: §@Singleton§ (app), §@ActivityRetainedScoped§, §@ViewModelScoped§, §@ActivityScoped§: a vida útil do objeto = a do componente (C10.8/5: app, sessão, tela).**
- **O processador (KSP ou kapt) gera o código em compilação: o laboratório já usa o KSP com o Room (compilou e rodou: Room 2.8.3 + KSP 2.3.6). A integração Hilt + AGP 9 + KSP deve ser verificada na versão usada (não executado).**

### Verificação em compilação
**Dependência faltando, ciclo ou escopo incompatível → erro de build com a cadeia explicada (diferente do get_it, que falha em execução: C10.7/12).** **Isso evita o "registro esquecido" que só aparece em produção.**

### Testes com Hilt
**§@HiltAndroidTest§ + §HiltAndroidRule§ e §@TestInstallIn§/§@UninstallModules§ substituem módulos por falsos; testes de unidade de classes injetáveis nem precisam do Hilt (construtor + fakes).** **Testes instrumentados com Hilt exigem emulador/dispositivo (não executados); com Robolectric também é possível (não executado).**

### Alternativas
| Abordagem | Quando |
|---|---|
| **Construtor manual + composition root** | **apps pequenos; a base de tudo (usada no laboratório)** |
| **Hilt/Dagger** | **apps médios e grandes; verificação em compilação** |
| **Koin (service locator)** | **simplicidade; verificação em execução (como get_it)** |
| **Metro/kotlin-inject** | **injeção em compilação para Kotlin Multiplatform** |
**Em Kotlin Multiplatform (C10.5), Hilt não serve ao código compartilhado: use Koin/kotlin-inject.**

### Boas práticas
- **Construtor primeiro; um container só para montar o grafo.**
- **Interfaces para o que muda ou precisa de fakes.**
- **Escopos mínimos necessários; descarte por sessão (logout).**
- **Testes de unidade sem o container.**
- **Cuidado com versões de Hilt/Dagger/KSP/AGP: atualize em conjunto.**

### Roteiro de adoção do Hilt
- **O grafo cabe em construtores simples? Se sim, a injeção manual ainda basta.**
- **Quais objetos precisam viver por app, por sessão e por tela (escopos)?**
- **Que dependências precisam de substituição em testes (rede, relógio, banco) e como o módulo de teste as troca?**
- **As versões de AGP, KSP, Hilt e Kotlin foram testadas juntas no CI?**
- **O código de domínio compartilhado (KMP) continua sem anotações do Hilt?**
- **O logout descarta o que pertence à sessão do usuário?**
- **Há um plano de migração do Dagger/Hilt para Koin ou kotlin-inject se o projeto virar multiplataforma?**

### Executado e não executado
**Executado:** **injeção manual por construtor com fakes e KSP com Room.** **Não executado:** **Hilt/Dagger, escopos, @HiltAndroidTest, integração Hilt + AGP 9.**`,
  concepts: [
    { term: 'Hilt', def: 'Biblioteca de injeção de dependências para Android baseada no Dagger.' },
    { term: 'Dagger', def: 'Framework de injeção que gera o grafo em tempo de compilação.' },
    { term: '@Inject', def: 'Anotação que marca construtores ou campos injetáveis.' },
    { term: '@Module', def: 'Classe que ensina o Hilt a criar dependências.' },
    { term: '@Singleton', def: 'Escopo com uma instância por aplicação.' },
    { term: '@HiltViewModel', def: 'Anotação que permite injetar dependências em um ViewModel.' },
    { term: 'kapt/KSP', def: 'Processadores de anotações usados para gerar código.' },
    { term: 'Composition root', def: 'Ponto único onde o grafo de objetos é montado.' }
  ],
  examples: R`**Analogia:** **o catálogo de peças com inspeção na fábrica.** **Hilt verifica na fábrica (compilação) que toda peça pedida existe e encaixa; um registro manual só descobre a peça faltando quando o carro já está na estrada.**

**Exemplo concreto (executado, injeção manual):** **PedidosViewModel(repo) testado com RepositorioFalso; KSP gerou o Room.**`,
  code: [{ title: 'Hilt (conceitual, não executado)', lang: 'kotlin', code: R`@HiltViewModel class PedidosViewModel @Inject constructor(private val repo: PedidosRepositorio) : ViewModel()
@Module @InstallIn(SingletonComponent::class) abstract class DadosModule { @Binds abstract fun repo(i: PedidosRepositorioImpl): PedidosRepositorio }
@Composable fun Tela(vm: PedidosViewModel = hiltViewModel()) { /* ... */ }`, notes: [{ l: 2, t: 'A interface é ligada à implementação em compilação.' }] }],
  bestPractices: ['Construtor e interfaces primeiro.', 'Verificação em compilação.', 'Escopos mínimos.', 'Testes sem o container.', 'Atualize as versões em conjunto.', 'Descarte escopos de sessão no logout.', 'Documente a vida útil.'],
  mistakes: ['@Singleton para tudo.', 'Field injection em classes de domínio.', 'Dependências circulares.', 'Misturar versões de Hilt, KSP e AGP.', 'Testar só com o container.', 'Segredos em módulos.', 'Locator escondido.'],
  market: R`**Hilt aparece em quase toda vaga Android de médio e grande porte;** **explicar escopos e a verificação em compilação** **é esperado.**`,
  summary: R`O Hilt (Dagger) gera e verifica o grafo de dependências em compilação, com @HiltAndroidApp, @AndroidEntryPoint, @HiltViewModel, módulos (@Binds/@Provides) e escopos (@Singleton, ViewModelScoped, ActivityRetained). No laboratório a injeção foi manual por construtor (ViewModel testado com repositório falso) e o KSP gerou o Room; o Hilt em si não foi executado. Prefira construtor e interfaces, escopos mínimos, testes sem o container e atualize AGP, Hilt e KSP em conjunto.`,
  refs: [REF.hilt, REF.ksp, REF.arch],
  cards: [
    { q: 'Qual a vantagem do Hilt sobre um service locator?', a: 'O grafo é verificado em compilação: dependências faltando viram erro de build.' },
    { q: 'O que é @HiltViewModel?', a: 'Permite injetar dependências no ViewModel por construtor.' },
    { q: 'Para que servem @Binds e @Provides?', a: 'Ligar interfaces a implementações e criar objetos que você não controla.' },
    { q: 'Hilt serve ao código compartilhado em KMP?', a: 'Não: use Koin ou kotlin-inject.' }
  ]
}),
L({
  id: 'ka-11', moduleId: 'm5', order: 11, minutes: 90, tags: ['modularização', 'performance', 'R8', 'tamanho do APK', 'baseline profiles', 'ANR', 'Gradle', 'build'],
  title: 'Modularização e performance Android: R8, tamanho do APK, tempo de build e o que exige profilers e dispositivo',
  objectives: ['Planejar a modularização de um app por feature/camada e seus custos de build', 'Medir o efeito do R8 (minificação) no tamanho do APK e interpretar o conteúdo', 'Conhecer as ferramentas de desempenho (Baseline Profiles, Macrobenchmark, Profiler, StrictMode) e o que não foi medido', 'Evitar ANRs e jank com as práticas documentadas'],
  intro: R`**Performance Android envolve partida, fluidez, memória, tamanho e build.** **Medido no laboratório (AGP 9.0.1, Gradle 9.1.0): o APK de debug do app Compose mínimo tem **11.660.393 bytes (11,7 MB)** (24 s de §assembleDebug§); o de release com R8 e minificação tem **1.264.418 bytes (1,26 MB)** (112 s), dos quais §classes.dex§ ocupa **1.222.040 bytes**; ou seja, o R8 e a remoção de símbolos reduziram o APK em ≈ **89%**. Partida, FPS e memória em dispositivo NÃO foram medidos.**`,
  theory: R`### Tamanho do app (medido)
| Artefato (app Compose mínimo) | Tamanho | Tempo de build |
|---|---|---|
| **APK debug** | **11.660.393 B (11,7 MB)** | **24 s** |
| **APK release (R8, minify)** | **1.264.418 B (1,26 MB)** | **112 s** |
| **§classes.dex§ do release** | **1.222.040 B** | **—** |
| **§resources.arsc§ do release** | **472.552 B** | **—** |
**O R8 (§isMinifyEnabled = true§) encolhe, ofusca e otimiza o código (remove classes e métodos não usados do Compose/Material), e o APK de release não leva símbolos de depuração. Resultado: **−89% (11,7 MB → 1,26 MB)** neste app.** **Regras *keep* (§proguard-rules.pro§) protegem o que é usado por reflexão (bibliotecas de serialização); teste o release (R8 pode quebrar código com reflexão).** **Os arquivos de mapeamento (§mapping.txt§) devem ser guardados para decifrar stack traces.**
**CUIDADO ao comparar com Flutter e RN: o app Compose mínimo (1,26 MB) usa o runtime do Android e as bibliotecas Compose incluídas pelo R8; o Flutter (15,3 MB arm64; 43,4 MB universal: C10.7/17) leva o próprio motor, e o RN leva Hermes e o runtime nativo (não medido). Um app real com mais funções cresce em todas as pilhas; a C10.5 usa esses números com as ressalvas.** **O APK foi gerado sem assinatura (release unsigned): assinatura e AAB: C10.7/20 (a mesma lógica; não repetida).**

### Tempo de build
**Primeiro build (download de dependências, Gradle e KSP): ≈ 2 min 15 s; §assembleDebug§ seguinte: 24 s; §assembleRelease§ com R8: 112 s; testes de unidade completos: 1 min 14 s a 1 min 57 s (inclui compilação e Robolectric).** **Reduções: cache do Gradle (build cache), execução paralela, configuration cache, módulos (só o alterado recompila), KSP em vez de kapt, atualizar AGP/Gradle (medido: o AGP 9 exigiu remover o plugin kotlin.android).** **Valores desta máquina e do contêiner (volume com cache de dependências): variam.**

### Modularização
**Dividir o app em módulos Gradle por camada e/ou feature (§:app§, §:core:data§, §:core:ui§, §:feature:pedidos§...):** **builds incrementais e paralelos, fronteiras reais (um módulo só vê o que declara), equipes independentes, *dynamic feature delivery*; custos: configuração e mais complexidade (C10.1/6; C10.8/6: pacotes e workspaces no Dart).** **Regras: features não dependem de features; contratos em módulos pequenos de API; *convention plugins* para configuração comum; verificar dependências (ciclos).** **Comece monolítico e módulos quando o build ou as equipes pedirem, medindo. O laboratório tem um módulo (§:app§): o ganho de modularização não foi medido.**

### Performance de execução: o que e como medir (não executado)
- **Partida (a frio, morna, quente): *Macrobenchmark* mede a partida em dispositivo; *Baseline Profiles* pré-compilam os caminhos críticos (partida e rolagem mais rápidas, documentado pelo Android).**
- **Fluidez: *JankStats*, Perfetto/*System Trace*, Android Studio Profiler, Layout Inspector (recomposições do Compose).**
- **Memória e vazamentos: LeakCanary, Memory Profiler; imagens (Coil) redimensionadas; listas virtualizadas.**
- **ANR e E/S na Main: StrictMode em debug, Android vitals no Play Console.**
- **Energia e rede: Battery Historian, Network Inspector; WorkManager com restrições.**
**Meça em build de release (R8), em dispositivo modesto e com perfil (Baseline Profile instalado).**

### Compose e desempenho
**Recomposições desnecessárias: estado lido tão baixo quanto possível, tipos estáveis, chaves em LazyColumn, §derivedStateOf§ para estados derivados, adiar leituras (lambdas de Modifier), evitar alocações em composables; relatório do compilador do Compose mostra estabilidade (não executado). Medido: a recomposição foi local ao §Contador§ (chamador compôs 1 vez após 2 cliques).**

### Boas práticas
- **Release com R8 testado; guardar o mapping.**
- **Medir no dispositivo (Macrobenchmark, Profiler) e acompanhar Android vitals.**
- **Baseline Profiles para partida e rolagem.**
- **Nunca bloquear a Main; StrictMode em debug.**
- **Modularizar por necessidade medida.**
- **Orçamentos de tamanho e de build no CI.**

### Executado e não executado
**Executado:** **assembleDebug e assembleRelease (R8) com tamanhos e tempos; conteúdo do APK.** **Não executado:** **partida, FPS, memória, Baseline Profiles, Macrobenchmark, StrictMode, modularização em vários módulos, AAB e assinatura.**`,
  concepts: [
    { term: 'R8', def: 'Ferramenta do Android que minifica, ofusca e otimiza o código.' },
    { term: 'Baseline Profile', def: 'Perfil de código crítico pré-compilado para acelerar partida e rolagem.' },
    { term: 'Macrobenchmark', def: 'Biblioteca para medir partida e fluidez em dispositivos.' },
    { term: 'Módulo Gradle', def: 'Unidade de build e de dependência de um projeto Android.' },
    { term: 'ANR', def: 'Aplicativo não responde, causado por bloqueio da thread principal.' },
    { term: 'Jank', def: 'Perda de quadros que causa travadas na interface.' },
    { term: 'mapping.txt', def: 'Arquivo que mapeia nomes ofuscados aos originais.' },
    { term: 'Configuration cache', def: 'Recurso do Gradle que reutiliza a configuração do build.' }
  ],
  examples: R`**Analogia:** **a mala de viagem.** **O R8 é a arrumação a vácuo: o mesmo conteúdo útil em 11% do volume (11,7 MB → 1,26 MB), mas é preciso conferir se nada essencial foi deixado para trás (testar o release).**

**Exemplo concreto (executado):** **APK debug 11,66 MB (24 s); release R8 1,26 MB (112 s); classes.dex 1,22 MB.**`,
  code: [{ title: 'Release com R8 (app/build.gradle.kts)', lang: 'kotlin', code: R`buildTypes {
    release {
        isMinifyEnabled = true          // R8: minifica, ofusca, remove código não usado
        proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
    }
}`, notes: [{ l: 3, t: 'Guarde o mapping.txt de cada versão.' }] }],
  bestPractices: ['R8 em release e testes do release.', 'Guardar o mapping.', 'Medir em dispositivo com Macrobenchmark e Profiler.', 'Baseline Profiles.', 'Main livre de bloqueios.', 'Modularizar por necessidade medida.', 'Orçamentos no CI.'],
  mistakes: ['Publicar sem minificar.', 'Regras keep ausentes para reflexão.', 'Medir em debug.', 'Modularizar sem medir.', 'Ignorar o tempo de build.', 'Comparar tamanhos de apps diferentes sem ressalvas.', 'Perder o mapping.txt.'],
  market: R`**Tamanho, partida e ANR afetam retenção e notas na Play;** **saber medir e reduzir com R8, Baseline Profiles e módulos** **é diferencial sênior.**`,
  summary: R`Medido (AGP 9.0.1): o APK debug do app Compose mínimo tem 11.660.393 bytes (24 s) e o release com R8 1.264.418 bytes (112 s; classes.dex de 1.222.040), uma redução de ≈ 89%. O primeiro build levou ≈ 2 min 15 s e os testes completos 1 min 14 s a 1 min 57 s. Modularização por feature/camada acelera builds incrementais e dá fronteiras reais, mas só se justifica quando medida (o laboratório tem um módulo). Partida, fluidez e memória exigem dispositivo e ferramentas (Macrobenchmark, Baseline Profiles, Profiler, StrictMode), que não foram executadas. Os tamanhos não são comparáveis diretamente com Flutter/RN.`,
  refs: [REF.perf, REF.r8, REF.modular, REF.arch],
  cards: [
    { q: 'Quanto o R8 reduziu o APK do laboratório?', a: 'De 11,66 MB (debug) para 1,26 MB (release minificado), ≈ 89%.' },
    { q: 'Para que servem os Baseline Profiles?', a: 'Pré-compilar caminhos críticos para acelerar partida e rolagem (medidos em dispositivo, não aqui).' },
    { q: 'Quando modularizar?', a: 'Quando o tempo de build ou as equipes justificarem, medindo antes e depois.' },
    { q: 'Por que guardar o mapping.txt?', a: 'Para decifrar stack traces de produção após a ofuscação.' }
  ]
})
];
