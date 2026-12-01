// C10.6 — Dart. Aulas dt-01 a dt-05.
const R = String.raw;
export const REF = {
  dartDocs: { title: 'Dart — Documentação', url: 'https://dart.dev/docs', kind: 'doc' },
  dartTour: { title: 'Dart — A tour of the Dart language', url: 'https://dart.dev/language', kind: 'guia' },
  dartNull: { title: 'Dart — Sound null safety', url: 'https://dart.dev/null-safety', kind: 'doc' },
  dartTypes: { title: 'Dart — Built-in types', url: 'https://dart.dev/language/built-in-types', kind: 'doc' },
  dartVars: { title: 'Dart — Variables', url: 'https://dart.dev/language/variables', kind: 'doc' },
  dartFunctions: { title: 'Dart — Functions', url: 'https://dart.dev/language/functions', kind: 'doc' },
  dartCollections: { title: 'Dart — Collections', url: 'https://dart.dev/language/collections', kind: 'doc' },
  dartClasses: { title: 'Dart — Classes', url: 'https://dart.dev/language/classes', kind: 'doc' },
  dartMixins: { title: 'Dart — Mixins', url: 'https://dart.dev/language/mixins', kind: 'doc' },
  dartExtMethods: { title: 'Dart — Extension methods', url: 'https://dart.dev/language/extension-methods', kind: 'doc' },
  dartAsync: { title: 'Dart — Asynchronous programming: futures, async, await', url: 'https://dart.dev/libraries/async/async-await', kind: 'guia' },
  dartFutures: { title: 'Dart — Futures and error handling', url: 'https://dart.dev/libraries/async/futures-error-handling', kind: 'doc' },
  dartStreams: { title: 'Dart — Asynchronous programming: streams', url: 'https://dart.dev/libraries/async/using-streams', kind: 'guia' },
  dartGenerics: { title: 'Dart — Generics', url: 'https://dart.dev/language/generics', kind: 'doc' },
  dartIsolates: { title: 'Dart — Concurrency and isolates', url: 'https://dart.dev/language/concurrency', kind: 'guia' },
  dartRecords: { title: 'Dart — Records', url: 'https://dart.dev/language/records', kind: 'doc' },
  dartPatterns: { title: 'Dart — Patterns', url: 'https://dart.dev/language/patterns', kind: 'doc' },
  dartClassMods: { title: 'Dart — Class modifiers', url: 'https://dart.dev/language/class-modifiers', kind: 'doc' },
  effectiveDart: { title: 'Effective Dart', url: 'https://dart.dev/effective-dart', kind: 'guia' },
  dartPublish: { title: 'Dart — Publishing packages', url: 'https://dart.dev/tools/pub/publishing', kind: 'guia' },
  dartTools: { title: 'Dart — Compile (dart compile)', url: 'https://dart.dev/tools/dart-compile', kind: 'doc' },
  pubDev: { title: 'pub.dev — Repositório de pacotes de Dart e Flutter', url: 'https://pub.dev/', kind: 'doc' },
  dartTest: { title: 'Dart — Testing', url: 'https://dart.dev/tools/testing', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'dt-01', moduleId: 'm1', order: 1, minutes: 80, tags: ['Dart', 'tipos', 'null safety', 'late', 'const', 'final', 'números', 'Unicode'],
  title: 'Dart: sintaxe, tipos e null safety sólido, executados no Dart 3.14',
  objectives: ['Declarar variáveis com var, final, const e late e inferir tipos', 'Usar tipos anuláveis, ?., ?? e a promoção de tipo para escrever código seguro contra null', 'Entender números (int de 64 bits na VM, double, / e ~/, resto) e strings (UTF-16, runes)', 'Ler as mensagens do analisador sobre null safety'],
  intro: R`**Dart é uma linguagem tipada, orientada a objetos e com *null safety sólido*: o compilador garante que um tipo não anulável nunca contém §null§.** **Todo exemplo desta aula foi executado no Dart SDK 3.14.1 (contêiner oficial): §7 / 2§ é §3.5§, §0.1 + 0.2 == 0.3§ é §false§, e atribuir §null§ a uma §String§ é erro de compilação apontado pelo analisador.**`,
  theory: R`### O que é Dart e onde roda
**Dart (Google) é a linguagem do Flutter, mas também serve para linha de comando, servidores e web.** **Compila de três formas:** **JIT na VM durante o desenvolvimento (recarga a quente do Flutter), AOT para código de máquina em produção (§dart compile exe§) e JavaScript (§dart compile js§).** **Medido: o mesmo §fib(38)§ levou ≈ 358 ms de cálculo no JIT e ≈ 241–245 ms compilado AOT; um "hello world" AOT iniciou em 2–10 ms contra ≈ 270 ms do §dart run§ (que inclui resolução de pacote); o executável AOT mínimo tem 6,56 MB (inclui o runtime).** **(Uma execução por medição; máquina sob carga variável.)**

### Variáveis: var, final, const, late
- **§var x = 5;§: tipo inferido (§int§) e fixo; §dynamic§ desliga a checagem (evite); §Object?§ aceita tudo, mas exige verificação de tipo antes do uso.**
- **§final§: atribuída uma vez (em tempo de execução). §const§: constante em TEMPO DE COMPILAÇÃO e profundamente imutável: §const lista = [1,2,3]§ lança §UnsupportedError§ ao §add§ (medido).** **Para uma cópia mutável: §List<int>.of(lista)§.**
- **§late§: inicialização adiada. Com inicializador, é *preguiçosa* (medido: o bloco só rodou na primeira leitura e uma vez só). Sem inicializador, promete atribuir antes do uso (erro de execução se não cumprir).**

### Null safety sólido
**Todo tipo é não anulável por padrão; §T?§ admite §null§.** **O analisador (§dart analyze§) acusa, por exemplo, em §erros/nulo.dart§:** **§String nome = null;§ → "A value of type 'Null' can't be assigned to a variable of type 'String'" e §int? x; x.isEven§ → "The property 'isEven' can't be unconditionally accessed because the receiver can be 'null'".** **Ferramentas:** **§?.§ (chamada segura: devolve §null§), §??§ (valor padrão), §??=§ (atribui se nulo), §!§ (asserção: lança se nulo), e *promoção de tipo*: depois de §if (o is String)§ ou §if (x != null)§, o compilador trata §o§/§x§ como não nulo naquele escopo (medido: §o.toUpperCase()§ após §o is String§).** **"Sólido" significa que, por causa dessas garantias, o compilador pode gerar código mais eficiente e o programa não lança erros de null inesperados (exceto com §!§, §late§ não cumprido e *casts*).** **Promoção funciona em variáveis locais e campos §final§ privados; campos mutáveis públicos não são promovidos (o compilador não prova que não mudaram); copie para uma variável local.**

### Números (medidos)
- **§int§ (64 bits na VM; na compilação para JavaScript, comporta-se como número de 53 bits de precisão) e §double§ (IEEE 754); §num§ é o supertipo.**
- **§7 / 2§ → §3.5§ (sempre §double§); §7 ~/ 2§ → §3§ (divisão inteira); §%§ tem o sinal do divisor: §-7 % 3 = 2§ e §(-7).remainder(3) = -1§.**
- **§0.1 + 0.2§ → §0.30000000000000004§ e §== 0.3§ → §false§: use tolerância (§(a - b).abs() < 1e-9§) ou inteiros em centavos para dinheiro.**
- **Estouro: §9223372036854775807 + 1§ dá §-9223372036854775808§ na VM (dá a volta); §fatorial(21)§ também (§-4249290049419214848§): para valores grandes use §BigInt§.**
- **§num.parse§/§int.tryParse§ para converter texto sem exceção (§null§ em caso de falha).**

### Strings e Unicode
**Strings são sequências de unidades UTF-16 (§length§ conta unidades, não "letras").** **Medido: §"é😀".length§ = 3 (o emoji ocupa 2 unidades) e §.runes.length§ = 2 (pontos de código); para "grafemas" visíveis use o pacote §characters§ (do Flutter/SDK).** **Interpolação §"$x"§ e §"DOLAR{expr}"§; strings multilinha §"""..."""§ e *raw* §r"..."§.** **§==§ compara conteúdo (§'abc' == 'abc'§); §identical§ compara referência.** **§StringBuffer§ para concatenação em laços.**

### Controle de fluxo e operadores
**§if§/§else§, §for§ (clássico, §for-in§), §while§, §switch§ (com *patterns*: aula 8), operador ternário, cascata §..§ (medida: §StringBuffer()..write('a')..write('b')§), §is§/§is!§/§as§, spread §...§.** **§assert§ só executa em modo de depuração.** **Exceções: §throw§, §try/on/catch/finally§; capturar §on FormatException§ é preferível a §catch (e)§ genérico; §Error§ (bug de programação) x §Exception§ (condição esperada).**

### Estrutura de um projeto Dart
**§pubspec.yaml§ (nome, versão, SDK, dependências), §lib/§ (código público), §bin/§ (executáveis), §test/§, §analysis_options.yaml§ (lints: o pacote §lints§ com §recommended§).** **Comandos:** **§dart pub get§, §dart run§, §dart analyze§, §dart format§, §dart test§.** **No laboratório o analisador relatou 10 problemas nos exemplos (erros propositais e avisos como "Two elements in a set literal shouldn't be equal") e o §dart test§ passou 6 testes.**

### Boas práticas
- **Prefira §final§ e §const§; use §late§ com parcimônia.**
- **Modele ausência com tipos anuláveis explícitos; evite §!§ onde puder provar o contrário com um §if§.**
- **Dinheiro em inteiros (centavos) ou §Decimal§; §double§ para medidas.**
- **Não use §dynamic§ sem motivo.**
- **Rode o analisador e o formatador no CI.**

### Executado e não executado
**Executado:** **tipos, null safety (erros do analisador), late/const/final, números, strings, compilação JIT/AOT/JS.** **Não executado:** **BigInt, §characters§, Dart no navegador/servidor, FFI.**`,
  concepts: [
    { term: 'Null safety sólido', def: 'Garantia do sistema de tipos de que um tipo não anulável nunca contém null.' },
    { term: 'late', def: 'Modificador que adia a inicialização de uma variável até o primeiro uso ou até a atribuição.' },
    { term: 'const', def: 'Constante de tempo de compilação com imutabilidade profunda.' },
    { term: 'Promoção de tipo', def: 'Refinamento automático do tipo de uma variável após uma verificação.' },
    { term: 'Divisão inteira', def: 'Operador ~/ que devolve o quociente inteiro da divisão.' },
    { term: 'AOT', def: 'Compilação antecipada para código de máquina antes da execução.' },
    { term: 'Pontos de código (runes)', def: 'Unidades Unicode de uma string, diferentes das unidades UTF-16.' },
    { term: 'pubspec.yaml', def: 'Arquivo que descreve nome, versão, SDK e dependências de um pacote Dart.' }
  ],
  examples: R`**Analogia:** **a etiqueta "frágil/pode estar vazio" nas caixas.** **Em linguagens sem null safety, qualquer caixa pode chegar vazia e você só descobre ao abrir. Em Dart, caixas sem a etiqueta (String) nunca vêm vazias; as marcadas (String?) exigem que você decida o que fazer com o vazio antes de usá-las.**

**Exemplo concreto (executado):** **§int? x; x.isEven§ é erro de análise; §talvez ?? "padrão"§ devolveu "padrão"; §"é😀".length§ = 3 e §.runes.length§ = 2; §fatorial(21)§ estourou para §-4249290049419214848§.**`,
  code: [
    { title: 'Null safety e promoção de tipo (tipos.dart)', lang: 'dart', code: R`String? talvez = DateTime.now().millisecond >= 0 ? null : 'x';
print(talvez?.length);              // null
print(talvez ?? 'padrão');          // padrão
Object o = 'texto';
if (o is String) print(o.toUpperCase());   // o foi promovido a String`, notes: [{ l: 2, t: 'Chamada segura: não lança.' }, { l: 5, t: 'Dentro do if o compilador sabe que é String.' }] },
    { title: 'late, const e final', lang: 'dart', code: R`late final String caro = calcular();   // só calcula na primeira leitura
const lista = [1, 2, 3];                 // imutável em tempo de compilação
final copia = List<int>.of(lista)..add(4);`, notes: [{ l: 1, t: 'Preguiçosa e atribuída uma única vez.' }, { l: 3, t: 'Cópia mutável a partir da constante.' }] }
  ],
  bestPractices: ['Prefira final e const; use late com parcimônia.', 'Declare anulabilidade de forma explícita e trate com ?., ?? e promoção.', 'Evite ! sem uma prova local de que não é nulo.', 'Use inteiros em centavos para dinheiro.', 'Rode dart analyze e dart format no CI com lints recomendados.', 'Converta texto com tryParse em vez de capturar exceções.', 'Evite dynamic.'],
  mistakes: ['Usar ! para silenciar o compilador.', 'Comparar doubles com ==.', 'Ignorar o estouro de inteiros de 64 bits.', 'Contar caracteres com length em textos com emoji.', 'late sem garantir a atribuição.', 'Misturar var e dynamic sem perceber.', 'Esquecer de usar const em coleções imutáveis.'],
  market: R`**Null safety e a diferença entre final, const e late** **são perguntas básicas em entrevistas Flutter/Dart;** **mostrar as mensagens do analisador e o comportamento real do ponto flutuante** **comunica domínio da linguagem.**`,
  summary: R`Dart (SDK 3.14.1 no laboratório) é tipado, orientado a objetos e tem null safety sólido: String nunca é nulo, String? exige ?., ?? ou promoção (o analisador reprova String nome = null e x.isEven em int?). final atribui uma vez, const é constante de compilação imutável (add lançou UnsupportedError) e late adia a inicialização (calculou só na primeira leitura). 7 / 2 = 3.5, 7 ~/ 2 = 3, -7 % 3 = 2, 0.1 + 0.2 != 0.3, int de 64 bits dá a volta (fatorial(21) = -4249290049419214848) e "é😀" tem length 3 e 2 runes. O mesmo fib(38) levou ≈ 358 ms no JIT e ≈ 245 ms no AOT. BigInt, characters e FFI não foram executados.`,
  refs: [REF.dartTour, REF.dartNull, REF.dartTypes, REF.dartVars, REF.dartTools],
  cards: [
    { q: 'Qual a diferença entre final e const?', a: 'final é atribuída uma vez em execução; const é constante de compilação, profundamente imutável.' },
    { q: 'O que garante o null safety sólido?', a: 'Tipos não anuláveis nunca contêm null; tipos T? exigem tratamento antes do uso.' },
    { q: 'O que faz ~/ e quanto dá -7 % 3?', a: '~/ é divisão inteira (7 ~/ 2 = 3); -7 % 3 = 2 (o resto tem o sinal do divisor).' },
    { q: 'Por que "é😀".length é 3?', a: 'Strings são UTF-16: o emoji ocupa duas unidades; .runes.length dá 2.' }
  ]
},
{
  id: 'dt-02', moduleId: 'm1', order: 2, minutes: 75, tags: ['funções', 'closures', 'parâmetros nomeados', 'coleções', 'List', 'Set', 'Map', 'Iterable', 'spread'],
  title: 'Funções e coleções: parâmetros, closures, ordem superior, List/Set/Map e o custo da busca, medidos',
  objectives: ['Declarar funções com parâmetros posicionais, opcionais e nomeados (required) e usar tear-offs e typedefs', 'Entender closures, objetos chamáveis e funções de ordem superior', 'Usar List, Set e Map com collection if/for e spread e escolher a estrutura pelo custo', 'Distinguir Iterable preguiçoso de List e coleções imutáveis de coleções de tamanho fixo'],
  intro: R`**Funções são valores em Dart e as coleções vêm com sintaxe própria (spread, collection if/for).** **Medido: 2.000 buscas em 20.000 itens custaram 47 ms em §List.contains§ e 0,869 ms em §Set.contains§; e um §Iterable§ preguiçoso com §take(3)§ chamou o §map§ só 7 vezes apesar de 20.000 elementos.**`,
  theory: R`### Funções
§§§
int soma(int a, int b) => a + b;                                   // posicionais
String saudar(String nome, {String tratamento = 'Sr(a).', required int vezes}) => ...;   // nomeados
String opcional(String a, [String? b, String c = 'padrão']) => ...;                    // posicionais opcionais
§§§
**Medido: §saudar('Ana', vezes: 2)§ → "Sr(a). Ana | Sr(a). Ana"; §opcional('x')§ → "x/nulo/padrão"; chamar §saudar§ dinamicamente sem o §required§ lança §NoSuchMethodError§ (a verificação é estática: o analisador reprova antes).** **Nomeados são o padrão idiomático para APIs legíveis (os *widgets* do Flutter usam muito: aula 1 do Flutter).** **Expressão única com §=>§; funções aninhadas e anônimas; §typedef Regra = bool Function(int);§ dá nome a tipos de função.** **Registros (aula 8) permitem devolver vários valores: §(int, int) divmod(a, b)§ → §(3, 2)§ para §17, 5§.**

### Closures e objetos chamáveis
**Uma *closure* captura variáveis do escopo onde foi criada.** **Medido: dois contadores criados pela mesma função são independentes (§1 2 3 | 1§); em um §for (var i...)§ cada iteração captura seu próprio §i§ (§[0, 1, 2]§: diferente do §var§ clássico de JavaScript).** **Uma classe com o método §call§ vira objeto chamável (§objeto()§ → 1, 2).** **Tear-off: §[“1”,“2”].map(int.parse)§ passa o método como valor (medido: §[1, 2, 3]§); §lista.forEach(print)§.**

### Ordem superior
**§map§, §where§, §reduce§, §fold§, §any§/§every§, §expand§, §sort§ (por comparador), §firstWhere§.** **Medido: §[5,3,8,1].where(par)§ → §[8]§; §map(x => x*x).reduce(soma)§ → 99; §fold<int>(0, soma)§ → 17.** **Prefira §fold§ com valor inicial quando a lista pode ser vazia (§reduce§ lança §StateError§ em lista vazia).**

### Listas, conjuntos e mapas
- **§List<T>§: ordenada, indexada, redimensionável por padrão; §List.filled(n, v, growable: false)§ tem tamanho fixo (medido: §add§ → §UnsupportedError§); §List.unmodifiable§ e §const []§ são imutáveis (também §UnsupportedError§).**
- **§Set<T>§: sem repetição, busca O(1) em média (hash); o literal §{3, 1, 2, 3, 1}§ resultou em §{3, 1, 2}§ (ordem de inserção; o analisador avisa sobre os elementos iguais no literal).**
- **§Map<K, V>§: pares chave-valor; §keys§, §values§, §entries§; §m[k] ??= []§ para agrupar; §putIfAbsent§, §update§.**
- **Literais com *collection if* e *collection for* e *spread* (§...§, §...?§ para anuláveis):** §[0, ...base, if (extra) 99, for (final x in [1, 2]) x * 100]§ **→ §[0, 0, 1, 4, 9, 16, 99, 100, 200]§ (medido).**
- **Ordenação:** §sort§ usa um comparador (§(a, b) => a.idade.compareTo(b.idade)§) e funciona **in-place**; no laboratório a lista de pares foi ordenada por idade (§bia 25§, depois §ana 30§, §caio 30§, preservando a ordem de entrada entre iguais neste caso; a documentação não garante estabilidade para §List.sort§: use um critério completo).**

### O custo de escolher a estrutura (medido)
**2.000 buscas de itens em uma coleção de 20.000 inteiros:** **§List.contains§ 47 ms (varre a lista, O(n)); §Set.contains§ 0,869 ms (hash, O(1) médio): ≈ 54× mais rápido.** **Regra: perguntas "contém?" repetidas → §Set§ (ou §Map§); ordem e índice → §List§.** **Atenção a §==§ e §hashCode§ em objetos usados como chaves (aula 3).**

### Iterable preguiçoso
**§map§ e §where§ devolvem um §Iterable§ preguiçoso: nada é calculado até a iteração.** **Medido: §grande.map(...).where(x % 3 == 0).take(3).toList()§ → §[0, 6, 12]§ com 7 chamadas de §map§ (de 20.000 elementos possíveis).** **Mas cada nova iteração reexecuta a cadeia (§lazy.length§ percorre tudo): chame §toList()§ uma vez se for reutilizar.**

### Imutabilidade e cópias
**Coleções são mutáveis por padrão e passadas por referência; devolver a lista interna de uma classe expõe o estado: devolva §List.unmodifiable(_itens)§ ou uma visão.** **Em *widgets* do Flutter, estruturas imutáveis facilitam a comparação de estado (aula de estado).** **Cópia rasa: §List.of§, §[...lista]§, §toList()§; cópia profunda exige copiar os elementos.**

### Boas práticas
- **Parâmetros nomeados com §required§ para APIs claras; evite listas longas de posicionais.**
- **Escolha a coleção pelo uso: Set/Map para buscas, List para ordem.**
- **Use collection if/for e spread em vez de construir listas com §add§.**
- **Não exponha coleções mutáveis internas.**
- **§fold§ para agregações de listas possivelmente vazias.**

### Executado e não executado
**Executado:** **parâmetros, closures, tear-offs, estouro do fatorial, collection if/for, Set, ordenação, medição de busca, Iterable preguiçoso.** **Não executado:** **§Queue§, §LinkedHashMap§ explícito, §dart:collection§ avançado, otimização de listas tipadas (§Uint8List§ foi usada só na aula 7).**`,
  concepts: [
    { term: 'Parâmetro nomeado', def: 'Parâmetro passado pelo nome, opcional ou required, declarado entre chaves.' },
    { term: 'Closure', def: 'Função que captura variáveis do escopo em que foi definida.' },
    { term: 'Tear-off', def: 'Referência a um método ou função usada como valor, sem chamá-lo.' },
    { term: 'Collection if/for', def: 'Construções dentro de literais de coleção para incluir elementos condicionalmente ou em laço.' },
    { term: 'Spread', def: 'Operador ... que insere os elementos de uma coleção em outra.' },
    { term: 'Iterable preguiçoso', def: 'Sequência cujos elementos são calculados somente durante a iteração.' },
    { term: 'Objeto chamável', def: 'Instância de classe com método call, invocável como função.' },
    { term: 'typedef', def: 'Alias que dá nome a um tipo, como um tipo de função.' }
  ],
  examples: R`**Analogia:** **o fichário e o índice remissivo.** **Procurar um nome folheando o fichário página por página (List.contains) é lento; consultar o índice (Set) vai direto à página. Se você só precisa da lista na ordem em que foi escrita, o fichário basta.**

**Exemplo concreto (executado):** **2.000 buscas em 20.000 itens: List 47 ms x Set 0,869 ms; take(3) de um map sobre 20.000 itens executou o map 7 vezes.**`,
  code: [
    { title: 'Parâmetros nomeados e collection literals (funcoes.dart, colecoes.dart)', lang: 'dart', code: R`String saudar(String nome, {String tratamento = 'Sr(a).', required int vezes}) =>
    List.filled(vezes, '$tratamento $nome').join(' | ');

final lista = [0, ...base, if (extra) 99, for (final x in [1, 2]) x * 100];`, notes: [{ l: 1, t: 'required: o analisador reprova se faltar.' }, { l: 4, t: 'Sem add em laço: a lista nasce pronta.' }] },
    { title: 'Busca: List x Set', lang: 'dart', code: R`final grande = List<int>.generate(20000, (i) => i);
final conjunto = grande.toSet();
for (final q in consultas) { grande.contains(q); }     // O(n) por busca: 47 ms
for (final q in consultas) { conjunto.contains(q); }   // O(1) médio: 0,869 ms`, notes: [{ l: 2, t: 'Converter uma vez custa O(n).' }] }
  ],
  bestPractices: ['Use parâmetros nomeados com required em APIs públicas.', 'Escolha Set/Map para consultas frequentes e List para ordem.', 'Prefira collection if/for e spread a add em laços.', 'Devolva coleções imutáveis ou visões, não a lista interna.', 'Use fold em listas que podem ser vazias.', 'Chame toList() uma vez ao reutilizar um Iterable preguiçoso.', 'Defina == e hashCode para objetos usados como chave.'],
  mistakes: ['List.contains em laços sobre listas grandes.', 'Expor a lista interna mutável.', 'reduce em lista vazia.', 'Assumir estabilidade da ordenação.', 'Esperar que Iterable seja calculado uma vez.', 'Parâmetros posicionais demais.', 'Esquecer que const e unmodifiable lançam ao alterar.'],
  market: R`**Domínio de coleções e funções de ordem superior é pré-requisito para escrever *widgets* e *reducers* limpos;** **justificar Set x List com números** **mostra experiência com desempenho em listas grandes.**`,
  summary: R`Funções em Dart têm parâmetros posicionais, opcionais e nomeados (required), são valores (tear-offs, closures independentes, objetos chamáveis) e permitem ordem superior (map, where, fold). Coleções: List, Set e Map com collection if/for e spread (produziu [0, 0, 1, 4, 9, 16, 99, 100, 200]); List de tamanho fixo, unmodifiable e const lançam UnsupportedError ao add. Medido: 2.000 buscas em 20.000 itens levaram 47 ms em List.contains e 0,869 ms em Set.contains; um Iterable preguiçoso com take(3) chamou o map 7 vezes. Escolha a estrutura pelo uso, não exponha coleções mutáveis e não presuma estabilidade do sort. Queue e dart:collection avançado não foram executados.`,
  refs: [REF.dartFunctions, REF.dartCollections, REF.effectiveDart, REF.dartTour],
  cards: [
    { q: 'Quanto mais rápida foi a busca em Set do que em List no laboratório?', a: '0,869 ms contra 47 ms para 2.000 buscas em 20.000 itens (≈ 54×).' },
    { q: 'O que é um tear-off?', a: 'Usar um método/função como valor sem chamá-lo, como map(int.parse).' },
    { q: 'Por que fold é mais seguro que reduce?', a: 'reduce lança StateError em lista vazia; fold usa um valor inicial.' },
    { q: 'Um Iterable preguiçoso é calculado quantas vezes?', a: 'A cada iteração; chame toList() uma vez para reutilizar (take(3) usou só 7 chamadas de map).' }
  ]
},
{
  id: 'dt-03', moduleId: 'm1', order: 3, minutes: 80, tags: ['classes', 'construtores', 'factory', 'mixins', 'extensions', 'extension types', 'enums', 'interface'],
  title: 'Orientação a objetos em Dart: classes, construtores, mixins, extensions, extension types e enums, executados',
  objectives: ['Declarar classes com construtores nomeados, factory, initializer lists e getters/setters', 'Usar mixins, interfaces implícitas e modificadores de classe (abstract interface, base, final)', 'Estender tipos existentes com extension methods e extension types', 'Modelar valores com igualdade (==/hashCode), enums com membros e operadores'],
  intro: R`**Dart é orientada a objetos com classes, mixins e um sistema de interfaces implícitas (toda classe define uma interface).** **O laboratório executou uma conta com construtor nomeado, §factory§ de JSON, operador §+§, §==§ por valor, um mixin de auditoria, um enum com membros, uma extension (§12345.reais§ → "R$ 123.45") e um *extension type* que em tempo de execução é só um §int§.**`,
  theory: R`### Classes e construtores
§§§
class Conta with Auditavel {
  Conta(this._saldo) : assert(_saldo >= 0);             // construtor com parâmetro formal e initializer list
  Conta.vazia() : this(0);                              // construtor nomeado que redireciona
  factory Conta.de(Map<String, Object?> json) => Conta((json['saldo'] as num).toInt());   // pode devolver instância existente/subtipo
  int _saldo;                                            // "_" = privado à biblioteca (arquivo), não à classe
  int get saldo => _saldo;
}
§§§
- **Privacidade é por *biblioteca* (arquivo): §_nome§.**
- **§this._saldo§ em parâmetro inicializa o campo direto; *initializer list* (depois dos dois pontos) roda antes do corpo e é onde se inicializam §final§ e se fazem §assert§.**
- **Construtores §const§ criam objetos imutáveis canônicos (essencial nos *widgets* do Flutter: reconstruções baratas).**
- **§factory§ pode devolver caches/subtipos.** **Medido: §Conta.de({"saldo": 12.9})§ → §Conta(12)§; §Conta(150)§ após §depositar(50)§; valor negativo lança §ArgumentError§ com a mensagem "valor deve ser positivo".**
- **Getters/setters (§get§/§set§) parecem campos; use-os para validação ou valores derivados; campos públicos simples já são acessados por getter implícito.**
- **Cascata §..§: §Conta(100)..depositar(50)§ chama o método e devolve o objeto.**

### Igualdade e operadores
**Por padrão §==§ compara identidade.** **Para igualdade por valor, sobrescreva §==§ E §hashCode§ juntos (medido: §Conta(5) == Conta(5)§ → §true§ depois de implementar).** **Sem §hashCode§ coerente, objetos em §Set§/chaves de §Map§ se comportam de forma errada.** **Operadores (§+§, §[]§, §==§, §<§) podem ser sobrescritos (medido: §Conta(1) + Conta(2)§ → §Conta(3)§).** **Records (aula 8) e data classes via pacotes (§freezed§, §equatable§) reduzem o boilerplate.**

### Herança, interfaces e modificadores (Dart 3)
**§extends§ herda implementação; §implements§ assina o contrato de uma classe/interface sem herdar código (toda classe tem interface implícita); §with§ aplica mixins.** **Modificadores de classe (Dart 3):**
| Modificador | Efeito |
|---|---|
| **§abstract§** | **não instanciável** |
| **§interface§** | **só pode ser implementada fora da biblioteca, não estendida** |
| **§base§** | **só pode ser estendida (nunca implementada)** |
| **§final§** | **nem estendida nem implementada fora da biblioteca** |
| **§sealed§** | **hierarquia fechada com *switch* exaustivo (aula 9)** |
| **§mixin§ / §mixin class§** | **mixin que também pode ser usado como classe** |
**Medido: §abstract interface class Repositorio<T>§ implementada por §Memoria§ → §buscar(1)§ = "um" e §buscar(2)§ = §null§.** **Os modificadores deixam explícita a intenção do projeto de uma biblioteca e permitem ao compilador provar exaustividade.**

### Mixins
**Mixin reaproveita comportamento sem herança única:** §mixin Auditavel { final List<String> log = []; void registrar(String e) => log.add(e); }§ **e §class Conta with Auditavel§.** **Medido: após §depositar(50)§, §c.log§ = §[dep:50]§ e §c is Auditavel§ → §true§.** **Mixins podem restringir o tipo com §on§ e a ordem de §with§ importa na linearização (o último vence).** **Use para capacidades transversais (log, cache, ciclo de vida: §SingleTickerProviderStateMixin§ no Flutter).**

### Extensions e extension types
- **Extension methods adicionam membros a tipos existentes sem alterá-los:** §extension Dinheiro on int { String get reais => ... }§ → §12345.reais§ = "R$ 123.45" (medido). **São resolvidas estaticamente (pelo tipo declarado); não funcionam com §dynamic§.**
- **Extension types (Dart 3.3+):** §extension type const Id(int valor) { bool get valido => valor > 0; }§ **criam um *tipo estático novo* sobre uma representação existente SEM custo em tempo de execução: medido §Id(3).runtimeType§ → §int§.** **Ótimos para IDs tipados (evitar misturar §UserId§ com §OrderId§) e APIs seguras.** **Diferem das *wrappers* normais: não há objeto novo; o tipo só existe na compilação.**

### Enums avançados
**§enum Nivel { baixo(1), medio(5), alto(10); const Nivel(this.peso); final int peso; Nivel get proximo => values[(index + 1) % values.length]; }§** **→ §Nivel.alto.proximo§ = §baixo§; §Nivel.values.map((n) => n.name)§ → §(baixo, medio, alto)§ (medido).** **Enums podem ter campos, métodos e implementar interfaces; §switch§ sobre enum é exaustivo.**

### Boas práticas
- **Torne tudo imutável quando possível (§final§, construtores §const§).**
- **Sobrescreva §==§ e §hashCode§ juntos (ou use pacote).**
- **Prefira composição e mixins a hierarquias profundas.**
- **Use §abstract interface class§ para contratos e §sealed§ para hierarquias fechadas.**
- **Use extension types para IDs e valores com semântica.**
- **Valide no construtor/factory; erros de programação com §ArgumentError§/§StateError§.**
- **Siga o Effective Dart: nomes, documentação com §///§.**

### Executado e não executado
**Executado:** **construtores, factory, mixin, extension, extension type, enum com membros, interface, igualdade e operador.** **Não executado:** **§freezed§/§equatable§, herança múltipla de mixins com §on§, geração de código (§build_runner§), §Finalizer§/§WeakReference§.**`,
  concepts: [
    { term: 'Initializer list', def: 'Lista após os dois pontos do construtor que inicializa campos e verifica asserts antes do corpo.' },
    { term: 'Factory constructor', def: 'Construtor que pode devolver instâncias existentes ou de subtipos.' },
    { term: 'Mixin', def: 'Conjunto de membros reutilizável por várias classes por meio de with.' },
    { term: 'Interface implícita', def: 'Contrato definido por toda classe e implementável com implements.' },
    { term: 'Extension method', def: 'Método adicionado a um tipo existente sem modificá-lo.' },
    { term: 'Extension type', def: 'Tipo estático novo sobre uma representação existente, sem custo em execução.' },
    { term: 'Modificador de classe', def: 'Palavra-chave como base, final, interface ou sealed que restringe uso da classe.' },
    { term: 'hashCode', def: 'Valor inteiro coerente com == usado por Set e Map para localizar objetos.' }
  ],
  examples: R`**Analogia:** **a ficha cadastral e o carimbo.** **A classe é a ficha; o mixin é um carimbo ("auditado") que qualquer ficha pode receber; a extension é uma etiqueta que você cola em fichas já impressas; o extension type é uma etiqueta colorida que só existe no escritório (em compilação), pois o papel que sai pela porta é igual.**

**Exemplo concreto (executado):** **Conta(150) com log [dep:50]; Conta(5) == Conta(5) → true; 12345.reais → "R$ 123.45"; Id(3).runtimeType → int.**`,
  code: [
    { title: 'Mixin, interface e igualdade por valor (oo.dart)', lang: 'dart', code: R`mixin Auditavel { final List<String> log = []; void registrar(String e) => log.add(e); }
abstract interface class Repositorio<T> { Future<T?> buscar(int id); }
class Conta with Auditavel {
  Conta(this._saldo);
  final int _saldo;
  @override bool operator ==(Object o) => o is Conta && o._saldo == _saldo;
  @override int get hashCode => _saldo.hashCode;
}`, notes: [{ l: 6, t: '== e hashCode sempre juntos.' }] },
    { title: 'Extension type e enum com membros', lang: 'dart', code: R`extension type const Id(int valor) { bool get valido => valor > 0; }
enum Nivel { baixo(1), medio(5), alto(10); const Nivel(this.peso); final int peso;
  Nivel get proximo => values[(index + 1) % values.length]; }`, notes: [{ l: 1, t: 'Em execução, Id é só um int.' }] }
  ],
  bestPractices: ['Prefira classes imutáveis com construtores const.', 'Sobrescreva == e hashCode juntos.', 'Use abstract interface class para contratos e sealed para hierarquias fechadas.', 'Prefira composição e mixins a hierarquias profundas.', 'Use extension types para IDs e valores tipados.', 'Valide invariantes no construtor ou factory.', 'Documente a API pública com ///.'],
  mistakes: ['Sobrescrever == sem hashCode.', 'Confundir privacidade por biblioteca com por classe.', 'Herdar quando bastava compor.', 'Esperar que extension methods funcionem em dynamic.', 'Mutar objetos usados como chave de Map/Set.', 'Mixins que dependem de estado implícito.', 'Construtores sem const quando poderiam ser const.'],
  market: R`**Mixins, factory, modificadores de classe do Dart 3 e extension types** **são tópicos que separam quem escreve Dart idiomático de quem traduz Java/TypeScript;** **são cobrados em entrevistas e revisões de código Flutter.**`,
  summary: R`Dart é orientada a objetos com construtores (nomeados, factory, initializer list, const), privacidade por biblioteca, getters/setters, igualdade por valor (== e hashCode juntos) e operadores. Mixins reutilizam comportamento (log [dep:50]), toda classe tem uma interface implícita e os modificadores do Dart 3 (abstract, interface, base, final, sealed) expressam a intenção. Extensions acrescentam membros (12345.reais = "R$ 123.45") e extension types criam tipos sem custo (Id(3).runtimeType = int); enums têm campos e métodos (alto.proximo = baixo). Freezed, equatable e build_runner não foram executados.`,
  refs: [REF.dartClasses, REF.dartMixins, REF.dartExtMethods, REF.dartClassMods, REF.effectiveDart],
  cards: [
    { q: 'Por que sobrescrever == e hashCode juntos?', a: 'Set e Map usam o hash para localizar objetos; sem coerência, o objeto "igual" não é achado.' },
    { q: 'O que muda de uma extension para um extension type?', a: 'Extension adiciona métodos a um tipo; extension type cria um tipo estático novo sem custo (runtimeType continua int).' },
    { q: 'Qual a privacidade em Dart?', a: 'Por biblioteca (arquivo): identificadores com _ são privados ao arquivo.' },
    { q: 'Qual a diferença entre implements e with?', a: 'implements assina a interface sem herdar código; with aplica um mixin com implementação.' }
  ]
},
{
  id: 'dt-04', moduleId: 'm2', order: 4, minutes: 85, tags: ['Future', 'async', 'await', 'event loop', 'microtask', 'Future.wait', 'timeout', 'erros assíncronos'],
  title: 'Programação assíncrona: o event loop, Future e async/await, ordem de execução, paralelismo e o bloqueio medido',
  objectives: ['Explicar o event loop de uma única thread, a fila de microtasks e a fila de eventos', 'Usar Future, async/await, Future.wait, timeout e tratar erros assíncronos', 'Prever a ordem de execução de código síncrono, microtasks e eventos', 'Reconhecer e medir o bloqueio do event loop por código síncrono pesado'],
  intro: R`**Dart executa o código de cada *isolate* em uma única thread com um laço de eventos: tudo que é "assíncrono" é agendado nesse laço.** **Executado: a ordem foi código síncrono → microtasks → eventos; 10 tarefas de 100 ms levaram 1.012 ms em sequência e 111 ms com §Future.wait§; e um laço síncrono de 400 ms atrasou um temporizador de 10 ms em 410 ms. Em um app Flutter, isso é um quadro congelado.**`,
  theory: R`### O modelo: uma thread, duas filas
**Um isolate Dart tem UMA thread e executa o §main§ até o fim; depois processa filas:**
1. **fila de *microtasks* (alta prioridade): §scheduleMicrotask§, §Future.microtask§, a continuação de §Future.value().then§; é esvaziada INTEIRA entre um evento e o próximo.**
2. **fila de *eventos*: temporizadores (§Timer§, §Future.delayed§), E/S concluída, mensagens entre isolates, toques na tela (Flutter).**
**Medido (§async.dart§): na ordem de execução observada — 1. código síncrono; 2. microtask 1; 3. microtask 2; 4. §Future.value().then§ (microtask); 5. §Timer.run§ (evento); 6. §Future()§ (evento).** **Regra: o código síncrono nunca é interrompido; microtasks passam na frente de eventos; eventos são atendidos um por vez.** **Não há paralelismo dentro de um isolate: concorrência sem corrida de dados, mas também sem usar vários núcleos (isso é aula 7).**

### Future e async/await
**§Future<T>§ representa um valor (ou erro) disponível depois.** **§async§ marca uma função que devolve §Future§; §await§ SUSPENDE a função (não a thread), devolvendo o controle ao laço de eventos, e retoma quando o §Future§ completa.** **Equivalem a §.then()§ encadeado, com leitura sequencial.**
§§§
Future<int> trabalho(int ms, int v) async { await Future.delayed(Duration(milliseconds: ms)); return v; }
§§§

### Sequencial x paralelo (medido)
**10 tarefas de 100 ms cada:**
| Forma | Tempo |
|---|---|
| **§for ... await trabalho(...)§ (uma após a outra)** | **1.012 ms** |
| **§Future.wait([for ... trabalho(...)])§ (todas iniciadas antes de aguardar)** | **111 ms** |
**§await§ dentro de um laço serializa; para esperar várias tarefas independentes inicie todas e aguarde juntas com §Future.wait§ (ou *record* de futures, §.wait§).** **Cuidado com o limite de concorrência (milhares de requisições simultâneas): use lotes ou um pool.** **§Future.wait§ falha com o PRIMEIRO erro (medido: "Future.wait falha com o primeiro erro: boom"); §eagerError: false§ e §.catchError§ por item controlam isso.**

### Erros assíncronos
**§try/catch§ funciona com §await§ (medido: erro de §Future<void>.error(StateError('falha'))§ capturado como "Bad state: falha").** **Um §Future§ que falha e nunca é aguardado nem tratado gera uma *exceção não tratada* (erro de zona); sempre aguarde ou trate.** **§unawaited(...)§ (de §dart:async§) marca intencionalmente "dispara e esquece" com tratamento próprio.** **§future.timeout(duration)§ lança §TimeoutException§ (medido) mas NÃO cancela a operação subjacente (Dart não tem cancelamento de Future: use tokens ou §CancelableOperation§ do pacote §async§).** **Padrões: tentar de novo com backoff (C10.1/05), converter exceções em resultados tipados (§Result§ com §sealed§: aula 9), nunca engolir erros.**

### O bloqueio do event loop (medido)
**Um §Timer.periodic§ de 10 ms ficou, com o laço livre, com maior intervalo de 13 ms. Depois de 400 ms de um §while§ síncrono, o maior intervalo foi 410 ms.** **Enquanto o código síncrono roda, NADA mais é processado: sem timers, sem toques, sem renderização; no Flutter, quadros perdidos (o orçamento é ≈ 16 ms por quadro a 60 Hz).** **Soluções: dividir o trabalho em fatias cedendo ao laço (§await Future.delayed(Duration.zero)§), reduzir o trabalho, ou mover cálculo pesado para outro isolate (aula 7: §Isolate.run§, no Flutter §compute§).** **E/S (rede, arquivo) via §await§ não bloqueia: o sistema operacional trabalha enquanto o isolate atende outros eventos.**

### async* e await for
**Funções geradoras assíncronas (§Stream<T> f() async*§ com §yield§) produzem fluxos (aula 5).** **§await for (final x in stream)§ consome. **Funções síncronas geradoras: §Iterable<T> f() sync*§.**

### Zonas e depuração
**§Zone§ intercepta agendamentos e erros (§runZonedGuarded§); o Flutter a usa para capturar erros não tratados.** **Ferramentas: *async stack traces* do Dart, o painel de timeline do DevTools (C10.7), e o lint §unawaited_futures§ / §discarded_futures§ para achar futures esquecidos.**

### Boas práticas
- **Nunca bloqueie o isolate com cálculo pesado em código síncrono; fatie ou use outro isolate.**
- **Para tarefas independentes, inicie todas e use §Future.wait§.**
- **Aguarde ou trate TODO future; ative os lints §unawaited_futures§.**
- **Combine timeouts com cancelamento real da operação.**
- **Converta exceções esperadas em valores tipados nas bordas.**
- **Em §async§, evite §await§ em laços de milhares de itens sem um limite de concorrência.**

### Executado e não executado
**Executado:** **ordem do event loop, sequencial x Future.wait, erros, timeout, bloqueio medido.** **Não executado:** **§runZonedGuarded§, §CancelableOperation§, §Completer§, depuração no DevTools.**`,
  concepts: [
    { term: 'Event loop', def: 'Laço que processa, em uma única thread, a fila de microtasks e a fila de eventos.' },
    { term: 'Microtask', def: 'Tarefa de alta prioridade executada antes do próximo evento.' },
    { term: 'Future', def: 'Objeto que representa um valor ou erro disponível no futuro.' },
    { term: 'await', def: 'Operador que suspende a função assíncrona até o Future completar, sem bloquear a thread.' },
    { term: 'Future.wait', def: 'Função que aguarda vários futures em conjunto e devolve seus resultados.' },
    { term: 'TimeoutException', def: 'Erro lançado quando um Future não completa no prazo; não cancela a operação.' },
    { term: 'unawaited', def: 'Marca explícita de um Future deliberadamente não aguardado.' },
    { term: 'Zona', def: 'Contexto de execução que permite interceptar agendamentos e erros.' }
  ],
  examples: R`**Analogia:** **um único cozinheiro com duas pilhas de bilhetes.** **Ele faz o prato inteiro que começou (código síncrono), depois resolve primeiro os bilhetes urgentes (microtasks), e só então pega um pedido novo da fila comum (eventos). Esperar o forno (await) não o prende: ele atende outros pedidos até o timer tocar. Mas se ele ficar 400 ms descascando uma montanha de batatas sem parar, todo o restaurante espera.**

**Exemplo concreto (executado):** **ordem: síncrono → microtask 1 → microtask 2 → Future.value().then → Timer.run → Future(); 10 × 100 ms: 1.012 ms em sequência, 111 ms em Future.wait; laço síncrono de 400 ms: maior atraso do timer 410 ms.**`,
  code: [
    { title: 'Sequencial x paralelo (async.dart)', lang: 'dart', code: R`for (var i = 0; i < 10; i++) { await trabalho(100, i); }            // 1.012 ms
final r = await Future.wait([for (var i = 0; i < 10; i++) trabalho(100, i)]);   // 111 ms`, notes: [{ l: 1, t: 'Cada await espera a anterior terminar.' }, { l: 2, t: 'Todas começam antes de aguardar.' }] },
    { title: 'Erros e prazo', lang: 'dart', code: R`try { await f.timeout(const Duration(milliseconds: 10)); }
on TimeoutException { print('estourou o prazo'); }       // a operação f continua rodando!
try { await Future.wait([a(), Future<int>.error('boom')]); } catch (e) { print(e); }`, notes: [{ l: 2, t: 'timeout não cancela a operação.' }] }
  ],
  bestPractices: ['Não bloqueie o isolate com trabalho síncrono pesado.', 'Use Future.wait para tarefas independentes e limite a concorrência.', 'Aguarde ou trate todos os futures (lint unawaited_futures).', 'Trate timeouts junto com o cancelamento real da operação.', 'Converta exceções esperadas em valores tipados nas fronteiras.', 'Ceda ao laço em processamentos longos e use isolates para CPU.', 'Registre erros não tratados com runZonedGuarded e o handler do Flutter.'],
  mistakes: ['await dentro de laços de tarefas independentes.', 'Código síncrono pesado na UI.', 'Esquecer o await e perder o erro.', 'Supor que timeout cancela a tarefa.', 'catch genérico que engole exceções.', 'Disparar milhares de futures simultâneos.', 'Confundir assíncrono com paralelo.'],
  market: R`**Event loop, microtasks e a diferença entre assíncrono e paralelo** **são perguntas clássicas em entrevistas Dart/Flutter;** **mostrar a ordem de execução e o atraso do laço bloqueado** **valida o entendimento do modelo.**`,
  summary: R`Um isolate Dart tem uma thread e um event loop com fila de microtasks (prioritária) e fila de eventos: a ordem observada foi código síncrono, microtasks (inclusive Future.value().then) e depois eventos (Timer.run, Future()). await suspende a função sem bloquear a thread. Dez tarefas de 100 ms levaram 1.012 ms em sequência e 111 ms com Future.wait (que falha com o primeiro erro). timeout lança TimeoutException sem cancelar a operação. Um laço síncrono de 400 ms atrasou o timer de 10 ms em 410 ms (13 ms com o laço livre): código pesado vai para fatias ou outro isolate. runZonedGuarded e CancelableOperation não foram executados.`,
  refs: [REF.dartAsync, REF.dartFutures, REF.dartIsolates, REF.dartDocs],
  cards: [
    { q: 'Qual a ordem entre código síncrono, microtasks e eventos?', a: 'Primeiro o síncrono, depois todas as microtasks, depois um evento por vez.' },
    { q: 'Por que Future.wait foi 9× mais rápido (111 x 1.012 ms)?', a: 'As 10 tarefas iniciaram antes de serem aguardadas, esperando em paralelo.' },
    { q: 'O que timeout faz com a operação?', a: 'Lança TimeoutException para quem espera, mas não cancela a operação.' },
    { q: 'Por que um laço síncrono congela a interface?', a: 'O event loop só processa timers, toques e renderização quando o código síncrono termina.' }
  ]
},
{
  id: 'dt-05', moduleId: 'm2', order: 5, minutes: 80, tags: ['Stream', 'async*', 'broadcast', 'StreamController', 'backpressure', 'pausa', 'erros em streams'],
  title: 'Streams: fluxos assíncronos, single-subscription x broadcast, geradores async*, pausa e erros, executados',
  objectives: ['Distinguir Future (um valor) de Stream (vários valores ao longo do tempo)', 'Criar streams com async*, StreamController e fromIterable e consumi-los com listen e await for', 'Diferenciar streams de uma assinatura e broadcast e prever os eventos perdidos', 'Usar operadores, pausa/retomada e tratamento de erros em streams'],
  intro: R`**Um §Stream§ é uma sequência assíncrona de eventos (dados, erros, fim): cliques, mensagens de WebSocket, leituras de arquivo, mudanças de estado.** **Executado: uma segunda escuta em um stream comum lança §StateError§; em um broadcast o evento emitido sem ouvintes se perdeu (§[A2, B3, A3]§); e um §async*§ em pausa não produz itens enquanto ninguém consome.**`,
  theory: R`### Future x Stream
**§Future<T>§: UM valor (ou erro) no futuro. §Stream<T>§: ZERO ou MAIS valores ao longo do tempo, com sinal de término.** **Consumir:** **§stream.listen(onData, onError:, onDone:)§ (devolve uma §StreamSubscription§ que pode ser pausada/cancelada) ou §await for (final x in stream) { ... }§ (dentro de função §async§).**

### Criando streams
- **§async*§ com §yield§:** §Stream<int> contar(int n) async* { for (var i = 1; i <= n; i++) { await Future.delayed(...); yield i; } }§ **(medido: §contar(10).where(par).map(x*x)§ → §[4, 16, 36, 64, 100]§).**
- **§Stream.fromIterable§, §Stream.periodic§, §Stream.fromFuture§.**
- **§StreamController<T>§: você adiciona eventos com §add§/§addError§ e fecha com §close§; expõe §controller.stream§.**
**Agregações terminais devolvem §Future§:** §toList()§, §fold§, §first§, §firstWhere§ **(medido: soma de 1 a 100 = 5050; primeiro maior que 5 = 6).**

### Operadores
**Transformações: §map§, §where§, §take§, §skip§, §asyncMap§, §asyncExpand§, §expand§, §distinct§, §handleError§, §timeout§, §transform§ com §StreamTransformer§; em Flutter, o pacote §rxdart§ acrescenta §debounceTime§, §switchMap§, §combineLatest§ (não executado).** **Streams são *preguiçosos*: nada acontece até alguém ouvir.**

### Uma assinatura x broadcast (medido)
- **Stream comum (*single-subscription*): aceita UM ouvinte; os eventos emitidos antes da escuta ficam em *buffer* até alguém ouvir. Uma segunda escuta lança §StateError§ (medido). Ideal para sequências "dono-consumidor": leitura de arquivo, resposta HTTP.**
- **Broadcast (§StreamController.broadcast()§, §stream.asBroadcastStream()§): vários ouvintes simultâneos; eventos emitidos sem ouvinte ou antes de um ouvinte entrar SÃO PERDIDOS.** **Medido: §add(1)§ sem ouvintes (perdido); ouvinte A entra; §add(2)§ (A recebe); ouvinte B entra; §add(3)§ (A e B recebem) → §[A2, B3, A3]§.** **Use para eventos de UI e de domínio; para estado (que o novo ouvinte precisa ver) use *StateFlow-like*: §ValueNotifier§/§BehaviorSubject§ (aula de estado).**

### Pausa, retomada e demanda
**§subscription.pause()§ suspende a entrega; o produtor pode ser notificado e parar.** **Medido: com §async*§ de 1 ms por item, após §pause()§ chegaram 0 novos itens em 30 ms e, ao §resume()§, a sequência completou §[1, 2, 3, 4, 5, 6]§: o gerador §async*§ só avança quando há demanda (cada §yield§ aguarda o consumidor).** **Mas um §StreamController§ comum com §add§ em laço NÃO espera o consumidor: medido, 100.000 eventos foram acumulados em buffer interno antes de qualquer entrega (consumidos até então: 0) e só foram entregues depois que o código cedeu ao event loop (100.000 consumidos).** **Isso é *falta de backpressure*: para produtores rápidos use §async*§ (demanda), §controller.onPause/onResume§, §StreamController§ com verificação de §isPaused§, ou limite o buffer.**

### Erros em streams
**Um erro é um evento: não encerra o stream por padrão (a menos que §cancelOnError§).** **Medido: §Stream.fromIterable([1,2,3]).map(lança no 2)§ com §handleError§ → §[ok 1, erro FormatException: x=2, ok 3]§: o 3 ainda chega.** **Trate com §onError§, §handleError§, §try/catch§ em §await for§ (que encerra o laço ao primeiro erro).**

### Ciclo de vida e vazamentos
**Sempre cancele assinaturas que não precisa mais (§subscription.cancel()§), feche controladores (§close()§) e, no Flutter, faça isso em §dispose()§ (aula de ciclo de vida).** **Streams broadcast sem ouvintes não retêm eventos, mas um ouvinte esquecido mantém o objeto vivo (vazamento de memória).**

### Streams em Flutter
**§StreamBuilder§ reconstrói a UI a cada evento; §Bloc§ expõe estados como streams; §Firestore§ e §WebSocket§ entregam streams; §Stream<T>§ como API de repositório (§watch()§) combina com banco local reativo (Drift: aula de persistência).**

### Boas práticas
- **Prefira §async*§ a §StreamController§ manual quando possível (demanda e limpeza automáticas).**
- **Cancele assinaturas e feche controladores.**
- **Escolha single-subscription ou broadcast conscientemente; broadcast perde eventos.**
- **Trate erros no stream e mantenha o fluxo vivo quando fizer sentido.**
- **Para estado, use um tipo que reemita o último valor; para eventos, broadcast.**
- **Cuidado com produtores mais rápidos que consumidores: respeite pausa ou limite buffers.**

### Executado e não executado
**Executado:** **async*, operadores básicos, fold/first, single x broadcast, buffer de um StreamController, pausa/retomada, erros.** **Não executado:** **§StreamTransformer§ personalizado, rxdart, §asyncExpand§, §StreamBuilder§ (Flutter), Streams com E/S real.**`,
  concepts: [
    { term: 'Stream', def: 'Sequência assíncrona de eventos de dados, erros e término.' },
    { term: 'async*', def: 'Marca uma função geradora assíncrona que produz um Stream com yield.' },
    { term: 'Stream broadcast', def: 'Stream que aceita vários ouvintes e não guarda eventos para quem chega depois.' },
    { term: 'StreamController', def: 'Objeto que permite adicionar eventos a um stream programaticamente.' },
    { term: 'StreamSubscription', def: 'Handle de uma escuta, com pause, resume e cancel.' },
    { term: 'Backpressure', def: 'Mecanismo para que um consumidor lento sinalize ao produtor reduzir o ritmo.' },
    { term: 'await for', def: 'Laço que consome um Stream dentro de uma função async.' },
    { term: 'handleError', def: 'Operador que trata erros de um stream sem encerrá-lo.' }
  ],
  examples: R`**Analogia:** **a esteira de bagagem.** **Single-subscription é a esteira privativa de um passageiro: as malas esperam até ele chegar. Broadcast é o telão de avisos do aeroporto: quem chega depois perde o que passou. async* é um funcionário que só traz a próxima mala quando você pega a anterior; StreamController com add em laço é despejar mil malas na esteira de uma vez.**

**Exemplo concreto (executado):** **broadcast → [A2, B3, A3] (o 1 perdido); 100.000 add() acumularam antes de qualquer entrega; em pausa, 0 novos itens em 30 ms; erro no item 2 tratado e o 3 chegou.**`,
  code: [
    { title: 'Gerador async* e operadores (streams.dart)', lang: 'dart', code: R`Stream<int> contar(int n, {int ms = 1}) async* {
  for (var i = 1; i <= n; i++) { await Future.delayed(Duration(milliseconds: ms)); yield i; }
}
print(await contar(10).where((x) => x.isEven).map((x) => x * x).toList());   // [4, 16, 36, 64, 100]`, notes: [{ l: 2, t: 'yield só avança quando há demanda.' }] },
    { title: 'Broadcast perde eventos sem ouvinte', lang: 'dart', code: R`final b = StreamController<int>.broadcast();
b.add(1);                                   // ninguém ouve: perdido
b.stream.listen((v) => print('A$v')); b.add(2);
b.stream.listen((v) => print('B$v')); b.add(3);   // A2, B3, A3`, notes: [{ l: 2, t: 'O evento 1 não é guardado.' }] }
  ],
  bestPractices: ['Prefira async* a StreamController manual.', 'Cancele assinaturas e feche controladores (dispose no Flutter).', 'Use broadcast para eventos e um tipo com último valor para estado.', 'Trate erros e decida se o fluxo continua.', 'Respeite a pausa e limite buffers para produtores rápidos.', 'Documente se um stream é single-subscription ou broadcast.', 'Teste streams com expectLater e emitsInOrder.'],
  mistakes: ['Ouvir um stream comum duas vezes.', 'Esperar que broadcast guarde eventos antigos.', 'Esquecer de cancelar a assinatura.', 'Adicionar milhares de eventos em laço sem demanda.', 'Engolir erros do stream.', 'Usar stream para um único valor (use Future).', 'Misturar await for com listen no mesmo stream.'],
  market: R`**Streams são a base de Bloc, StreamBuilder e dados em tempo real;** **diferenciar single-subscription de broadcast** **e saber o que se perde é pergunta comum em entrevistas Flutter.**`,
  summary: R`Stream é uma sequência assíncrona de eventos criada com async*, StreamController ou fromIterable e consumida com listen ou await for. Stream comum aceita uma escuta (a segunda lança StateError) e guarda eventos até alguém ouvir; broadcast aceita várias e perde eventos sem ouvinte (resultado [A2, B3, A3]). Um async* só avança com demanda (em pausa, 0 novos itens em 30 ms), enquanto 100.000 add() em laço em um StreamController acumularam em buffer antes de qualquer entrega. Erros são eventos: com handleError o fluxo seguiu ([ok 1, erro..., ok 3]). Cancele assinaturas e feche controladores. rxdart, StreamBuilder e transformers personalizados não foram executados.`,
  refs: [REF.dartStreams, REF.dartAsync, REF.dartDocs],
  cards: [
    { q: 'Qual a diferença entre Stream comum e broadcast?', a: 'Comum tem um ouvinte e guarda eventos; broadcast tem vários e perde eventos sem ouvinte.' },
    { q: 'Por que async* tem backpressure natural?', a: 'O gerador só avança quando o consumidor pede o próximo item (pausa → 0 itens).' },
    { q: 'O que acontece com 100.000 add() em um StreamController?', a: 'Acumulam em buffer interno e são entregues quando o código cede ao event loop.' },
    { q: 'Um erro encerra o stream?', a: 'Não por padrão: é um evento; handleError permite seguir (o item 3 chegou após o erro do 2).' }
  ]
}
];
