// C9.3 — Kotlin no backend. Aulas 1 a 4 (Kotlin para backend, coroutines, Ktor, arquitetura de aplicações Java/Kotlin).
import { REF as J } from './c92-a.mjs';
const R = String.raw;

export const REF = {
  ...J,
  adr: { title: 'Architectural Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guia' },
  kotlinDocs: { title: 'Kotlin — Documentation', url: 'https://kotlinlang.org/docs/home.html', kind: 'doc' },
  kotlinNull: { title: 'Kotlin — Null safety', url: 'https://kotlinlang.org/docs/null-safety.html', kind: 'doc' },
  kotlinJava: { title: 'Kotlin — Calling Java from Kotlin (tipos de plataforma)', url: 'https://kotlinlang.org/docs/java-interop.html', kind: 'doc' },
  kotlinSealed: { title: 'Kotlin — Sealed classes and interfaces', url: 'https://kotlinlang.org/docs/sealed-classes.html', kind: 'doc' },
  coroutines: { title: 'Kotlin — Coroutines guide', url: 'https://kotlinlang.org/docs/coroutines-guide.html', kind: 'guia' },
  coroutinesRepo: { title: 'kotlinx.coroutines (repositório)', url: 'https://github.com/Kotlin/kotlinx.coroutines', kind: 'doc' },
  cancellation: { title: 'Kotlin — Cancellation and timeouts', url: 'https://kotlinlang.org/docs/cancellation-and-timeouts.html', kind: 'doc' },
  flowDocs: { title: 'Kotlin — Asynchronous Flow', url: 'https://kotlinlang.org/docs/flow.html', kind: 'doc' },
  ktor: { title: 'Ktor — Documentation', url: 'https://ktor.io/docs/welcome.html', kind: 'doc' },
  ktorServer: { title: 'Ktor — Server: create a new project and routing', url: 'https://ktor.io/docs/server-routing.html', kind: 'doc' },
  kotlinSpring: { title: 'Spring Framework — Kotlin support', url: 'https://docs.spring.io/spring-framework/reference/languages/kotlin.html', kind: 'doc' },
  allopen: { title: 'Kotlin — All-open compiler plugin (plugin kotlin-spring)', url: 'https://kotlinlang.org/docs/all-open-plugin.html', kind: 'doc' },
  kotlinMaven: { title: 'Kotlin — Maven', url: 'https://kotlinlang.org/docs/maven.html', kind: 'doc' },
  mavenKotlin: { title: 'Maven Central — kotlin-maven-plugin', url: 'https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-maven-plugin/', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'kt-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['Kotlin', 'null safety', 'data class', 'sealed', 'extensões', 'interoperabilidade', 'sequências', 'tipos de plataforma'],
  title: 'Kotlin para backend: nulidade no sistema de tipos, data classes, sealed, extensões e a interoperabilidade com Java, executados',
  objectives: ['Escrever Kotlin idiomático para backend: val/var, data class, when exaustivo, extensões, lazy', 'Usar a nulidade do sistema de tipos e entender os tipos de plataforma vindos de Java', 'Escolher entre List e Sequence pelo custo medido', 'Entender o que o compilador gera e as consequências na JVM (classes finais, getters, null checks)'],
  intro: R`**Kotlin roda na JVM, chama e é chamada por Java e vem com decisões de linguagem que eliminam classes inteiras de bugs: a nulidade está no tipo, as classes de dados vêm prontas e o §when§ é exaustivo.** **Aqui o código foi compilado (Kotlin 2.4.21) e executado: o §null§ de uma API Java atribuído a um §String§ lançou §NullPointerException§ na atribuição; uma cadeia de coleções com 10 milhões de elementos estourou o heap, e a mesma cadeia com §Sequence§ respondeu sem alocar listas.**`,
  theory: R`### Por que Kotlin no backend
**Kotlin (JetBrains, 2011; linguagem oficial do Android desde 2019) compila para bytecode da JVM (e para JS/nativo), interopera 100% com bibliotecas Java e é suportada de primeira classe por Spring, Ktor, Micronaut, Quarkus, Gradle.** **Ganhos para backend:** **código mais curto, segurança contra §null§, imutabilidade por padrão, funções de extensão, corrotinas (aula 2) e DSLs.** **Custos:** **tempo de compilação maior, um segundo idioma na equipe, ferramentas Java que não conhecem Kotlin (precisam de plugins), e armadilhas de interoperabilidade (aula 4).**

### Declarações, tipos e inferência
- **§val§ (somente leitura) e §var§ (mutável); prefira §val§.** **Tipos inferidos, declaráveis (§val x: Int = 3§).**
- **Tudo é objeto na linguagem (§Int§, §Long§ são compilados para primitivos quando possível).** **Sem conversões numéricas implícitas (§toLong()§).**
- **Funções:** §fun soma(a: Int, b: Int = 0): Int = a + b§ **(argumentos nomeados e padrão; expressão única).**
- **§==§ é igualdade estrutural (§equals§); §===§ é igualdade de referência** (**sem a armadilha do §==§ de strings do Java: C9.1/01**).
- **Interpolação** §"cliente DOLAR{p.nome}"§ **e *raw strings* §"""..."""§.**

### Nulidade no sistema de tipos
**Um tipo não nulo (§String§) nunca contém §null§; um tipo anulável (§String?§) exige tratamento:** **§c?.length§ (chamada segura: devolve §null§), §c ?: "padrão"§ (*elvis*), §c!!§ (asserção: lança §NullPointerException§), smart cast após §if (c != null)§.** **Medido:** §cliente?.length§ **= §null§; com elvis §-1§; §c!!.length§ lança §NullPointerException§; e o código §val n: Int = c.length§ **não compila** ("Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver").** **O §NullPointerException§ do Java vira, em geral, erro de compilação.**
**Tipos de plataforma (medido):** **valores vindos de Java não carregam informação de nulidade: o compilador os trata como "§String!§" (pode ser ou não nulo).** **Medido: §val v: String = System.getenv("VARIAVEL_QUE_NAO_EXISTE")§ lançou **§NullPointerException§ NA ATRIBUIÇÃO** ("getenv(...) must not be null") porque o compilador insere uma verificação ao atribuir a um tipo não nulo; declarando §String?§ o §null§ foi tratado (§?: "ausente"§).** **Regra:** **na fronteira com Java, declare o tipo anulável explicitamente quando a API pode devolver §null§ e use as anotações de nulidade (§@Nullable§, §@NonNull§, JSpecify) nas bibliotecas Java para que o Kotlin as respeite.**

### data class, copy e desestruturação
**§data class Pedido(val id: Long, val cliente: String?, val itens: List<Int> = emptyList())§ gera §equals§, §hashCode§, §toString§, §copy§ e §componentN§ (equivalente ao *record* do Java, mais flexível).** **Medido:** **dois §Pedido(1, "ana", [1, 2])§ são §==§ (estrutural) e §===§ falso; §a.copy(cliente = "bia")§ cria uma cópia; §val (id, cli) = a§ desestrutura.** **Prefira dados imutáveis (§val§, listas somente leitura) e §copy§ para "alterações".**
**§object§ (singleton), §companion object§ (membros "estáticos"), §enum class§, §value class§ (tipos *inline* com custo zero para IDs tipados: §@JvmInline value class PedidoId(val v: Long)§).**

### sealed e when exaustivo
**§sealed interface Resultado<out T>§ com §Ok§ e §Erro§; o §when§ sobre ela é exaustivo e, como expressão, não compila se faltar um caso:**
§§§
fun <T> Resultado<T>.descrever() = when (this) { is Resultado.Ok -> "ok($valor)"; is Resultado.Erro -> "erro($mensagem)" }
§§§
**Medido: §ok(5)§ e §erro(divisão por zero)§.** **Use §sealed§ para estados, comandos e resultados (alternativa tipada às exceções para erros esperados), como no Java 21 (C9.1/01).**

### Funções de extensão, escopo e lambdas
**Extensões acrescentam métodos a tipos existentes sem herança:** §fun String.slug() = lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')§ **(medido: §"Olá, Mundo Kotlin!".slug()§ = §ol-mundo-kotlin§: note que "á" foi removido pela regex; um alerta para normalizar Unicode antes).** **Funções de escopo:** §let§, §run§, §with§, §apply§, §also§ **(use com parcimônia: legibilidade).** **Lambdas com receptor permitem DSLs (Ktor, Gradle).** **Delegação:** §by lazy§ **(medido: o cálculo pesado rodou uma vez, na primeira leitura)**, §by Delegates.observable§, delegação de interfaces (§class A(b: B) : B by b§).**

### Coleções: List ansiosa x Sequence preguiçosa (medido)
**Em Kotlin, §List.map/filter§ criam uma lista nova a cada etapa (ansiosas); §asSequence()§ processa elemento a elemento, como os streams do Java (C9.1/05).**
| Cenário | List | Sequence |
|---|---|---|
| **N = 10.000.000: os 3 primeiros pares ao quadrado (heap de 247 MB)** | **§OutOfMemoryError§** (**cada etapa cria uma lista de objetos §Long§**) | **§[4, 16, 36]§ sem listas intermediárias** |
| **N = 2.000.000 (mediana de 5)** | **1.027,6 ms** | **0,203 ms** |
**Use §Sequence§ para cadeias longas sobre dados grandes ou quando só precisa dos primeiros elementos; para coleções pequenas, §List§ é mais simples e muitas vezes mais rápida.** **Tipos §List§ são *visões somente leitura* (a interface não expõe §add§), não coleções imutáveis garantidas: a lista pode ser a mesma instância mutável por trás.**

### O que o compilador gera
- **Classes e métodos são §final§ por padrão (medido: §Pedido§ é final: §true§).** **Frameworks que fazem proxy (Spring §@Transactional§, JPA lazy) precisam de classes abertas: o plugin §kotlin-spring§/§allopen§ as abre (aula 4).**
- **Propriedades viram campo + getter/setter; §@JvmField§, §@JvmStatic§, §@JvmOverloads§ controlam a visão do Java.**
- **Verificações de nulidade (§Intrinsics.checkNotNull*§) nas fronteiras.**
- **Funções de nível de arquivo viram classes §ArquivoKt§ (medido: §lab.BasicoKt§).**
- **Bytecode inline (§inline fun§) elimina o custo de lambdas.**

### Ferramentas e build
**Maven (§kotlin-maven-plugin§) ou Gradle (Kotlin DSL); versões fixadas (aqui Kotlin 2.4.21, JVM 21).** **K2 (compilador atual) é mais rápido; avisos como erros (§allWarningsAsErrors§) em CI; ktlint/detekt para estilo e análise.** **Misture Java e Kotlin no mesmo módulo: o Kotlin enxerga o Java do mesmo módulo; para o Java ver o Kotlin compile primeiro o Kotlin (configuração do plugin).**

### Executado e não executado
**Executado:** **nulidade, tipos de plataforma, data class, sealed e when, extensão, lazy, List x Sequence, classe final.** **Não executado:** **value classes, DSLs, inline e reified, kotlinx.serialization, ktlint/detekt, Kotlin Multiplatform.**`,
  concepts: [
    { term: 'Null safety', def: 'Garantia do sistema de tipos de que tipos não anuláveis nunca contêm null.' },
    { term: 'Tipo de plataforma', def: 'Tipo vindo de Java cuja nulidade o compilador Kotlin não conhece.' },
    { term: 'Operador elvis', def: 'Operador ?: que fornece um valor alternativo quando a expressão é nula.' },
    { term: 'data class', def: 'Classe de dados com equals, hashCode, toString, copy e componentes gerados.' },
    { term: 'Função de extensão', def: 'Função que acrescenta um método a um tipo existente sem herdar dele.' },
    { term: 'Sequence', def: 'Coleção preguiçosa que processa os elementos um a um pelas etapas encadeadas.' },
    { term: 'sealed interface', def: 'Interface cujas implementações são conhecidas pelo compilador, permitindo when exaustivo.' },
    { term: 'Classe final por padrão', def: 'Regra do Kotlin de que classes e métodos não são herdáveis a menos que declarados open.' }
  ],
  examples: R`**Analogia:** **o crachá com cor.** **No Java, qualquer pessoa pode estar sem crachá e o segurança só descobre na porta (NullPointerException em execução); em Kotlin o crachá "sem dados" tem outra cor (String?) e ninguém passa pela catraca sem que o segurança saiba como tratá-lo.** **Os visitantes que chegam de fora (Java) vêm com crachá cinza (tipo de plataforma) e é você quem decide a cor ao recebê-los.**

**Exemplo concreto (executado):** **§val v: String = System.getenv(...)§ lançou NullPointerException na atribuição; §(1..10_000_000).toList().map {...}§ estourou o heap de 247 MB e §asSequence()§ devolveu [4, 16, 36]; com N = 2 milhões, List levou 1.027,6 ms e Sequence 0,203 ms.**`,
  code: [
    { title: 'Nulidade, data class e sealed (Basico.kt)', lang: 'kotlin', code: R`data class Pedido(val id: Long, val cliente: String?, val itens: List<Int> = emptyList())

sealed interface Resultado<out T> {
    data class Ok<T>(val valor: T) : Resultado<T>
    data class Erro(val mensagem: String) : Resultado<Nothing>
}
fun <T> Resultado<T>.descrever() = when (this) {          // sem else: exaustivo
    is Resultado.Ok -> "ok($valor)"
    is Resultado.Erro -> "erro($mensagem)"
}
val tamanho = pedido.cliente?.length ?: -1                  // chamada segura + elvis`, notes: [{ l: 6, t: 'Acrescentar um caso quebra a compilação de todo when.' }, { l: 10, t: 'Sem NullPointerException possível aqui.' }] },
    { title: 'Fronteira com Java: declare a nulidade', lang: 'kotlin', code: R`val ruim: String = System.getenv("X")            // NullPointerException na atribuição se for null
val bom: String? = System.getenv("X")           // o null é tratado no tipo
println(bom ?: "ausente")
val soma = (1..10_000_000).asSequence().map { it * it.toLong() }.filter { it % 2 == 0L }.take(3).toList()   // [4, 16, 36]`, notes: [{ l: 2, t: 'Dado de Java: assuma anulável.' }, { l: 4, t: 'Sequence: preguiçosa, sem listas intermediárias.' }] }
  ],
  bestPractices: ['Prefira val e dados imutáveis; use data class e copy.', 'Declare tipos anuláveis na fronteira com Java e use anotações de nulidade nas bibliotecas.', 'Use sealed + when exaustivo para estados e resultados esperados.', 'Use Sequence para cadeias longas e List para coleções pequenas.', 'Use funções de escopo com parcimônia e extensões para clareza.', 'Fixe a versão do Kotlin e trate avisos como erros no CI.', 'Conheça o que o compilador gera (classes finais, getters, null checks).'],
  mistakes: ['Usar !! para silenciar o compilador.', 'Assumir que valores vindos de Java não são nulos.', 'Cadeias longas de List.map/filter em dados grandes.', 'Considerar List como imutável.', 'Abusar de funções de escopo aninhadas.', 'Esquecer que classes são finais ao usar proxies.', 'Misturar var e estado mutável sem necessidade.'],
  market: R`**Kotlin é a segunda linguagem da JVM no backend e a primeira no Android;** **explicar null safety, tipos de plataforma e sealed/when** **é o mínimo em vagas Kotlin.**`,
  summary: R`Kotlin (2.4.21 no laboratório) compila para a JVM e interopera com Java, trazendo nulidade no tipo, data classes, sealed interfaces com when exaustivo, extensões e delegação. Executado: cliente?.length = null, elvis dá -1, c!! lança NullPointerException e c.length não compila; o null de System.getenv atribuído a String lançou NullPointerException na atribuição (tipo de plataforma) e declarado String? foi tratado; data class tem equals estrutural, copy e desestruturação; when sobre sealed é exaustivo. Com N = 10 milhões, List.map estourou o heap de 247 MB enquanto a Sequence devolveu [4, 16, 36]; com 2 milhões, 1.027,6 ms contra 0,203 ms. Classes Kotlin são finais por padrão (proxies exigem open/allopen). Value classes, DSLs e serialização não foram executados.`,
  refs: [REF.kotlinDocs, REF.kotlinNull, REF.kotlinJava, REF.kotlinSealed, REF.kotlinMaven],
  cards: [
    { q: 'O que são tipos de plataforma?', a: 'Tipos vindos de Java sem informação de nulidade; atribuir um null a um tipo não nulo lança NullPointerException na atribuição.' },
    { q: 'Quando usar Sequence em vez de List?', a: 'Em cadeias longas sobre dados grandes ou quando se precisa só dos primeiros elementos (OOM com 10 milhões na List; 0,2 ms contra 1.028 ms com 2 milhões).' },
    { q: 'O que o when exaustivo garante sobre uma sealed interface?', a: 'Que todos os casos sejam tratados; faltando um, não compila.' },
    { q: 'Por que classes Kotlin podem quebrar proxies do Spring?', a: 'São finais por padrão; é preciso open ou o plugin allopen/kotlin-spring.' }
  ]
},
{
  id: 'kt-02', moduleId: 'm1', order: 2, minutes: 100, tags: ['coroutines', 'suspend', 'dispatchers', 'concorrência estruturada', 'cancelamento', 'Flow', 'Mutex', 'backpressure'],
  title: 'Coroutines: suspensão, dispatchers, concorrência estruturada, cancelamento, Flow e estado compartilhado, medidos',
  objectives: ['Explicar suspend, corrotinas leves e o custo por corrotina', 'Escolher dispatchers e evitar bloquear Dispatchers.Default', 'Aplicar concorrência estruturada, supervisorScope e cancelamento cooperativo', 'Usar Flow com buffer/conflate e proteger estado compartilhado (Mutex x atômicos)'],
  intro: R`**Corrotinas são a resposta do Kotlin à concorrência: código sequencial que suspende sem bloquear threads, organizado em escopos que cancelam e propagam erros.** **Medido: 1 milhão de corrotinas suspensas custou ≈ 479 MB (≈ 480 B cada); bloquear 200 corrotinas com §Thread.sleep§ levou 2,5 s em §Dispatchers.Default§ contra 112 ms com §delay§; e um laço sem ponto de suspensão ignorou o §cancel()§ e continuou gastando CPU.**`,
  theory: R`### suspend e corrotinas
**Uma função §suspend§ pode ser pausada sem bloquear a thread e retomada depois (por trás, uma máquina de estados gerada pelo compilador).** **Uma *corrotina* é uma computação suspensível, muito mais leve que uma thread: milhares a milhões por processo.** **Construtores:** §launch§ (dispara e devolve um §Job§), §async§ (devolve um §Deferred<T>§ com §await()§), §runBlocking§ (ponte bloqueante: **só em §main§ e testes**), §coroutineScope§, §withContext§.**
**Custo medido (JVM, §delay(100)§ em cada corrotina, 8 núcleos):**
| Corrotinas | Tempo | Heap ao final |
|---|---|---|
| **10.000** | **797 ms** | **≈ 7 MB** |
| **100.000** | **1.344 ms** | **≈ 47 MB** |
| **1.000.000** | **8.519 ms** | **≈ 479 MB** |
**Todas esperam 100 ms em paralelo: 10 mil terminaram em < 1 s e 100 mil em 1,3 s; ≈ 480 B por corrotina suspensa (objeto da continuação e do Job).** **Compare com threads virtuais do Java 21 (C9.1/07: 10.000 tarefas em 455 ms, 100.000 em 2,5 s): ordem de grandeza parecida; corrotinas são bibliotecas (cooperam com o compilador Kotlin), threads virtuais são da JVM (código bloqueante comum).**

### Dispatchers: onde roda
- **§Dispatchers.Default§:** **pool de threads ≈ núcleos para CPU.** **§Dispatchers.IO§:** **pool elástico (até 64 por padrão) para E/S bloqueante.** **§Dispatchers.Main§** (UI/Android). **§limitedParallelism(n)§** **limita a concorrência de uma visão (por exemplo, para respeitar o pool de conexões).**
- **A armadilha (medida):** **bloquear com §Thread.sleep(100)§ em 200 corrotinas:**
| Forma | Tempo |
|---|---|
| **§Dispatchers.Default§ (8 threads)** | **2.524 ms** (**200 ÷ 8 × 100 ms ≈ 2.500**) |
| **§Dispatchers.IO§ (até 64 threads)** | **408 ms** (**⌈200 ÷ 64⌉ × 100**) |
| **§Dispatchers.IO.limitedParallelism(200)§** | **234 ms** |
| **§delay(100)§ (suspende, não bloqueia)** | **112 ms** |
**Bloquear threads do §Default§ rouba a capacidade de todas as corrotinas da aplicação.** **Regras:** **não bloqueie §Default§ nem a thread principal; envolva chamadas bloqueantes (JDBC, arquivos, clientes antigos) em §withContext(Dispatchers.IO)§; prefira bibliotecas suspensas (§delay§, clientes HTTP assíncronos); dimensione o paralelismo pelos recursos a jusante.**

### Concorrência estruturada
**Toda corrotina pertence a um *escopo*; um escopo só termina quando todos os filhos terminam, e erros e cancelamentos se propagam.** **Medido:**
- **§coroutineScope { launch A (1 s); launch B (falha em 50 ms) }§: a falha de B **cancelou a irmã A** ("irmã cancelada") e o escopo relançou §IllegalStateException§.**
- **§supervisorScope§: filhos independentes: a falha de um (tratada por um §CoroutineExceptionHandler§) **não cancelou** a irmã ("irmã sobreviveu").**
**Isso evita os vazamentos clássicos de threads e tarefas "órfãs".** **Evite §GlobalScope§ (sem dono, sem cancelamento).** **Em um serviço, cada requisição tem seu escopo; o desligamento cancela os escopos.** **Para a requisição que chama 3 serviços: §coroutineScope { val a = async { ... }; val b = async { ... }; a.await() + b.await() }§ (paralelo, falha em bloco).**

### Cancelamento cooperativo (medido)
**§job.cancel()§ pede o cancelamento; a corrotina só para em *pontos de suspensão* cancelaveis (§delay§, §yield§, §await§, E/S suspensa) ou se verificar §isActive§/§ensureActive()§.** **Medido:**
- **um laço §while (true) { i++ }§ **sem ponto de suspensão**: depois de §cancel()§ o estado do §Job§ era §isActive = false§, **mas o contador avançou ≈ 9,6 milhões em 300 ms**: a thread continuava consumindo CPU;**
- **o mesmo laço com §while (isActive)§: o contador avançou **0** depois do cancelamento.**
**Cuidados:** **§CancellationException§ é o mecanismo do cancelamento: NÃO a engula com §catch (e: Exception)§ (relance), use §finally§ para liberar recursos (§withContext(NonCancellable)§ para a limpeza suspensa), e §withTimeout§/§withTimeoutOrNull§ para prazos (medido: §withTimeoutOrNull(100)§ numa tarefa de 1 s → §null§).**

### Flow: fluxos assíncronos
**§Flow<T>§ é um fluxo *frio* (só executa quando coletado) de valores emitidos com suspensão:** §flow { emit(x); delay(1) }§, operadores (§map§, §filter§, §buffer§, §conflate§, §debounce§, §flatMapMerge§, §catch§), §collect§.** **Estados e eventos: §StateFlow§/§SharedFlow§ (quentes).** **Medido: produtor de 100 itens (1 ms entre emissões) e consumidor lento (10 ms por item):**
| Operador | Tempo | Itens processados |
|---|---|---|
| **sem buffer (sequencial)** | **1.221 ms** | **100** |
| **§buffer()§ (produtor e consumidor em corrotinas separadas)** | **1.097 ms** | **100** |
| **§conflate()§ (descarta os intermediários)** | **150 ms** | **14** |
**O consumidor define o ritmo (100 × 10 ms ≈ 1 s); §buffer§ desacopla mas não acelera um consumidor lento; §conflate§ aceita perder valores para sempre processar o mais recente (ótimo para estados de UI, ruim para eventos que não podem se perder).** **Backpressure em Flow é natural: o §emit§ suspende até o coletor consumir (sem buffer).**

### Estado compartilhado: o mesmo problema da JVM
**Corrotinas em §Dispatchers.Default§ rodam em várias threads: §var§ compartilhada tem corrida de dados (C9.1/06).** **Medido (100 corrotinas × 10.000 incrementos):**
| Técnica | Resultado (esperado 1.000.000) | Tempo |
|---|---|---|
| **§var§ sem proteção** | **161.063 (perdeu 84%)** | **105 ms** |
| **§Mutex.withLock§** | **1.000.000** | **18.541 ms** (**12,5 s em outra execução**) |
| **§AtomicInteger§** | **1.000.000** | **153 ms** |
**§Mutex§ é correto e *suspende* em vez de bloquear, mas para 1 milhão de operações minúsculas o custo (suspensão e retomada por incremento) é enorme: 100 vezes o atômico.** **Regras:** **evite estado compartilhado; use atômicos para contadores, §Mutex§ para seções críticas maiores (que podem suspender), confinamento a uma corrotina/*dispatcher* de thread única, canais (§Channel§) e *actors*, ou estruturas imutáveis com §StateFlow§/§update§.**

### Corrotinas e o resto do ecossistema
**Spring suporta corrotinas (controladores §suspend§ com WebFlux/MVC reativo, repositórios coroutine), Ktor é construído sobre elas (aula 3); bibliotecas de teste (§runTest§, §kotlinx-coroutines-test§: C9.4).** **Corrotinas x threads virtuais:** **threads virtuais permitem código bloqueante "normal" em escala; corrotinas dão concorrência estruturada, cancelamento e Flow na linguagem; pode-se usar as duas.**

### Executado e não executado
**Executado:** **custo por corrotina (10 mil a 1 milhão), dispatchers com bloqueio, coroutineScope x supervisorScope, cancelamento cooperativo, withTimeoutOrNull, Flow (sem buffer, buffer, conflate), var x Mutex x atômico.** **Não executado:** **Channel, actor, StateFlow/SharedFlow, runTest, interoperabilidade com CompletableFuture, depuração de corrotinas.**`,
  concepts: [
    { term: 'Corrotina', def: 'Computação suspensível e leve que roda sobre threads sem ocupá-las enquanto espera.' },
    { term: 'suspend', def: 'Modificador de função que pode ser pausada e retomada sem bloquear a thread.' },
    { term: 'Dispatcher', def: 'Define em quais threads uma corrotina executa (Default, IO, Main).' },
    { term: 'Concorrência estruturada', def: 'Modelo em que corrotinas pertencem a escopos que esperam os filhos e propagam erros e cancelamento.' },
    { term: 'Cancelamento cooperativo', def: 'Cancelamento que só tem efeito quando a corrotina chega a um ponto de suspensão ou verifica isActive.' },
    { term: 'Flow', def: 'Fluxo assíncrono frio de valores emitidos com suspensão.' },
    { term: 'conflate', def: 'Operador de Flow que descarta valores intermediários para processar sempre o mais recente.' },
    { term: 'Mutex', def: 'Trava de exclusão mútua cujo lock suspende a corrotina em vez de bloquear a thread.' }
  ],
  examples: R`**Analogia:** **o garçom com várias mesas.** **A thread é o garçom e a corrotina é uma mesa: enquanto a cozinha prepara o pedido (delay), o garçom atende outras mesas em vez de ficar parado diante da janela (bloquear).** **Bloquear o garçom (Thread.sleep no Default) para esperar uma só mesa trava todas as outras; e um garçom que só ouve "pare" quando passa pela cozinha (ponto de suspensão) continua servindo a mesa cancelada.**

**Exemplo concreto (executado):** **1.000.000 de corrotinas em 8,5 s e ≈ 479 MB; 200 bloqueios de 100 ms: 2.524 ms no Default, 408 no IO, 112 com delay; var compartilhada perdeu 84% dos incrementos, Mutex levou 18,5 s e o atômico 153 ms; conflate processou 14 de 100 itens em 150 ms.**`,
  code: [
    { title: 'Concorrência estruturada: falha e supervisão (Corrotinas.kt)', lang: 'kotlin', code: R`coroutineScope {                                    // uma falha cancela as irmãs
    launch { try { delay(1000) } catch (e: CancellationException) { println("irmã cancelada"); throw e } }
    launch { delay(50); throw IllegalStateException("falha do filho") }
}
supervisorScope {                                   // filhos independentes
    launch(CoroutineExceptionHandler { _, e -> println("tratada $e") }) { delay(50); throw IllegalStateException("x") }
    launch { delay(200); println("irmã sobreviveu") }
}`, notes: [{ l: 2, t: 'Sempre relance CancellationException.' }, { l: 7, t: 'Use supervisorScope quando os filhos não dependem uns dos outros.' }] },
    { title: 'Dispatchers: bloqueio do jeito certo', lang: 'kotlin', code: R`suspend fun consultar(sql: String) = withContext(Dispatchers.IO) { jdbc.query(sql) }      // E/S bloqueante fora do Default
suspend fun chamar() = coroutineScope {
    val a = async { clienteA.buscar() }; val b = async { clienteB.buscar() }          // paralelo estruturado
    a.await() + b.await()
}
val limitado = Dispatchers.IO.limitedParallelism(10)                                    // respeita o pool de conexões`, notes: [{ l: 1, t: 'JDBC bloqueia: nunca no Default.' }, { l: 6, t: 'O paralelismo segue o recurso a jusante.' }] }
  ],
  bestPractices: ['Nunca bloqueie Dispatchers.Default; use withContext(Dispatchers.IO) ou limitedParallelism para E/S bloqueante.', 'Use concorrência estruturada (coroutineScope/supervisorScope) e evite GlobalScope.', 'Relance CancellationException e verifique isActive em laços longos.', 'Use withTimeout para prazos e finally para limpeza.', 'Use conflate/buffer conforme a semântica do fluxo.', 'Prefira atômicos para contadores e confinamento a Mutex em operações minúsculas.', 'Teste corrotinas com runTest e tempo virtual.'],
  mistakes: ['Thread.sleep ou JDBC no Default.', 'catch (Exception) que engole o cancelamento.', 'Laços sem pontos de suspensão em corrotinas canceláveis.', 'var compartilhada entre corrotinas.', 'GlobalScope.launch sem dono.', 'runBlocking dentro de código suspenso.', 'conflate para eventos que não podem se perder.'],
  market: R`**Corrotinas são o diferencial técnico em vagas Kotlin;** **mostrar dispatchers com números, cancelamento cooperativo e o custo do Mutex** **demonstra experiência além do tutorial.**`,
  summary: R`Corrotinas são computações suspensíveis e leves: 10.000 com delay(100) levaram 797 ms (≈ 7 MB), 100.000 1.344 ms (≈ 47 MB) e 1.000.000 8.519 ms (≈ 479 MB, ≈ 480 B cada). Bloquear 200 corrotinas com Thread.sleep(100) levou 2.524 ms no Default (8 threads), 408 ms no IO, 234 ms com limitedParallelism(200) e 112 ms com delay. A concorrência estruturada cancela as irmãs quando um filho falha (supervisorScope as preserva); o cancelamento é cooperativo (um laço sem suspensão continuou gastando CPU, o laço com isActive parou); withTimeoutOrNull devolveu null. No Flow, conflate processou 14 de 100 itens em 150 ms. Em estado compartilhado, a var perdeu 84% dos incrementos, o Mutex levou 18,5 s e o AtomicInteger 153 ms. Channels, StateFlow e runTest não foram executados.`,
  refs: [REF.coroutines, REF.cancellation, REF.flowDocs, REF.coroutinesRepo, REF.jep444],
  cards: [
    { q: 'Por que não bloquear o Dispatchers.Default?', a: 'Tem só ≈ núcleos threads: 200 sleeps de 100 ms levaram 2.524 ms contra 112 ms com delay.' },
    { q: 'O que faz a concorrência estruturada?', a: 'Corrotinas pertencem a escopos que esperam os filhos e propagam falhas: em coroutineScope um filho que falha cancela os irmãos.' },
    { q: 'Por que um laço pode ignorar o cancel()?', a: 'O cancelamento é cooperativo: sem ponto de suspensão ou verificação de isActive, a corrotina continua (≈ 9,6 milhões de iterações em 300 ms).' },
    { q: 'O que o conflate faz no Flow?', a: 'Descarta valores intermediários para o consumidor lento processar o mais recente (14 de 100 itens em 150 ms).' }
  ]
},
{
  id: 'kt-03', moduleId: 'm2', order: 3, minutes: 90, tags: ['Ktor', 'Netty', 'routing', 'suspensão', 'event loop', 'partida rápida', 'servidor leve'],
  title: 'Ktor: servidor assíncrono sobre corrotinas, event loop, bloqueio perigoso e o custo de partida e memória, medidos',
  objectives: ['Montar rotas e manipuladores em Ktor e entender o modelo de threads do Netty', 'Medir a diferença entre suspender (delay) e bloquear (Thread.sleep) em um manipulador', 'Comparar partida e memória do Ktor com um Spring Boot de função parecida, sem fazer ranking', 'Conhecer os plugins essenciais (serialização, autenticação, erros) e como testar'],
  intro: R`**Ktor é um framework de servidor da JetBrains construído sobre corrotinas e configurado em código Kotlin.** **O que mais impressiona no laboratório: o servidor ficou no ar em 2,6 segundos (o Spring Boot levou 24 a 42 s) e atendeu 1.000 clientes simultâneos em um endpoint de 1 s com ≈ 795 req/s e 244 MB; porém um manipulador que usou §Thread.sleep(100)§ derrubou a vazão para ≈ 80 req/s: bloquear o laço de eventos é o erro fatal em servidores assíncronos.**`,
  theory: R`### O modelo do Ktor
**Um servidor Ktor é um *pipeline* de chamadas (§ApplicationCall§) processado por corrotinas.** **O motor (§Netty§, CIO, Jetty, Tomcat) recebe as conexões; os manipuladores são funções §suspend§.** **Configuração por *plugins* instalados no código (§install(ContentNegotiation)§, §Authentication§, §StatusPages§, §CallLogging§...).** **Rotas:**
§§§
embeddedServer(Netty, port = 28600) {
    routing {
        get("/publico/ping") { call.respondText("""{"ok":true}""", ContentType.Application.Json) }
        get("/publico/espera") { val ms = call.request.queryParameters["ms"]?.toLong() ?: 100L; delay(ms); call.respondText("""{"esperou":$ms}""") }
    }
}.start(wait = true)
§§§
**Sem reflexão nem classpath scanning: o que há na aplicação é o que o código declara (partida rápida, comportamento explícito).**

### Partida e memória (medido, com ressalvas)
| | Ktor/Netty (lab) | Spring Boot 4 (C9.2) |
|---|---|---|
| **tempo até estar no ar** | **2.622 ms** (**JVM em execução há 2.741 ms**) | **24 a 42 s** (**Hibernate criando esquema, Security, Actuator...**) |
| **memória do contêiner após carga** | **≈ 244 MiB** | **≈ 492–518 MiB** |
**Ressalvas honestas:** **são aplicações DIFERENTES: o app Spring tinha JPA/Hibernate com 1.000 pedidos, Security (BCrypt), Actuator, 423 beans e partida a frio com máquina carregada; o app Ktor tem três rotas.** **O que a comparação mostra é o custo do que se liga: um framework com contêiner de DI, autoconfiguração e ORM paga em partida e memória; o preço de um servidor mínimo é baixo.** **Um Spring ajustado (lazy init, AppCDS, sem JPA) também parte bem mais rápido; não é um ranking.**

### Suspender x bloquear em um manipulador (medido)
**Netty usa um pequeno número de threads de evento (por padrão ≈ 2 × núcleos) para milhares de conexões.** **Um manipulador §suspend§ que espera com §delay§ libera a thread; um que bloqueia (§Thread.sleep§, JDBC, cliente HTTP síncrono) a prende.**
**Endpoint §/publico/espera?ms=1000§ (§delay§):**
| Clientes simultâneos | Vazão | p50 |
|---|---|---|
| **200** | **182 req/s** | **1.013 ms** |
| **1.000** | **795 req/s** | **1.062 ms** |
| **5.000** | **1.318 req/s** | **3.387 ms** |
**200 clientes × 1 req/s cada = 200 req/s ideal (182 medidas); com 1.000 clientes a vazão acompanha a concorrência (o p50 ≈ 1 s = o tempo do §delay§); com 5.000 clientes o gerador e a máquina saturam (p50 sobe).** **Nenhuma thread ficou presa: uma thread atende milhares de requisições em espera.**
**Endpoint §/publico/bloqueia?ms=100§ (§Thread.sleep§ no manipulador):**
| Clientes simultâneos | Vazão | p50 |
|---|---|---|
| **50** | **80 req/s** | **604 ms** |
| **200** | **80 req/s** | **2.510 ms** |
| **1.000** | **79 req/s** | **3.167 ms** |
**A vazão ficou presa em ≈ 80 req/s ≈ 8 threads ÷ 100 ms: o servidor só tem ≈ 8 threads de trabalho e o bloqueio as consome (p50 de 604 ms com só 50 clientes).** **E, pior, outras rotas leves (como §/ping§) também sofreriam, pois partilham as threads.** **Correções:** **trocar para chamadas suspensas (§delay§, cliente HTTP assíncrono, driver reativo/R2DBC), ou mover a chamada bloqueante para §withContext(Dispatchers.IO)§ (com paralelismo limitado ao recurso).** **Com threads virtuais no Spring (C9.2/01: 182 → 414 req/s) o bloqueio deixa de ser fatal; em Ktor/Netty, o modelo é suspender.**

### Plugins, serialização e erros (visão)
- **§ContentNegotiation§ + §kotlinx.serialization§ (JSON tipado por §@Serializable§)** **ou Jackson.**
- **§Authentication§** (**JWT, basic, sessão, OAuth**), **§StatusPages§ (erros → respostas, como o §@RestControllerAdvice§)**, **§CallLogging§, §CORS§, §Compression§, §RateLimit§.**
- **Clientes HTTP: Ktor Client (suspenso).**
- **Persistência:** **Exposed (DSL/DAO SQL em Kotlin) ou jOOQ/JDBC em §Dispatchers.IO§ com pool Hikari dimensionado (C8.6/03); R2DBC.**
- **Injeção de dependência:** **manual (funções/objetos), Koin ou Kodein; ou Spring.**
**(Plugins não executados neste laboratório.)**

### Testes
**§testApplication { ... }§ do Ktor sobe a aplicação em memória sem rede; §runTest§ para corrotinas (C9.4).** **Teste os manipuladores com o cliente do próprio Ktor e afirme códigos e corpos.**

### Quando escolher Ktor, Spring ou outros
| Critério | Ktor | Spring Boot |
|---|---|---|
| **Ecossistema (dados, segurança, integrações)** | **menor, escolhas explícitas** | **enorme, padrão de mercado** |
| **Partida e memória** | **leves** | **mais pesadas (ajustáveis)** |
| **Modelo** | **corrotinas** | **MVC (threads) ou WebFlux; threads virtuais** |
| **Curva e contratação** | **menos profissionais** | **mais profissionais e materiais** |
| **Quando** | **serviços pequenos/médios, funções, I/O assíncrono, equipes Kotlin** | **sistemas corporativos, muitos módulos, segurança e dados** |
**Também existem Micronaut, Quarkus, http4k, Javalin.** **A escolha raramente é técnica só: considere equipe, operação e ecossistema.** **(ADR: C8.8/06.)**

### Operação
**Configure o número de threads de chamada (§callGroupSize§) conscientemente; limites de corpo e de tempo; desligamento gracioso (§stop(gracePeriod, timeout)§); métricas (Micrometer plugin), logs com correlação; contêiner com limites de memória e o heap proporcional (C9.1/09).**

### Executado e não executado
**Executado:** **servidor Ktor/Netty com rotas, endpoint com delay x endpoint bloqueante, partida e memória, vazão por concorrência.** **Não executado:** **ContentNegotiation e serialização, Authentication, StatusPages, testApplication, Ktor Client, Exposed/R2DBC, Koin, engines CIO/Jetty.**`,
  concepts: [
    { term: 'Ktor', def: 'Framework de servidor e cliente em Kotlin construído sobre corrotinas.' },
    { term: 'Plugin do Ktor', def: 'Módulo instalado no pipeline de chamadas para acrescentar funcionalidade, como autenticação.' },
    { term: 'Event loop', def: 'Conjunto pequeno de threads que atende muitas conexões e não deve ser bloqueado.' },
    { term: 'Manipulador suspend', def: 'Função de rota que pode suspender sem bloquear a thread do servidor.' },
    { term: 'testApplication', def: 'Utilitário do Ktor para testar a aplicação em memória, sem rede.' },
    { term: 'StatusPages', def: 'Plugin do Ktor que traduz exceções em respostas HTTP.' },
    { term: 'Exposed', def: 'Biblioteca Kotlin para acesso a banco de dados com DSL e DAO.' },
    { term: 'Servidor mínimo', def: 'Aplicação que carrega apenas o que declara, com partida rápida e baixo uso de memória.' }
  ],
  examples: R`**Analogia:** **o recepcionista de um hotel pequeno.** **Ele atende o telefone, anota o recado e vai atender outro (suspender); se se debruça na janela esperando um hóspede que prometeu descer em 100 ms (Thread.sleep), os telefones tocam sem resposta.** **O hotel pequeno abre em 2 segundos; o grande, com restaurante, spa e cassino (Spring com JPA, Security, Actuator), leva 25.**

**Exemplo concreto (executado):** **Ktor no ar em 2.622 ms e 244 MiB; /espera?ms=1000 com 1.000 clientes: 795 req/s; /bloqueia?ms=100 com Thread.sleep: ≈ 80 req/s com 50, 200 ou 1.000 clientes (≈ 8 threads ÷ 100 ms).**`,
  code: [
    { title: 'Rotas suspensa e bloqueante (Servidor.kt)', lang: 'kotlin', code: R`routing {
    get("/publico/espera") { val ms = call.request.queryParameters["ms"]?.toLong() ?: 100L; delay(ms); call.respondText("""{"esperou":$ms}""", ContentType.Application.Json) }   // suspende
    get("/publico/bloqueia") { val ms = call.request.queryParameters["ms"]?.toLong() ?: 100L; Thread.sleep(ms); call.respondText("""{"bloqueou":$ms}""", ContentType.Application.Json) }   // BLOQUEIA a thread
}`, notes: [{ l: 2, t: 'Uma thread atende milhares de esperas.' }, { l: 3, t: 'Cada chamada ocupa uma das ≈ 8 threads: ≈ 80 req/s.' }] },
    { title: 'Corrigindo: chamada bloqueante fora do laço de eventos', lang: 'kotlin', code: R`get("/pedidos/{id}") {
    val id = call.parameters["id"]!!.toLong()
    val pedido = withContext(Dispatchers.IO.limitedParallelism(10)) { repositorio.buscar(id) }     // JDBC bloqueia aqui, não no Netty
    call.respond(pedido ?: return@get call.respond(HttpStatusCode.NotFound))
}`, notes: [{ l: 3, t: 'O limite acompanha o pool de conexões.' }] }
  ],
  bestPractices: ['Nunca bloqueie as threads do servidor: use chamadas suspensas ou withContext(Dispatchers.IO) com paralelismo limitado.', 'Instale só os plugins necessários e configure erros, autenticação e logs explicitamente.', 'Dimensione pools (Hikari) e callGroupSize pelos recursos reais.', 'Teste com testApplication e runTest.', 'Meça partida, memória e vazão no contêiner real.', 'Escolha Ktor ou Spring pelo ecossistema e pela equipe, registrando em um ADR.', 'Faça desligamento gracioso e exponha saúde e métricas.'],
  mistakes: ['Thread.sleep ou JDBC direto em manipuladores.', 'Comparar partida e memória entre aplicações de escopos diferentes como ranking.', 'Esquecer limites de corpo e tempo.', 'Sem tratamento central de erros.', 'Configuração em código sem testes.', 'Pool de conexões maior que o banco.', 'Ignorar o desligamento gracioso.'],
  market: R`**Ktor aparece em equipes Kotlin de serviços leves e em BFFs;** **saber o que acontece quando se bloqueia o laço de eventos (≈ 80 req/s medidos)** **é pergunta frequente em entrevistas.**`,
  summary: R`Ktor é um servidor Kotlin sobre corrotinas, configurado por rotas e plugins. No laboratório (Ktor 3.6.2 com Netty, contêiner de 1 GB) ficou no ar em 2.622 ms e usou ≈ 244 MiB, contra 24–42 s e ≈ 500 MiB do Spring Boot com JPA, Security e Actuator (aplicações diferentes: não é um ranking). O endpoint com delay atendeu 1.000 clientes simultâneos a ≈ 795 req/s e 5.000 a ≈ 1.318 req/s; o endpoint que bloqueava com Thread.sleep(100) ficou preso em ≈ 80 req/s com 50, 200 ou 1.000 clientes (≈ 8 threads ÷ 100 ms). A correção é suspender ou mover o bloqueio para Dispatchers.IO com paralelismo limitado. Plugins, serialização, autenticação e testApplication não foram executados.`,
  refs: [REF.ktor, REF.ktorServer, REF.coroutines, REF.boot],
  cards: [
    { q: 'Por que um Thread.sleep num manipulador Ktor é perigoso?', a: 'Prende uma das ≈ 8 threads do servidor: a vazão caiu para ≈ 80 req/s (8 ÷ 100 ms) mesmo com 1.000 clientes.' },
    { q: 'Como tornar um manipulador que usa JDBC seguro?', a: 'withContext(Dispatchers.IO.limitedParallelism(n)) com n igual ao pool de conexões.' },
    { q: 'Por que a comparação de partida com o Spring não é um ranking?', a: 'São aplicações diferentes: o Spring tinha JPA, Security e Actuator; o Ktor, três rotas.' },
    { q: 'O que são plugins no Ktor?', a: 'Módulos instalados no pipeline (serialização, autenticação, erros) configurados em código.' }
  ]
},
{
  id: 'kt-04', moduleId: 'm2', order: 4, minutes: 90, tags: ['interoperabilidade', 'Java e Kotlin', 'Spring com Kotlin', 'allopen', 'arquitetura', 'migração', 'decisão'],
  title: 'Arquitetura de aplicações Java/Kotlin: interoperabilidade, Spring com Kotlin, migração gradual e decisões',
  objectives: ['Conviver com Java e Kotlin no mesmo projeto sem armadilhas de interoperabilidade', 'Configurar Kotlin com Spring (allopen, jpa) e entender por que é necessário', 'Escolher o estilo de arquitetura (camadas, resultados selados, corrotinas x threads virtuais) para um serviço JVM', 'Planejar uma migração gradual e registrar a decisão'],
  intro: R`**Raramente se escolhe "Java ou Kotlin" em terreno limpo: há uma base Java, bibliotecas Java e uma equipe com hábitos.** **A arquitetura de uma aplicação JVM moderna decide como os dois idiomas convivem: que camadas usam Kotlin, como a nulidade cruza as fronteiras, como proxies e ORMs funcionam com classes finais por padrão, e se a concorrência usa corrotinas ou threads virtuais.** **Esta aula amarra o que o curso mediu: classe final por padrão, tipos de plataforma, 10 milhões de elementos em List, 182 req/s contra 414 e 795 req/s.**`,
  theory: R`### Interoperabilidade Java ↔ Kotlin: o que acontece de verdade
**Kotlin chama Java diretamente e o contrário também, mas as diferenças de modelo geram armadilhas:**
| Tema | Kotlin vê Java | Java vê Kotlin |
|---|---|---|
| **Nulidade** | **tipos de plataforma (§String!§); medido: §String§ recebendo §null§ → NPE na atribuição** | **§String§ não anulável vira parâmetro com verificação (§Intrinsics§) e anotações §@NotNull§/§@Nullable§** |
| **Propriedades** | **getters/setters Java viram propriedades (§p.nome§)** | **§val nome§ vira §getNome()§ (e §setNome§ para §var§)** |
| **Estáticos** | **§Classe.metodo()§** | **§companion object§ vira §Classe.Companion.metodo()§ a menos de §@JvmStatic§** |
| **Valores padrão** | **n/a** | **parâmetros padrão exigem §@JvmOverloads§ para gerar sobrecargas** |
| **Exceções** | **checked não são exigidas** | **Kotlin não declara §throws§: use §@Throws§ para o Java tratar checked** |
| **Coleções** | **§List<T>!§ (mutável ou não)** | **§List§ vira §java.util.List§ (a visão somente leitura não é imposta)** |
| **Classes** | **abertas por padrão** | **finais por padrão (medido: §isFinal = true§); precisam de §open§** |
| **Corrotinas** | **funções §suspend§ têm um parâmetro extra de continuação** | **o Java chama §suspend§ com dificuldade: exponha §CompletableFuture§ (§future {}§) na fronteira** |
**Regras:** **anote o Java (§@Nullable§, JSpecify) para que o Kotlin saiba; use §@JvmStatic§/§@JvmOverloads§/§@Throws§ nas APIs consumidas por Java; não exponha corrotinas a Java sem adaptador; teste a fronteira com casos de §null§.**

### Spring com Kotlin (por que os plugins)
**Spring cria *proxies* de classes (§@Transactional§, §@Configuration§, §@Async§, segurança) e o Hibernate cria subclasses/proxies para carregamento lazy: ambos precisam que a classe e os métodos sejam abertos.** **Como as classes Kotlin são finais por padrão (medido), o projeto usa os plugins do compilador:**
- **§kotlin-spring§ (preset de §allopen§): abre as classes anotadas com §@Component§, §@Transactional§, §@Configuration§, §@Cacheable§, §@Async§ etc.**
- **§kotlin-jpa§ (§no-arg§): gera o construtor sem argumentos exigido pela JPA para §@Entity§.**
- **§jackson-module-kotlin§ (registrado automaticamente pelo Boot) para desserializar data classes.**
**Sem §allopen§ o app falha com erros de proxy ou, pior, a anotação passa despercebida (como a chamada interna do C9.2/02: a transação some em silêncio).** **Cuidados com JPA e *data classes*:** **entidades não devem ser §data class§ (igualdade por todos os campos e hash que mudam com a identidade; lazy proxies); use classes normais com §var§, associações anuláveis e §equals/hashCode§ por identidade; os acessores continuam necessários (C9.2/02: campo de proxy lazy é nulo).** **Spring com corrotinas:** **controladores §suspend§ e repositórios com §CoroutineCrudRepository§ (R2DBC); com JPA (bloqueante) use §Dispatchers.IO§ e transações no thread (corrotinas e §@Transactional§ exigem cuidado: o contexto transacional precisa acompanhar a corrotina).**

### Corrotinas x threads virtuais: uma decisão de arquitetura
| | Corrotinas | Threads virtuais (Java 21+) |
|---|---|---|
| **Código** | **§suspend§ (cor da função)** | **código bloqueante comum** |
| **Concorrência estruturada e cancelamento** | **na linguagem, maduras** | **StructuredTaskScope (prévia)** |
| **Fluxos assíncronos** | **Flow** | **bibliotecas externas** |
| **Bibliotecas bloqueantes (JDBC)** | **exigem Dispatchers.IO** | **funcionam diretamente** |
| **Custo medido** | **≈ 480 B por corrotina; 1 milhão em 8,5 s** | **100.000 tarefas em 2,5 s (C9.1/07)** |
| **Quando** | **equipes Kotlin, Ktor, UI, fluxos** | **códigos Java existentes, JDBC/JPA** |
**Em uma base Spring MVC + JPA, as threads virtuais (uma propriedade) dão o ganho medido (182 → 414 req/s) sem reescrever. Corrotinas valem quando o estilo suspenso, o cancelamento estruturado ou o Flow trazem valor claro.** **Misturar é possível, com o cuidado de fronteira (§Dispatchers.IO§ ou executor de threads virtuais como dispatcher: §Executors.newVirtualThreadPerTaskExecutor().asCoroutineDispatcher()§).**

### Arquitetura recomendada
- **Camadas e módulos como em C9.2/04 (web fino → serviço → domínio ← infraestrutura), independentes da linguagem.**
- **Domínio em Kotlin: data classes imutáveis, §sealed interface§ de resultados e estados (§when§ exaustivo), funções de extensão para regras reutilizáveis; sem dependência de framework.**
- **Erros esperados como tipos §sealed§ (§Resultado§); exceções para o inesperado; traduzir na borda (ProblemDetail/StatusPages).**
- **Fronteiras de nulidade explícitas; anotações nas APIs Java; dados de entrada validados.**
- **Infraestrutura: cliente de banco e HTTP escolhidos pelo modelo de concorrência (JDBC + threads virtuais ou R2DBC + corrotinas).**
- **Testes: JUnit 5 + MockK (C9.4), runTest, Testcontainers.**
- **Build: Maven/Gradle com versões fixadas, K2, avisos como erros, ktlint/detekt.**

### Migração gradual de Java para Kotlin
1. **Comece pelos testes e pelas classes de dados (DTOs, value objects), depois utilitários, depois serviços; mantenha a API pública estável.**
2. **Configure o build para compilação mista; use o conversor da IDE como ponto de partida e revise.**
3. **Padronize convenções (nulidade, §Result§, estilo) antes de espalhar.**
4. **Meça: tempo de build (compilação Kotlin é mais lenta), tamanho do artefato, partida; mantenha os testes verdes a cada passo.**
5. **Registre em ADR: motivo, escopo, regras de interoperabilidade, critério de parada ("nada de reescrever o que funciona sem ganho").**
**Riscos:** **dois estilos coexistindo, equipe dividida, dependências Java sem anotações de nulidade, ferramentas (geradores, agentes, instrumentação) sem suporte Kotlin.**

### Decisão registrada (modelo)
**Contexto:** **serviço Spring/JPA com 40 mil linhas Java, equipe de 8; objetivo: reduzir boilerplate e bugs de nulidade.** **Decisão:** **código novo em Kotlin nas camadas de domínio e web, Java no legado; threads virtuais habilitadas; allopen/jpa configurados; sem corrotinas no JPA.** **Alternativas:** **ficar só em Java 21 (records, sealed, padrões); migração total; Ktor para novos serviços.** **Consequências:** **+tempo de build, +curva, −boilerplate.** **Revisar em 6 meses com métricas de defeitos de nulidade, tempo de build e velocidade da equipe.**

### Executado e não executado
**Executado:** **os comportamentos que fundamentam a aula: tipos de plataforma, classe final por padrão, List x Sequence, dispatchers, Ktor x Spring em partida e vazão, threads virtuais no Spring.** **Não executado:** **Spring Boot com Kotlin (allopen/jpa), Jackson Kotlin, Java chamando suspend, MockK, ktlint/detekt, migração real.**`,
  concepts: [
    { term: 'allopen', def: 'Plugin do compilador Kotlin que abre classes anotadas para que proxies possam estendê-las.' },
    { term: 'kotlin-jpa (no-arg)', def: 'Plugin que gera o construtor sem argumentos exigido pela JPA nas entidades.' },
    { term: '@JvmStatic / @JvmOverloads', def: 'Anotações que ajustam como o código Kotlin é visto pelo Java (estáticos e sobrecargas).' },
    { term: 'Compilação mista', def: 'Projeto com fontes Java e Kotlin compilados juntos no mesmo módulo.' },
    { term: 'Dispatcher de threads virtuais', def: 'Dispatcher de corrotinas apoiado em um executor de threads virtuais do Java.' },
    { term: 'Resultado selado', def: 'Tipo sealed que representa sucesso e erros esperados sem exceções.' },
    { term: 'ADR', def: 'Registro de decisão arquitetural com contexto, alternativas e consequências.' },
    { term: 'Fronteira de nulidade', def: 'Ponto onde dados passam entre código com garantia de nulidade (Kotlin) e sem ela (Java).' }
  ],
  examples: R`**Analogia:** **dois idiomas num escritório internacional.** **A equipe trabalha em dois idiomas, cada um com seus costumes (Kotlin: "isto nunca é nulo"; Java: "talvez"). O trabalho de arquitetura é combinar o glossário nas reuniões de fronteira (anotações, tipos anuláveis, @JvmStatic) e garantir que os contratos escritos num idioma sejam entendidos no outro sem traduções que mudem o sentido.**

**Exemplo concreto (executado):** **Pedido (classe Kotlin) é final por padrão (true): proxies do Spring e do Hibernate exigem allopen/jpa; o null de uma API Java atribuído a String lançou NPE na atribuição; o mesmo serviço Spring ganhou 182 → 414 req/s com threads virtuais sem mudar o código.**`,
  code: [
    { title: 'Maven: plugins de compilador para Spring e JPA', lang: 'xml', code: R`<plugin>
  <groupId>org.jetbrains.kotlin</groupId><artifactId>kotlin-maven-plugin</artifactId><version>DOLAR{kotlin.version}</version>
  <configuration>
    <compilerPlugins><plugin>spring</plugin><plugin>jpa</plugin></compilerPlugins>
    <args><arg>-Xjsr305=strict</arg></args>   <!-- respeita as anotações de nulidade do Spring -->
  </configuration>
  <dependencies>
    <dependency><groupId>org.jetbrains.kotlin</groupId><artifactId>kotlin-maven-allopen</artifactId><version>DOLAR{kotlin.version}</version></dependency>
    <dependency><groupId>org.jetbrains.kotlin</groupId><artifactId>kotlin-maven-noarg</artifactId><version>DOLAR{kotlin.version}</version></dependency>
  </dependencies>
</plugin>`, notes: [{ l: 4, t: 'spring abre as classes anotadas; jpa gera o construtor sem argumentos.' }, { l: 5, t: 'Trata as anotações de nulidade como erros, não avisos.' }] },
    { title: 'Fronteira Kotlin → Java e dispatcher de threads virtuais', lang: 'kotlin', code: R`class Precos { companion object { @JvmStatic fun comDesconto(valor: Long, @JvmOverloads pct: Int = 10) = valor * (100 - pct) / 100 } }
val virtuais: CoroutineDispatcher = Executors.newVirtualThreadPerTaskExecutor().asCoroutineDispatcher()   // corrotinas sobre threads virtuais
fun buscarParaJava(id: Long): CompletableFuture<Pedido?> = GlobalScope.future { repo.buscar(id) }           // adaptador: Java não chama suspend`, notes: [{ l: 2, t: 'JDBC pode bloquear aqui sem esgotar o Default.' }, { l: 3, t: 'Em código real, use um escopo próprio, não GlobalScope.' }] }
  ],
  bestPractices: ['Anote as APIs Java com nulidade e use @JvmStatic, @JvmOverloads e @Throws nas APIs Kotlin consumidas por Java.', 'Use kotlin-spring e kotlin-jpa e -Xjsr305=strict em projetos Spring.', 'Não use data classes como entidades JPA.', 'Escolha corrotinas ou threads virtuais pelo ecossistema e pelo código existente; não misture sem critério.', 'Domínio em Kotlin imutável, com sealed e when exaustivo, sem dependência de framework.', 'Migre gradualmente, medindo build, defeitos e velocidade, e registre ADRs.', 'Teste as fronteiras de nulidade.'],
  mistakes: ['Esquecer allopen e perder transações ou proxies em silêncio.', 'data class como entidade JPA.', 'Expor funções suspend a código Java.', 'Reescrever tudo sem ganho mensurável.', 'Confiar em tipos de plataforma como se fossem não nulos.', 'Misturar corrotinas e JDBC sem Dispatchers.IO.', 'Dois estilos de projeto convivendo sem convenções.'],
  market: R`**Projetos JVM reais misturam Java e Kotlin;** **saber configurar Spring com Kotlin e explicar a decisão corrotinas x threads virtuais** **é o que se pergunta em vagas sênior de backend.**`,
  summary: R`A arquitetura de uma aplicação JVM com Java e Kotlin decide as fronteiras: nulidade (tipos de plataforma: o null de uma API Java atribuído a String lançou NPE na atribuição), propriedades, estáticos e valores padrão (@JvmStatic, @JvmOverloads), exceções (@Throws) e suspend (adaptar com CompletableFuture). Classes Kotlin são finais por padrão (medido), então Spring e JPA exigem os plugins allopen (kotlin-spring) e no-arg (kotlin-jpa), e entidades não devem ser data classes. Corrotinas (480 B cada, concorrência estruturada, Flow) e threads virtuais (182 → 414 req/s no Spring sem reescrever) são alternativas conforme o código existente. A migração é gradual, medida e registrada em ADR. Spring com Kotlin, Jackson Kotlin, MockK e ktlint não foram executados.`,
  refs: [REF.kotlinSpring, REF.allopen, REF.kotlinJava, REF.kotlinMaven, REF.boot, REF.adr],
  cards: [
    { q: 'Por que usar o plugin kotlin-spring (allopen)?', a: 'Classes Kotlin são finais por padrão; proxies do Spring (transações, segurança) exigem classes abertas.' },
    { q: 'Por que não usar data class como entidade JPA?', a: 'Igualdade e hash por todos os campos mudam com a identidade e conflitam com proxies lazy; use classes normais.' },
    { q: 'Como expor uma função suspend a código Java?', a: 'Com um adaptador, como CompletableFuture (future { }); Java não chama suspend diretamente.' },
    { q: 'Corrotinas ou threads virtuais em uma base Spring MVC + JPA?', a: 'Threads virtuais costumam bastar (uma propriedade; 182 → 414 req/s) sem reescrever; corrotinas valem quando suspend, cancelamento estruturado ou Flow trazem ganho claro.' }
  ]
}
];
