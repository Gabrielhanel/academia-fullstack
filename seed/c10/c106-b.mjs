// C10.6 — Dart. Aulas dt-06 a dt-10.
import { REF } from './c106-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'dt-06', moduleId: 'm2', order: 6, minutes: 70, tags: ['generics', 'limites', 'reificação', 'covariância', 'extensions genéricas', 'inferência'],
  title: 'Generics em Dart: parâmetros de tipo, limites, reificação e a covariância insegura, executados',
  objectives: ['Declarar classes e funções genéricas com limites (extends) e extensions genéricas', 'Entender que generics em Dart são reificados (existem em tempo de execução)', 'Reconhecer a covariância de coleções e o erro de tempo de execução que ela permite', 'Interpretar as mensagens do compilador sobre limites (por que int não é Comparable<int>)'],
  intro: R`**Generics permitem escrever código reutilizável e seguro quanto a tipos.** **Em Dart eles são *reificados*: §<int>[] is List<String>§ é §false§ em tempo de execução (medido), diferente do apagamento de tipos de Java/Kotlin. Mas há uma armadilha: §List<Object> objs = <int>[1, 2]; objs.add('texto')§ compila e falha só em execução. E um erro real do laboratório: §class Caixa<T extends Comparable<T>>§ NÃO aceita §int§.**`,
  theory: R`### Classes e funções genéricas
§§§
class Caixa<T extends Comparable<Object>> {
  final List<T> itens = [];
  void add(T t) => itens.add(t);
  T get maior => itens.reduce((a, b) => a.compareTo(b) >= 0 ? a : b);
}
T primeiro<T>(Iterable<T> xs) => xs.first;
Map<K, List<V>> agrupar<K, V>(Iterable<V> xs, K Function(V) chave) { ... }
§§§
**Medido: §Caixa<int>§ com 3, 9, 4 → maior §9§; §Caixa<String>§ com "b", "a" → maior §b§; §primeiro(["x"]).runtimeType§ → §String§ (inferido); §agrupar(["aa","b","cc","d"], (s) => s.length)§ → §{2: [aa, cc], 1: [b, d]}§.** **A *inferência* deduz os argumentos de tipo na maioria das chamadas; anote quando ela der §dynamic§ ou §Object§.**

### Limites e o erro real do laboratório
**§T extends Limite§ restringe o argumento.** **Erro do compilador, capturado:** **com §class Caixa<T extends Comparable<T>>§ e §Caixa<int>()§ → "Type argument 'int' doesn't conform to the bound 'Comparable<T>' of the type variable 'T' on 'Caixa'".** **Motivo: §int§ implementa §Comparable<num>§, não §Comparable<int>§ (os numéricos se comparam entre si).** **Corrigido com §T extends Comparable<Object>§ (os tipos de Dart são covariantes nos parâmetros: §Comparable<num>§ é subtipo de §Comparable<Object>§).** **Alternativa: §T extends num§ para numéricos ou passar um comparador (§int Function(T, T)§), a opção mais flexível e idiomática.**

### Reificação: generics existem em execução
**Medido: §<int>[] is List<String>§ → §false§; §<int>[].runtimeType§ → §List<int>§; §<String, int>{}.runtimeType§ → §_Map<String, int>§ (a classe de implementação aparece).** **Consequência prática: dá para fazer §if (x is List<int>)§ e §as Map<String, dynamic>§ verificados em execução (diferente de Java).** **E o custo: o tipo faz parte do objeto.**

### Covariância: segura em leitura, perigosa em escrita
**Dart trata os tipos genéricos como covariantes: §List<int>§ é subtipo de §List<Object>§.** **Isso permite §List<Object> objs = <int>[1, 2];§ — e o compilador aceita.** **Medido: §objs.add('texto')§ lança §_TypeError§ em execução ("covariância insegura"): o objeto real é uma §List<int>§ e rejeita o texto.** **Para obter uma lista independente do tipo mais amplo: §List<Object>.of(<int>[1, 2])§ cria uma nova lista de §Object§ que aceita (medido: §[1, 2, texto]§).** **Regra: ao receber coleções, evite mutá-las com tipos mais amplos; prefira §Iterable<T>§ (somente leitura) em parâmetros.** **O Dart oferece §covariant§ em parâmetros de método e variância declarada (§in§/§out§) em propostas futuras: hoje todos os genéricos são covariantes.**

### Extensions genéricas
§extension Soma<T extends num> on Iterable<T> { T get total => reduce((a, b) => (a + b) as T); }§ **→ §[1,2,3].total§ = §6§ (§int§) e §[1.5, 2.5].total§ = §4.0§ (medido).** **O §as T§ é necessário porque §a + b§ de §num§ devolve §num§; a coerção é verificada em execução (potencial §TypeError§ se misturar §int§ e §double§ em uma lista tipada como §num§).** **Extensions genéricas são úteis para adicionar utilitários a coleções.**

### Generics em funções, typedefs e padrões comuns
- **Funções de ordem superior genéricas: §T Function(T)§, §Future<T> Function()§ (aula 4).**
- **Typedefs genéricos: §typedef Mapper<A, B> = B Function(A);§.**
- **§Result<T, E>§ com sealed (aula 9): erros tipados.**
- **Repositórios genéricos: §abstract interface class Repositorio<T, ID>§.**
- **No Flutter: §ValueNotifier<T>§, §Provider<T>§, §Future<T>§, §StateNotifier<S>§; tipos genéricos mal inferidos geram §dynamic§ e perdem segurança (um lint: §inference_failure_on_function_invocation§).**

### Boas práticas
- **Prefira generics a §dynamic§/§Object§ + casts.**
- **Use limites só quando precisar de operações do tipo (e prefira passar uma função comparadora a exigir §Comparable§).**
- **Cuidado com covariância ao mutar coleções recebidas.**
- **Anote tipos quando a inferência falhar; ative lints de inferência.**
- **Parâmetros de tipo com nomes curtos (§T§, §K§, §V§, §E§) ou descritivos quando há vários.**

### Executado e não executado
**Executado:** **limites, funções genéricas, extension genérica, reificação, covariância insegura, erro de limite real.** **Não executado:** **variância declarada, generics com mixins, genéricos de funções com restrição em tipos de função, APIs de reflexão.**`,
  concepts: [
    { term: 'Parâmetro de tipo', def: 'Variável de tipo declarada em uma classe ou função genérica, como T.' },
    { term: 'Limite de tipo', def: 'Restrição extends que o argumento de tipo precisa satisfazer.' },
    { term: 'Reificação', def: 'Preservação dos argumentos de tipo em tempo de execução.' },
    { term: 'Covariância', def: 'Propriedade em que um tipo genérico de um subtipo é subtipo do genérico do supertipo.' },
    { term: 'Inferência de tipos', def: 'Dedução automática dos argumentos de tipo pelo compilador.' },
    { term: 'Extension genérica', def: 'Extension com parâmetro de tipo aplicada a coleções ou tipos genéricos.' },
    { term: 'Comparable', def: 'Interface de Dart para objetos com ordem natural, com o método compareTo.' },
    { term: 'dynamic', def: 'Tipo que desliga as verificações estáticas e adia a checagem para a execução.' }
  ],
  examples: R`**Analogia:** **caixas etiquetadas.** **Uma "caixa de maçãs" (List<Apple>) é, para quem só olha, uma "caixa de frutas" (List<Fruit>): ok para tirar frutas. Mas se alguém tentar colocar uma laranja na "caixa de frutas" que na verdade é de maçãs, a caixa recusa em tempo real (TypeError): o compilador deixou passar porque confiou na etiqueta mais ampla.**

**Exemplo concreto (executado):** **Caixa<int> exigiu Comparable<Object> porque int é Comparable<num>; <int>[] is List<String> → false; objs.add("texto") em List<Object> que é List<int> → _TypeError.**`,
  code: [
    { title: 'Limite que aceita int (generics.dart)', lang: 'dart', code: R`class Caixa<T extends Comparable<Object>> {
  final List<T> itens = [];
  void add(T t) => itens.add(t);
  T get maior => itens.reduce((a, b) => a.compareTo(b) >= 0 ? a : b);
}
final c = Caixa<int>()..add(3)..add(9)..add(4);   // maior = 9`, notes: [{ l: 1, t: 'Com Comparable<T> o compilador reprova Caixa<int>.' }] },
    { title: 'A armadilha da covariância', lang: 'dart', code: R`List<Object> objs = <int>[1, 2];       // compila
objs.add('texto');                       // _TypeError em execução
final copia = List<Object>.of(<int>[1, 2]); copia.add('texto');   // ok: nova lista de Object`, notes: [{ l: 2, t: 'O objeto real é List<int>.' }] }
  ],
  bestPractices: ['Prefira generics a dynamic com casts.', 'Prefira passar uma função de comparação a exigir Comparable.', 'Receba Iterable<T> em vez de List<T> quando só ler.', 'Evite mutar coleções recebidas com tipos mais amplos.', 'Anote tipos quando a inferência falhar e ative os lints de inferência.', 'Use extensions genéricas para utilitários de coleções.', 'Documente os limites de tipo.'],
  mistakes: ['Usar dynamic em vez de um parâmetro de tipo.', 'Exigir Comparable<T> e não aceitar int.', 'Mutar List<Object> que é uma List<int>.', 'Confiar na inferência que resulta em dynamic.', 'Esperar apagamento de tipos como em Java.', 'Casts as T sem verificar o conteúdo.', 'Generics demais onde uma função simples bastava.'],
  market: R`**A reificação e a covariância insegura são tópicos de entrevistas;** **saber explicar por que int não é Comparable<int>** **mostra domínio dos detalhes que geram erros reais.**`,
  summary: R`Generics em Dart são reificados: <int>[] is List<String> é false e o runtimeType mostra List<int>. Limites (extends) restringem o argumento, e o laboratório capturou o erro real: Caixa<T extends Comparable<T>> rejeita int porque int é Comparable<num>; com Comparable<Object> funciona (maior int 9, maior String b). Coleções são covariantes: List<Object> objs = <int>[1, 2] compila e objs.add("texto") lança _TypeError em execução; List<Object>.of cria uma cópia independente. Extensions genéricas (Iterable<T extends num>.total) e inferência completam a aula. Variância declarada e reflexão não foram executadas.`,
  refs: [REF.dartGenerics, REF.dartTour, REF.effectiveDart],
  cards: [
    { q: 'O que significa generics reificados?', a: 'Os argumentos de tipo existem em execução: <int>[] is List<String> é false.' },
    { q: 'Por que Caixa<T extends Comparable<T>> não aceita int?', a: 'int implementa Comparable<num>, não Comparable<int>; use Comparable<Object> ou um comparador.' },
    { q: 'Por que List<Object> objs = <int>[1] é perigoso?', a: 'Compila, mas add("texto") lança TypeError: o objeto real é List<int>.' },
    { q: 'Como obter uma lista que aceite tipos mais amplos?', a: 'Criar uma cópia: List<Object>.of(listaDeInts).' }
  ]
},
{
  id: 'dt-07', moduleId: 'm3', order: 7, minutes: 85, tags: ['isolates', 'concorrência', 'Isolate.run', 'paralelismo', 'mensagens', 'TransferableTypedData', 'compute'],
  title: 'Isolates e concorrência: paralelismo sem memória compartilhada, custo de mensagens e o contexto capturado, medidos',
  objectives: ['Explicar que isolates têm heap próprio e se comunicam por mensagens', 'Usar Isolate.run para mover cálculo pesado e medir o ganho e o limite', 'Entender o custo de cópia de mensagens e o papel de TransferableTypedData', 'Reconhecer a armadilha do contexto capturado por closures enviadas a isolates'],
  intro: R`**Para usar vários núcleos em Dart você usa isolates: unidades isoladas, cada uma com seu heap e sua thread, que só trocam mensagens.** **Medido (8 núcleos, sob carga): §fib(36)§ em 135 ms no isolate principal; 8 tarefas iguais em 8 isolates em 268 ms (sequencial seria ≈ 1.080 ms); §fib(38)§ no principal congelou um timer por 324 ms, em §Isolate.run§ o maior atraso foi 10 ms. E uma closure que capturou um objeto já transferido falhou: o contexto também é copiado.**`,
  theory: R`### O modelo: sem memória compartilhada
**Um *isolate* tem seu próprio heap, seu event loop (aula 4) e uma thread.** **Dois isolates NÃO compartilham objetos: não há corrida de dados nem travas.** **A comunicação é por mensagens (§SendPort§/§ReceivePort§), que *copiam* os objetos (com exceções).** **O aplicativo Flutter roda a UI no isolate principal; cálculo pesado deve ir para outro, senão congela quadros (aula 4).**

### Isolate.run: o caminho simples
§§§
Future<int> cpu(int n) => Isolate.run(() => fib(n));
§§§
**§Isolate.run(computacao)§ (Dart 2.19+) cria um isolate, executa a função, devolve o resultado em um §Future§ e encerra o isolate; exceções são propagadas ao chamador (medido: §StateError§ lançado dentro chegou ao §catch§ do chamador).** **No Flutter existe §compute§ (equivalente simplificado).** **Para isolates de longa duração (um "trabalhador" que recebe várias mensagens) use §Isolate.spawn§ com portas, ou pacotes (§worker_manager§).**

### Ganho de paralelismo (medido)
| Cenário | Tempo |
|---|---|
| **§fib(36)§ no isolate principal** | **135 ms** |
| **1 tarefa em 1 isolate** | **127 ms** |
| **2 tarefas em 2 isolates** | **136 ms** |
| **4 tarefas em 4 isolates** | **156 ms** |
| **8 tarefas em 8 isolates** | **268 ms** |
**Quatro (ou oito) tarefas de ≈ 130 ms levaram 156 (268) ms em vez de ≈ 520 (1.080) ms em série: ganho real, mas não linear (custo de criar isolates, concorrência por memória e por núcleos compartilhados com o resto do sistema; a máquina estava sob carga).** **Criar um isolate custa alguns milissegundos: não compensa para tarefas minúsculas.** **O ganho é maior para CPU pesada (processar imagem, JSON gigante, criptografia).** **Operações de E/S (rede, arquivo) NÃO precisam de isolates: o §await§ já não bloqueia.**

### A UI não congela (medido)
**Com um §Timer.periodic§ de 10 ms como "sonda":** **§fib(38)§ no isolate principal → maior intervalo entre ticks de 324 ms (a interface ficaria parada); o mesmo §fib(38)§ em §Isolate.run§ → 10 ms (o timer continuou).** **Esse é o motivo de §compute§/§Isolate.run§ para decodificar JSON grande, processar imagens ou fazer parsing pesado em apps Flutter.**

### Custo de mensagens (medido)
**Mensagens são copiadas (profundamente) entre heaps:**
| Mensagem | Tempo |
|---|---|
| **lista de 2.000.000 de inteiros** | **16 ms** |
| **§Uint8List§ de 50 MB (cópia)** | **27 ms** |
| **§TransferableTypedData§ de 50 MB (incluindo criar o objeto)** | **28 ms** |
**Na medição, a transferência não foi mais rápida porque criar o §TransferableTypedData§ já copia os bytes; o ganho aparece quando os dados JÁ estão em um §TransferableTypedData§ (por exemplo, produzidos por um isolate e entregues a outro sem nova cópia), ou em arquivos lidos para o buffer e transferidos.** **Dart 2.15+ e §Isolate.exit§ permitem devolver o resultado sem copiar (a memória é "movida"): é o que §Isolate.run§ usa para o retorno.** **Objetos que não podem ser enviados: ports de plataforma, §Socket§, objetos com recursos nativos.**

### A armadilha do contexto capturado (erro real)
**Ao chamar §Isolate.run(() { ... })§ dentro de uma função que também declara outras variáveis, a closure captura o CONTEXTO do escopo; o contexto inteiro precisa ser enviado.** **O primeiro rascunho do experimento falhou com:** **§Invalid argument(s): Illegal argument in isolate message : (TransferableTypedData has been transferred already)§ — uma variável §tt§ que já havia sido transferida estava no mesmo escopo da closure.** **Também, capturar objetos grandes (listas de milhões) copia tudo a cada chamada.** **Boas práticas: passe os dados necessários explicitamente; escreva a função do isolate como uma função de nível superior ou de um escopo mínimo; evite capturar §this§ de §Widget§/§State§ (objetos da UI não são enviáveis).**

### Estado isolado (medido)
**O contador incrementado dentro de §Isolate.run§ virou §1§ na cópia do isolate, e o valor no isolate principal continuou §0§.** **Nada é compartilhado: resultados voltam por retorno/mensagem.**

### Concorrência na web e no Flutter
**Na compilação para JavaScript não há isolates reais (usa-se Web Workers via pacotes); no Flutter web, §compute§ roda na mesma thread.** **Frameworks: §Isolate.spawn§, §flutter_isolate§, canais de plataforma (código nativo em outra thread).** **Para tarefas de segundo plano com o app fechado use WorkManager/BGTaskScheduler (C10.1/05).**

### Boas práticas
- **Use isolates para CPU pesada (> alguns milissegundos), nunca para E/S.**
- **Passe dados mínimos e evite capturar contextos grandes.**
- **Meça: o custo de criar e copiar pode superar o ganho.**
- **Trate erros do isolate no chamador.**
- **Reuse um isolate de longa duração quando houver muitas tarefas pequenas.**
- **Prefira estruturas imutáveis e transferíveis para dados grandes.**

### Executado e não executado
**Executado:** **Isolate.run, escalonamento de 1 a 8 isolates, sonda de timer, custo de mensagens, estado isolado, propagação de erros, o erro do contexto capturado.** **Não executado:** **Isolate.spawn com portas, pools de isolates, Flutter §compute§, web workers.**`,
  concepts: [
    { term: 'Isolate', def: 'Unidade de execução de Dart com heap e thread próprios que se comunica por mensagens.' },
    { term: 'Isolate.run', def: 'API que executa uma função em um novo isolate e devolve o resultado em um Future.' },
    { term: 'SendPort / ReceivePort', def: 'Par de portas para enviar e receber mensagens entre isolates.' },
    { term: 'TransferableTypedData', def: 'Dados binários que podem ser transferidos entre isolates sem cópia adicional.' },
    { term: 'Isolate.exit', def: 'Encerra um isolate devolvendo uma mensagem sem copiá-la.' },
    { term: 'Contexto capturado', def: 'Variáveis do escopo envolvente que uma closure leva consigo.' },
    { term: 'compute', def: 'Função do Flutter que executa um cálculo em outro isolate.' },
    { term: 'Paralelismo', def: 'Execução simultânea de tarefas em vários núcleos.' }
  ],
  examples: R`**Analogia:** **escritórios em prédios diferentes que só se falam por malote.** **Cada isolate é um escritório com seus próprios arquivos; para trabalhar junto, você manda cópias dos documentos por malote (mensagem). Não há uma estante compartilhada que dois funcionários possam bagunçar, mas copiar caixas de papel custa tempo, e se a ordem de serviço (closure) citar um arquivo que já foi enviado a outro escritório, o malote é recusado.**

**Exemplo concreto (executado):** **8 tarefas fib(36) em 8 isolates: 268 ms (≈ 1.080 ms em série); fib(38) no principal parou o timer por 324 ms, em Isolate.run o maior atraso foi 10 ms; o contador alterado em outro isolate continuou 0 no principal.**`,
  code: [
    { title: 'Mover CPU pesada para outro isolate (isolates.dart)', lang: 'dart', code: R`int fib(int n) => n < 2 ? n : fib(n - 1) + fib(n - 2);
Future<int> cpu(int n) => Isolate.run(() => fib(n));
final r = await Future.wait([for (var i = 0; i < 8; i++) cpu(36)]);   // 268 ms para 8 tarefas`, notes: [{ l: 2, t: 'Cria o isolate, executa e devolve; o erro se propaga.' }] },
    { title: 'Closure com escopo mínimo', lang: 'dart', code: R`Future<void> transferivel() async {
  final bytes = Uint8List(50 * 1024 * 1024);
  final tt = TransferableTypedData.fromList([bytes]);
  final n = await Isolate.run(() => tt.materialize().lengthInBytes);   // só tt entra no contexto desta função
}`, notes: [{ l: 4, t: 'Funções separadas evitam capturar variáveis já transferidas.' }] }
  ],
  bestPractices: ['Use isolates para CPU pesada e nunca para E/S.', 'Meça antes: criar e copiar tem custo.', 'Mantenha o escopo da closure mínimo e passe os dados explicitamente.', 'Não capture this de widgets nem objetos da UI.', 'Trate exceções do isolate no chamador.', 'Reaproveite isolates de longa duração para muitas tarefas pequenas.', 'Use Isolate.exit/TransferableTypedData para dados grandes quando fizer sentido.'],
  mistakes: ['Isolate para chamada de rede.', 'Capturar listas enormes na closure.', 'Esperar memória compartilhada.', 'Criar um isolate por tarefa minúscula.', 'Enviar objetos não transferíveis.', 'Ignorar erros dentro do isolate.', 'Esquecer que no Flutter web compute não é paralelo.'],
  market: R`**Saber quando usar (e quando não usar) isolates** **e explicar por que a UI do Flutter congela com cálculo pesado** **é pergunta frequente em entrevistas de desempenho.**`,
  summary: R`Isolates têm heap e thread próprios e trocam mensagens copiadas. Isolate.run executa uma função em outro isolate e propaga erros. Medido: fib(36) 135 ms no principal; 4 tarefas em 4 isolates 156 ms e 8 em 8 isolates 268 ms (≈ 1.080 ms em série), ganho real e não linear. fib(38) no principal travou o timer por 324 ms; em Isolate.run o maior atraso foi 10 ms. Copiar 2.000.000 de inteiros custou 16 ms e 50 MB, 27 ms; o contexto capturado por uma closure também é enviado (erro real com TransferableTypedData já transferido); o estado alterado em outro isolate não aparece no principal. Isolate.spawn com portas e pools não foram executados.`,
  refs: [REF.dartIsolates, REF.dartAsync, REF.dartDocs],
  cards: [
    { q: 'Quando usar um isolate?', a: 'Para CPU pesada (parsing grande, imagens, criptografia); nunca para E/S, que já é assíncrona.' },
    { q: 'O que os isolates compartilham?', a: 'Nada: cada um tem heap próprio; trocam mensagens copiadas (ou transferidas).' },
    { q: 'Qual foi o ganho medido de 8 isolates?', a: '8 tarefas em 268 ms contra ≈ 1.080 ms em série (ganho não linear).' },
    { q: 'Qual a armadilha das closures com Isolate.run?', a: 'A closure captura o contexto do escopo e o envia junto: capture o mínimo.' }
  ]
},
{
  id: 'dt-08', moduleId: 'm3', order: 8, minutes: 80, tags: ['records', 'patterns', 'switch expression', 'desestruturação', 'if-case', 'guardas', 'exaustividade'],
  title: 'Records e pattern matching: valores compostos, desestruturação, switch expressions e if-case, executados',
  objectives: ['Criar e desestruturar records posicionais e nomeados e entender sua igualdade estrutural', 'Escrever patterns (constante, variável, lista, mapa, objeto, record) em switch, if-case e declarações', 'Usar guardas (when) e a verificação de exaustividade', 'Aplicar patterns para validar dados (JSON) e substituir cadeias de ifs'],
  intro: R`**Dart 3 trouxe *records* (tuplas anônimas e imutáveis) e *patterns* (casamento de estrutura com desestruturação).** **Executado: §limites([4,9,2])§ devolveu um record nomeado desestruturado em §min..max§; dois records §(1,'a')§ são iguais por valor; um único §switch§ classificou nulo, inteiros negativos, strings, listas, mapas e pares; e um erro real apareceu: campos posicionais de um record não têm nome de acesso (§.min§).**`,
  theory: R`### Records
**Um *record* é um agregado anônimo, imutável, de tamanho fixo e tipos independentes:** §var r = (1, 'a');§ **(posicionais, acessados por §r.$1§, §r.$2§) ou §var p = (x: 1, y: 2);§ (nomeados, §p.x§).** **Tipos de record: §(int, String)§ e §({int min, int max})§.** **Devolver vários valores é o uso mais comum:** §({int min, int max}) limites(List<int> xs) => (min: ..., max: ...);§ **→ §final (:min, :max) = limites([4, 9, 2]);§ resulta em §2..9§ (medido).**
**Igualdade estrutural:** **dois records com os mesmos valores são §==§ e têm o mesmo §hashCode§ (medido: §true§ e §true§): bons como chaves de §Map§ e em §Set§.** **Diferem de classes porque não têm nome nem métodos próprios: use classes para comportamento, records para dados transitórios.**
**Erro real do laboratório:** **declarei §(int min, int max) limites(...)§ (campos *posicionais* com rótulos de documentação) e acessei §.min§: "The getter 'min' isn't defined for the type '(int, int)'". Os rótulos em um record posicional NÃO criam acessadores; para ter nome use a forma nomeada §({int min, int max})§.**

### Patterns: o que são
**Um *pattern* descreve a forma de um valor e, ao casar, pode extrair partes.** **Contextos: declarações (§var (a, b) = (1, 2);§), atribuições (§(a, b) = (b, a);§ → troca sem temporária: medido §2 1§), §switch§ (instrução e expressão), §if-case§, laços §for-in§.**
| Pattern | Exemplo | Casa quando |
|---|---|---|
| **constante** | §null§, §42§, §'x'§ | **igual à constante** |
| **variável** | §var x§, §int n§ | **sempre (ou com tipo)** |
| **curinga** | §_§ | **qualquer valor** |
| **lista** | §[var x, ...var resto]§, §[]§, §[var x]§ | **forma e tamanho da lista** |
| **mapa** | §{'tipo': 'ponto', 'x': int x}§ | **contém as chaves com valores casando** |
| **record** | §(int a, int b)§, §(:var min, :var max)§ | **forma do record** |
| **objeto** | §Circulo(:final r)§ | **instância do tipo, lendo propriedades** |
| **lógico** | §int n when n < 0§, §A \|\| B§, §&&§ | **guarda / alternativas** |

### switch expressions e exaustividade
**Um único §switch§ do laboratório (§descrever(Object?)§) classificou os valores:**
§§§
String descrever(Object? o) => switch (o) {
  null => 'nulo',
  int n when n < 0 => 'negativo $n',
  int n => 'int $n',
  String s when s.isEmpty => 'texto vazio',
  String s => 'texto "$s"',
  [] => 'lista vazia',
  [var x] => 'um item: $x',
  [var x, ...var resto] => 'cabeça $x, resto DOLAR{resto.length}',
  {'tipo': 'ponto', 'x': int x, 'y': int y} => 'ponto ($x,$y)',
  (int a, int b) => 'par $a,$b',
  _ => 'outro DOLAR{o.runtimeType}',
};
§§§
**Resultados medidos:** **null → "nulo"; -3 → "negativo -3"; 7 → "int 7"; "" → "texto vazio"; "oi" → texto "oi"; [] → lista vazia; [5] → "um item: 5"; [1,2,3] → "cabeça 1, resto 2"; o mapa → "ponto (1,2)"; (3, 4) → "par 3,4"; 3.5 → "outro double".** **A ordem importa: o primeiro caso que casa vence; as guardas §when§ refinam.** **O compilador verifica **exaustividade** em tipos fechados (enum, sealed, bool, records de tipos fechados): faltando um caso, é erro (aula 9).** **Em um §switch§ sobre §Object?§ o §_§ final é obrigatório.**

### if-case e validação de dados
**§if (json case {'nome': String nome, 'idade': int idade, 'tags': [var primeira, ...]}) { ... }§ valida a forma E extrai em uma expressão (medido: "Ana, 30, a").** **Substitui verificações encadeadas de tipos e chaves em dados dinâmicos (JSON decodificado).** **Padrão em §fromJson§ seguro: se não casar, trate como erro de formato (ou devolva um §Result§ com sealed: aula 9).**

### Padrões de objeto e sealed
**§Circulo(:final r)§ lê a propriedade §r§ do objeto no pattern (medido: §[Circulo(1), Retangulo(2,3), Quadrado(2)]§ → áreas §[3.14, 6.00, 4.00]§).** **Combinado com §sealed§ é o equivalente ao *pattern matching* algébrico de Kotlin/Rust/Swift.**

### Quando usar
- **Records: retornos múltiplos, chaves compostas, dados leves sem comportamento.**
- **Patterns: ramificação por forma (resultados, eventos, estados de UI), parsing de dados dinâmicos, desestruturação.**
- **Evite patterns muito aninhados e ilegíveis; extraia para funções nomeadas.**

### Boas práticas
- **Use records nomeados para retornos com mais de dois valores (legibilidade).**
- **Prefira §switch§ expressão a §if§/§else§ encadeado para ramificar por tipo/forma.**
- **Coloque guardas §when§ com cuidado e a ordem do mais específico ao mais geral.**
- **Use sealed para obter exaustividade verificada.**
- **Valide JSON com if-case ou patterns e produza erros claros.**

### Executado e não executado
**Executado:** **records posicionais e nomeados, igualdade, desestruturação, troca, switch expression com listas/mapas/guardas, if-case, padrão de objeto, erro de acesso posicional.** **Não executado:** **patterns lógicos §\|\|§ e §&&§ aninhados avançados, patterns relacionais, uso em laços for-in complexos, geração de código para JSON.**`,
  concepts: [
    { term: 'Record', def: 'Agregado anônimo, imutável e de tamanho fixo com campos posicionais ou nomeados.' },
    { term: 'Pattern', def: 'Descrição da forma de um valor que permite verificar e extrair partes.' },
    { term: 'Desestruturação', def: 'Extração dos componentes de um valor composto para variáveis.' },
    { term: 'Guarda (when)', def: 'Condição adicional em um caso de switch ou pattern.' },
    { term: 'switch expression', def: 'Switch que produz um valor, com casos separados por => e verificação de exaustividade.' },
    { term: 'if-case', def: 'Condicional que testa um pattern e vincula variáveis em um único passo.' },
    { term: 'Pattern de objeto', def: 'Pattern que verifica o tipo e lê propriedades, como Circulo(:final r).' },
    { term: 'Igualdade estrutural', def: 'Igualdade determinada pelos valores dos campos e não pela identidade.' }
  ],
  examples: R`**Analogia:** **o carteiro triando cartas por forma.** **Ele olha o envelope (forma): "carta com CEP e destinatário" vai para a bolsa A; "pacote com etiqueta fiscal" para a B; "lista de convites" abre e distribui. O pattern é a regra de triagem; extrair o CEP ao mesmo tempo é a desestruturação.**

**Exemplo concreto (executado):** **descrever([1,2,3]) → "cabeça 1, resto 2"; descrever({"tipo":"ponto","x":1,"y":2}) → "ponto (1,2)"; (1,"a") == (1,"a") → true; (a, b) = (b, a) trocou 1 e 2.**`,
  code: [
    { title: 'Record nomeado e desestruturação (records.dart)', lang: 'dart', code: R`({int min, int max}) limites(List<int> xs) =>
    (min: xs.reduce((a, b) => a < b ? a : b), max: xs.reduce((a, b) => a > b ? a : b));
final (:min, :max) = limites([4, 9, 2]);        // 2..9
var (a, b) = (1, 2); (a, b) = (b, a);           // troca`, notes: [{ l: 3, t: 'Pattern de record nomeado.' }] },
    { title: 'if-case valida e extrai', lang: 'dart', code: R`final json = {'nome': 'Ana', 'idade': 30, 'tags': ['a', 'b']};
if (json case {'nome': String nome, 'idade': int idade, 'tags': [var primeira, ...]}) {
  print('$nome, $idade, $primeira');                 // Ana, 30, a
}`, notes: [{ l: 2, t: 'Forma e tipos checados de uma vez.' }] }
  ],
  bestPractices: ['Use records nomeados para retornos múltiplos legíveis.', 'Prefira switch expressions a cadeias de if/else por tipo.', 'Ordene os casos do mais específico ao mais geral.', 'Valide dados dinâmicos com patterns e erros claros.', 'Combine patterns com sealed para exaustividade.', 'Extraia patterns complexos para funções com nome.', 'Use classes quando houver comportamento.'],
  mistakes: ['Esperar acessadores nos campos de records posicionais.', 'Casos genéricos antes dos específicos.', 'Esquecer o curinga em switch sobre Object?.', 'Patterns tão aninhados que ninguém lê.', 'Usar records como substitutos de classes de domínio.', 'Usar if-case sem tratar o ramo de falha.', 'Ignorar guardas redundantes.'],
  market: R`**Patterns e records marcam o "Dart moderno" (3.0+);** **dominar switch expressions e validação com if-case** **é esperado em bases Flutter atuais.**`,
  summary: R`Records são agregados imutáveis posicionais ou nomeados com igualdade estrutural ((1,'a') == (1,'a')); campos posicionais não ganham nome de acesso (erro real "The getter 'min' isn't defined for the type '(int, int)'"). Patterns descrevem a forma de valores (constante, variável, lista, mapa, record, objeto, lógicos) e funcionam em declarações, atribuições (troca sem temporária), switch, if-case e laços. Um switch expression classificou null, negativos, strings, listas, mapas e pares, com guardas when e curinga; if-case validou um JSON e extraiu campos; padrões de objeto calcularam áreas [3.14, 6.00, 4.00]. Patterns lógicos avançados e relacionais não foram executados.`,
  refs: [REF.dartRecords, REF.dartPatterns, REF.dartTour],
  cards: [
    { q: 'Como acessar campos de um record?', a: 'Posicionais por $1, $2...; nomeados por nome (r.x). Rótulos em record posicional não criam acessadores.' },
    { q: 'O que é igualdade estrutural em records?', a: 'Records com os mesmos valores são == e têm o mesmo hashCode: (1,"a") == (1,"a").' },
    { q: 'Para que serve if-case?', a: 'Testar a forma de um valor e extrair variáveis em um passo, útil para validar JSON.' },
    { q: 'Por que switch sobre Object? exige o _?', a: 'Não é um tipo fechado: sem curinga o compilador não consegue provar a exaustividade.' }
  ]
},
{
  id: 'dt-09', moduleId: 'm3', order: 9, minutes: 70, tags: ['sealed', 'exaustividade', 'class modifiers', 'Result', 'ADT', 'modelagem de estados'],
  title: 'Sealed classes: hierarquias fechadas, switch exaustivo verificado pelo compilador e modelagem de estados e erros',
  objectives: ['Declarar uma hierarquia sealed e usá-la em switch exaustivo', 'Entender o erro real do compilador quando falta um caso', 'Modelar estados de UI e resultados (Result/Either) como tipos selados', 'Combinar sealed com records, patterns e classes final'],
  intro: R`**Uma §sealed class§ declara que todos os subtipos diretos estão no mesmo arquivo: o compilador conhece todos os casos possíveis.** **Resultado prático medido pelo analisador: um §switch§ sobre §Forma§ sem o caso §Triangulo§ foi reprovado com "The type 'Forma' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'Triangulo()'". Adicionar uma subclasse nova quebra a compilação de todos os §switch§ incompletos: o compilador lista o que falta.**`,
  theory: R`### sealed e exaustividade
**§sealed class Forma {}§ com §final class Circulo extends Forma§, §Retangulo§, §Quadrado§ no mesmo arquivo: a hierarquia é *fechada*.** **A classe selada é implicitamente abstrata e seu conjunto de subtipos diretos é finito e conhecido; um §switch§ (expressão ou instrução) sobre ela dispensa o caso padrão (§_§) desde que cubra todos os subtipos.**
**Executado (§dart analyze§ sobre §erros/sealed.dart§, com o caso §Triangulo§ ausente):** **"error - ... The type 'Forma' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'Triangulo()'. Try adding a wildcard pattern or cases that match 'Triangulo()'."** **O mesmo código com os três subtipos de §records.dart§ compila e §area§ devolve §[3.14, 6.00, 4.00]§.** **Vantagem: ao ADICIONAR um subtipo, o compilador aponta todos os §switch§ que precisam tratá-lo (sem §_§ escondendo casos).** **Armadilha: um §_§ final anula essa proteção: use-o só quando quiser realmente um tratamento padrão.**

### Modificadores e sealed
**§sealed§ implica §abstract§ e restringe herança à biblioteca.** **Subtipos podem ser §final§ (não estendíveis), §base§, §interface§ ou §sealed§ (hierarquias aninhadas).** **Não confunda: §sealed§ fecha o conjunto de SUBTIPOS; §final§ impede que a própria classe seja estendida/implementada fora da biblioteca.** **Enums e §bool§ também são exaustivos; records e tipos selados combinados têm exaustividade composta (o compilador checa combinações).**

### Modelando estados de UI
**Em vez de flags soltas (§isLoading§, §hasError§, §data§), modele os estados possíveis:**
§§§
sealed class ListaEstado {}
final class Carregando extends ListaEstado {}
final class Sucesso extends ListaEstado { Sucesso(this.itens); final List<Item> itens; }
final class Falha extends ListaEstado { Falha(this.erro); final String erro; }
Widget construir(ListaEstado e) => switch (e) { Carregando() => spinner, Sucesso(:final itens) => lista(itens), Falha(:final erro) => mensagem(erro) };
§§§
**Estados impossíveis (carregando E com erro) deixam de ser representáveis.** **É a base de Bloc/Cubit e Riverpod (aulas de estado do Flutter).**

### Resultados tipados em vez de exceções
**O pacote do laboratório (§lib/lab_dart.dart§) define:** **§sealed class Conversao§ com §final class Ok(int valor)§ e §final class Falha(String motivo)§, e §Conversao converter(String? texto)§ que NÃO lança.** **Os testes verificaram (§dart test§, 6 testes passaram): §converter(' 42 ')§ → §Ok(42)§; §converter('x')§ → §Falha§ ("não numérico: \"x\""); §converter(null)§ → §Falha('nulo')§.** **Benefícios sobre exceções para erros ESPERADOS: o tipo de retorno documenta a falha; o chamador é forçado a tratá-la (switch exaustivo); não há exceções "escondidas".** **Use exceções para o inesperado (bugs, falhas de infraestrutura).** **Em apps, o padrão §Result<T>§ (§Ok§/§Err§) é comum; pacotes como §fpdart§ oferecem §Either§ (não executado).**

### Sealed + records + patterns
**Padrões de objeto extraem propriedades (§Sucesso(:final itens)§); guardas refinam (§Falha(:final erro) when erro.isEmpty§); records transportam dados nos casos.** **Exaustividade vale para combinações: §switch ((a, b)) { (Ok(), Ok()) => ..., (Falha(), _) => ..., (_, Falha()) => ... }§.**

### Boas práticas
- **Use sealed para estados, eventos, comandos e resultados.**
- **Evite o curinga em switches sobre sealed para manter a verificação.**
- **Subclasses §final§ com campos imutáveis.**
- **Prefira Result a exceções para falhas de negócio esperadas; use exceções para o excepcional.**
- **Nomeie estados pelo que representam, não por flags.**
- **Mantenha a hierarquia pequena e coesa; sealed não atravessa pacotes.**

### Executado e não executado
**Executado:** **erro de exaustividade do analisador, switch exaustivo sobre sealed, Result com sealed (Ok/Falha) e testes.** **Não executado:** **hierarquias sealed aninhadas complexas, Either de pacotes, geração de código (freezed unions), integração com Bloc.**`,
  concepts: [
    { term: 'Sealed class', def: 'Classe abstrata cujos subtipos diretos são todos conhecidos do compilador, permitindo exaustividade.' },
    { term: 'Exaustividade', def: 'Garantia de que um switch trata todos os casos possíveis de um tipo fechado.' },
    { term: 'Tipo de dados algébrico', def: 'Modelo de dados por soma (alternativas) e produto (campos), como as hierarquias seladas.' },
    { term: 'Result', def: 'Tipo que representa sucesso ou falha esperada sem lançar exceção.' },
    { term: 'Estado impossível', def: 'Combinação de valores que não deveria existir e que o modelo de tipos evita representar.' },
    { term: 'Caso padrão (_)', def: 'Pattern curinga que cobre o que sobrou e desliga a verificação de exaustividade.' },
    { term: 'final class', def: 'Classe que não pode ser estendida nem implementada fora de sua biblioteca.' },
    { term: 'Either', def: 'Tipo que contém um valor de uma de duas alternativas, comumente erro ou sucesso.' }
  ],
  examples: R`**Analogia:** **o cardápio fechado do restaurante.** **Se o cardápio tem exatamente três pratos, o garçom precisa saber preparar os três; quando o chef inclui um quarto, o sistema avisa todo mundo que falta aprender. Um prato "qualquer coisa" (o curinga) esconde a novidade e o cliente pode receber o prato errado.**

**Exemplo concreto (executado):** **analisador: "The type 'Forma' isn't exhaustively matched ... doesn't match the pattern 'Triangulo()'"; converter("x") → Falha("não numérico"); seis testes passaram.**`,
  code: [
    { title: 'Result selado (lib/lab_dart.dart)', lang: 'dart', code: R`sealed class Conversao { const Conversao(); }
final class Ok extends Conversao { const Ok(this.valor); final int valor; }
final class Falha extends Conversao { const Falha(this.motivo); final String motivo; }
Conversao converter(String? texto) {
  if (texto == null) return const Falha('nulo');
  final n = int.tryParse(texto.trim());
  return n == null ? Falha('não numérico: "DOLAR{texto}"') : Ok(n);
}`, notes: [{ l: 4, t: 'Nenhuma exceção: o tipo diz que pode falhar.' }] },
    { title: 'switch exaustivo sobre o resultado', lang: 'dart', code: R`String mostrar(Conversao c) => switch (c) {
  Ok(:final valor) => 'ok DOLAR{valor}',
  Falha(:final motivo) => 'falhou: DOLAR{motivo}',
};   // sem _: um novo subtipo quebra a compilação aqui`, notes: [{ l: 4, t: 'O compilador lista o que falta.' }] }
  ],
  bestPractices: ['Modele estados e resultados com sealed em vez de flags.', 'Não use o curinga em switches sobre sealed.', 'Subclasses final com campos imutáveis.', 'Use Result para erros esperados e exceções para o inesperado.', 'Mantenha hierarquias pequenas e documentadas.', 'Teste os ramos de falha.', 'Combine com patterns de objeto para extrair dados.'],
  mistakes: ['Colocar um _ final em switch sobre sealed.', 'Estados modelados com booleanos independentes.', 'Lançar exceções para erros de validação rotineiros.', 'Tentar estender uma sealed em outro arquivo.', 'Hierarquias grandes e sem coesão.', 'Subclasses mutáveis.', 'Tratar Falha sem informação útil.'],
  market: R`**Sealed + patterns é o modelo de estados do Flutter moderno (Bloc, Riverpod);** **explicar como o compilador garante o tratamento de todos os estados** **é diferencial em code review e entrevistas.**`,
  summary: R`Uma sealed class fecha o conjunto de subtipos e habilita switch exaustivo: sem o caso Triangulo, o analisador reprovou com "isn't exhaustively matched ... pattern 'Triangulo()'"; com todos, as áreas saíram [3.14, 6.00, 4.00]. Sealed modela estados de UI (Carregando, Sucesso, Falha) sem estados impossíveis e resultados tipados: converter() devolve Ok ou Falha sem lançar exceções e seis testes dart test passaram. Evite o curinga final, prefira Result a exceções para erros esperados e use subclasses final imutáveis. Either de pacotes e freezed não foram executados.`,
  refs: [REF.dartClassMods, REF.dartPatterns, REF.dartTest, REF.dartTour],
  cards: [
    { q: 'O que o compilador garante com sealed?', a: 'Que um switch sobre a hierarquia trate todos os subtipos; faltando um, é erro.' },
    { q: 'Por que evitar o curinga em switch sobre sealed?', a: 'Ele esconde novos subtipos e desliga a verificação de exaustividade.' },
    { q: 'Quando preferir Result a exceções?', a: 'Para falhas esperadas de negócio; exceções ficam para o inesperado.' },
    { q: 'Qual a diferença entre sealed e final?', a: 'sealed fecha o conjunto de subtipos; final impede estender/implementar a própria classe fora da biblioteca.' }
  ]
},
{
  id: 'dt-10', moduleId: 'm3', order: 10, minutes: 85, tags: ['boas práticas', 'Effective Dart', 'lints', 'testes', 'pub.dev', 'publicação', 'versionamento semântico', 'AOT'],
  title: 'Boas práticas e publicação de pacotes: lints, testes, estrutura, validação do pub e compilação, executados',
  objectives: ['Aplicar o Effective Dart e configurar lints, formatador e análise no projeto', 'Escrever testes com package:test e usar a análise estática como porta de qualidade', 'Preparar um pacote para publicação (pubspec, README, CHANGELOG, LICENSE, versionamento semântico) e validar com dart pub publish --dry-run', 'Escolher entre JIT, AOT e JavaScript e interpretar tamanhos e tempos'],
  intro: R`**Um pacote Dart bem-feito tem estrutura previsível, análise estática limpa, testes e metadados completos.** **Executado: §dart pub publish --dry-run§ REPROVOU o pacote do laboratório por falta de LICENSE ("You must have a LICENSE file in the root directory") e pediu README e CHANGELOG; o analisador acusou 10 problemas nos exemplos; seis testes passaram; e o mesmo programa gerou um executável AOT de 6,56 MB ou 5.346 bytes de JavaScript. Nada foi publicado: foi simulação.**`,
  theory: R`### Effective Dart: o guia de estilo e design
**O *Effective Dart* organiza recomendações em estilo (nomes: §UpperCamelCase§ para tipos, §lowerCamelCase§ para membros, §snake_case§ para arquivos e pacotes), documentação (§///§ comentários de documentação com primeira frase de resumo), uso (prefira §final§, coleções literais, §=>§ para expressões únicas, evite §!§ desnecessário) e design de API (nomes claros, parâmetros nomeados, evite parâmetros booleanos posicionais, não exponha estado mutável).** **O pacote §lints§ (e §flutter_lints§ no Flutter) codifica o essencial; ative-o em §analysis_options.yaml§ com §include: package:lints/recommended.yaml§.**

### Análise e formatação
**§dart analyze§ roda o analisador (erros, avisos, informações); §dart format .§ padroniza o código; §dart fix --apply§ aplica correções automáticas.** **No laboratório o analisador acusou, no pacote de exemplos: 3 erros PROPOSITAIS (§erros/nulo.dart§ e §erros/sealed.dart§), 5 avisos (por exemplo "Two elements in a set literal shouldn't be equal", "The value of the local variable 'bufferMax' isn't used", "Unnecessary cast") e 2 informações (§curly_braces_in_flow_control_structures§): total de 10.** **§dart format --set-exit-if-changed§ falha se algo mudaria (medido: 3 arquivos de demonstração).** **Em CI: §dart pub get§, §dart format --output=none --set-exit-if-changed .§, §dart analyze --fatal-infos§, §dart test§.**

### Testes
**§package:test§ (§dart test§):** §group§, §test§, §expect(atual, matcher)§, matchers (§equals§, §isA<T>§, §throwsArgumentError§, §contains§, §closeTo§, §emitsInOrder§), §setUp§/§tearDown§, testes assíncronos (§async§/§expectLater§).** **Medido: 6 testes do pacote (3 de §totalComDesconto§, 3 de §converter§) passaram em < 1 s.** **O Flutter acrescenta §flutter_test§ (testes de widget: aula do Flutter).** **Cobertura: §dart test --coverage§ e §package:coverage§; metas por módulo, não globais (C9.4/01: cobertura ≠ qualidade).**

### Estrutura de um pacote
**§pubspec.yaml§ (nome, descrição, versão, §environment: sdk§, dependências), §lib/§ (API pública em §lib/nome.dart§; implementação em §lib/src/§, privada por convenção), §bin/§ (executáveis), §test/§, §example/§, §README.md§, §CHANGELOG.md§, §LICENSE§, §analysis_options.yaml§.** **Medido: o pubspec do laboratório quebrou na primeira tentativa por causa de um YAML inválido (dois-pontos sem aspas em §description§): "Mapping values are not allowed here"; o pub falha com mensagem clara.**

### Versionamento semântico e dependências
**§MAJOR.MINOR.PATCH§: PATCH corrige bugs, MINOR adiciona funcionalidade compatível, MAJOR quebra compatibilidade.** **Restrições com circunflexo (§^1.4.2§ = ≥ 1.4.2 e < 2.0.0).** **§pubspec.lock§ fixa as versões resolvidas (comite em aplicações, não em bibliotecas).** **§dart pub outdated§ lista desatualizados (medido: "Found no outdated packages"); §dart pub upgrade --major-versions§ para saltos de major (com testes).** **Dependências mínimas e conhecidas; evite pacotes sem manutenção (verifique o selo de pontos do pub.dev: *pub points*, popularidade, likes, publicador verificado).**

### Publicação no pub.dev (simulação executada)
**O processo real:** **conta Google, publicador verificado (domínio), §dart pub publish§; versões são IMUTÁVEIS e só podem ser retiradas (*retract*) ou marcadas como descontinuadas (§discontinued§), nunca apagadas livremente.** **Validação executada (§--dry-run§, sem publicar):**
| Etapa | Resultado medido |
|---|---|
| **sem LICENSE, README e CHANGELOG** | **ERRO: "You must have a LICENSE file in the root directory"; avisos pedindo README.md e CHANGELOG.md** |
| **análise dentro do pub** | **os 6 problemas dos arquivos de §bin/§ aparecem como avisos (o pub roda §dart analyze§)** |
| **depois de adicionar os três arquivos** | **"Package has 1 warning" (análise); "The server may enforce additional checks"** |
| **tamanho do arquivo** | **"Total compressed archive size: 7 KB"** |
**Nada foi enviado a servidor algum; o §--dry-run§ não cria versão.** **O §repository§ do pubspec do laboratório usa um domínio inválido de propósito (§example.invalid§): o servidor real exigiria URL válida; use o repositório real.** **Segurança de cadeia de suprimentos (C7): publicação por GitHub Actions com OIDC (publicação automatizada sem tokens), 2FA, revisão de dependências.**

### JIT, AOT e JavaScript (medidos)
| Alvo | Resultado |
|---|---|
| **JIT (§dart run§), fib(38)** | **≈ 358 ms de cálculo; ≈ 615 ms de parede** |
| **AOT (§dart compile exe§), fib(38)** | **≈ 241–245 ms; compilação 1.222 ms; executável 6.564.592 bytes** |
| **hello world** | **AOT 2–10 ms x §dart run§ ≈ 270 ms; AOT 6.563.552 bytes** |
| **§dart compile js -O2§** | **hello 5.346 bytes; fib 34.551 bytes (JavaScript)** |
**JIT dá recarga a quente e depuração; AOT dá partida rápida e desempenho previsível (apps Flutter em release); JS leva o Dart ao navegador (Flutter web).** **O tamanho do executável AOT inclui o runtime.** **Também há §dart compile kernel/aot-snapshot/jit-snapshot§ e WebAssembly (§dart compile wasm§, não executado).**

### Qualidade contínua: um roteiro
1. **§analysis_options.yaml§ com lints.**
2. **Formatação e análise no CI (falhar em informações).**
3. **Testes unitários e de integração com cobertura medida onde importa.**
4. **Documentação com §///§ e exemplos em §example/§; §dart doc§ gera o site (não executado).**
5. **Versionamento semântico e CHANGELOG a cada versão.**
6. **Publicação por pipeline com 2FA/OIDC.**
7. **Observar *pub points* e dependências desatualizadas.**

### Executado e não executado
**Executado:** **dart analyze, dart format, dart test (6), compilação exe/js, pub publish --dry-run, pub outdated, YAML inválido.** **Não executado:** **publicação real, dart doc, cobertura, dart fix, wasm, publicação por OIDC, avaliação do pub.dev (pub points).**`,
  concepts: [
    { term: 'Effective Dart', def: 'Guia oficial de estilo, documentação, uso e design de APIs em Dart.' },
    { term: 'Lint', def: 'Regra de análise estática que aponta problemas de estilo ou de possível erro.' },
    { term: 'Versionamento semântico', def: 'Convenção MAJOR.MINOR.PATCH que comunica compatibilidade.' },
    { term: 'pub.dev', def: 'Repositório oficial de pacotes de Dart e Flutter.' },
    { term: 'dry-run', def: 'Execução de validação que simula a publicação sem enviar nada.' },
    { term: 'pubspec.lock', def: 'Arquivo que fixa as versões resolvidas das dependências.' },
    { term: 'Retract', def: 'Marcação de uma versão publicada como retirada, sem apagá-la.' },
    { term: 'Pub points', def: 'Pontuação do pub.dev sobre qualidade, documentação e manutenção de um pacote.' }
  ],
  examples: R`**Analogia:** **o livro que vai para a editora.** **Antes de publicar, o revisor confere a ficha catalográfica (LICENSE), o prefácio (README), o histórico de edições (CHANGELOG) e a revisão ortográfica (análise); o §--dry-run§ é a prova de impressão: mostra o que seria recusado sem imprimir nenhum exemplar. Uma vez publicada, a edição não pode ser apagada: só retirada de circulação.**

**Exemplo concreto (executado):** **pub publish --dry-run: "You must have a LICENSE file in the root directory"; dart test: 6 testes passaram; executável AOT de 6,56 MB e JavaScript de 5.346 bytes para o mesmo hello.**`,
  code: [
    { title: 'Configuração de lints e CI', lang: 'yaml', code: R`# analysis_options.yaml
include: package:lints/recommended.yaml
analyzer:
  language:
    strict-casts: true
    strict-inference: true
linter:
  rules:
    - unawaited_futures
    - prefer_final_locals`, notes: [{ l: 4, t: 'Modos estritos pegam casts e inferências perdidas.' }, { l: 8, t: 'unawaited_futures evita futures esquecidos (aula 4).' }] },
    { title: 'Validar antes de publicar (simulação)', lang: 'bash', code: R`dart pub get
dart format --output=none --set-exit-if-changed .
dart analyze --fatal-infos
dart test
dart pub publish --dry-run      # NÃO publica; só valida`, notes: [{ l: 5, t: 'Publicar de verdade é irreversível (versões são imutáveis).' }] }
  ],
  bestPractices: ['Ative lints e rode análise e formatação no CI.', 'Teste a API pública e os ramos de falha.', 'Siga o versionamento semântico e mantenha o CHANGELOG.', 'Inclua README, LICENSE, exemplo e documentação /// completa.', 'Valide com pub publish --dry-run antes de publicar.', 'Publique por pipeline com 2FA/OIDC e dependências revisadas.', 'Escolha o alvo de compilação conforme partida, desempenho e tamanho.'],
  mistakes: ['Publicar sem LICENSE, README e CHANGELOG.', 'Quebrar a API sem aumentar o MAJOR.', 'Ignorar avisos do analisador.', 'Comitar o pubspec.lock de bibliotecas.', 'Depender de pacotes abandonados.', 'Misturar API pública e implementação em lib/ sem lib/src.', 'Esperar que uma versão publicada possa ser apagada.'],
  market: R`**Publicar e manter pacotes mostra maturidade profissional e é critério em equipes de Flutter com bibliotecas internas;** **saber validar, versionar e escolher AOT ou JS** **é parte do ciclo de entrega.**`,
  summary: R`O Effective Dart e o pacote lints padronizam estilo e design; dart analyze, dart format e dart test formam o portão de qualidade (no laboratório: 10 problemas nos exemplos, três deles erros propositais, e 6 testes passando). Um pacote precisa de pubspec válido, lib, test, README, CHANGELOG e LICENSE; o dart pub publish --dry-run reprovou o pacote sem LICENSE e pediu README e CHANGELOG, sem publicar nada. Versionamento semântico e ^ controlam compatibilidade. Medido: fib(38) ≈ 358 ms em JIT e ≈ 245 ms em AOT, executável AOT de 6,56 MB, hello AOT em 2–10 ms contra ≈ 270 ms do dart run e hello em JavaScript com 5.346 bytes. Publicação real, dart doc, cobertura e wasm não foram executados.`,
  refs: [REF.effectiveDart, REF.dartPublish, REF.dartTools, REF.pubDev, REF.dartTest],
  cards: [
    { q: 'O que o pub publish --dry-run faz?', a: 'Valida o pacote sem publicar; no laboratório reprovou a falta de LICENSE e pediu README e CHANGELOG.' },
    { q: 'O que significa ^1.4.2 no pubspec?', a: '≥ 1.4.2 e < 2.0.0 (compatível pelo versionamento semântico).' },
    { q: 'Quando usar AOT em vez de JIT?', a: 'Em produção: partida rápida e desempenho previsível; o JIT serve para desenvolvimento e hot reload.' },
    { q: 'Uma versão publicada pode ser apagada?', a: 'Não: só retirada (retract) ou marcada como descontinuada; versões são imutáveis.' }
  ]
}
];
