// C10.7 — Flutter. Aulas fl-07 a fl-14.
import { REF as A } from './c107-a.mjs';
const R = String.raw;
export const REF = {
  ...A,
  riverpodTesting: { title: 'Riverpod — Testing', url: 'https://riverpod.dev/docs/essentials/testing', kind: 'doc' },
  blocTest: { title: 'bloc_test (pub.dev)', url: 'https://pub.dev/packages/bloc_test', kind: 'doc' },
  flutterNetworking: { title: 'Flutter — Fetch data from the internet', url: 'https://docs.flutter.dev/cookbook/networking/fetch-data', kind: 'guia' },
  flutterJson: { title: 'Flutter — JSON and serialization', url: 'https://docs.flutter.dev/data-and-backend/serialization/json', kind: 'guia' },
  graphql: { title: 'GraphQL — Learn', url: 'https://graphql.org/learn/', kind: 'guia' },
  httpPkg: { title: 'http (pub.dev)', url: 'https://pub.dev/packages/http', kind: 'doc' },
  flutterPersist: { title: 'Flutter — Store key-value data on disk', url: 'https://docs.flutter.dev/cookbook/persistence/key-value', kind: 'guia' },
  flutterSqlite: { title: 'Flutter — Persist data with SQLite', url: 'https://docs.flutter.dev/cookbook/persistence/sqlite', kind: 'guia' },
  drift: { title: 'Drift — Documentação', url: 'https://drift.simonbinder.eu/', kind: 'doc' },
  sqfliteFfi: { title: 'sqflite_common_ffi (pub.dev)', url: 'https://pub.dev/packages/sqflite_common_ffi', kind: 'doc' },
  firebaseFlutter: { title: 'Firebase — Add Firebase to your Flutter app', url: 'https://firebase.google.com/docs/flutter/setup', kind: 'guia' },
  firestoreFlutter: { title: 'Cloud Firestore — Flutter', url: 'https://firebase.google.com/docs/firestore/quickstart', kind: 'doc' },
  firebaseRules: { title: 'Firebase — Security Rules', url: 'https://firebase.google.com/docs/rules', kind: 'doc' },
  fakeFirestore: { title: 'fake_cloud_firestore (pub.dev)', url: 'https://pub.dev/packages/fake_cloud_firestore', kind: 'doc' },
  getIt: { title: 'get_it (pub.dev)', url: 'https://pub.dev/packages/get_it', kind: 'doc' },
  flutterTesting: { title: 'Flutter — Testing overview', url: 'https://docs.flutter.dev/testing/overview', kind: 'guia' },
  flutterWidgetTest: { title: 'Flutter — Introduction to widget testing', url: 'https://docs.flutter.dev/cookbook/testing/widget/introduction', kind: 'guia' },
  flutterIntegration: { title: 'Flutter — Integration testing', url: 'https://docs.flutter.dev/testing/integration-tests', kind: 'guia' },
  cleanArch: { title: 'Flutter — Architecture guidelines', url: 'https://docs.flutter.dev/app-architecture', kind: 'guia' }
};

