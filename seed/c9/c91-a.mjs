// C9.1 — Java. Aulas 1 a 5 (sintaxe, orientação a objetos, collections, generics, streams).
const R = String.raw;

export const REF = {
  javaApi: { title: 'Java SE 21 — API Specification', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/index.html', kind: 'doc' },
  devJava: { title: 'dev.java — Learn Java', url: 'https://dev.java/learn/', kind: 'guia' },
  jls: { title: 'The Java Language Specification, Java SE 21', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/index.html', kind: 'especificação' },
  jvms: { title: 'The Java Virtual Machine Specification, Java SE 21', url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/index.html', kind: 'especificação' },
  jep409: { title: 'JEP 409 — Sealed Classes', url: 'https://openjdk.org/jeps/409', kind: 'doc' },
  jep441: { title: 'JEP 441 — Pattern Matching for switch', url: 'https://openjdk.org/jeps/441', kind: 'doc' },
  jep395: { title: 'JEP 395 — Records', url: 'https://openjdk.org/jeps/395', kind: 'doc' },
  jep444: { title: 'JEP 444 — Virtual Threads', url: 'https://openjdk.org/jeps/444', kind: 'doc' },
  jep439: { title: 'JEP 439 — Generational ZGC', url: 'https://openjdk.org/jeps/439', kind: 'doc' },
  genericsTutorial: { title: 'The Java Tutorials — Generics', url: 'https://docs.oracle.com/javase/tutorial/java/generics/index.html', kind: 'guia' },
  collectionsTutorial: { title: 'The Java Tutorials — Collections', url: 'https://docs.oracle.com/javase/tutorial/collections/index.html', kind: 'guia' },
  streamsTutorial: { title: 'The Java Tutorials — Aggregate Operations (Streams)', url: 'https://docs.oracle.com/javase/tutorial/collections/streams/index.html', kind: 'guia' },
  concurrencyTutorial: { title: 'The Java Tutorials — Concurrency', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/index.html', kind: 'guia' },
  jmm: { title: 'JLS §17.4 — Memory Model', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4', kind: 'especificação' },
  virtualThreadsGuide: { title: 'Oracle — Virtual Threads (Core Libraries Guide)', url: 'https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html', kind: 'guia' },
  gcTuning: { title: 'Oracle — HotSpot Virtual Machine Garbage Collection Tuning Guide (Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/gctuning/introduction-garbage-collection-tuning.html', kind: 'guia' },
  javaCmd: { title: 'Oracle — The java command (Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html', kind: 'doc' },
  jcip: { title: 'Java Concurrency in Practice', url: 'https://jcip.net/', kind: 'livro' },
  temurin: { title: 'Eclipse Temurin (imagem oficial no Docker Hub)', url: 'https://hub.docker.com/_/eclipse-temurin', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'jv-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['Java', 'sintaxe', 'records', 'sealed', 'pattern matching', 'tipos', 'strings', 'Java 21'],
  title: 'Sintaxe e Java moderno: tipos, strings, records, interfaces seladas e switch com padrões, executados no JDK 21',
  objectives: ['Escrever programas Java 21 com tipos primitivos e de referência, strings, var e blocos de texto', 'Usar records, interfaces seladas e switch com padrões para modelar dados', 'Reconhecer armadilhas clássicas: estouro de int, ==, cache de Integer, ponto flutuante', 'Compilar e executar código Java em contêiner oficial, sem JDK instalado'],
  intro: R`**Java é uma linguagem estaticamente tipada que compila para bytecode e roda na JVM.** **A linguagem mudou muito desde o Java 8: records, interfaces seladas e padrões em §switch§ deixam o código de dados curto e verificado pelo compilador.** **Aqui você executa tudo de verdade (JDK 21 Temurin em Docker, sem instalar nada) e vê também as armadilhas que não mudaram: §==§ em strings, o cache de §Integer§, o estouro silencioso de §int§ e o §0.1 + 0.2§.**`,
  theory: R`### Como o código roda
**Fonte (§.java§) → *javac* → bytecode (§.class§) → JVM (interpreta e compila com JIT).** **Desde o Java 11 dá para rodar um arquivo direto: §java Arquivo.java§ (compila em memória e executa), ótimo para estudar.** **Neste curso todo o código foi executado no contêiner oficial §eclipse-temurin:21-jdk§ (OpenJDK Temurin 21.0.13.1 LTS):** §docker run --rm -v "$PWD/src:/w:ro" -w /w eclipse-temurin:21-jdk java /w/Sintaxe.java§**.** **Em projetos reais usa-se uma ferramenta de build** (**Maven ou Gradle: aula do curso de Spring**), **e a versão LTS (17, 21, 25) é a escolha usual.**

### Tipos
- **Primitivos:** §byte§, §short§, §int§ (32 bits), §long§ (64), §float§, §double§, §char§, §boolean§; **valores, sem objeto e sem §null§.**
- **Referências:** **classes, interfaces, arrays, enums, records; o valor padrão é §null§.**
- **Boxing:** §Integer§, §Long§... **embrulham primitivos (necessários em genéricos: §List<Integer>§); custam alocação e podem ser §null§ (aula 5 mediu: §Stream<Integer>§ 1.238 ms contra §IntStream§ 26 ms para somar 20 milhões).**
- **§var§** (**Java 10**): **inferência local; o tipo continua estático** (§var x = 3§ **é §int§**).
**Armadilhas medidas (saída do programa §Sintaxe§):**
| Expressão | Resultado | Por quê |
|---|---|---|
| **§Integer.MAX_VALUE + 1§** | **-2147483648** | **estouro silencioso; §Math.addExact§ lança §ArithmeticException§** |
| **§0.1 + 0.2§** | **0.30000000000000004** | **ponto flutuante binário; use §BigDecimal§ (§new BigDecimal("0.1")§) para dinheiro** |
| **§"java" == "ja" + "va"§** | **true** | **constantes de compilação internadas (*string pool*)** |
| **§"java" == new String("java")§** | **false** | **objetos diferentes; compare com §equals§** |
| **§Integer 127 == 127§ / §128 == 128§** | **true / false** | **cache de §Integer§ de -128 a 127; compare com §equals§** |

### Strings e blocos de texto
**§String§ é imutável;** **concatenar em laço cria muitos objetos (use §StringBuilder§, ou §String.join§/§Collectors.joining§).** **Blocos de texto** (§"""§, Java 15) **preservam quebras de linha e removem a indentação comum; ótimos para SQL, JSON e HTML.** **§String.format§/§formatted§ e §printf§; atenção ao *locale* (vírgula decimal).**

### Records
**Um *record* é uma classe imutável de dados: declara os componentes e o compilador gera construtor, acessores (§raio()§, sem §get§), §equals§, §hashCode§ e §toString§.**
§§§
record Retangulo(double largura, double altura) {}
§§§
**Medido: dois §Retangulo(2, 3)§ são §equals§ e têm o mesmo §hashCode§.** **Um *construtor compacto* valida ou normaliza** (§Periodo { dias = List.copyOf(dias); }§: **cópia defensiva, aula 2**). **Records não herdam de outras classes, mas implementam interfaces; servem para DTOs, chaves de mapa, resultados.**

### Interfaces seladas e switch com padrões
**Uma interface §sealed§ lista as implementações permitidas (§permits§).** **Com isso, o §switch§ sobre o tipo é *exaustivo*: se faltar um caso, não compila, e não precisa de §default§:**
§§§
sealed interface Forma permits Circulo, Retangulo, Triangulo {}
double area(Forma f) { return switch (f) {
    case Circulo c -> Math.PI * c.raio() * c.raio();
    case Retangulo r -> r.largura() * r.altura();
    case Triangulo t -> t.base() * t.altura() / 2; }; }
§§§
**O programa mediu: áreas 3,14, 6,00 e 10,00.** **Acrescentar uma quarta forma quebra a compilação dos §switch§ que não a tratam: o compilador aponta onde tratar (modelagem de *tipos algébricos de dados*, ótima para estados, eventos e resultados §Ok/Erro§).** **O §switch§ também aceita padrões com guarda (§case Integer i when i > 100§), §null§ explícito (§case null§) e padrões de tipo (§case String s§).** **Saída medida: §null§ → "nulo", §7§ → "inteiro 7", §700§ → "inteiro grande 700", §"olá"§ → "texto de 3 caracteres", §int[3]§ → "vetor de 3".** **O padrão de tipo no §instanceof§ (§o instanceof Pessoa p && p.cpf.equals(cpf)§) evita o cast manual.**

### Fluxo de controle e exceções
**§if§/§switch§ (expressão ou instrução), §for§, §for-each§, §while§, §break§/§continue§ com rótulo.** **Exceções:** ***checked*** (**obrigam §throws§ ou §try/catch§: §IOException§**) **e *unchecked* (§RuntimeException§: §NullPointerException§, §IllegalArgumentException§).** **§try-with-resources§ fecha recursos (§AutoCloseable§) e suprime exceções secundárias.** **Boas práticas:** **lance exceções específicas com mensagem útil, não engula (§catch (Exception e) {}§), não use exceções para fluxo normal, preserve a causa (§new X("...", e)§).**

### Null e Optional
**§NullPointerException§ é o erro mais comum.** **§Optional<T>§ comunica "pode não haver valor" **em retornos** (**não em campos ou parâmetros**); **§Objects.requireNonNull§ falha cedo nas fronteiras; anotações de nulidade (JSpecify, Kotlin: curso C9.3) tornam a intenção verificável.**

### Pacotes, visibilidade e módulos
**§package§/§import§; visibilidade §public§, §protected§, pacote (padrão), §private§.** **Convenção: nomes de pacote em minúsculas e domínio reverso (§br.com.empresa.pedidos§).** **JPMS (módulos) existe, mas a maioria dos serviços usa o *classpath*.**

### Executado e não executado
**Executado:** **records, sealed, switch com padrões, blocos de texto, armadilhas de §==§, cache de Integer, estouro e ponto flutuante, no JDK 21.** **Não executado:** **JPMS, anotações personalizadas, reflexão, E/S de arquivos, formatação com *locale*.**`,
  concepts: [
    { term: 'Bytecode', def: 'Código intermediário gerado pelo javac e executado pela JVM.' },
    { term: 'Record', def: 'Classe imutável de dados com construtor, acessores, equals, hashCode e toString gerados.' },
    { term: 'Interface selada', def: 'Interface que restringe, com permits, quais tipos podem implementá-la, permitindo switch exaustivo.' },
    { term: 'Pattern matching', def: 'Teste de tipo e extração de componentes em instanceof e switch, com guardas opcionais.' },
    { term: 'String pool', def: 'Área em que a JVM mantém as strings constantes internadas para reutilização.' },
    { term: 'Boxing', def: 'Conversão entre um tipo primitivo e seu objeto embrulhador, como int e Integer.' },
    { term: 'Exceção checked', def: 'Exceção que o compilador obriga a tratar ou declarar.' },
    { term: 'Bloco de texto', def: 'Literal de texto com várias linhas delimitado por três aspas duplas.' }
  ],
  examples: R`**Analogia:** **um formulário com opções fechadas.** **Uma interface selada é um formulário em que as opções válidas estão impressas (círculo, retângulo, triângulo): quem processa precisa tratar todas, e se a gráfica incluir uma nova opção, todo posto de atendimento é avisado de que falta tratá-la.**

**Exemplo concreto (executado):** **áreas 3,14, 6,00 e 10,00 por §switch§ exaustivo; §Integer.MAX_VALUE + 1§ = -2147483648; §0.1 + 0.2§ = 0.30000000000000004 e BigDecimal 0.3; §==§ em strings: literais §true§, §new String§ §false§.**`,
  code: [
    { title: 'Sealed + records + switch exaustivo (Sintaxe.java)', lang: 'java', code: R`sealed interface Forma permits Circulo, Retangulo, Triangulo {}
record Circulo(double raio) implements Forma {}
record Retangulo(double largura, double altura) implements Forma {}
record Triangulo(double base, double altura) implements Forma {}

static double area(Forma f) {
    return switch (f) {                       // sem default: o compilador exige todos os casos
        case Circulo c -> Math.PI * c.raio() * c.raio();
        case Retangulo r -> r.largura() * r.altura();
        case Triangulo t -> t.base() * t.altura() / 2;
    };
}`, notes: [{ l: 6, t: 'Adicionar uma forma nova quebra a compilação aqui.' }] },
    { title: 'Padrões com guarda e null', lang: 'java', code: R`static String descrever(Object o) {
    return switch (o) {
        case null -> "nulo";
        case Integer i when i > 100 -> "inteiro grande " + i;
        case Integer i -> "inteiro " + i;
        case String s -> "texto de " + s.length() + " caracteres";
        default -> "outro: " + o.getClass().getSimpleName();
    };
}`, notes: [{ l: 4, t: 'A guarda vem antes do caso geral do mesmo tipo.' }] }
  ],
  bestPractices: ['Use records para dados imutáveis e interfaces seladas com switch exaustivo para variantes.', 'Compare objetos com equals e use BigDecimal para dinheiro.', 'Use Math.addExact quando o estouro for um erro.', 'Prefira tipos primitivos em laços numéricos e evite boxing sem necessidade.', 'Lance exceções específicas, preserve a causa e use try-with-resources.', 'Use Optional apenas em retornos e valide nulos nas fronteiras.', 'Execute os exemplos em JDK LTS (21) e fixe a versão no build.'],
  mistakes: ['Comparar strings e Integer com ==.', 'Usar double para dinheiro.', 'Ignorar o estouro de int.', 'catch vazio.', 'Concatenar strings em laço.', 'switch sobre tipos com default que esconde variantes novas.', 'Optional em campos e parâmetros.'],
  market: R`**Java 21 moderno (records, sealed, padrões)** **é o que se espera em vagas atuais de backend;** **saber as armadilhas clássicas é pergunta recorrente em entrevistas.**`,
  summary: R`Java compila para bytecode executado pela JVM; o código do curso roda no JDK 21 Temurin em contêiner. Records geram o código de dados, interfaces seladas tornam o switch exaustivo (áreas 3,14, 6,00 e 10,00) e os padrões com guarda cobrem tipos e nulos. As armadilhas permanecem: Integer.MAX_VALUE + 1 dá -2147483648, 0.1 + 0.2 dá 0.30000000000000004 (BigDecimal 0.3), == em strings compara referências (literais true, new String false) e o cache de Integer só vai de -128 a 127. Exceções, Optional e visibilidade completam o básico; JPMS, reflexão e E/S de arquivos não foram executados.`,
  refs: [REF.devJava, REF.jls, REF.jep395, REF.jep409, REF.jep441, REF.javaApi],
  cards: [
    { q: 'O que o switch exaustivo sobre uma interface selada garante?', a: 'Que todos os tipos permitidos estejam tratados; acrescentar um tipo quebra a compilação onde faltar o caso.' },
    { q: 'Por que 128 == 128 é false com Integer?', a: 'O cache de Integer cobre só -128 a 127; fora dele são objetos diferentes: use equals.' },
    { q: 'O que um record gera?', a: 'Construtor, acessores, equals, hashCode e toString para uma classe de dados imutável.' },
    { q: 'Como rodar um arquivo Java sem instalar o JDK?', a: 'docker run --rm -v "$PWD/src:/w:ro" -w /w eclipse-temurin:21-jdk java /w/Arquivo.java.' }
  ]
},
{
  id: 'jv-02', moduleId: 'm1', order: 2, minutes: 90, tags: ['orientação a objetos', 'herança', 'polimorfismo', 'interfaces', 'equals', 'hashCode', 'composição', 'inicialização'],
  title: 'Orientação a objetos em Java: herança, polimorfismo, interfaces, o contrato equals/hashCode e a ordem de inicialização',
  objectives: ['Aplicar encapsulamento, herança, polimorfismo e abstração em Java', 'Distinguir despacho dinâmico (override) e estático (overload)', 'Cumprir o contrato equals/hashCode e entender o que quebra sem ele', 'Evitar armadilhas de inicialização e preferir composição à herança'],
  intro: R`**Java foi desenhada em torno de objetos, e a maior parte dos bugs de orientação a objetos vem de poucos mal-entendidos: quando o método é escolhido, o que roda no construtor, o que significa igualdade.** **Aqui você vê, executando, três deles: o método sobrescrito chamado no construtor da superclasse enxerga o campo da subclasse ainda zerado (§taxa() = 0.0§), a sobrecarga é decidida pelo tipo estático e §equals§ sem §hashCode§ faz um §HashSet§ não achar o mesmo CPF.**`,
  theory: R`### Os quatro pilares, em Java
- **Encapsulamento:** **campos §private§, comportamento exposto por métodos; invariantes protegidas** (**uma conta nunca fica com saldo negativo se só §sacar§ altera o saldo e valida**).
- **Herança:** **§class B extends A§ reutiliza e especializa; uma única superclasse de classes.**
- **Polimorfismo:** **uma referência do tipo da superclasse/interface executa a versão do objeto real (despacho dinâmico).**
- **Abstração:** **§abstract class§ (estado + comportamento parcial) e §interface§ (contrato; métodos §default§ e §static§ desde o Java 8).**

### Override (dinâmico) x overload (estático)
**§@Override§ substitui um método herdado: a versão é escolhida **em execução** pelo tipo do objeto.** **Sobrecarga (*overload*) é escolhida **em compilação** pelo tipo declarado dos argumentos.** **Medido:** §Object o = "texto"; sobrecarga(o)§ **escolhe a versão §Object§ (tipo estático), e §sobrecarga("texto")§ a versão §String§.** **Sempre use §@Override§: o compilador acusa erros de assinatura.**

### Ordem de inicialização (medida)
**Ao criar §new Corrente(100)§, a saída foi:**
§§§
[init estático de Conta] → [bloco de instância de Conta] → [construtor de Conta] chama taxa() = 0.0 → [construtor de Corrente] taxa() = 1.5
§§§
**A ordem é:** **inicializadores estáticos (uma vez), campos e blocos de instância da superclasse, construtor da superclasse, campos e blocos da subclasse, construtor da subclasse.** **Armadilha:** **se o construtor da superclasse chama um método sobrescrito, a subclasse ainda não inicializou seus campos: §taxa()§ devolveu 0.0 (o §taxaFixa = 1.5§ ainda não tinha sido atribuído).** **Regra: não chame métodos sobrescritíveis em construtores; use §final§ ou fábricas estáticas.**

### Interfaces e métodos default
**Uma classe implementa várias interfaces;** **§default§ permite evoluir uma interface sem quebrar implementadores** (**medido: §Poupanca implements Auditavel§ herdou §trilha()§ = "auditoria:Poupanca"**). **Conflito de §default§ entre duas interfaces exige sobrescrever.** **Interfaces funcionais (um método abstrato: §Runnable§, §Comparator§, §Function§) aceitam lambdas.**

### O contrato equals/hashCode
**§equals§ define igualdade lógica; §hashCode§ deve ser consistente:** **se §a.equals(b)§ então §a.hashCode() == b.hashCode()§.** **Estruturas hash (§HashMap§, §HashSet§) usam §hashCode§ para achar o bucket e §equals§ para confirmar.** **Medido:** **uma classe só com §equals§: §HashSet.contains§ de outra instância com o mesmo CPF deu §false§; com §hashCode§ (§cpf.hashCode()§) deu §true§.** **Propriedades de §equals§: reflexivo, simétrico, transitivo, consistente, §x.equals(null) == false§.** **Records e a maioria das IDEs geram os dois.** **Atenção: objetos mutáveis como chaves de hash (mudar o campo depois de inserir "perde" o objeto) e herança com campos adicionais quebram a simetria; prefira composição e valores imutáveis.**

### Composição em vez de herança
**Herança acopla a subclasse aos detalhes da superclasse (o *problema da classe base frágil*).** **Prefira composição:** **uma §Pilha<T>§ que TEM um §Deque§ (medido: composição simples) em vez de estender §ArrayDeque§ e expor métodos que quebram o contrato de pilha.** **Use herança quando há relação "é um" verdadeira e a classe foi projetada para extensão (documentada, com métodos §protected§ estáveis); marque o resto como §final§ ou §sealed§.**

### Imutabilidade e cópia defensiva
**Objetos imutáveis (§final§ nos campos, sem setters, cópias de coleções) são seguros entre threads (aula 6) e como chaves.** **Medido: §record Periodo(List<String> dias) { Periodo { dias = List.copyOf(dias); } }§: alterar a lista original depois não afeta o record (§[seg]§).** **Sem a cópia defensiva, o vazamento de referência permitiria mudar o estado "imutável".**

### Princípios e exceções de domínio
**SOLID na prática em Java:** **classes pequenas com uma razão para mudar; depender de interfaces (injeção de dependência: aula de Spring); substituibilidade (a subclasse não pode exigir mais nem prometer menos).** **Erros de negócio como exceções específicas** (§SaldoInsuficienteException§) **ou como valores de retorno (§Resultado§ selado); o medido §IllegalStateException("saldo insuficiente")§ é o mínimo.**

### Executado e não executado
**Executado:** **ordem de inicialização, override x overload, métodos default, equals sem hashCode, composição e cópia defensiva.** **Não executado:** **classes internas e anônimas, enums com comportamento, reflexão, serialização, proxies dinâmicos.**`,
  concepts: [
    { term: 'Polimorfismo', def: 'Capacidade de uma referência de supertipo executar a versão de método do objeto real.' },
    { term: 'Override', def: 'Substituição de um método herdado por uma versão da subclasse, resolvida em execução.' },
    { term: 'Overload', def: 'Vários métodos com o mesmo nome e assinaturas diferentes, escolhidos em compilação.' },
    { term: 'Contrato equals/hashCode', def: 'Regra de que objetos iguais devem ter o mesmo hashCode.' },
    { term: 'Método default', def: 'Método com implementação em uma interface, herdado pelos implementadores.' },
    { term: 'Composição', def: 'Reuso por conter outro objeto em vez de herdar sua classe.' },
    { term: 'Cópia defensiva', def: 'Cópia de objetos mutáveis recebidos ou devolvidos para preservar a imutabilidade.' },
    { term: 'Classe base frágil', def: 'Problema em que mudanças na superclasse quebram subclasses.' }
  ],
  examples: R`**Analogia:** **o modelo da fábrica de carros.** **O projeto do carro (superclasse) monta primeiro o chassi (construtor da superclasse); se, nessa etapa, o operário consulta o "tipo de motor" que só a oficina da subclasse instala depois, ele lê zero.** **E o cadastro do cartório (HashSet) só acha uma pessoa se a pasta de arquivo (hashCode) e o documento (equals) concordarem.**

**Exemplo concreto (executado):** **superclasse viu §taxa() = 0.0§ e a subclasse §1.5§ depois; §sobrecarga(Object o = "texto")§ → "Object"; §HashSet.contains§ com só §equals§ → §false§, com §hashCode§ → §true§.**`,
  code: [
    { title: 'Armadilha de inicialização (Oo.java)', lang: 'java', code: R`static abstract class Conta {
    Conta(double s) { saldo = s; System.out.println("taxa() = " + taxa()); }   // chama método sobrescrevível!
    abstract double taxa();
}
static class Corrente extends Conta {
    private double taxaFixa = 1.5;                       // só é atribuído DEPOIS do construtor da superclasse
    Corrente(double s) { super(s); }
    @Override double taxa() { return taxaFixa; }         // a superclasse enxergou 0.0
}`, notes: [{ l: 2, t: 'Evite chamar métodos sobrescrevíveis em construtores.' }] },
    { title: 'equals e hashCode consistentes', lang: 'java', code: R`class Pessoa {
    final String cpf; Pessoa(String c) { cpf = c; }
    @Override public boolean equals(Object o) { return o instanceof Pessoa p && p.cpf.equals(cpf); }
    @Override public int hashCode() { return cpf.hashCode(); }       // sem isto, HashSet/HashMap não encontram o objeto
}`, notes: [{ l: 4, t: 'Objetos iguais, mesmo hashCode.' }] }
  ],
  bestPractices: ['Use @Override sempre e prefira composição à herança.', 'Não chame métodos sobrescrevíveis em construtores.', 'Implemente equals e hashCode juntos, com os mesmos campos imutáveis.', 'Prefira objetos imutáveis e cópias defensivas de coleções.', 'Projete para extensão ou marque como final/sealed.', 'Dependa de interfaces e mantenha classes pequenas.', 'Modele erros de negócio com tipos específicos.'],
  mistakes: ['equals sem hashCode.', 'Chave de hash mutável.', 'Chamar método sobrescrito no construtor.', 'Herdar só para reaproveitar código.', 'Expor listas internas.', 'Confundir overload com override.', 'Classes gigantes com muitas responsabilidades.'],
  market: R`**O contrato equals/hashCode e a ordem de inicialização** **estão entre as perguntas mais repetidas de entrevistas Java;** **responder com o comportamento observado** **mostra domínio da linguagem.**`,
  summary: R`Java organiza o código em encapsulamento, herança, polimorfismo e abstração. O override é escolhido em execução e o overload em compilação (sobrecarga com Object o = "texto" escolheu Object). A ordem de inicialização (estático, instância da superclasse, construtor da superclasse, subclasse) faz o método sobrescrito chamado no construtor da superclasse ver o campo ainda zerado (taxa() = 0.0 e depois 1.5). Sem hashCode coerente com equals, um HashSet não achou o mesmo CPF (false contra true). Preferir composição, imutabilidade e cópia defensiva reduz bugs. Classes internas, enums com comportamento e reflexão não foram executados.`,
  refs: [REF.devJava, REF.jls, REF.javaApi, REF.jcip],
  cards: [
    { q: 'O que quebra se equals não tem hashCode correspondente?', a: 'Estruturas hash não encontram o objeto: HashSet.contains deu false para o mesmo CPF.' },
    { q: 'Por que a superclasse viu taxa() = 0.0?', a: 'O construtor da superclasse rodou antes da inicialização dos campos da subclasse.' },
    { q: 'Override ou overload é escolhido em compilação?', a: 'Overload, pelo tipo estático dos argumentos; o override é resolvido em execução pelo tipo do objeto.' },
    { q: 'Quando preferir composição?', a: 'Quando não há relação "é um" verdadeira ou a superclasse não foi projetada para extensão.' }
  ]
},
{
  id: 'jv-03', moduleId: 'm1', order: 3, minutes: 90, tags: ['collections', 'List', 'Map', 'ArrayList', 'LinkedList', 'HashMap', 'hashCode', 'complexidade'],
  title: 'Collections: listas, conjuntos e mapas, escolhidos pela complexidade medida (e o HashMap de 10 segundos)',
  objectives: ['Escolher entre List, Set e Map e suas implementações pela operação dominante', 'Medir ArrayList x LinkedList e HashMap com hashCode bom x ruim', 'Reconhecer imutabilidade (List.of) e iteradores fail-fast', 'Ordenar, comparar e usar a API de coleções com segurança'],
  intro: R`**As coleções são o cotidiano do Java, e escolher a implementação errada transforma um algoritmo linear em quadrático sem aviso.** **Aqui você mede no JDK 21: §LinkedList§ é 180 vezes mais lenta que §ArrayList§ para acesso por índice (e 220 vezes mais rápida para inserir no início), e um §HashMap§ com §hashCode§ constante leva 10,6 segundos para 20.000 chaves contra 25 ms com um hash bom.**`,
  theory: R`### A hierarquia
- **§Collection§** → **§List§** (**ordenada, com repetição e índice**), **§Set§** (**sem repetição**), **§Queue§/§Deque§** (**filas e pilhas**).
- **§Map<K,V>§** (**chave → valor; não é uma §Collection§**).
- **Implementações:** **§ArrayList§, §LinkedList§; §HashSet§, §LinkedHashSet§ (ordem de inserção), §TreeSet§ (ordenado); §HashMap§, §LinkedHashMap§, §TreeMap§; §ArrayDeque§, §PriorityQueue§; versões concorrentes (aula 7).**
**Programe para a interface** (§List<String> l = new ArrayList<>()§) **e escolha a implementação pelo uso.**

### Complexidade e escolha (medida; n = 20.000, mediana de 5)
| | §ArrayList§ | §LinkedList§ |
|---|---|---|
| **§get(i)§ aleatório (20.000 vezes)** | **4,05 ms** | **726,55 ms** |
| **§add(0, x)§ (20.000 vezes)** | **217,21 ms** | **0,98 ms** |
**§ArrayList§ é um vetor: acesso por índice O(1), inserção no meio ou no início O(n) (desloca elementos); §LinkedList§ é uma lista encadeada: inserir nas pontas O(1), mas acessar o i-ésimo elemento percorre a lista: O(n).** **Na prática, §ArrayList§ vence quase sempre (localidade de cache, menos memória); §LinkedList§ raramente compensa; para filas e pilhas use §ArrayDeque§.** **Regra:** **a operação DOMINANTE decide; meça com dados reais.**

### HashMap e o contrato de hashCode (medido)
**§HashMap§ guarda pares em buckets pelo §hashCode§ da chave; busca é O(1) em média.** **Se muitas chaves caem no mesmo bucket, a busca degrada: Java 8+ transforma buckets grandes em árvores, mas SÓ se as chaves forem §Comparable§.**
| Chave | Inserir 20.000 | Buscar 20.000 |
|---|---|---|
| **§hashCode§ bom (§Integer.hashCode(id)§)** | **25,06 ms** | **14,98 ms** |
| **§hashCode§ constante (42), sem §Comparable§** | **10.597 ms** | **10.801 ms** |
**Uma diferença de 420x:** **com hash constante o mapa vira uma lista encadeada gigante (O(n) por operação, O(n²) no total).** **Causas reais:** **§hashCode§ ruim (só parte dos campos, valores com poucos bits distintos), chaves mutáveis, ataques de colisão (*hash flooding*: por isso o Java 8+ usa árvores e o seu código não deve aceitar chaves controladas por atacantes sem limite).** **Boas práticas:** **chaves imutáveis; §hashCode§ com §Objects.hash(...)§; dimensionar a capacidade inicial quando o tamanho é conhecido (§new HashMap<>(n * 4 / 3 + 1)§) para evitar rehash.**

### Mapas: HashMap, TreeMap, LinkedHashMap (200.000 inteiros)
| | §put§ | Iterar |
|---|---|---|
| **§HashMap§** | **163 ms** | **75 ms** |
| **§TreeMap§** | **193 ms** | **131 ms** |
| **§LinkedHashMap§** | **400 ms** | **82 ms** |
**§HashMap§: rápido, sem ordem garantida; §LinkedHashMap§: ordem de inserção (ou de acesso: base de caches LRU com §removeEldestEntry§); §TreeMap§: ordenado por chave (O(log n)), com buscas por faixa (§subMap§, §floorKey§).** **(As diferenças de ms entre os três neste teste são pequenas e ruidosas: o que importa é a ordem e a complexidade.)**

### Imutabilidade e iteração segura
- **§List.of(...)§, §Set.of(...)§, §Map.of(...)§: imutáveis; §add§ lança §UnsupportedOperationException§ (medido).** **§Collections.unmodifiableList§ é só uma visão (o original ainda muda); §List.copyOf§ copia.**
- **Iteradores *fail-fast*:** **modificar a coleção durante um §for-each§ lança §ConcurrentModificationException§... mas só às vezes. Medido com §[1, 2, 3]§:**
| Remover durante o laço | Resultado |
|---|---|
| **o elemento 1** | **§ConcurrentModificationException§** |
| **o elemento 2 (penúltimo)** | **sem exceção, resultado §[1, 3]§ (o laço termina antes de verificar)** |
| **o elemento 3** | **§ConcurrentModificationException§** |
**Nunca dependa disso:** **use §removeIf§ (medido: §[1, 3]§ ao remover os pares de §[1, 2, 3, 4]§), §Iterator.remove§ ou colete o que remover.**

### Ordenação e comparação
**§Comparable<T>§ (ordem natural, §compareTo§) e §Comparator<T>§ (§Comparator.comparing(Pessoa::nome).thenComparing(Pessoa::idade)§).** **§Collections.sort§/§List.sort§ usam TimSort (estável, O(n log n)).** **Cuidado com §compareTo§ inconsistente com §equals§ em §TreeSet§/§TreeMap§ (decide a igualdade) e com subtração de inteiros (estouro): use §Integer.compare§.**

### Boas práticas
- **Declare pela interface; escolha a implementação pelo uso; documente a complexidade esperada.**
- **Retorne coleções imutáveis ou cópias defensivas.**
- **Use §EnumMap§/§EnumSet§ para enums; §ArrayDeque§ para filas/pilhas; §PriorityQueue§ para os "k menores".**
- **Evite §Vector§, §Hashtable§, §Stack§ (legados).**
- **Cuidado com memória: milhões de §Integer§ em §List<Integer>§ ocupam várias vezes mais que §int[]§.**

### Executado e não executado
**Executado:** **ArrayList x LinkedList, HashMap com hash bom e ruim, HashMap/TreeMap/LinkedHashMap, List.of, fail-fast e removeIf.** **Não executado:** **PriorityQueue, EnumMap, Spliterators, uso de memória por coleção, JMH.**`,
  concepts: [
    { term: 'ArrayList', def: 'Lista baseada em vetor, com acesso por índice em tempo constante.' },
    { term: 'LinkedList', def: 'Lista encadeada com inserções nas pontas em tempo constante e acesso por índice linear.' },
    { term: 'HashMap', def: 'Mapa que usa o hashCode das chaves para achar buckets, com busca média em tempo constante.' },
    { term: 'Colisão de hash', def: 'Chaves diferentes que caem no mesmo bucket.' },
    { term: 'Fail-fast', def: 'Comportamento de iteradores que tentam detectar modificações concorrentes e lançar exceção.' },
    { term: 'Coleção imutável', def: 'Coleção que não aceita modificações, como a criada por List.of.' },
    { term: 'Comparator', def: 'Objeto que define uma ordem entre elementos sem alterar sua classe.' },
    { term: 'TimSort', def: 'Algoritmo de ordenação estável e adaptativo usado por List.sort.' }
  ],
  examples: R`**Analogia:** **a biblioteca.** **Um índice por assunto e prateleira (HashMap com bom hash) encontra o livro em segundos; se todos os livros recebem a mesma etiqueta (hashCode constante), a bibliotecária precisa folhear a estante inteira a cada pedido.** **E uma fila de livros (LinkedList) é ótima para tirar o primeiro, péssima para achar o 15.000º.**

**Exemplo concreto (medido):** **ArrayList get 4,05 ms contra LinkedList 726,55 ms; add(0) 217 ms contra 0,98 ms; HashMap com hash constante 10.597 ms contra 25 ms para 20.000 chaves.**`,
  code: [
    { title: 'Hash constante: o mapa vira lista (Colecoes.java)', lang: 'java', code: R`static class ChaveRuim {
    final int id; ChaveRuim(int id) { this.id = id; }
    @Override public int hashCode() { return 42; }                      // todas colidem
    @Override public boolean equals(Object o) { return o instanceof ChaveRuim c && c.id == id; }
}
Map<Object, Integer> m = new HashMap<>();
for (int i = 0; i < 20_000; i++) m.put(new ChaveRuim(i), i);          // ≈ 10,6 s (contra 25 ms com hash bom)`, notes: [{ l: 3, t: 'Sem Comparable, o bucket não vira árvore.' }] },
    { title: 'Remoção segura durante a iteração', lang: 'java', code: R`List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));
l.removeIf(x -> x % 2 == 0);                 // [1, 3]
var it = l.iterator(); while (it.hasNext()) if (it.next() == 3) it.remove();   // também seguro`, notes: [{ l: 2, t: 'Nunca remova dentro de um for-each.' }] }
  ],
  bestPractices: ['Programe para a interface e escolha a implementação pela operação dominante.', 'Prefira ArrayList a LinkedList e ArrayDeque para filas e pilhas.', 'Implemente hashCode bom e use chaves imutáveis.', 'Use removeIf ou Iterator.remove, nunca remova em um for-each.', 'Retorne coleções imutáveis ou cópias.', 'Dimensione a capacidade inicial quando o tamanho é conhecido.', 'Meça com dados reais antes de otimizar.'],
  mistakes: ['LinkedList para acesso por índice.', 'hashCode constante ou fraco.', 'Chaves mutáveis em mapas.', 'Modificar a coleção durante a iteração.', 'Expor listas internas.', 'unmodifiableList achando que é cópia.', 'Subtração de inteiros em compareTo.'],
  market: R`**Complexidade das coleções e o HashMap por dentro** **são perguntas clássicas de entrevista;** **os 420x medidos de diferença são um bom argumento para fundamentar a resposta.**`,
  summary: R`As coleções do Java separam List, Set, Queue e Map; a escolha pela operação dominante importa. Medido no JDK 21 com 20.000 elementos: ArrayList get 4,05 ms contra 726,55 ms da LinkedList e add(0) 217,21 ms contra 0,98 ms. Um HashMap com hashCode constante levou 10.597 ms para inserir e 10.801 ms para buscar 20.000 chaves, contra 25 e 15 ms com hash bom (sem Comparable o bucket não vira árvore). List.of é imutável; remover durante o for-each lança ConcurrentModificationException exceto quando se remove o penúltimo elemento (resultado [1, 3]); removeIf é a forma segura. PriorityQueue, EnumMap e uso de memória não foram executados.`,
  refs: [REF.collectionsTutorial, REF.javaApi, REF.devJava],
  cards: [
    { q: 'Quando LinkedList vence ArrayList?', a: 'Em inserções e remoções nas pontas (0,98 ms contra 217 ms em 20.000 add(0)); no acesso por índice perde (726 ms contra 4 ms).' },
    { q: 'Por que um hashCode constante é desastroso?', a: 'Todas as chaves caem no mesmo bucket e o HashMap vira uma lista (10,6 s contra 25 ms para 20.000 chaves).' },
    { q: 'Como remover elementos durante a iteração com segurança?', a: 'Com removeIf ou Iterator.remove, nunca com remove dentro de um for-each.' },
    { q: 'List.of é uma cópia?', a: 'É uma lista imutável; Collections.unmodifiableList é só uma visão da original.' }
  ]
},
{
  id: 'jv-04', moduleId: 'm1', order: 4, minutes: 85, tags: ['generics', 'apagamento de tipos', 'wildcards', 'PECS', 'tipos limitados', 'invariância', 'heap pollution'],
  title: 'Generics: segurança de tipos em compilação, apagamento de tipos, wildcards e a regra PECS',
  objectives: ['Escrever classes e métodos genéricos com limites de tipo', 'Explicar o apagamento de tipos e suas consequências (heap pollution, falta de new T[])', 'Aplicar wildcards e PECS (producer extends, consumer super)', 'Distinguir a invariância de genéricos da covariância de arrays'],
  intro: R`**Generics dão segurança de tipos em compilação sem custo em execução, mas por *apagamento*: depois de compilar, §List<String>§ e §List<Integer>§ são a mesma classe.** **É dessa decisão que vêm as restrições estranhas e as exceções que aparecem longe do erro.** **Aqui você executa: as duas classes são iguais (§true§), um tipo bruto causa §ClassCastException§ na leitura (não na escrita) e §arrays§ covariantes lançam §ArrayStoreException§ em execução enquanto os genéricos nem compilam.**`,
  theory: R`### Classes e métodos genéricos
§§§
record Par<A, B>(A primeiro, B segundo) {}
static <T extends Comparable<T>> T maior(List<T> l) { T m = l.get(0); for (T x : l) if (x.compareTo(m) > 0) m = x; return m; }
§§§
**Parâmetros de tipo (§<T>§) permitem uma só implementação para vários tipos, verificada pelo compilador; **limites** (§T extends Comparable<T>§) dão acesso aos métodos do limite.** **O compilador infere os tipos (§new Par<>("a", 1)§: diamante).** **Medido: §maior(List.of(3, 9, 4))§ = 9 e §maior(List.of("b", "z", "a"))§ = "z".**

### Apagamento de tipos
**O compilador verifica os tipos, **apaga** os argumentos de tipo (§List<String>§ vira §List§), insere casts onde necessário e gera bytecode sem informação de genéricos.** **Consequências:**
- **§List<String>.class == List<Integer>.class§: medido **§true§**.**
- **Não se pode §new T()§, §new T[n]§, §instanceof List<String>§ nem sobrecarregar §m(List<String>)§ e §m(List<Integer>)§.** **Contornos:** **passar um §Class<T>§ ("token de tipo") e usar §Array.newInstance§ (medido: §criar(String.class, 2)§ devolve um §String[2]§), fábricas (§Supplier<T>§).**
- ***Heap pollution:*** **misturar tipos brutos (§List§ sem parâmetro) ou *casts* não verificados deixa objetos de tipo errado numa coleção genérica.** **Medido:** §List bruta = ls; bruta.add(42);§ **compila (só aviso) e funciona; a exceção só vem na LEITURA, em §String s = ls.get(0)§: §ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String§.** **A falha aparece longe do erro: evite tipos brutos e trate avisos de §unchecked§ como bugs potenciais.**

### Invariância dos genéricos e covariância dos arrays
**§Integer§ é um §Number§, mas §List<Integer>§ NÃO é um §List<Number>§ (invariância): se fosse, daria para colocar um §Double§ numa §List<Integer>§.** **Arrays são covariantes (§Number[] a = new Integer[1]§ compila) e verificam em execução:** **medido: §Object[] arr = new String[1]; arr[0] = 1;§ → §ArrayStoreException§.** **Genéricos transferem a verificação para a compilação (mais seguro); arrays dão o erro em execução.**

### Wildcards e PECS
- **§? extends T§ (**covariante: lê como §T§, não escreve**):** §double soma(Collection<? extends Number> origem)§ **aceita §List<Integer>§, §List<Double>§... (medido: §soma(List.of(1, 2, 3))§ = 6.0 e a lista mista = 5.5).**
- **§? super T§ (**contravariante: escreve §T§, lê como §Object§**):** §void preencher(Collection<? super Integer> destino, int n)§ **aceita §List<Integer>§, §List<Number>§, §List<Object>§.**
- **§?§ (**ilimitado**):** **quando o tipo não importa (§List<?>§: só se lê como §Object§).**
**PECS: *Producer Extends, Consumer Super*** **(Joshua Bloch): se o parâmetro PRODUZ valores para você, use §extends§; se CONSOME valores, use §super§.** **Exemplo da biblioteca: §Collections.copy(List<? super T> dest, List<? extends T> src)§.** **Regra de design: use wildcards nos PARÂMETROS de API (flexibilidade), nunca no retorno (obriga o chamador a lidar com eles).**

### Tipos limitados, métodos estáticos e recursão
**Vários limites: §<T extends Number & Comparable<T>>§.** **Limite recursivo (§T extends Comparable<T>§) é o idioma da ordenação e dos *builders* (§B extends Builder<B>§).** **Métodos genéricos estáticos substituem construtores com inferência (§List.of§, §Map.entry§).** **Records e interfaces genéricos (§Resultado<T, E>§) modelam sucesso/erro.**

### Reificação e alternativas
**Tipos *reificados* guardam o tipo em execução (arrays, classes não genéricas).** **Para ler JSON em §List<Pessoa>§, bibliotecas pedem um *super type token* (§new TypeReference<List<Pessoa>>() {}§ no Jackson): a subclasse anônima preserva o argumento de tipo na hierarquia.** **Kotlin tem §inline reified§ (curso C9.3).**

### Boas práticas
- **Não use tipos brutos; ligue os avisos de §-Xlint:unchecked§.**
- **Prefira listas a arrays de tipo genérico.**
- **Aplique PECS em parâmetros; não retorne wildcards.**
- **Use §@SafeVarargs§ só quando comprovadamente seguro.**
- **Nomes convencionais: §T§ (tipo), §E§ (elemento), §K§/§V§ (chave/valor), §R§ (resultado).**

### Executado e não executado
**Executado:** **apagamento (§true§), heap pollution (ClassCastException na leitura), PECS, §Class<T>§ e §Array.newInstance§, covariância de arrays.** **Não executado:** **super type tokens, reflexão sobre genéricos (§getGenericSuperclass§), interação com anotações, métodos bridge no bytecode.**`,
  concepts: [
    { term: 'Generics', def: 'Mecanismo que parametriza classes e métodos por tipos, verificado em compilação.' },
    { term: 'Apagamento de tipos', def: 'Remoção dos argumentos de tipo no bytecode, com casts inseridos pelo compilador.' },
    { term: 'Heap pollution', def: 'Situação em que uma variável de tipo parametrizado referencia um objeto de tipo incompatível.' },
    { term: 'Wildcard', def: 'Argumento de tipo desconhecido representado por ?, com limites extends ou super.' },
    { term: 'PECS', def: 'Regra: producer extends, consumer super, para escolher wildcards.' },
    { term: 'Invariância', def: 'Propriedade de List<Integer> não ser subtipo de List<Number>.' },
    { term: 'Token de tipo', def: 'Objeto Class<T> usado para recuperar em execução um tipo apagado.' },
    { term: 'Tipo bruto', def: 'Uso de uma classe genérica sem argumentos de tipo, que desativa a verificação.' }
  ],
  examples: R`**Analogia:** **etiquetas em caixas.** **O compilador confere a etiqueta ("só maçãs") ao guardar e retirar, depois arranca todas as etiquetas e fecha as caixas (apagamento).** **Se alguém coloca uma pera na caixa por um canal sem conferência (tipo bruto), o erro só aparece quando você morde a pera, bem depois e longe de quem a colocou.**

**Exemplo concreto (executado):** **§List<String>.class == List<Integer>.class§ → §true§; §bruta.add(42)§ compila e a leitura lança §ClassCastException§; §soma(Collection<? extends Number>)§ aceita §List.of(1, 2, 3)§ = 6.0.**`,
  code: [
    { title: 'PECS na prática (Genericos.java)', lang: 'java', code: R`static double soma(Collection<? extends Number> origem) { double s = 0; for (Number n : origem) s += n.doubleValue(); return s; }   // produtor: extends
static void preencher(Collection<? super Integer> destino, int n) { for (int i = 0; i < n; i++) destino.add(i); }                      // consumidor: super

List<Number> nums = new ArrayList<>(); preencher(nums, 3); nums.add(2.5);
soma(nums);                  // 5.5
soma(List.of(1, 2, 3));      // 6.0`, notes: [{ l: 1, t: 'Só lê: extends.' }, { l: 2, t: 'Só escreve: super.' }] },
    { title: 'Tipo bruto: a exceção vem na leitura', lang: 'java', code: R`List<String> ls = new ArrayList<>();
List bruta = ls; bruta.add(42);                       // compila (aviso unchecked)
try { String s = ls.get(0); }                         // ClassCastException aqui, longe do erro
catch (ClassCastException e) { System.out.println("na leitura"); }`, notes: [{ l: 2, t: 'Evite tipos brutos.' }] }
  ],
  bestPractices: ['Evite tipos brutos e trate avisos de unchecked como bugs.', 'Use wildcards nos parâmetros com PECS e não os retorne.', 'Prefira List<T> a T[] e use Class<T> para criar arrays genéricos.', 'Use limites de tipo para acessar o contrato necessário.', 'Compile com -Xlint:all.', 'Use super type tokens ao desserializar coleções genéricas.', 'Modele sucesso/erro com tipos genéricos seláveis.'],
  mistakes: ['Tipos brutos.', 'Esperar new T() ou instanceof List<String>.', 'Retornar wildcards.', 'Confundir covariância de arrays com invariância de genéricos.', 'Silenciar unchecked sem justificar.', 'Heap pollution via varargs genéricos.', 'Usar ? extends quando precisa escrever.'],
  market: R`**Wildcards, PECS e apagamento** **aparecem em entrevistas e em revisões de API;** **entender o apagamento explica metade dos erros "estranhos" de frameworks como Jackson e Hibernate.**`,
  summary: R`Generics dão segurança de tipos em compilação com apagamento no bytecode: List<String> e List<Integer> têm a mesma classe (true), não se pode new T() nem instanceof List<String>, e um tipo bruto polui o heap: bruta.add(42) compila e a ClassCastException surge na leitura. Genéricos são invariantes; arrays são covariantes e falham em execução (ArrayStoreException). Wildcards seguem PECS: soma(Collection<? extends Number>) aceitou List.of(1, 2, 3) = 6.0 e preencher(Collection<? super Integer>) aceitou List<Number>. Class<T> e Array.newInstance contornam a falta de new T[]. Super type tokens e métodos bridge não foram executados.`,
  refs: [REF.genericsTutorial, REF.jls, REF.javaApi],
  cards: [
    { q: 'O que é o apagamento de tipos?', a: 'O compilador remove os argumentos de tipo do bytecode: List<String> e List<Integer> são a mesma classe em execução.' },
    { q: 'O que significa PECS?', a: 'Producer extends, consumer super: use ? extends para ler de um parâmetro e ? super para escrever nele.' },
    { q: 'Por que a ClassCastException aparece na leitura?', a: 'O tipo bruto permite inserir o objeto errado; o cast inserido pelo compilador só falha ao ler.' },
    { q: 'Por que List<Integer> não é List<Number>?', a: 'Genéricos são invariantes: senão seria possível inserir um Double numa lista de Integer.' }
  ]
},
{
  id: 'jv-05', moduleId: 'm2', order: 5, minutes: 90, tags: ['streams', 'lambdas', 'laziness', 'boxing', 'paralelo', 'Collectors', 'Optional', 'programação funcional'],
  title: 'Streams: pipelines preguiçosos, o custo do boxing, quando o paralelo ajuda e Collectors',
  objectives: ['Construir pipelines de Stream com operações intermediárias e terminais', 'Explicar a avaliação preguiçosa e o curto-circuito com um experimento', 'Medir o custo de Stream<Integer> x IntStream e de parallel() em CPU e em trabalho trivial', 'Usar Collectors (groupingBy, mapping, partitioningBy) e evitar armadilhas'],
  intro: R`**Streams descrevem transformações de dados de forma declarativa, mas escondem custos que só a medição revela.** **No JDK 21: somar 20 milhões de números custa 1.238 ms com §Stream<Integer>§ (boxing) e 26 ms com §IntStream§; §parallel()§ acelera contar primos de 5,3 s para 1,2 s com 8 núcleos, mas torna MAIS LENTA a soma de 1.000 números (0,13 ms para 0,56 ms).**`,
  theory: R`### O modelo
**Um *Stream<T>* é uma sequência de elementos processada por um pipeline:** **fonte → operações intermediárias (§filter§, §map§, §flatMap§, §sorted§, §distinct§, §limit§) → operação terminal (§collect§, §forEach§, §reduce§, §count§, §findFirst§, §anyMatch§).** **Não guarda dados, não reutiliza (um stream só é consumido uma vez) e, por padrão, não deve ter efeitos colaterais nas lambdas.**

### Avaliação preguiçosa e curto-circuito (medido)
**As intermediárias só são executadas quando há uma terminal, elemento a elemento ("vertical"), não etapa por etapa:**
§§§
Stream.of(5, 3, 8, 1, 9).peek(x -> vistos.add("f" + x)).filter(x -> x > 2).peek(x -> vistos.add("m" + x)).findFirst();
§§§
**Resultado medido: §[f5, m5]§: só o primeiro elemento foi processado (passou no filtro, chegou ao §findFirst§, e parou).** **Sem a terminal, nada roda; operações de curto-circuito (§findFirst§, §anyMatch§, §limit§) interrompem o resto, inclusive em streams infinitos (§Stream.iterate§, §generate§).** **Consequências:** **a ORDEM das operações importa para o desempenho (filtre antes de ordenar), e *peek* serve para depurar, não para lógica.**

### Boxing: Stream<Integer> x IntStream x laço (medido)
**Somar de 1 a 20.000.000 (mediana de 5):**
| Forma | Tempo |
|---|---|
| **§Stream.iterate(1, x -> x + 1).limit(20_000_000).mapToLong(Integer::longValue).sum()§ (boxing)** | **1.238,3 ms** |
| **§IntStream.rangeClosed(1, 20_000_000).asLongStream().sum()§** | **26,3 ms** |
| **laço §for§ com §long§** | **52,4 ms** |
**O stream de objetos §Integer§ foi 47 vezes mais lento que o §IntStream§: cada elemento aloca um objeto e passa por conversões.** **(O laço §for§ saiu mais lento que o §IntStream§: ruído de JIT, sem aquecimento controlado; não é uma conclusão geral. A lição é o custo do boxing.)** **Use §IntStream§, §LongStream§, §DoubleStream§ (§mapToInt§, §boxed§) em dados numéricos.**

### Paralelo: quando ajuda (medido)
**§parallel()§ divide o trabalho no *fork/join common pool* (por padrão, núcleos − 1 threads mais a chamadora).**
| Trabalho | Sequencial | Paralelo |
|---|---|---|
| **contar primos < 3.000.000 (CPU pesada)** | **5.331,5 ms** | **1.244,5 ms (4,3x, 8 núcleos)** |
| **somar 1.000 números (trivial)** | **0,1338 ms** | **0,5593 ms (4x MAIS LENTO)** |
**Regras:** **paralelo ajuda quando (1) há MUITO trabalho por elemento ou muitos elementos, (2) a fonte divide bem (arrays, §ArrayList§, §IntStream.range§; §LinkedList§ e §Stream.iterate§ dividem mal), (3) as operações são independentes e sem estado compartilhado, (4) há núcleos livres (e sem E/S bloqueante: o pool comum é compartilhado com o resto do processo).** **Para trabalho trivial, o custo de dividir e juntar domina.** **Em serviços web, evite §parallel()§ no caminho de requisições (compete com todas elas).** **Para E/S, use threads virtuais (aula 7).**

### Collectors
**§Collectors§ reduz o stream em estruturas:** **§toList()§ (ou §stream.toList()§ imutável), §toMap§ (cuidado com chaves duplicadas: lança exceção sem a função de mescla), §joining§, §groupingBy§, §partitioningBy§, §counting§, §summingInt§, §averagingDouble§, §mapping§, §teeing§.** **Medido (vendas por cliente):**
- **§groupingBy(cliente, summingInt(valor))§ → §{ana=15, bia=23, caio=7}§;**
- **§groupingBy(cliente, mapping(produto, toCollection(TreeSet::new)))§ → §{ana=[A, B], bia=[A, B], caio=[A]}§;**
- **§partitioningBy(v -> v.valor() >= 7, counting())§ → §{false=2, true=3}§.**

### Optional e funções
**§Optional<T>§ evita §null§ em retornos: §findFirst§, §max§, §min§ retornam §Optional§; use §map§, §orElse§, §orElseThrow§ em vez de §isPresent§/§get§.** **Interfaces funcionais:** **§Function§, §Predicate§, §Consumer§, §Supplier§, §BiFunction§, §UnaryOperator§, §Comparator§; referências a método (§String::length§, §this::processar§).** **Lambdas capturam variáveis *efetivamente finais*.**

### Armadilhas
- **Efeitos colaterais e estado mutável em lambdas (principalmente em paralelo): resultados errados; use §collect§ em vez de adicionar a uma lista externa.**
- **Reutilizar um stream: §IllegalStateException§.**
- **§sorted§ e §distinct§ são operações com estado (bufferizam).**
- **§forEach§ para construir resultados em vez de §collect§.**
- **Streams para tudo: um laço simples pode ser mais claro e mais rápido (medido: o laço ≈ §IntStream§).**
- **Exceções checked dentro de lambdas exigem um *wrapper*.**
- **§toMap§ com chaves duplicadas.**

### Executado e não executado
**Executado:** **laziness com peek, boxing x IntStream x laço, parallel em CPU e em trabalho trivial, groupingBy/mapping/partitioningBy.** **Não executado:** **flatMap, teeing, Collectors personalizados, Spliterators, ForkJoinPool com parâmetros, JMH.**`,
  concepts: [
    { term: 'Stream', def: 'Sequência de elementos processada por um pipeline declarativo de operações.' },
    { term: 'Operação intermediária', def: 'Operação de stream que devolve outro stream e é executada de forma preguiçosa.' },
    { term: 'Operação terminal', def: 'Operação que dispara o processamento do pipeline e produz um resultado.' },
    { term: 'Curto-circuito', def: 'Interrupção do processamento assim que o resultado é conhecido, como em findFirst.' },
    { term: 'Boxing', def: 'Conversão de primitivos em objetos embrulhadores, com custo de alocação.' },
    { term: 'Fork/join common pool', def: 'Pool de threads compartilhado usado por streams paralelos.' },
    { term: 'Collector', def: 'Estratégia de redução que acumula os elementos de um stream em um resultado.' },
    { term: 'Interface funcional', def: 'Interface com um único método abstrato, implementável por lambdas.' }
  ],
  examples: R`**Analogia:** **a linha de montagem com inspetor.** **O pedido só é produzido quando chega o encomendador (terminal); cada peça passa por todas as estações antes da próxima, e se a primeira peça já satisfaz o pedido ("só preciso de uma"), a linha para.** **Contratar mais operários (parallel) acelera a produção de peças pesadas, mas para montar quatro parafusos a reunião de equipe custa mais que o trabalho.**

**Exemplo concreto (medido):** **§Stream<Integer>§ 1.238 ms contra §IntStream§ 26 ms (20 milhões); primos < 3 milhões: 5.332 ms contra 1.245 ms; somar 1.000 números: 0,13 ms contra 0,56 ms.**`,
  code: [
    { title: 'Collectors encadeados (Streams.java)', lang: 'java', code: R`record Venda(String cliente, String produto, int valor) {}
var porCliente = vendas.stream().collect(Collectors.groupingBy(Venda::cliente, Collectors.summingInt(Venda::valor)));
var produtos = vendas.stream().collect(Collectors.groupingBy(Venda::cliente, Collectors.mapping(Venda::produto, Collectors.toCollection(TreeSet::new))));
var grandes = vendas.stream().collect(Collectors.partitioningBy(v -> v.valor() >= 7, Collectors.counting()));`, notes: [{ l: 2, t: 'Downstream collectors compõem as reduções.' }] },
    { title: 'Streams primitivos e paralelo (com critério)', lang: 'java', code: R`long soma = IntStream.rangeClosed(1, 20_000_000).asLongStream().sum();                 // sem boxing
long primos = IntStream.range(0, 3_000_000).parallel().filter(Streams::primo).count();   // CPU pesada: vale o paralelo`, notes: [{ l: 2, t: 'Para 1.000 elementos triviais o paralelo é mais lento.' }] }
  ],
  bestPractices: ['Use IntStream/LongStream/DoubleStream em dados numéricos.', 'Filtre antes de ordenar e prefira curto-circuito.', 'Evite efeitos colaterais; use collect em vez de adicionar a listas externas.', 'Use parallel() só com muito trabalho por elemento, fontes divisíveis e sem E/S bloqueante, e meça.', 'Use Optional em retornos com map/orElse.', 'Escolha o laço quando for mais claro.', 'Trate chaves duplicadas em toMap.'],
  mistakes: ['Stream de objetos para somar números.', 'parallel() por reflexo.', 'Reutilizar um stream.', 'Estado compartilhado em lambdas.', 'forEach para acumular resultados.', 'toMap sem função de mescla.', 'Exceções checked sem tratamento dentro de lambdas.'],
  market: R`**Streams são a forma idiomática de processar coleções em Java moderno;** **saber que boxing e parallel têm custo, com números,** **diferencia quem usa de quem entende.**`,
  summary: R`Streams formam pipelines preguiçosos: sem operação terminal nada executa e findFirst processou só [f5, m5]. O boxing é caro: somar 20 milhões custou 1.238 ms com Stream<Integer> e 26 ms com IntStream. O paralelo ajuda em CPU pesada (primos < 3 milhões: 5.332 ms contra 1.245 ms em 8 núcleos) e atrapalha em trabalho trivial (1.000 números: 0,13 ms contra 0,56 ms). Collectors compõem agrupamentos (groupingBy com summingInt e mapping, partitioningBy). Efeitos colaterais, reuso de stream e toMap com chaves duplicadas são as armadilhas. flatMap, teeing e JMH não foram executados.`,
  refs: [REF.streamsTutorial, REF.javaApi, REF.devJava],
  cards: [
    { q: 'O que significa a avaliação preguiçosa dos streams?', a: 'As operações intermediárias só rodam quando há uma terminal, elemento a elemento, e o curto-circuito interrompe o resto.' },
    { q: 'Por que Stream<Integer> foi tão lento?', a: 'Boxing: cada elemento aloca um Integer (1.238 ms contra 26 ms do IntStream para 20 milhões).' },
    { q: 'Quando o parallel() atrapalha?', a: 'Com pouco trabalho por elemento (1.000 somas: 0,56 ms contra 0,13 ms), fontes que dividem mal, E/S bloqueante ou pool compartilhado.' },
    { q: 'Como juntar valores por grupo?', a: 'Collectors.groupingBy com um downstream como summingInt, mapping ou counting.' }
  ]
}
];