export const lessonsB = [
{
  id: 'fl-07', moduleId: 'm2', order: 7, minutes: 80, tags: ['Riverpod', 'Notifier', 'ProviderScope', 'select', 'autoDispose', 'overrides', 'AsyncValue'],
  title: 'Estado com Riverpod: providers globais seguros, select, escopo e overrides para testes, medidos',
  objectives: ['Declarar providers e Notifiers e consumi-los com ConsumerWidget e ref.watch/read/listen', 'Usar select e igualdade de estado para limitar reconstruções e medir o efeito', 'Entender autoDispose, family e AsyncValue para estado assíncrono', 'Substituir providers (overrides) em testes sem alterar o código'],
  intro: R`**Riverpod é uma reescrita do Provider sem dependência do §BuildContext§: os providers são declarados globalmente (mas seu estado vive em um contêiner §ProviderScope§), são verificados em compilação e podem ser testados e substituídos.** **Medido (mesmo problema do Provider): 12 reconstruções com §ref.watch(provider)§ contra 2 com §ref.watch(provider.select((s) => s.a))§; e emitir um estado igual ao anterior não notificou ninguém.**`,
  theory: R`### Ideia central
**Em Riverpod, um *provider* é uma declaração (uma descrição de como criar e expor um valor); o valor mora no *ProviderContainer* (§ProviderScope§ na raiz do app).** **Consequências: providers podem ser lidos fora da árvore de widgets (testes, serviços), não há "provider not found" em tempo de execução, e é possível ter vários contêineres isolados (testes).**
§§§
class Estado { const Estado(this.a, this.b); final int a, b; Estado copyWith({int? a, int? b}) => Estado(a ?? this.a, b ?? this.b); /* == e hashCode */ }
class EstadoNotifier extends Notifier<Estado> {
  @override Estado build() => const Estado(0, 0);
  void incA() => state = state.copyWith(a: state.a + 1);
}
final estadoProvider = NotifierProvider<EstadoNotifier, Estado>(EstadoNotifier.new);
void main() => runApp(const ProviderScope(child: App()));
§§§
**§Notifier<T>§ guarda o estado em §state§ e os métodos o alteram (atribuir a §state§ notifica).** **Consumir: §ConsumerWidget§/§ConsumerStatefulWidget§ ou §Consumer§ recebem um §WidgetRef§: §ref.watch(provider)§ (reconstrói), §ref.read(provider)§ ou §ref.read(provider.notifier).metodo()§ (callbacks), §ref.listen(provider, (anterior, atual) { ... })§ (efeitos colaterais, como mostrar uma SnackBar).**

### Tipos de provider
| Provider | Para quê |
|---|---|
| **§Provider§** | **valor calculado/serviço imutável (derivado de outros)** |
| **§NotifierProvider§** | **estado síncrono mutável por meio de métodos** |
| **§AsyncNotifierProvider§** | **estado que começa assíncrono (carrega de rede/banco) e depois muda** |
| **§FutureProvider§ / §StreamProvider§** | **expõem um Future/Stream como §AsyncValue§** |
**(Versões recentes reorganizaram APIs legadas como §StateNotifierProvider§/§StateProvider§: prefira §Notifier§ e consulte a documentação da versão que usar.)**

### AsyncValue: carregando, dado e erro sem flags
**§AsyncValue<T>§ é um tipo selado (§AsyncData§, §AsyncLoading§, §AsyncError§) que representa o ciclo de uma operação assíncrona; na UI usa-se §valor.when(data: ..., loading: ..., error: ...)§ ou *switch* com patterns (Dart/aula 9): um único tipo substitui §isLoading§/§error§/§data§ e elimina estados impossíveis.** **(Executei apenas Notifier síncrono neste laboratório; AsyncValue e AsyncNotifier não foram executados.)**

### select e igualdade: o que reconstrói (medido)
**Mesmo problema da aula 6: estado com dois campos §a§ e §b§; 10 mudanças em §b§, 1 em §a§:**
| Consumidor | Reconstruções |
|---|---|
| **§ref.watch(estadoProvider)§** | **12** |
| **§ref.watch(estadoProvider.select((s) => s.a))§** | **2** |
**E um detalhe medido: o método §igual()§ atribuiu a §state§ um §Estado§ NOVO mas *igual* (§==§ por valor) ao anterior, e nenhum consumidor reconstruiu: o Riverpod compara o novo estado com o antigo e só notifica se for diferente (por §==§/identidade, conforme o provider/versão; por isso defina §==§ e §hashCode§ no estado imutável).** **Estado imutável + §copyWith§ evita mutações escondidas.**

### Escopo, ciclo de vida e família
- **§autoDispose§: o estado é descartado quando ninguém mais o observa (típico em telas: estado de uma busca ou de um formulário; em versões recentes, é opção por provider/gerador).**
- **§family§: provider parametrizado (§produtoProvider(id)§) com cache por parâmetro.**
- **§ref.keepAlive()§ para manter vivo; §ref.onDispose§ para cancelar recursos.**
- **Dependências entre providers: um provider faz §ref.watch(outro)§ e se recalcula automaticamente (grafo reativo).**
- **Geração de código (§riverpod_generator§, §@riverpod§) reduz boilerplate e tipagem de família; exige §build_runner§ (não executado).**

### Testes: overrides
**Em testes, crie um contêiner e substitua dependências:**
§§§
final container = ProviderContainer(overrides: [repositorioProvider.overrideWithValue(RepositorioFake())]);
addTearDown(container.dispose);
expect(container.read(estadoProvider), const Estado(0, 0));
container.read(estadoProvider.notifier).incA();
expect(container.read(estadoProvider).a, 1);
§§§
**Medido: o teste de widget leu o estado final §Estado(1, 10)§ via §ProviderScope.containerOf(...)§.** **Nos testes de widget use §ProviderScope(overrides: [...], child: ...)§.** **Isso substitui qualquer provider (inclusive de repositório e de relógio) sem tocar o código de produção: é o DI da aula 12.**

### Quando escolher Riverpod
**Vantagens: sem BuildContext, testável, composição de providers, AsyncValue, autoDispose e família.** **Custos: conceitos novos (ref, container, escopos), mudanças entre versões maiores, curva para equipes que vêm de Provider/Bloc.** **Alternativas: Provider (simples), Bloc/Cubit (eventos e transições explícitas: aula 8), signals (outra abordagem reativa).** **Escolha pela equipe, tamanho do app e disciplina de estado.**

### Boas práticas
- **Estado imutável com == e copyWith; Notifier com métodos pequenos.**
- **ref.watch no build, ref.read em callbacks, ref.listen para efeitos.**
- **select para limitar reconstruções.**
- **autoDispose para estado de tela; keepAlive para cache global.**
- **Use overrides para testes e injeção.**
- **AsyncValue para estados assíncronos.**
- **Nunca guarde ref/WidgetRef fora do ciclo de vida do widget.**

### Executado e não executado
**Executado:** **Notifier síncrono, watch x select, igualdade de estado, leitura via container no teste.** **Não executado:** **AsyncNotifier/AsyncValue, family, autoDispose, geração de código, overrides em testes reais de repositório.**`,
  concepts: [
    { term: 'ProviderScope', def: 'Widget raiz que guarda o contêiner de estado dos providers do Riverpod.' },
    { term: 'Notifier', def: 'Classe do Riverpod que guarda estado e o altera por métodos.' },
    { term: 'WidgetRef', def: 'Objeto que permite a widgets ler e observar providers.' },
    { term: 'AsyncValue', def: 'Tipo selado que representa dado, carregamento ou erro de uma operação assíncrona.' },
    { term: 'autoDispose', def: 'Opção que descarta o estado de um provider quando ninguém o observa.' },
    { term: 'family', def: 'Modificador que cria providers parametrizados com cache por parâmetro.' },
    { term: 'Override', def: 'Substituição de um provider por outro valor, usada em testes e injeção.' },
    { term: 'select', def: 'Observação de uma parte do estado que só notifica quando essa parte muda.' }
  ],
  examples: R`**Analogia:** **o banco de dados do prédio com recepção.** **O contêiner é a recepção central: qualquer porteiro (testes, serviços, widgets) pode pedir informações sem precisar subir ao andar certo (BuildContext). O ref.watch é assinar o aviso; o select é assinar só o aviso do seu apartamento; o override é trocar o morador por um ator durante o ensaio.**

**Exemplo concreto (executado):** **watch(provider): 12 reconstruções; watch(provider.select(a)): 2; um estado novo igual ao antigo não notificou; estado final Estado(1, 10).**`,
  code: [
    { title: 'Notifier e consumo (estado_test.dart)', lang: 'dart', code: R`class EstadoNotifier extends Notifier<Estado> {
  @override Estado build() => const Estado(0, 0);
  void incB() => state = state.copyWith(b: state.b + 1);
}
final estadoProvider = NotifierProvider<EstadoNotifier, Estado>(EstadoNotifier.new);

Consumer(builder: (c, ref, _) => Text('DOLAR{ref.watch(estadoProvider.select((s) => s.a))}'))   // 2 builds`, notes: [{ l: 3, t: 'Atribuir a state notifica (se mudou).' }, { l: 7, t: 'select reduz as reconstruções.' }] }
  ],
  bestPractices: ['Estado imutável com == e copyWith.', 'watch no build, read em callbacks e listen para efeitos.', 'select para observar só o necessário.', 'autoDispose para estado de tela.', 'Overrides para testes e injeção.', 'AsyncValue em vez de flags de carregamento.', 'Evite guardar ref fora do ciclo de vida.'],
  mistakes: ['Estado mutável sem == (notifica sempre).', 'ref.read no build para exibir dados.', 'ref.watch em callbacks.', 'Providers globais sem autoDispose para estado de tela.', 'Misturar versões com APIs legadas sem checar a documentação.', 'Efeitos colaterais dentro do build.', 'Esquecer o ProviderScope.'],
  market: R`**Riverpod é muito adotado em projetos Flutter novos;** **saber explicar select, overrides e AsyncValue** **é diferencial em vagas e em revisões de arquitetura.**`,
  summary: R`Riverpod declara providers globais cujo estado vive em um ProviderContainer (ProviderScope): sem BuildContext, testável e com composição. Notifier guarda estado imutável e o altera por métodos; ConsumerWidget usa ref.watch (reconstrói), ref.read (callbacks) e ref.listen (efeitos). Medido: ref.watch(provider) reconstruiu 12 vezes e ref.watch(provider.select(a)), 2; um estado novo mas igual ao anterior não notificou ninguém; o estado final foi Estado(1, 10). AsyncValue modela carregando/dado/erro; autoDispose e family controlam ciclo de vida; overrides substituem providers em testes. AsyncNotifier, family e geração de código não foram executados.`,
  refs: [REF.riverpod, REF.riverpodTesting, REF.flutterState],
  cards: [
    { q: 'Qual a diferença entre ref.watch, ref.read e ref.listen?', a: 'watch reconstrói, read lê uma vez (callbacks), listen executa efeitos colaterais a cada mudança.' },
    { q: 'Quantos builds teve o watch sem select no laboratório?', a: '12, contra 2 com select(a); estados iguais não notificaram.' },
    { q: 'Para que servem os overrides?', a: 'Substituir providers (repositórios, relógio) em testes sem mudar o código de produção.' },
    { q: 'O que é AsyncValue?', a: 'Tipo selado com dado, carregando e erro, que elimina flags independentes.' }
  ]
},
{
  id: 'fl-08', moduleId: 'm2', order: 8, minutes: 80, tags: ['Bloc', 'Cubit', 'eventos', 'estados', 'BlocBuilder', 'buildWhen', 'bloc_test', 'Equatable'],
  title: 'Estado com Bloc e Cubit: eventos, estados imutáveis, BlocBuilder/buildWhen e testes de sequência, medidos',
  objectives: ['Diferenciar Cubit (métodos) e Bloc (eventos) e modelar estados imutáveis e selados', 'Usar BlocProvider, BlocBuilder, BlocListener e buildWhen para controlar reconstruções', 'Testar sequências de estados com bloc_test', 'Escolher entre Cubit e Bloc'],
  intro: R`**Bloc (Business Logic Component) separa a lógica da UI em fluxos de estados: a UI emite eventos (ou chama métodos) e observa estados.** **Medido: um §BlocBuilder§ sem filtro reconstruiu 12 vezes e um com §buildWhen: (p, c) => p.a != c.a§, 2 vezes; um §emit§ de estado igual foi ignorado; e §blocTest§ verificou a sequência §[Estado(1,0), Estado(1,1), Estado(2,1)]§ e o Bloc de eventos §[2, 5]§ sem nenhum widget.**`,
  theory: R`### Cubit e Bloc
- **§Cubit<S>§: classe com estado §S§ e MÉTODOS que chamam §emit(novoEstado)§ — o mais simples: §class EstadoCubit extends Cubit<Estado> { void incA() => emit(state.copyWith(a: state.a + 1)); }§.**
- **§Bloc<E, S>§: recebe EVENTOS (§add(Evento)§) e os trata em §on<Evento>((evento, emit) { ... })§ — traz rastreabilidade (cada transição tem um evento), *transformers* (descartar, serializar, *debounce*) e um log de eventos.**
**Ambos expõem um §Stream<S>§ de estados (Dart/aula 5): assinar com §listen§ ou usar os widgets.** **Medido: §emit§ do mesmo estado (§==§ por valor) NÃO gera nova notificação: o Bloc descarta estados iguais ao atual.**

### Estados: imutáveis, com igualdade e selados
**Os estados devem ser imutáveis e ter §==§/§hashCode§ por valor (manual, §Equatable§ ou §freezed§): sem isso, cada §emit§ parece uma mudança e reconstrói a UI.** **Para telas, modele estados mutuamente exclusivos com §sealed§ (Dart/aula 9): §Inicial§, §Carregando§, §Sucesso(dados)§, §Falha(erro)§: o §switch§ na UI é exaustivo.** **O laboratório da arquitetura (aula 13) usa §PedidoEstado§ selado (§Inicial§, §Salvando§, §Criado§, §Erro§) e a sequência medida foi §[Salvando, Criado(R$ 5.00)]§.**

### Widgets do flutter_bloc (medido)
- **§BlocProvider(create: (_) => Cubit())§ cria e DESCARTA (fecha o stream) o cubit; §BlocProvider.value§ não fecha.** **§context.read<Cubit>()§ (callbacks) e §context.watch<Cubit>()§ (build).**
- **§BlocBuilder<Cubit, Estado>(buildWhen: ..., builder: ...)§ reconstrói a cada novo estado; §buildWhen(anterior, atual)§ filtra.** **Medido (1 inicial + 10 mudanças de §b§ + 1 de §a§ = 12): sem filtro **12 builds**; com §buildWhen: (p, c) => p.a != c.a§ **2 builds**.**
- **§BlocListener§: efeitos colaterais (navegar, mostrar SnackBar) — não reconstrói a UI; §BlocConsumer§ combina os dois.** **§BlocSelector§: seleciona uma parte do estado (como §select§).** **§MultiBlocProvider§ agrupa.**

### Testes com bloc_test (medido)
§§§
blocTest<EstadoCubit, Estado>('sequência', build: () => EstadoCubit(), act: (c) { c..incA()..incB()..igual()..incA(); },
  expect: () => [const Estado(1, 0), const Estado(1, 1), const Estado(2, 1)]);
§§§
**O estado do §igual()§ (igual ao anterior) não aparece na sequência esperada: confirmado.** **Bloc de eventos: §add(Somar(2))§ e §add(Somar(3))§ produziram §[2, 5]§ em ordem.** **O teste NÃO usa widgets: roda em milissegundos, determinístico (os estados assíncronos passam pelo stream).** **Dependências injetadas por construtor (fakes de repositório: aula 13) tornam o teste isolado.** **§whenListen§, §MockBloc§ (com §mocktail§) permitem testar widgets sem a lógica real.**

### Bloc: processamento de eventos
**Por padrão os handlers de eventos rodam de forma *concorrente*; use *transformers* do pacote §bloc_concurrency§ (§sequential()§, §droppable()§, §restartable()§) para controlar: digitar em um campo de busca → §restartable()§ cancela a busca anterior; botão de enviar → §droppable()§ ignora toques repetidos.** **Esses pacotes não foram executados aqui.** **Erros: §addError§ e §onError§; capture exceções no handler e emita um estado de falha em vez de deixar o Bloc quebrar.**

### Cubit ou Bloc?
**Cubit: mais simples, ideal para a maioria dos casos (formulário, contador, carregamento).** **Bloc: quando a rastreabilidade dos eventos, *transformers* (debounce/restartable) ou regras de transição pesam.** **Pode começar com Cubit e migrar para Bloc.** **Comparação com Riverpod: Bloc é mais prescritivo (separação em arquivos de evento/estado), com forte convenção em equipes grandes; Riverpod é mais flexível.**

### Boas práticas
- **Estados imutáveis e comparáveis; selados para telas.**
- **Uma responsabilidade por bloc; lógica de negócio nos casos de uso, não no widget.**
- **buildWhen/BlocSelector para limitar reconstruções.**
- **BlocListener para efeitos; BlocBuilder só para desenhar.**
- **Injete dependências por construtor e teste com bloc_test.**
- **Feche os blocs (BlocProvider faz).**

### Executado e não executado
**Executado:** **Cubit, Bloc de eventos, BlocBuilder x buildWhen, igualdade de estados, blocTest.** **Não executado:** **BlocListener/BlocConsumer, bloc_concurrency, MockBloc, hydrated_bloc, observadores globais (BlocObserver).**`,
  concepts: [
    { term: 'Cubit', def: 'Variante simples do Bloc em que métodos emitem estados diretamente.' },
    { term: 'Bloc', def: 'Componente que transforma eventos em estados por meio de handlers.' },
    { term: 'Evento', def: 'Objeto que descreve algo ocorrido e que o Bloc processa.' },
    { term: 'BlocBuilder', def: 'Widget que reconstrói a interface a cada novo estado do bloc.' },
    { term: 'buildWhen', def: 'Condição que decide se um novo estado deve reconstruir o BlocBuilder.' },
    { term: 'BlocListener', def: 'Widget que executa efeitos colaterais em resposta a estados sem reconstruir a UI.' },
    { term: 'bloc_test', def: 'Pacote para testar a sequência de estados emitida por um bloc.' },
    { term: 'Transformer de eventos', def: 'Função que controla a concorrência do processamento de eventos, como restartable.' }
  ],
  examples: R`**Analogia:** **o balcão de pedidos da lanchonete.** **Você faz um pedido (evento) no caixa; o fluxo interno o processa e a tela do salão mostra "preparando" e depois "pronto" (estados). O cubit é o atendente que anota direto; o bloc, o sistema com comanda numerada. Um aviso repetido ("o mesmo pedido, de novo") é descartado, e o painel só acende para o que interessa (buildWhen).**

**Exemplo concreto (executado):** **BlocBuilder sem filtro: 12 builds; com buildWhen: 2; blocTest: [Estado(1,0), Estado(1,1), Estado(2,1)]; Bloc de eventos: [2, 5]; emit de estado igual ignorado.**`,
  code: [
    { title: 'Cubit e teste de sequência (estado_test.dart)', lang: 'dart', code: R`class EstadoCubit extends Cubit<Estado> {
  EstadoCubit() : super(const Estado(0, 0));
  void incA() => emit(state.copyWith(a: state.a + 1));
}
blocTest<EstadoCubit, Estado>('sequência', build: () => EstadoCubit(),
    act: (c) { c..incA()..incB()..igual()..incA(); },
    expect: () => [const Estado(1, 0), const Estado(1, 1), const Estado(2, 1)]);`, notes: [{ l: 3, t: 'emit de estado igual é ignorado.' }, { l: 7, t: 'O estado do igual() não aparece.' }] },
    { title: 'buildWhen limita reconstruções', lang: 'dart', code: R`BlocBuilder<EstadoCubit, Estado>(
  buildWhen: (p, c) => p.a != c.a,
  builder: (context, s) => Text('fDOLAR{s.a}'),     // 2 builds em 12 estados
)`, notes: [{ l: 2, t: 'Só reconstrói quando a muda.' }] }
  ],
  bestPractices: ['Estados imutáveis com igualdade por valor; selados em telas.', 'Cubit por padrão; Bloc quando eventos e transformers agregam.', 'buildWhen ou BlocSelector para limitar reconstruções.', 'BlocListener para efeitos colaterais.', 'Dependências por construtor e testes com bloc_test.', 'Use transformers para busca (restartable) e envio (droppable).', 'Capture exceções e emita estados de falha.'],
  mistakes: ['Estados mutáveis ou sem ==.', 'Lógica de negócio em widgets.', 'Efeitos colaterais dentro do builder.', 'Esquecer de fechar blocs criados manualmente.', 'Um bloc gigante para o app todo.', 'Eventos concorrentes sem controle.', 'Testar só pela UI.'],
  market: R`**Bloc é o padrão de muitas empresas com times grandes de Flutter;** **saber testar sequências e controlar reconstruções** **é cobrado em revisões.**`,
  summary: R`Cubit tem métodos que emitem estados e Bloc processa eventos em handlers (com transformers como restartable e droppable para controlar a concorrência). Estados são imutáveis, comparáveis e, nas telas, selados; emitir um estado igual ao atual é ignorado. No laboratório, BlocBuilder sem filtro reconstruiu 12 vezes e com buildWhen (a mudou), 2; blocTest verificou a sequência [Estado(1,0), Estado(1,1), Estado(2,1)] e o Bloc de eventos produziu [2, 5] sem widgets. BlocProvider cria e fecha os blocs; BlocListener faz efeitos. BlocListener, bloc_concurrency, MockBloc e hydrated_bloc não foram executados.`,
  refs: [REF.bloc, REF.blocTest, REF.flutterState],
  cards: [
    { q: 'Qual a diferença entre Cubit e Bloc?', a: 'Cubit emite estados por métodos; Bloc recebe eventos e os trata em handlers com transformers.' },
    { q: 'O que o buildWhen fez no laboratório?', a: 'Reduziu os builds de 12 para 2 ao reconstruir só quando a mudou.' },
    { q: 'Por que os estados precisam de ==?', a: 'Para o Bloc ignorar estados iguais e a UI não reconstruir sem necessidade.' },
    { q: 'Qual transformer para uma busca digitada?', a: 'restartable(), que cancela a busca anterior.' }
  ]
},
{
  id: 'fl-09', moduleId: 'm2', order: 9, minutes: 90, tags: ['REST', 'GraphQL', 'http', 'JSON', 'erros', 'retentativa', 'timeout', 'isolate'],
  title: 'Consumo de APIs REST e GraphQL: resultados tipados, erros, retentativas, prazos e JSON grande, executados',
  objectives: ['Consumir APIs REST com o pacote http, validando status e formato com patterns', 'Modelar sucesso e falha com tipos selados e tratar timeout, offline e 5xx com retentativa', 'Entender GraphQL (resposta 200 com errors) e quando decodificar JSON em outro isolate', 'Organizar o acesso à rede em repositórios testáveis'],
  intro: R`**A rede falha de muitas formas: a resposta pode vir 404, 503, lenta, malformada ou com HTTP 200 e erro dentro do corpo.** **Executado contra um servidor HTTP real local: §/produtos§ → §[a, b]§; §/invalido§ → "item inválido (1 de 2)"; §/nada§ → "HTTP 404"; §/lento§ (prazo 100 ms) → "timeout"; servidor desligado → "sem conexão"; um §/instavel§ (503, 503, 200) foi recuperado com retentativa em 3 chamadas; e uma consulta GraphQL voltou com status 200 mas com §errors§.**`,
  theory: R`### O básico com http
§§§
final r = await client.get(Uri.parse('https://api.exemplo.com/produtos')).timeout(const Duration(seconds: 5));
if (r.statusCode != 200) return Falha('HTTP DOLAR{r.statusCode}');
final j = jsonDecode(r.body);
§§§
**O pacote §http§ (do time do Dart) cobre GET/POST/PUT/DELETE, cabeçalhos, corpo e streams; §dio§ acrescenta interceptores, cancelamento, FormData e downloads com progresso (recomendado em apps maiores); §chopper§/§retrofit§ geram clientes tipados.** **Em produção: HTTPS, prazos (§timeout§), cabeçalhos de autenticação e *User-Agent*, cache e idempotência (C10.1/05, C4).**

### Resultados tipados em vez de exceções
**O laboratório define §sealed class Resultado<T>§ com §Ok§ e §Falha§ (Dart/aula 9) e a função §listar§ que devolve o resultado, nunca lança:**
| Cenário (servidor local real) | Resultado medido |
|---|---|
| **200 com lista válida** | **§Ok([a, b])§** |
| **200 com um item malformado** | **§Falha('item inválido (1 de 2)')§** |
| **404** | **§Falha('HTTP 404')§** |
| **resposta mais lenta que o prazo (300 ms x 100 ms)** | **§Falha('timeout')§** |
| **servidor desligado** | **§Falha('sem conexão: _ClientSocketException')§** |
**A UI trata cada caso com um §switch§ exaustivo; o repositório converte exceções de transporte em falhas tipadas (e distingue falhas retentáveis de definitivas).**

### Validar o formato com patterns
**§Produto.tente(Object? j) => switch (j) { {'id': int id, 'nome': String n, 'preco': int p} => Produto(...), _ => null }§ valida tipos e chaves em um passo (Dart/aula 8) sem casts que lançam.** **Para modelos grandes: §json_serializable§/§freezed§ (geração de código com build_runner: não executado) ou escrita manual com patterns.** **Dinheiro em inteiros (centavos).** **Nunca confie em campos opcionais: trate ausência explicitamente.**

### Retentativas e backoff (medido)
**O endpoint §/instavel§ responde 503 nas duas primeiras chamadas e 200 na terceira.** **A função §comRetentativa§ tenta até 3 vezes com espera crescente (10 ms, 20 ms) e só repete falhas retentáveis (5xx e timeout): resultado ok em **3 chamadas**; já o 404 NÃO foi retentado (**1 chamada**).** **Regras (C10.1/05): erros 4xx (exceto 408/429) não se retentam; use backoff exponencial com jitter; respeite §Retry-After§; operações não idempotentes (POST de pagamento) exigem chave de idempotência.**

### GraphQL: o 200 que carrega erros
**GraphQL usa normalmente um único endpoint POST com §{ query, variables }§ e devolve §{ data, errors }§.** **Medido: a consulta a um produto inexistente voltou com status HTTP **200**, §data = {produto: null}§ e §errors = 1§ ("Produto não encontrado"): olhar só o status mascararia a falha.** **Sempre verifique §errors§ (e trate sucesso parcial: §data§ e §errors§ juntos).** **Vantagens: o cliente pede só os campos que precisa, uma ida e volta para vários recursos, tipagem do esquema; custos: complexidade de cache (chaves normalizadas), consultas caras no servidor (limites de profundidade/custo), upload e N+1 no servidor.** **Pacotes: §graphql_flutter§, §ferry§ (não executados).**

### JSON grande e isolates (medido)
**Decodificar um JSON de **5,0 MB com 100.000 itens**: §jsonDecode§ no isolate principal levou **151 ms**; em §Isolate.run§ levou **112 ms** (incluindo criar o isolate, copiar a string e devolver o resultado).** **Ambos excedem em muito um quadro (≈ 16 ms): na UI, o parsing de cargas grandes bloqueia (Dart/aula 7); mover para outro isolate (§compute§/§Isolate.run§) mantém a interface fluida.** **Aviso: a medição é de um teste (JIT, sem aquecimento, uma execução; o principal paga o aquecimento do JIT): não generalize os valores; generalize a regra (carga grande → isolate).** **Alternativas: paginação, formatos mais compactos, compressão (gzip), *streaming* de JSON.**

### Arquitetura do acesso à rede
**Fonte de dados remota (§http§) → repositório (converte DTO em entidade, aplica cache/retentativa, devolve §Resultado§) → caso de uso → estado (Bloc/Riverpod: aulas 7–8) → UI.** **Nunca chame §http§ dentro de widgets.** **Injete o cliente (§http.Client§) para testar com §MockClient§ ou servidores locais (como no laboratório).** **Autenticação: tokens no armazenamento seguro, renovação por interceptor, logout em 401 (C4/C7).** **Cache: ETag/If-None-Match, cache em memória e em banco local (offline-first: C10.1/05).** **Cancelamento: o Dart não cancela Futures; §dio§ oferece §CancelToken§; ignore resultados obsoletos (corrida de buscas).**

### Testando
**Servidor HTTP local em testes (como feito), §MockClient§ do pacote §http/testing.dart§, ou fakes do repositório; cubra os caminhos de falha (404, 5xx, timeout, formato inválido) e a retentativa.** **No Flutter, testes de widget bloqueiam a rede real por padrão (respondem 400): use mocks em testes de widget e testes planos (sem binding) para falar com servidores locais.**

### Boas práticas
- **Resultados tipados (sealed) e switch exaustivo na UI.**
- **Valide o formato com patterns/DTOs; nunca confie no servidor.**
- **Prazos, retentativas com backoff e idempotência.**
- **Para GraphQL, verifique errors além do status.**
- **JSON grande em isolate; considere paginação.**
- **Repositório injetável e testado com servidores/mocks.**
- **Tokens em armazenamento seguro; HTTPS sempre.**

### Executado e não executado
**Executado:** **servidor local real com 6 cenários, retentativa, GraphQL (200 + errors), JSON de 5 MB.** **Não executado:** **dio, interceptores, json_serializable/freezed, graphql_flutter, cache/ETag, upload, TLS e certificado, redes móveis reais.**`,
  concepts: [
    { term: 'Resultado selado', def: 'Tipo com variantes de sucesso e falha usado no lugar de exceções para erros esperados.' },
    { term: 'Timeout', def: 'Prazo máximo de espera por uma resposta.' },
    { term: 'Retentativa', def: 'Nova tentativa de uma operação que falhou, com espera entre elas.' },
    { term: 'GraphQL', def: 'Linguagem de consulta de APIs em que o cliente especifica os campos desejados.' },
    { term: 'DTO', def: 'Objeto que representa o formato dos dados trafegados com a API.' },
    { term: 'Repositório', def: 'Camada que esconde as fontes de dados e expõe operações do domínio.' },
    { term: 'dio', def: 'Cliente HTTP para Dart com interceptores, cancelamento e mais recursos.' },
    { term: 'Idempotência', def: 'Propriedade de uma operação que pode ser repetida sem efeitos duplicados.' }
  ],
  examples: R`**Analogia:** **o entregador com a lista de endereços.** **Pode encontrar o endereço certo (200), a rua errada (404), o portão trancado (503: tentar de novo mais tarde), esperar demais e desistir (timeout) ou receber uma caixa com o produto errado dentro (corpo malformado). Em GraphQL, a caixa pode chegar com o recibo "entregue" (200) e um bilhete dentro dizendo "faltou um item" (errors).**

**Exemplo concreto (executado):** **503, 503, 200 → ok em 3 chamadas; 404 → 1 chamada; GraphQL: status 200 com errors=1; JSON de 5,0 MB: 151 ms no principal e 112 ms em Isolate.run.**`,
  code: [
    { title: 'Repositório que devolve Resultado (api_test.dart)', lang: 'dart', code: R`Future<Resultado<List<Produto>>> listar(http.Client c, Uri u, {Duration prazo = const Duration(seconds: 2)}) async {
  try {
    final r = await c.get(u).timeout(prazo);
    if (r.statusCode != 200) return Falha('HTTP DOLAR{r.statusCode}');
    final j = jsonDecode(r.body);
    if (j is! List) return const Falha('formato inesperado');
    final itens = j.map(Produto.tente).toList();
    return itens.contains(null) ? Falha('item inválido') : Ok(itens.cast<Produto>());
  } on TimeoutException { return const Falha('timeout'); }
  on SocketException catch (e) { return Falha('sem conexão: DOLAR{e.runtimeType}'); }
}`, notes: [{ l: 3, t: 'Prazo e status tratados.' }, { l: 8, t: 'Exceções de transporte viram falhas tipadas.' }] },
    { title: 'GraphQL: olhar errors', lang: 'dart', code: R`final j = jsonDecode(r.body) as Map;
if (j['errors'] case List erros when erros.isNotEmpty) { /* trate, mesmo com status 200 */ }`, notes: [{ l: 2, t: 'Status 200 não prova sucesso.' }] }
  ],
  bestPractices: ['Devolva resultados tipados e trate todos os casos na UI.', 'Valide formato e tipos; não confie no servidor.', 'Use prazos, retentativas com backoff e só em falhas retentáveis.', 'Em GraphQL, sempre verifique errors.', 'Decodifique JSON grande fora do isolate principal.', 'Injete o cliente e teste os caminhos de falha.', 'Guarde tokens em armazenamento seguro e use HTTPS.'],
  mistakes: ['Chamar http dentro de widgets.', 'Supor que status 200 significa sucesso (GraphQL).', 'Retentar 4xx e POSTs não idempotentes.', 'Sem timeout.', 'Casts que lançam em JSON inesperado.', 'Parsing pesado na thread da UI.', 'Ignorar respostas obsoletas em buscas.'],
  market: R`**Quase todo app Flutter consome APIs; tratar erros, retentativas e formato** **é o que diferencia um app que "funciona na demo" de um que sobrevive em redes reais.**`,
  summary: R`O acesso à rede deve devolver resultados tipados (Ok/Falha), com prazo, validação do formato por patterns e retentativas só para falhas retentáveis. Contra um servidor HTTP real local: lista válida → [a, b]; item malformado → "item inválido (1 de 2)"; 404 → "HTTP 404"; resposta lenta → timeout; servidor desligado → falha de conexão; 503, 503, 200 → recuperado em 3 chamadas, enquanto o 404 teve 1 chamada. Uma consulta GraphQL voltou com HTTP 200 e errors=1. Um JSON de 5,0 MB (100.000 itens) levou 151 ms no isolate principal e 112 ms em Isolate.run (uma execução, teste em JIT). dio, geração de código, graphql_flutter, cache e TLS não foram executados.`,
  refs: [REF.flutterNetworking, REF.flutterJson, REF.httpPkg, REF.graphql, REF.dartIsolates],
  cards: [
    { q: 'Por que não confiar só no status HTTP em GraphQL?', a: 'O servidor responde 200 com data e errors no corpo; é preciso verificar errors.' },
    { q: 'Quais falhas retentar?', a: '5xx e timeout (com backoff e jitter); 4xx como 404 não se retentam.' },
    { q: 'Por que mover jsonDecode para outro isolate?', a: 'Cargas grandes levam muito mais que um quadro (151 ms para 5 MB) e congelariam a UI.' },
    { q: 'Como organizar o acesso à rede?', a: 'Fonte remota, repositório que mapeia DTO e devolve Resultado, caso de uso e estado, tudo injetável.' }
  ]
},
{
  id: 'fl-10', moduleId: 'm2', order: 10, minutes: 85, tags: ['shared_preferences', 'SQLite', 'sqflite', 'drift', 'transações', 'migração', 'SQL injection', 'armazenamento'],
  title: 'Persistência local: shared_preferences, SQLite (sqflite/drift), transações, migrações e SQL seguro, medidos',
  objectives: ['Escolher entre chave-valor, SQLite e armazenamento seguro conforme o dado', 'Usar transações e batch e medir o custo de gravar linha a linha', 'Aplicar consultas parametrizadas e migrações de esquema', 'Conhecer o papel de drift e os limites do que foi executado'],
  intro: R`**Persistência local é o alicerce do offline-first (C10.1/05).** **Medido com SQLite via §sqflite_common_ffi§ em disco: 1.000 inserções uma a uma levaram **5.826 ms**; em uma transação, **245 ms**; em §batch§, **32 ms**. Concatenar uma entrada maliciosa na consulta devolveu **2 linhas** (todos os usuários); com parâmetro §?§, **0**; e uma migração §1→2§ manteve a linha antiga com a nova coluna.**`,
  theory: R`### O que usar para cada dado
| Dado | Solução | Observações |
|---|---|---|
| **Preferências simples (tema, idioma, flags)** | **§shared_preferences§ (chave-valor)** | **pequeno; sem consulta; assíncrono** |
| **Dados estruturados e relacionais** | **SQLite: §sqflite§, §drift§ (tipado), §sqlite3§ direto, Isar/ObjectBox/Hive (NoSQL local)** | **consulta, índices, transações, migrações** |
| **Segredos (tokens, chaves)** | **§flutter_secure_storage§ (Keychain/Keystore)** | **não use shared_preferences** |
| **Arquivos grandes (imagens, PDFs)** | **sistema de arquivos (§path_provider§)** | **guarde o caminho no banco** |
| **Cache de imagens/HTTP** | **pacotes de cache** | **com política de expiração** |

### shared_preferences (medido)
§§§
SharedPreferences.setMockInitialValues({});   // em testes
final p = await SharedPreferences.getInstance();
await p.setInt('n', 3); await p.setString('tema', 'escuro'); await p.setStringList('tags', ['a', 'b']);
§§§
**Medido: §getInt('n')§ → 3; §getString('tema')§ → "escuro"; §getStringList('tags')§ → §[a, b]§; chave ausente → §null§; ler uma chave com o tipo errado (§getString('n')§ com valor int) lança §_TypeError§.** **Só tipos primitivos e lista de strings; sem criptografia (qualquer um com acesso ao disco lê); valores pequenos. Em versões recentes existe a API assíncrona nova (§SharedPreferencesAsync§/§WithCache§).**

### SQLite: tabelas, consultas e custo de gravar (medido)
**§sqflite§ (Android/iOS) e §sqflite_common_ffi§ (desktop e testes) expõem a mesma API: §openDatabase§, §execute§, §insert§, §query§, §rawQuery§, §update§, §delete§, §transaction§, §batch§.** **Experimento (1.000 inserções, banco em disco):**
| Forma | Tempo |
|---|---|
| **§await db.insert(...)§ uma a uma** | **5.826 ms** |
| **dentro de §db.transaction(...)§ (ainda com await por linha)** | **245 ms** |
| **§db.batch()§ + §commit(noResult: true)§** | **32 ms** |
**Cada gravação isolada é uma transação com *fsync* (C10.1/05: 3.904 ms contra 5 ms no Node); no Flutter ainda há a ida e volta entre isolates (cada chamada do sqflite_common_ffi passa por um isolate de trabalho).** **Regra: agrupe gravações em transações e use §batch§ para muitas operações.** **(Valores de teste em máquina de desenvolvimento; em dispositivos o armazenamento é outro.)**

### SQL injection e consultas parametrizadas (medido)
**Entrada maliciosa §x' OR '1'='1§:**
- **§rawQuery("select nome from usuario where nome = '$entrada'")§ (concatenação) → **2 linhas** (devolveu TODOS os usuários, inclusive §root§).**
- **§rawQuery('select nome from usuario where nome = ?', [entrada])§ → **0 linhas**.**
**Sempre use parâmetros (§?§/§whereArgs§). Apps locais também sofrem (bancos compartilhados com outros dados, importação de arquivos).** **(OWASP/C7.)**

### Migrações de esquema (medido)
**O banco local vive mais que uma versão do app: §openDatabase(version: 2, onCreate: ..., onUpgrade: (db, de, para) { ... })§.** **Medido: banco criado na versão 1 com uma nota "antiga"; reaberto com §version: 2§, o §onUpgrade§ foi chamado com §1→2§, executou §alter table nota add column favorita integer not null default 0§ e a linha antiga ficou §{id: 1, texto: antiga, favorita: 0}§.** **Boas práticas: uma migração por versão, nunca editar migrações antigas, testar migrar de cada versão anterior, e planejar *downgrade* e falhas; faça backup antes de operações destrutivas.** **O drift gera código e verifica o esquema/migrações em tempo de compilação e testes.**

### drift (visão)
**Drift (antigo moor) é uma camada reativa e tipada sobre SQLite: tabelas declaradas em Dart, consultas tipadas com §select(...)..where(...)§, §watch()§ que devolve Streams que se atualizam quando as tabelas mudam, migrações verificáveis.** **Exige geração de código (§build_runner§) e, no Flutter, o pacote §sqlite3_flutter_libs§ ou equivalente.** **NÃO foi executado neste laboratório (geração de código e bibliotecas nativas); o que foi medido é o SQLite subjacente.** **Alternativas: §sqflite§ puro (manual), §sqlite_async§, Isar/ObjectBox (NoSQL), Realm.**

### Boas práticas
- **Escolha o armazenamento pelo tipo de dado; segredos só no armazenamento seguro.**
- **Transações e batch para gravações em massa.**
- **Parâmetros sempre; nunca concatene entrada em SQL.**
- **Versione o esquema e teste as migrações.**
- **Índices para consultas frequentes; EXPLAIN para diagnosticar (C3).**
- **Isole o banco atrás de um repositório e teste com banco em memória.**
- **Operações de banco longas fora da UI (o plugin já usa isolates/threads).**

### Executado e não executado
**Executado:** **shared_preferences (mock), SQLite com sqflite_common_ffi (gravação, parâmetros, migração).** **Não executado:** **sqflite nativo em Android/iOS, drift, flutter_secure_storage, Isar/ObjectBox, criptografia do banco, backup.**`,
  concepts: [
    { term: 'shared_preferences', def: 'Armazenamento chave-valor simples para preferências pequenas.' },
    { term: 'sqflite', def: 'Plugin SQLite para Flutter em Android e iOS.' },
    { term: 'Transação', def: 'Grupo de operações aplicadas de forma atômica.' },
    { term: 'Batch', def: 'Mecanismo que agrupa várias operações em uma única execução.' },
    { term: 'Consulta parametrizada', def: 'Consulta em que os valores são passados separadamente do texto SQL.' },
    { term: 'Migração', def: 'Alteração versionada do esquema do banco entre versões do app.' },
    { term: 'drift', def: 'Biblioteca reativa e tipada sobre SQLite para Dart e Flutter.' },
    { term: 'Armazenamento seguro', def: 'Armazenamento que usa Keychain ou Keystore para guardar segredos.' }
  ],
  examples: R`**Analogia:** **o armário de arquivos do escritório.** **shared_preferences é o post-it na tela (pequeno, simples, qualquer um vê); o SQLite é o arquivo com fichas e índices; o cofre (secure storage) guarda as chaves. Arquivar ficha por ficha, abrindo e fechando a gaveta, é lento (5,8 s); levar a pilha de uma vez (batch) é rápido (32 ms). E escrever o pedido de busca direto na etiqueta (concatenar SQL) deixa um malicioso pedir "todas as fichas".**

**Exemplo concreto (executado):** **1.000 inserções: 5.826 ms (uma a uma), 245 ms (transaction), 32 ms (batch); injeção de SQL: 2 linhas contra 0 com parâmetro; migração 1→2 preservou a nota antiga com favorita=0.**`,
  code: [
    { title: 'Batch e consulta parametrizada (persistencia_test.dart)', lang: 'dart', code: R`final b = db.batch();
for (var i = 0; i < 1000; i++) { b.insert('t', {'v': 'x$i'}); }
await b.commit(noResult: true);                                  // 32 ms
final seguro = await db.rawQuery('select nome from usuario where nome = ?', [entrada]);   // 0 linhas`, notes: [{ l: 3, t: 'noResult economiza a lista de resultados.' }, { l: 4, t: 'Nunca concatene a entrada.' }] },
    { title: 'Migração versionada', lang: 'dart', code: R`openDatabase(path, version: 2,
  onUpgrade: (d, de, para) async {
    if (de < 2) await d.execute("alter table nota add column favorita integer not null default 0");
  });`, notes: [{ l: 3, t: 'Uma migração por salto de versão.' }] }
  ],
  bestPractices: ['Escolha o armazenamento pelo tipo e sensibilidade do dado.', 'Use transações e batch para gravações em massa.', 'Sempre use parâmetros nas consultas.', 'Versione e teste as migrações de cada versão.', 'Segredos apenas no armazenamento seguro.', 'Isole o banco atrás de um repositório.', 'Crie índices e meça as consultas.'],
  mistakes: ['Gravar linha a linha sem transação.', 'Concatenar entrada em SQL.', 'Guardar tokens em shared_preferences.', 'Esquecer de migrar o esquema.', 'Editar migrações já publicadas.', 'Armazenar blobs grandes no banco.', 'Acessar o banco direto dos widgets.'],
  market: R`**Offline-first, caches e preferências exigem persistência confiável;** **dominar transações, migrações e SQL seguro** **é parte do que se espera de um desenvolvedor Flutter pleno.**`,
  summary: R`Persistência local depende do dado: shared_preferences para preferências pequenas (tipos primitivos, sem criptografia; ler com o tipo errado lançou TypeError), SQLite (sqflite, drift) para dados relacionais e armazenamento seguro para segredos. Medido com sqflite_common_ffi em disco: 1.000 inserções levaram 5.826 ms uma a uma, 245 ms em transação e 32 ms em batch; a consulta com concatenação devolveu 2 linhas (todos os usuários) e com parâmetro ?, 0; a migração 1→2 preservou a linha antiga com a nova coluna favorita=0. Drift, sqflite nativo em dispositivo e armazenamento seguro não foram executados.`,
  refs: [REF.flutterPersist, REF.flutterSqlite, REF.sqfliteFfi, REF.drift],
  cards: [
    { q: 'Quanto o batch foi mais rápido que gravar linha a linha?', a: '32 ms contra 5.826 ms para 1.000 inserções (≈ 180×); a transação levou 245 ms.' },
    { q: 'Como evitar SQL injection?', a: 'Consultas parametrizadas (?), nunca concatenação (2 linhas contra 0 no teste).' },
    { q: 'Onde guardar um token de acesso?', a: 'Em armazenamento seguro (Keychain/Keystore), não em shared_preferences.' },
    { q: 'Para que serve o onUpgrade?', a: 'Migrar o esquema entre versões do banco preservando os dados.' }
  ]
},
{
  id: 'fl-11', moduleId: 'm3', order: 11, minutes: 80, tags: ['Firebase', 'Auth', 'Firestore', 'Cloud Messaging', 'regras de segurança', 'tempo real', 'fakes', 'emulador'],
  title: 'Firebase com Flutter: Auth, Firestore e Cloud Messaging, consultas e transações verificadas em fakes (sem backend real)',
  objectives: ['Entender o que o Firebase oferece (Auth, Firestore, FCM) e como o FlutterFire se integra', 'Modelar dados e consultas no Firestore (where/orderBy, tempo real, transações) e conhecer seus limites', 'Compreender as Security Rules como a fronteira de segurança real', 'Testar com fakes e saber o que só um projeto Firebase (ou o emulador) verifica'],
  intro: R`**Firebase (Google) é um backend gerenciado: autenticação, banco de documentos em tempo real, notificações, armazenamento e mais, com SDKs para Flutter (FlutterFire).** **IMPORTANTE: neste laboratório NÃO há projeto Firebase, conta nem rede: tudo foi executado em *fakes* em memória (§fake_cloud_firestore§, §firebase_auth_mocks§).** **O que os fakes verificaram: consulta §where + where + orderBy§ → §[300, 100]§; um stream em tempo real que emitiu §[4, 5, 5]§ itens (inclusive após uma transação); login simulado → §authStateChanges§ §[null, ana@exemplo.com, null]§.**`,
  theory: R`### O que é o Firebase e o FlutterFire
**Produtos principais: *Authentication* (e-mail/senha, Google, Apple, telefone, anônimo...), *Cloud Firestore* (banco de documentos NoSQL com tempo real e suporte offline), *Realtime Database*, *Cloud Storage*, *Cloud Messaging (FCM)*, *Remote Config*, *Analytics*, *Crashlytics*, *App Check*, *Cloud Functions*.** **No Flutter: pacotes §firebase_core§, §firebase_auth§, §cloud_firestore§, §firebase_messaging§ (FlutterFire); configuração com a CLI (§flutterfire configure§) que gera §firebase_options.dart§ e os arquivos nativos (§google-services.json§, §GoogleService-Info.plist§); inicialização: §await Firebase.initializeApp(options: ...)§ antes do §runApp§.** **Nada disso foi executado aqui: exige conta e projeto; o laboratório usa fakes.**

### Firestore: o modelo
**Dados em *coleções* de *documentos* (mapas de campos), podendo ter *subcoleções*; sem JOINs: modele para as consultas (desnormalização, C3).** **Consultas: §where§ (igualdade, desigualdade, §arrayContains§, §in§), §orderBy§, §limit§, paginação por cursor (§startAfter§); consultas compostas exigem *índices* (o console sugere); não há consulta arbitrária como SQL.** **Medido no fake: seis pedidos; §where('status', isEqualTo: 'novo').where('cliente', isEqualTo: 'ana').orderBy('total', descending: true)§ devolveu os totais §[300, 100]§.**
**Tempo real:** **§snapshots()§ devolve um §Stream§ (Dart/aula 5) que emite a cada mudança do resultado.** **Medido: a consulta "status = novo" emitiu §[4, 5, 5]§ itens: o estado inicial (4), depois de inserir um novo documento (5) e depois de atualizar outro documento por transação (5 de novo: o resultado mudou mesmo com o mesmo tamanho).** **Persistência offline: o SDK guarda em cache e sincroniza (fila de gravações; conflito por *último a gravar vence* por documento).**
**Transações e lotes (§runTransaction§, §WriteBatch§):** **medido no fake: a transação leu o documento e incrementou §total§ (100 → 101) atomicamente.** **Limites reais (consulte a documentação atual): taxa de gravações por documento, tamanho do documento (≈ 1 MB), limites de transação.**
**Custo: a cobrança é por LEITURAS/GRAVAÇÕES de documentos (cada documento devolvido por uma consulta conta): listas grandes e *snapshots* amplos custam; desenhe consultas com limites e agregações (§count()§).**

### Authentication
**§FirebaseAuth.instance§: §signInWithEmailAndPassword§, §createUserWithEmailAndPassword§, §signInWithCredential§ (Google/Apple), §signOut§; o estado chega por §authStateChanges()§ (Stream).** **No fake: com um §MockUser§ configurado, o login produziu §ana@exemplo.com§ e o stream registrou §[null, ana@exemplo.com, null]§ (sem login, login, sair).** **Tokens JWT (ID tokens) expiram e são renovados pelo SDK; envie o ID token ao seu backend para verificação (C4/C7).** **Cuidados: login social exige configuração nativa (SHA-1/SHA-256 no Android, URL schemes no iOS) e o "Sign in with Apple" é obrigatório quando se oferece outros logins sociais no iOS (políticas da App Store).**

### Security Rules: a segurança de verdade
**O app Flutter roda no dispositivo do usuário: QUALQUER regra de acesso implementada só no app pode ser contornada (SDKs podem ser chamados por qualquer cliente com a configuração pública).** **A fronteira de segurança do Firestore/Storage são as *Security Rules* no servidor: §allow read: if request.auth != null && resource.data.donoId == request.auth.uid;§, validação de campos, limites.** **Erros comuns: regras abertas ("modo de teste": §allow read, write: if true§), confiar em campos que o cliente pode forjar, consultas amplas que as regras rejeitam.** **Teste as regras com o *emulador* e a biblioteca de testes de regras (não executados aqui). O App Check reduz abuso por apps não autênticos.** **Os fakes NÃO aplicam Security Rules: um teste verde com fake não prova nada sobre a segurança do projeto.**

### Cloud Messaging (FCM)
**Envio de notificações a Android (FCM) e iOS (via APNs); mensagens de *notificação* (exibidas pelo sistema) e de *dados* (tratadas pelo app); handlers em primeiro plano (§FirebaseMessaging.onMessage§), segundo plano (função de nível superior com §@pragma('vm:entry-point')§) e abertura por toque (§onMessageOpenedApp§, §getInitialMessage§); tokens de dispositivo mudam e precisam ser registrados no seu backend.** **Veja a aula 18 (push).**

### Testar com fakes e emulador
- **Fakes (§fake_cloud_firestore§, §firebase_auth_mocks§): rápidos, em memória, sem rede; verificam a lógica do seu app (consultas, mapeamentos, estados). Não verificam índices exigidos, regras de segurança, custos, latência real nem comportamento offline.**
- **Emulator Suite (Auth, Firestore, Functions...): roda localmente com o código real do Firebase (exige Node/Java e a CLI): testa regras e índices. Não executado aqui.**
- **Em arquitetura limpa (aula 13): esconda o Firebase atrás de um repositório; os testes de domínio nem sabem que ele existe.**

### Alternativas e quando escolher
**Firebase acelera MVPs e apps em tempo real; custos por leitura e *lock-in* (modelo de dados, SDK) são os pontos de atenção.** **Alternativas: Supabase (PostgreSQL), Appwrite, backend próprio (REST/GraphQL: aula 9), AWS Amplify.** **Registre a decisão em um ADR (C8.8/06).**

### Boas práticas
- **Esconda o Firebase atrás de repositórios e injete.**
- **Modele para as consultas; planeje índices e custo de leituras.**
- **Escreva e teste Security Rules; nunca deixe o modo de teste em produção.**
- **Use limites e paginação em listas; cancele assinaturas (aula 5).**
- **Valide tokens no backend; use App Check.**
- **Teste com fakes e com o emulador.**

### Executado e não executado
**Executado:** **consultas, tempo real e transação no fake_cloud_firestore; login e authStateChanges no firebase_auth_mocks.** **Não executado:** **projeto Firebase real, flutterfire configure, regras de segurança, emulador, FCM, Storage, Crashlytics, App Check, latência e custo reais.**`,
  concepts: [
    { term: 'Firestore', def: 'Banco de documentos NoSQL do Firebase com consultas e atualização em tempo real.' },
    { term: 'Security Rules', def: 'Regras no servidor que controlam o acesso de leitura e escrita aos dados do Firebase.' },
    { term: 'FlutterFire', def: 'Conjunto de plugins que integram o Firebase ao Flutter.' },
    { term: 'FCM', def: 'Firebase Cloud Messaging, serviço de envio de notificações push.' },
    { term: 'snapshots', def: 'Stream que emite o resultado de uma consulta a cada mudança.' },
    { term: 'Fake', def: 'Implementação simplificada em memória usada no lugar do serviço real em testes.' },
    { term: 'Emulator Suite', def: 'Conjunto de emuladores locais dos serviços do Firebase.' },
    { term: 'App Check', def: 'Serviço que verifica se as requisições vêm de apps autênticos.' }
  ],
  examples: R`**Analogia:** **o cofre do banco e a maquete.** **O Firebase real é o cofre (com a trava de segurança no servidor: as Security Rules). Os fakes são uma maquete do cofre, útil para ensaiar o fluxo dos funcionários, mas a maquete não tem fechadura de verdade: um ensaio perfeito na maquete não prova que o cofre está trancado.**

**Exemplo concreto (executado, em fakes):** **where+where+orderBy → [300, 100]; snapshots → [4, 5, 5]; transação 100 → 101; authStateChanges → [null, ana@exemplo.com, null].**`,
  code: [
    { title: 'Consulta e tempo real no fake (firebase_fakes_test.dart)', lang: 'dart', code: R`final db = FakeFirebaseFirestore();
final novos = await db.collection('pedidos').where('status', isEqualTo: 'novo').where('cliente', isEqualTo: 'ana').orderBy('total', descending: true).get();
final sub = db.collection('pedidos').where('status', isEqualTo: 'novo').snapshots().listen((s) => eventos.add(s.docs.length));`, notes: [{ l: 2, t: 'Consulta composta: no Firestore real exige índice.' }, { l: 3, t: 'Cancele a assinatura quando não precisar.' }] },
    { title: 'Regra de segurança (conceitual, não executada)', lang: 'text', code: R`match /pedidos/{id} {
  allow read: if request.auth != null && resource.data.donoId == request.auth.uid;
  allow create: if request.auth != null && request.resource.data.donoId == request.auth.uid;
}`, notes: [{ l: 2, t: 'A autorização vive no servidor, não no app.' }] }
  ],
  bestPractices: ['Isole o Firebase em repositórios e injete.', 'Escreva e teste Security Rules (emulador); nunca abra o acesso em produção.', 'Modele para as consultas e controle o custo de leituras.', 'Pagine e limite; cancele assinaturas.', 'Envie o ID token ao backend para verificação.', 'Use App Check.', 'Teste a lógica com fakes e as regras com o emulador.'],
  mistakes: ['Regras no modo de teste em produção.', 'Segurança apenas no app.', 'Consultas sem limite que custam caro.', 'Assinaturas que nunca cancelam.', 'Confiar que o fake prova a segurança.', 'Modelagem relacional em um banco de documentos.', 'Chaves e configurações tratadas como segredos (a configuração do cliente é pública).'],
  market: R`**Firebase é muito usado em MVPs e apps em tempo real;** **saber que a segurança está nas Rules e que fakes não a verificam** **evita os vazamentos de dados mais comuns.**`,
  summary: R`Firebase oferece Auth, Firestore, FCM e outros serviços integrados por FlutterFire, configurados com flutterfire configure (não executado: não há projeto). O Firestore guarda documentos em coleções, sem JOINs, com consultas que exigem índices, tempo real por snapshots e cobrança por leituras. Em fakes em memória foi verificado: where + where + orderBy → [300, 100]; snapshots [4, 5, 5]; transação incrementando 100 para 101; login simulado com authStateChanges [null, ana@exemplo.com, null]. A segurança real está nas Security Rules do servidor, que os fakes não aplicam. Projeto real, regras, emulador, FCM e custos não foram executados.`,
  refs: [REF.firebaseFlutter, REF.firestoreFlutter, REF.firebaseRules, REF.fakeFirestore],
  cards: [
    { q: 'Onde está a segurança de um app Firebase?', a: 'Nas Security Rules do servidor; regras só no app podem ser contornadas.' },
    { q: 'O que os fakes verificam?', a: 'A lógica do app (consultas, mapeamentos, estados), não regras, índices, custos nem latência.' },
    { q: 'Como se cobra o Firestore?', a: 'Por leituras, gravações e exclusões de documentos; consultas amplas custam mais.' },
    { q: 'O que emite snapshots()?', a: 'Um Stream com o resultado da consulta a cada mudança.' }
  ]
},
{
  id: 'fl-12', moduleId: 'm3', order: 12, minutes: 70, tags: ['injeção de dependências', 'get_it', 'service locator', 'escopos', 'testes', 'composition root'],
  title: 'Injeção de dependências: construtor, get_it (service locator), escopos e substituição em testes, executados',
  objectives: ['Explicar inversão de dependência e injeção por construtor', 'Usar get_it com singleton, lazy singleton e factory e entender o service locator', 'Substituir dependências em testes com escopos', 'Escolher entre get_it, Riverpod e injeção manual'],
  intro: R`**Injeção de dependências (DI) é entregar a um objeto o que ele precisa, em vez de ele criar ou procurar sozinho: o código fica testável e intercambiável.** **Executado com §get_it§: um *lazy singleton* só foi criado no primeiro §get§ (criados = 0 antes, 1 depois) e as duas leituras devolveram a mesma instância; uma *factory* devolveu instâncias novas; pedir um tipo não registrado lançou §StateError§ ("GetIt: Object/factory with type Servico is not registered inside GetIt"); e um escopo de teste trocou o relógio por um fixo (09h → "bom dia") e voltou ao real depois de §popScope§.**`,
  theory: R`### Inversão de dependência e injeção por construtor
**Princípio (SOLID/D): dependa de abstrações, não de implementações concretas.** **Em Dart: uma §abstract interface class Relogio§ e a implementação §RelogioReal§; o §Servico§ recebe o §Relogio§ pelo construtor:** §class Servico { Servico(this.relogio); final Relogio relogio; }§.** **Sem DI, o serviço chamaria §DateTime.now()§ e o teste da saudação dependeria da hora real.** **A forma mais simples e robusta de DI é o *construtor*; o "contêiner" só serve para montar o grafo de objetos uma vez (*composition root*), tipicamente em §main()§.**

### get_it: service locator (medido)
**§GetIt§ é um registro global de tipos → instâncias (um *service locator*):**
| Registro | Comportamento medido |
|---|---|
| **§registerSingleton<T>(obj)§** | **instância pronta; sempre a mesma** |
| **§registerLazySingleton<T>(() => ...)§** | **criada só no primeiro §get§: criados=0 antes, 1 depois; mesma instância (§identical§ = true)** |
| **§registerFactory<T>(() => ...)§** | **uma instância NOVA a cada §get§ (confirmado: diferentes)** |
**Medido: §g<Relogio>()§ lê o registrado; tipo não registrado → §StateError§: "Bad state: GetIt: Object/factory with type Servico is not registered inside GetIt." (o erro é em tempo de EXECUÇÃO: um registro esquecido só aparece quando alguém pede o tipo).** **Registre tudo em uma função §configurarDependencias()§ chamada em §main()§ antes do §runApp§ e cubra com um teste que resolve todos os tipos.**

### Service locator x injeção
**O service locator esconde as dependências: uma classe que chama §GetIt.I<Servico>()§ por dentro não declara o que precisa, e o teste precisa configurar o registro global.** **Preferência: use o get_it *apenas na raiz* (para construir os objetos) e passe as dependências por construtor ao resto do código; dessa forma as classes continuam testáveis sem GetIt.** **A alternativa é a DI declarativa: Provider/Riverpod (aulas 6–7) injetam por árvore/ref e permitem overrides.**

### Escopos e testes (medido)
**§pushNewScope(scopeName: 'teste')§ cria um escopo em que novos registros SOBREPÕEM os anteriores até o §popScope()§ (que é assíncrono: use §await§).** **Medido: o relógio real foi registrado; no escopo "teste" registramos §RelogioFixo(2026-01-01 09:00)§ e uma factory de §Servico§: §saudacao()§ devolveu **"bom dia"**; depois do §await popScope()§, §g<Relogio>()§ voltou a ser §RelogioReal§.** **(Na primeira versão do laboratório esqueci o §await§ e o resultado foi o relógio fixo ainda ativo e um erro no §reset§: lição real.)** **Em testes: §tearDown(() => GetIt.I.reset())§ para isolar casos.** **Escopos também modelam vida útil por sessão (usuário logado) e por tela.**

### Riverpod como DI
**Em Riverpod o "registro" são os providers e os testes usam §overrides§ (aula 7): §ProviderScope(overrides: [relogioProvider.overrideWithValue(RelogioFixo(...))])§.** **Vantagens: verificação em compilação (tipos dos providers), escopo por árvore, ciclo de vida automático.** **Para Provider: §MultiProvider§ com §Provider<T>§ e §ProxyProvider§ para dependências entre eles.**

### Composição manual
**Em apps pequenos, basta montar tudo em §main()§:** §final relogio = RelogioReal(); final repo = PedidoRepositorio(relogio); runApp(App(repo: repo));§ — **nenhum pacote.** **Cresce mal com dezenas de dependências, mas não tem mágica nem erros de registro em tempo de execução.**

### Escolha
| Abordagem | Quando |
|---|---|
| **Construtor + composição manual** | **apps pequenos; a base de tudo** |
| **get_it (na raiz)** | **grafo grande, fora da árvore de widgets, serviços de longa vida** |
| **Riverpod/Provider** | **DI integrada ao estado e à árvore, com overrides em testes** |
| **Geração (injectable)** | **registrar get_it por anotações (build_runner: não executado)** |

### Boas práticas
- **Dependa de interfaces; injete por construtor.**
- **Registre dependências em um único lugar e teste que todos os tipos resolvem.**
- **Evite chamar o locator dentro das classes de domínio.**
- **Use escopos e overrides para testes (e await no popScope).**
- **Resolva ciclos redesenhando, não com locators.**
- **Documente o ciclo de vida (singleton, lazy, factory) de cada dependência.**

### Executado e não executado
**Executado:** **singleton, lazy singleton, factory, erro de não registrado, escopo de teste.** **Não executado:** **injectable (geração), registerSingletonAsync, scopes por sessão de usuário, integração com Riverpod overrides.**`,
  concepts: [
    { term: 'Injeção de dependências', def: 'Técnica de fornecer a um objeto suas dependências em vez de ele as criar.' },
    { term: 'Inversão de dependência', def: 'Princípio de depender de abstrações e não de implementações.' },
    { term: 'Service locator', def: 'Registro central de onde os objetos obtêm suas dependências por tipo.' },
    { term: 'Composition root', def: 'Ponto único, geralmente o main, onde o grafo de objetos é montado.' },
    { term: 'Lazy singleton', def: 'Instância única criada somente no primeiro uso.' },
    { term: 'Factory (registro)', def: 'Registro que cria uma instância nova a cada solicitação.' },
    { term: 'Escopo', def: 'Camada de registros que sobrepõe os anteriores e pode ser descartada.' },
    { term: 'Fake', def: 'Implementação simples usada no lugar da real em testes.' }
  ],
  examples: R`**Analogia:** **a cozinha e o fornecedor.** **O chef (Servico) não vai ao mercado escolher a hora do relógio da parede: o gerente (composition root) entrega os ingredientes e o relógio. No ensaio, o gerente troca o relógio da parede por um de cartolina marcando 09:00 (escopo de teste), e o chef diz "bom dia" sempre; terminado o ensaio, volta o relógio de verdade (popScope).**

**Exemplo concreto (executado):** **lazy singleton: criados 0 → 1 e mesma instância; factory: instâncias novas; relógio fixo 09h → "bom dia"; após popScope → RelogioReal; tipo não registrado → StateError.**`,
  code: [
    { title: 'Registro e escopo de teste (di_test.dart)', lang: 'dart', code: R`final g = GetIt.I;
g.registerSingleton<Relogio>(RelogioReal());
g.registerLazySingleton<Servico>(() => Servico(g<Relogio>()));

g.pushNewScope(scopeName: 'teste');
g.registerSingleton<Relogio>(RelogioFixo(DateTime(2026, 1, 1, 9)));
final msg = g<Servico>().saudacao();      // "bom dia"
await g.popScope();                        // volta ao relógio real (não esqueça o await)`, notes: [{ l: 3, t: 'Criado só no primeiro get.' }, { l: 8, t: 'popScope é assíncrono.' }] }
  ],
  bestPractices: ['Injete por construtor e dependa de interfaces.', 'Use get_it apenas na raiz.', 'Teste que todos os tipos registrados resolvem.', 'Use escopos/overrides e limpe em tearDown.', 'Não chame o locator dentro do domínio.', 'Documente o ciclo de vida de cada registro.', 'Prefira Riverpod/Provider quando a DI precisa acompanhar a árvore.'],
  mistakes: ['Locator espalhado pelas classes.', 'Esquecer de registrar e só descobrir em execução.', 'Esquecer o await no popScope/reset.', 'Singletons com estado mutável compartilhado sem querer.', 'Ciclos de dependência.', 'Testes que dependem do registro global sujo.', 'Usar factory quando precisava de singleton.'],
  market: R`**DI e testabilidade são requisitos de qualquer base Flutter de médio porte;** **explicar service locator x injeção por construtor** **é pergunta frequente.**`,
  summary: R`Injeção de dependências entrega a um objeto o que ele precisa, idealmente por construtor e dependendo de interfaces, com um único composition root. O get_it, um service locator, registra singleton, lazy singleton (criado só no primeiro get: 0 antes e 1 depois, mesma instância) e factory (instância nova a cada get); pedir um tipo não registrado lança StateError em execução. Escopos (pushNewScope e await popScope) sobrepõem registros em testes: um relógio fixo às 09h produziu "bom dia" e depois voltou ao RelogioReal. Riverpod e Provider oferecem DI com overrides. injectable e escopos por sessão não foram executados.`,
  refs: [REF.getIt, REF.riverpod, REF.cleanArch],
  cards: [
    { q: 'Qual a diferença entre singleton, lazy singleton e factory no get_it?', a: 'Singleton é a instância pronta; lazy é criada no primeiro get; factory cria uma nova a cada get.' },
    { q: 'Por que usar o locator só na raiz?', a: 'Para as classes declararem suas dependências no construtor e serem testáveis sem o registro global.' },
    { q: 'Como trocar uma dependência em um teste?', a: 'Com pushNewScope e novos registros (e await popScope) ou com overrides no Riverpod.' },
    { q: 'Quando o erro de registro esquecido aparece?', a: 'Em tempo de execução, ao pedir o tipo (StateError); cubra com um teste que resolve todos.' }
  ]
},
{
  id: 'fl-13', moduleId: 'm3', order: 13, minutes: 90, tags: ['Clean Architecture', 'DDD', 'entidades', 'objetos de valor', 'casos de uso', 'repositório', 'DTO', 'regra de dependência'],
  title: 'Clean Architecture e DDD com Flutter: domínio puro, DTO, casos de uso e a regra de dependência verificada por teste',
  objectives: ['Organizar o app em camadas (apresentação, domínio, dados) com dependências apontando para o domínio', 'Modelar entidades, objetos de valor e invariantes do domínio em Dart puro', 'Separar DTOs da camada de dados do domínio e escrever casos de uso testáveis', 'Verificar a regra de dependência automaticamente e avaliar o custo da arquitetura'],
  intro: R`**Clean Architecture isola as regras de negócio dos detalhes (UI, banco, rede) por camadas cujas dependências apontam só para dentro.** **No laboratório um mini-domínio de pedidos (8 arquivos, 20 imports) foi dividido em §dominio§, §dados§ e §apresentacao§; um teste lê os imports e confirma "nenhuma violação" — e provou que o detector funciona apontando 2 violações em um arquivo sintético que importava §package:flutter§ e §../dados§. O caso de uso foi testado sem Flutter: total §R$ 37,00§, quatro entradas inválidas rejeitadas e uma única gravação.**`,
  theory: R`### Camadas e a regra de dependência
**Estrutura do laboratório (§lib/§):**
| Camada | Conteúdo | Pode importar |
|---|---|---|
| **§dominio/§** | **entidades, objetos de valor, regras, portas (interfaces de repositório), casos de uso** | **só Dart puro (e o próprio domínio)** |
| **§dados/§** | **DTOs, mapeadores, repositórios concretos, fontes de dados (API, banco)** | **domínio; pacotes de infraestrutura** |
| **§apresentacao/§** | **estado (Bloc/Riverpod), telas, widgets** | **domínio (casos de uso/entidades); Flutter** |
**Regra de dependência: o domínio NÃO conhece Flutter, banco nem rede; as camadas externas dependem das internas, nunca o contrário.** **A ligação se faz por *inversão de dependência*: o domínio declara a porta (§abstract interface class PedidoRepositorio§) e a camada de dados a implementa; a injeção (aula 12) liga os dois em tempo de execução.**

### Domínio rico: entidades, objetos de valor e invariantes (executado)
- **Objeto de valor §Dinheiro§ (centavos inteiros, imutável, igualdade por valor, §deCentavos(-1)§ → §null§ — não existe dinheiro negativo inválido).**
- **Extension type §PedidoId§ (aula Dart/3): ID tipado sem custo.**
- **Entidade §Pedido§ com construtor privado e fábrica §Pedido.criar§ que devolve §Resultado<Pedido>§: "pedido sem itens" e "quantidade deve ser positiva" são rejeitados NO DOMÍNIO — o estado inválido não pode ser construído.**
- **Cálculo do §total§ dentro do domínio (soma de §preco × quantidade§): medido §R$ 37,00§ para (2 × 15,00 + 1 × 7,00).**
**DDD (Domain-Driven Design) em uma frase: modele o domínio com a linguagem do negócio (*linguagem ubíqua*), proteja invariantes em *agregados* (o Pedido é a raiz que controla seus itens), isole *contextos delimitados* e use *eventos de domínio* para integrar partes. Aqui apenas entidade/objeto de valor/agregado simples foram executados; contextos e eventos são conceituais.**

### Casos de uso
**Um caso de uso (§CriarPedido§) orquestra: converte a entrada, valida via domínio, persiste pela porta e devolve §Resultado<Pedido>§.** **Medido (§arquitetura_test.dart§, com o repositório real em memória):** **entrada válida → total §R$ 37.00§; lista vazia → "pedido sem itens"; quantidade 0 → "quantidade deve ser positiva"; preço negativo → "preço negativo em A"; e o repositório registrou **1 gravação** (as falhas nunca chegaram à persistência).** **O teste roda sem Flutter e em milissegundos: o objetivo central da arquitetura.**

### DTO e mapeamento
**O formato do JSON da API/banco (§PedidoDto§) é separado da entidade: mudanças na API afetam o DTO e o mapeador, não o domínio.** **Medido: um item sem preço → "item inválido: {sku: A, qtd: 1}" e um JSON com §id§ não numérico → rejeitado pelo pattern (§PedidoDto.tente§ → §null§); a releitura passou pelo DTO e reconstruiu o pedido (2 itens, total R$ 37.00).** **Custo: mais classes e mapeamentos; benefício: o domínio fica estável e validado.**

### Apresentação
**O §PedidoCubit§ recebe o caso de uso por construtor e emite estados selados: medido §[Salvando, Criado(R$ 5.00)]§ e, com um repositório que falha, §[Salvando, Erro(banco indisponível)]§.** **A tela só desenha estados e dispara intenções; nenhuma regra de negócio em widgets.**

### Verificando a arquitetura automaticamente
**Arquitetura que só existe no diagrama apodrece.** **O teste do laboratório lê os §import§s de cada camada e falha se o domínio importar §package:flutter§, §dart:ui§, §dart:io§, §../dados§ ou §../apresentacao§ (ou se a apresentação importar §../dados§).** **Resultado: **8 arquivos e 20 imports verificados, nenhuma violação**; e, como todo detector precisa ser testado, uma violação sintética (§package:flutter/material.dart§ e §../dados/a.dart§ em um arquivo de domínio) foi apontada: **2 violações**.** **Ferramentas maiores: §import_lint§, §dart_code_metrics§/§custom_lint§, verificações em CI.** **Em apps grandes, módulos (pacotes Dart/Melos: aula de arquitetura/modularização) tornam a regra impossível de violar por construção (o pacote de domínio simplesmente não depende de Flutter).**

### Quando vale (e quando não vale)
**Custos: arquivos extras, mapeamentos, "cerimônia" para telas CRUD simples.** **Benefícios: testes rápidos do negócio, troca de infraestrutura (API → Firebase → banco local), equipes paralelas, regras explícitas.** **Orientação: use camadas completas onde há regras de negócio e longa vida; para telas triviais, um repositório fino basta. *Package by feature* (cada funcionalidade com suas três camadas) escala melhor que *package by layer* global (aula de arquitetura).** **Não confunda "Clean Architecture" com pastas: a regra de dependência é o que importa.**

### Boas práticas
- **Domínio em Dart puro, sem Flutter, sem I/O.**
- **Invariantes protegidas no construtor/fábrica; resultados tipados.**
- **Portas no domínio, implementações em dados, injeção na raiz.**
- **DTOs separados das entidades; mapeadores testados.**
- **Casos de uso pequenos e testados sem Flutter.**
- **Verifique a regra de dependência em CI.**
- **Adapte a profundidade ao tamanho e à vida útil do app.**

### Executado e não executado
**Executado:** **mini-domínio com caso de uso, DTO, repositório em memória, Cubit e o teste da regra de dependência (inclusive o detector).** **Não executado:** **contextos delimitados, eventos de domínio, agregados com vários níveis, módulos Melos, import_lint/custom_lint.**`,
  concepts: [
    { term: 'Clean Architecture', def: 'Organização em camadas concêntricas em que as dependências apontam para as regras de negócio.' },
    { term: 'Entidade', def: 'Objeto do domínio com identidade e regras próprias.' },
    { term: 'Objeto de valor', def: 'Objeto imutável definido apenas por seu valor, como Dinheiro.' },
    { term: 'Caso de uso', def: 'Classe que orquestra uma operação de negócio usando entidades e portas.' },
    { term: 'Porta (interface de repositório)', def: 'Contrato declarado no domínio e implementado pela infraestrutura.' },
    { term: 'DTO', def: 'Objeto que modela o formato de dados trocados com a infraestrutura.' },
    { term: 'Agregado', def: 'Conjunto de objetos tratado como uma unidade de consistência com uma raiz.' },
    { term: 'Linguagem ubíqua', def: 'Vocabulário comum entre negócio e código no DDD.' }
  ],
  examples: R`**Analogia:** **o prédio com o cofre no centro.** **As regras de negócio (domínio) ficam no cofre central e não sabem nada do jardim (UI) nem da estrada (banco/rede). Quem está fora conhece o cofre, nunca o contrário: um segurança (o teste de dependência) lê todos os crachás nas portas e acusa qualquer visitante externo tentando entrar com ferramenta de fora.**

**Exemplo concreto (executado):** **caso de uso: total R$ 37.00 e 3 rejeições antes de persistir (1 gravação); Cubit: [Salvando, Criado(R$ 5.00)]; regra de dependência: 8 arquivos, 20 imports, nenhuma violação; detector: 2 violações sintéticas apontadas.**`,
  code: [
    { title: 'Entidade que protege invariantes (dominio/pedido.dart)', lang: 'dart', code: R`final class Pedido {
  const Pedido._(this.id, this.itens);
  static Resultado<Pedido> criar(PedidoId id, List<Item> itens) {
    if (itens.isEmpty) return const Falha('pedido sem itens');
    if (itens.any((i) => i.quantidade <= 0)) return const Falha('quantidade deve ser positiva');
    return Ok(Pedido._(id, List.unmodifiable(itens)));
  }
  Dinheiro get total => itens.fold(const Dinheiro.zero(), (s, i) => s + i.preco.vezes(i.quantidade));
}`, notes: [{ l: 2, t: 'Construtor privado: só a fábrica cria.' }, { l: 4, t: 'O estado inválido não é construível.' }] },
    { title: 'Teste da regra de dependência', lang: 'dart', code: R`final proibidos = {'dominio': ['package:flutter', 'dart:ui', 'dart:io', '../dados', '../apresentacao']};
for (final f in Directory('lib/dominio').listSync().whereType<File>()) {
  for (final linha in f.readAsLinesSync().where((l) => l.startsWith('import '))) {
    if (proibidos['dominio']!.any(linha.contains)) violacoes.add('DOLAR{f.path}: DOLAR{linha}');
  }
}`, notes: [{ l: 3, t: 'Lê só as linhas de import.' }] }
  ],
  bestPractices: ['Mantenha o domínio em Dart puro e sem I/O.', 'Proteja invariantes em construtores/fábricas e devolva resultados tipados.', 'Declare portas no domínio e implemente na camada de dados.', 'Separe DTOs das entidades.', 'Teste os casos de uso sem Flutter.', 'Verifique a regra de dependência em CI.', 'Dimensione a arquitetura conforme a complexidade.'],
  mistakes: ['Domínio importando Flutter ou pacotes de rede.', 'Usar DTOs como entidades.', 'Regras de negócio em widgets.', 'Cerimônia excessiva em telas triviais.', 'Pastas por camada sem regra de dependência.', 'Casos de uso gigantes.', 'Não testar os mapeamentos.'],
  market: R`**Clean Architecture e DDD são pedidos em vagas pleno/sênior de Flutter;** **demonstrar a regra de dependência verificada por teste** **vale mais que desenhar círculos concêntricos.**`,
  summary: R`Clean Architecture separa dominio, dados e apresentacao com dependências apontando para o domínio, que fica em Dart puro e declara as portas (interfaces de repositório) que a camada de dados implementa. No laboratório, Dinheiro (centavos, sem valor negativo), PedidoId (extension type) e Pedido (construtor privado e fábrica que rejeita pedido sem itens e quantidades não positivas) formam o domínio; o caso de uso CriarPedido produziu R$ 37,00 e rejeitou três entradas inválidas antes de persistir (1 gravação); o DTO isola o JSON e o Cubit emitiu [Salvando, Criado(R$ 5.00)]. Um teste leu 20 imports em 8 arquivos e não achou violações, e o detector apontou 2 violações sintéticas. Contextos delimitados e eventos de domínio não foram executados.`,
  refs: [REF.cleanArch, REF.flutterDocs, REF.bloc, REF.effectiveDart],
  cards: [
    { q: 'Qual a regra de dependência?', a: 'As camadas externas dependem das internas: o domínio não conhece Flutter, banco nem rede.' },
    { q: 'Por que separar o DTO da entidade?', a: 'Mudanças no formato da API afetam o DTO e o mapeador, não o domínio validado.' },
    { q: 'Como garantir que a arquitetura não apodreça?', a: 'Testes (ou módulos) que verificam os imports de cada camada; o do laboratório leu 20 imports.' },
    { q: 'Quando a Clean Architecture completa não compensa?', a: 'Em telas triviais sem regras de negócio e de vida curta, onde um repositório fino basta.' }
  ]
},
{
  id: 'fl-14', moduleId: 'm3', order: 14, minutes: 90, tags: ['testes', 'unitários', 'widget tests', 'integração', 'cobertura', 'mocktail', 'golden', 'pirâmide'],
  title: 'Testes em Flutter: unitários, de widget e de integração, cobertura medida e a suíte do laboratório',
  objectives: ['Distinguir testes unitários, de widget e de integração (integration_test) e a pirâmide de custo', 'Escrever testes de widget com pumpWidget/pump/find/tap e testar estados e erros de layout', 'Usar fakes, mocks (mocktail), bloc_test e overrides e medir cobertura', 'Saber o que os testes headless não cobrem (renderização real, dispositivo, plataformas)'],
  intro: R`**Flutter tem três camadas de teste: unitário (lógica), de widget (UI sem dispositivo, rodando o framework real) e de integração (app completo em dispositivo/emulador).** **A suíte deste curso tem **43 testes** passando (13,7 s sem carga, com cobertura; 2 min 33 s sob carga alta) e a cobertura de linhas do mini-domínio chegou a **92,2% (59/64)** — mas uma execução com cobertura sob carga falhou em 1 teste de tempo, o que reforça: testes dependentes de tempo e de máquina são frágeis.**`,
  theory: R`### A pirâmide de testes em Flutter
| Tipo | O que roda | Custo | Exemplos do laboratório |
|---|---|---|---|
| **Unitário (§test§)** | **Dart puro, sem Flutter** | **milissegundos** | **caso de uso (R$ 37,00), DTO, API com servidor local, get_it, SQLite** |
| **Widget (§testWidgets§)** | **o framework real em um ambiente de teste headless, sem GPU nem dispositivo** | **dezenas de ms** | **builds com const, chaves, ciclo de vida, layout, estado, navegação, animação** |
| **Integração (§integration_test§)** | **o app inteiro em um dispositivo/emulador (ou web/desktop)** | **segundos a minutos; precisa de ambiente** | **NÃO executado: não há dispositivo** |
**Muitos testes unitários e de widget; poucos de integração para os fluxos críticos.**

### Testes de widget: a ferramenta
§§§
testWidgets('contador incrementa', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Contador()));
  expect(find.text('0'), findsOneWidget);
  await tester.tap(find.byType(FloatingActionButton));
  await tester.pump();                      // processa um quadro
  expect(find.text('1'), findsOneWidget);
});
§§§
- **§pumpWidget§ monta; §pump([duração])§ avança um quadro (e o relógio simulado); §pumpAndSettle()§ avança até não haver mais quadros agendados (cuidado com animações infinitas).**
- **§find§: §text§, §byType§, §byKey§, §byIcon§, §descendant§; matchers §findsOneWidget§, §findsNothing§, §findsNWidgets§.**
- **Interação: §tap§, §enterText§, §drag§, §fling§, §pageBack§.**
- **O ambiente: superfície 800×600, razão de pixels 1,0 (configurável: §tester.view§), relógio simulado, sem rede real (HttpClient devolve 400), fontes de teste (§Ahem§: caixas quadradas), sem GPU: tamanhos e posições são exatos, mas a aparência não.**
**Medidas deste curso com testes de widget (cada uma impossível de ver "a olho"):** **builds de const (1 contra 11), estado migrando sem chaves, ordem do ciclo de vida, flex 233,33 e 466,67 px, overflow de 100 px, rebuilds de watch/select (12 contra 2), pilha de navegação, quadros de uma animação (32 quadros em 500 ms).** **Erros de layout viram falhas: §tester.takeException()§ captura o overflow.**

### Testando estado e dependências
- **Bloc/Cubit: §bloc_test§ (§blocTest§) verifica sequências sem widgets (aula 8).**
- **Riverpod: §ProviderContainer§/§ProviderScope(overrides)§ (aula 7).**
- **Provider: §ChangeNotifierProvider.value§ com modelos fake.**
- **Mocks: §mocktail§ (sem geração de código) cria dublês: §class MockRepo extends Mock implements Repo {}§, §when(() => repo.buscar(any())).thenAnswer((_) async => x)§, §verify(...)§; prefira fakes escritos à mão (como §RepoFalho§ do laboratório) quando o comportamento é simples (C9.4/02: não acople testes à implementação).**
- **Firebase e plataformas: fakes e canais simulados (§setMockMethodCallHandler§: aula 19).**

### Golden tests e acessibilidade
**§matchesGoldenFile('x.png')§ compara a renderização com uma imagem de referência (§flutter test --update-goldens§ a gera): detecta regressões visuais, mas diferenças de plataforma/fonte geram falsos positivos (rode no mesmo ambiente/CI e use fontes fixas).** **Não executados aqui.** **Testes de semântica (§tester.getSemantics§, §meetsGuideline(textContrastGuideline)§, §androidTapTargetGuideline§) verificam acessibilidade em testes (C10.1/03).**

### Testes de integração
**§integration_test§ (SDK) roda o app real via §flutter test integration_test§ em um dispositivo ou emulador; ferramentas externas: Patrol, Maestro, Firebase Test Lab, device farms.** **Cobrem o que headless não vê: plugins nativos, permissões reais, desempenho de renderização, rede e fluxos completos.** **São lentos e mais instáveis: poucos, nos caminhos críticos.** **Não executados neste laboratório (sem dispositivo).**

### Cobertura (medida) e seus limites
**§flutter test --coverage§ gera §coverage/lcov.info§.** **Medido (mini-domínio, arquivos da §lib/§ exercitados pelos testes de arquitetura): **59 de 64 linhas = 92,2%**; por arquivo: repositório 8/8, DTO 11/11, §Dinheiro§ 6/9, Cubit 12/14, caso de uso 12/12, §Pedido§ 7/7, §Resultado§ 3/3.** **As linhas descobertas apontam o que falta testar (por exemplo, a comparação e o §toString§ de §Dinheiro§); cobertura não prova qualidade (C9.4/01: um teste sem asserções cobre tudo).** **Meça por módulo e combine com revisão e testes de mutação onde crítico.**
**Observação honesta: a execução com cobertura, rodando em paralelo com builds do Android na mesma máquina, levou **2 min 33 s** e um teste sensível a tempo falhou (a suíte normal, sem carga, completou em 13,7 s, com cobertura). Testes que dependem de prazos curtos ou do relógio real são frágeis: use relógios simulados (§pump§, §fakeAsync§) e prazos folgados.**

### Qualidade contínua
**§flutter analyze§ (medido: "No issues found"), §dart format§, lints (§flutter_lints§), testes em CI (aula 21), cobertura publicada, quarentena de testes instáveis.** **Estratégia: lógica em Dart puro (rápida de testar), widgets pequenos e testáveis, dependências injetáveis (aula 12), estados selados exaustivos.**

### Boas práticas
- **Pirâmide: muitos unitários e de widget, poucos de integração.**
- **Teste comportamento e estados, não detalhes de implementação.**
- **Controle o tempo (pump, fakeAsync) e evite esperas reais.**
- **Capture erros de layout e teste telas estreitas e fonte grande.**
- **Prefira fakes simples a mocks; use bloc_test e overrides.**
- **Cobertura para achar lacunas, não como meta.**
- **Rode análise e testes em CI; trate instabilidade como defeito.**

### Executado e não executado
**Executado:** **43 testes (unitários e de widget), cobertura de 92,2% no mini-domínio, flutter analyze.** **Não executado:** **integration_test, golden tests, mocktail, Patrol/Maestro, Firebase Test Lab, testes em dispositivos reais.**`,
  concepts: [
    { term: 'Teste de widget', def: 'Teste que monta widgets no framework real em um ambiente headless sem dispositivo.' },
    { term: 'pump', def: 'Método do tester que avança um quadro e o relógio simulado.' },
    { term: 'integration_test', def: 'Pacote para testar o app completo em dispositivo ou emulador.' },
    { term: 'Golden test', def: 'Teste que compara a renderização com uma imagem de referência.' },
    { term: 'mocktail', def: 'Biblioteca de mocks para Dart sem geração de código.' },
    { term: 'Cobertura', def: 'Proporção de linhas executadas pelos testes.' },
    { term: 'fakeAsync', def: 'Utilitário que controla o relógio e os timers em testes.' },
    { term: 'Teste instável', def: 'Teste que passa e falha intermitentemente sem mudança no código.' }
  ],
  examples: R`**Analogia:** **o ensaio geral sem plateia e a estreia.** **Testes unitários ensaiam as falas sozinhas; testes de widget montam o palco e os atores sem público nem luzes (headless); a integração é a estreia com plateia, no teatro de verdade. O ensaio sem luzes mede cada marcação no chão com precisão, mas não diz como a luz fica na plateia.**

**Exemplo concreto (executado):** **43 testes passando; cobertura 59/64 linhas (92,2%); uma execução com cobertura em máquina carregada levou 2 min 33 s e um teste de tempo falhou; flutter analyze sem problemas.**`,
  code: [
    { title: 'Teste de widget (conceitual, padrão do curso)', lang: 'dart', code: R`testWidgets('rotaciona para tela estreita sem overflow', (tester) async {
  tester.view.physicalSize = const Size(320, 640); tester.view.devicePixelRatio = 1.0; addTearDown(tester.view.reset);
  await tester.pumpWidget(const MaterialApp(home: MinhaTela()));
  expect(tester.takeException(), isNull);     // overflow vira falha de teste
});`, notes: [{ l: 2, t: 'Telas e fontes extremas previnem erros em produção.' }, { l: 4, t: 'takeException captura erros de layout.' }] },
    { title: 'Cobertura', lang: 'bash', code: R`flutter test --coverage
# coverage/lcov.info: SF=arquivo, LF=linhas, LH=linhas executadas
flutter analyze`, notes: [{ l: 2, t: 'Some LH/LF por arquivo para o total.' }] }
  ],
  bestPractices: ['Pirâmide: muitos testes unitários e de widget.', 'Teste estados e comportamentos, não implementação.', 'Controle o tempo com pump e fakeAsync.', 'Capture exceções de layout e teste telas e fontes extremas.', 'Prefira fakes simples; use bloc_test e overrides.', 'Cobertura para achar lacunas.', 'Análise e testes em CI; instabilidade é defeito.'],
  mistakes: ['Testes que dependem do relógio real.', 'Esperar pumpAndSettle com animações infinitas.', 'Mocks excessivos acoplados à implementação.', 'Perseguir cobertura como meta.', 'Golden tests em ambientes diferentes.', 'Integração demais e unitários de menos.', 'Ignorar testes instáveis.'],
  market: R`**Testabilidade é critério de maturidade em equipes Flutter;** **demonstrar testes de widget com layout, estado e ciclo de vida** **mostra mais do que listar as ferramentas.**`,
  summary: R`Flutter tem testes unitários (Dart puro), de widget (o framework real em ambiente headless, sem GPU: medem builds, árvores, layout, estado e navegação) e de integração (app em dispositivo, não executado). A suíte do laboratório tem 43 testes passando, flutter analyze sem problemas e cobertura de 59 de 64 linhas (92,2%) no mini-domínio; uma execução com cobertura em máquina carregada levou 2 min 33 s e um teste sensível a tempo falhou, lembrando que testes dependentes do relógio são frágeis. Use fakes, bloc_test e overrides, controle o tempo, teste telas estreitas e fonte grande, e use a cobertura apenas para achar lacunas. integration_test, golden, mocktail e device farms não foram executados.`,
  refs: [REF.flutterTesting, REF.flutterWidgetTest, REF.flutterIntegration, REF.blocTest],
  cards: [
    { q: 'O que um teste de widget não mede?', a: 'Renderização real em GPU, desempenho em dispositivo, plugins nativos e permissões reais.' },
    { q: 'Para que serve pump?', a: 'Avançar um quadro e o relógio simulado do teste; pumpAndSettle avança até acabar as animações.' },
    { q: 'Por que testar telas estreitas com fonte grande?', a: 'takeException transforma o overflow em falha de teste antes de chegar ao usuário (636 px a 200% em 320 px).' },
    { q: 'Qual a cobertura do mini-domínio e o que ela prova?', a: '92,2% (59/64): mostra lacunas, não qualidade.' }
  ]
}
];
