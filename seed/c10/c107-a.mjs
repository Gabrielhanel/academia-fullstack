// C10.7 — Flutter. Aulas fl-01 a fl-06. Medições: Flutter 3.44.0 (Dart 3.12) em contêiner, testes headless (flutter test).
import { REF as D } from './c106-a.mjs';
const R = String.raw;
export const REF = {
  dartAsync: D.dartAsync, dartStreams: D.dartStreams, dartIsolates: D.dartIsolates, effectiveDart: D.effectiveDart, dartPatterns: D.dartPatterns, dartTest: D.dartTest,
  flutterDocs: { title: 'Flutter — Documentação', url: 'https://docs.flutter.dev/', kind: 'doc' },
  flutterArch: { title: 'Flutter — Architectural overview', url: 'https://docs.flutter.dev/resources/architectural-overview', kind: 'guia' },
  flutterWidgets: { title: 'Flutter — Introduction to widgets', url: 'https://docs.flutter.dev/ui/widgets-intro', kind: 'guia' },
  flutterLayout: { title: 'Flutter — Layouts in Flutter', url: 'https://docs.flutter.dev/ui/layout', kind: 'guia' },
  flutterConstraints: { title: 'Flutter — Understanding constraints', url: 'https://docs.flutter.dev/ui/layout/constraints', kind: 'guia' },
  flutterNav: { title: 'Flutter — Navigation and routing', url: 'https://docs.flutter.dev/ui/navigation', kind: 'guia' },
  goRouter: { title: 'go_router (pub.dev)', url: 'https://pub.dev/packages/go_router', kind: 'doc' },
  flutterState: { title: 'Flutter — State management', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt', kind: 'guia' },
  provider: { title: 'provider (pub.dev)', url: 'https://pub.dev/packages/provider', kind: 'doc' },
  riverpod: { title: 'Riverpod — Documentação', url: 'https://riverpod.dev/', kind: 'doc' },
  bloc: { title: 'Bloc — Documentação', url: 'https://bloclibrary.dev/', kind: 'doc' },
  stateApi: { title: 'Flutter API — State class', url: 'https://api.flutter.dev/flutter/widgets/State-class.html', kind: 'doc' },
  widgetApi: { title: 'Flutter API — Widget class', url: 'https://api.flutter.dev/flutter/widgets/Widget-class.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'fl-01', moduleId: 'm1', order: 1, minutes: 85, tags: ['widgets', 'elementos', 'RenderObject', 'três árvores', 'const', 'keys', 'reconciliação'],
  title: 'Arquitetura de widgets: as três árvores, reconciliação, const e chaves, medidos com testes de widget',
  objectives: ['Distinguir Widget (descrição imutável), Element (instância na árvore) e RenderObject (layout e pintura)', 'Explicar como o Flutter reconcilia a árvore e quando reaproveita elementos', 'Usar const e chaves (keys) para evitar reconstruções e erros de estado em listas', 'Escrever testes de widget que medem builds e inspecionam a árvore'],
  intro: R`**Em Flutter tudo é widget, mas "widget" é só uma descrição imutável e barata: quem realmente vive na tela são os elementos e os render objects.** **Medido com testes de widget (Flutter 3.44.0, sem dispositivo): em 11 construções do pai, um filho §const§ foi construído 1 vez e um filho com argumento novo, 11; e, sem chaves, remover o item "A" de uma lista fez o estado dele (2 toques) migrar para "B" (§B:2§), enquanto com §ValueKey§ o estado ficou correto (§B:0§).**`,
  theory: R`### Tudo é widget, mas há três árvores
**Flutter desenha a própria interface (sem usar componentes nativos): o framework é escrito em Dart sobre um motor gráfico (Impeller/Skia) e uma camada de incorporação por plataforma.** **A interface é descrita por *widgets* e executada por três árvores paralelas:**
| Árvore | O que é | Vida útil |
|---|---|---|
| **Widget** | **descrição imutável de uma parte da UI (configuração)** | **curta: recriada a cada §build§** |
| **Element** | **instância de um widget em um ponto da árvore; guarda o §State§ e liga as outras duas** | **longa: reaproveitada entre reconstruções** |
| **RenderObject** | **faz layout (tamanho/posição) e pintura** | **longa; só nos widgets "de renderização"** |
**Medido (§arvore_test.dart§):** **um app com §MaterialApp§ + §Scaffold§ + §AppBar§ + §ListView§ de 3 §ListTile§ tem **347 elementos** e **101 render objects** — a maior parte do que você escreve (StatelessWidget, StatefulWidget, InheritedWidget) só compõe outros widgets e **não tem render object**; apenas os widgets que herdam de §RenderObjectWidget§ (Padding, Row, Text, ...) criam um.** **Por isso reconstruir widgets é barato: o custo real está em recriar elementos/render objects, que o Flutter evita.**

### Reconciliação: quando o elemento é reaproveitado
**Quando um pai reconstrói, para cada posição o Flutter compara o novo widget com o antigo: se tiverem o mesmo §runtimeType§ E a mesma §key§ (ou ambas nulas), o §Element§ é *atualizado* com o novo widget (e o §State§ é mantido); senão, o elemento antigo é descartado e outro é criado.** **Medido:** **trocar §Text('a')§ por §Text('b')§ na mesma posição → elemento reaproveitado (§true§) e widget NÃO reaproveitado (§false§, são objetos novos); trocar §Text§ por §Icon§ → o elemento do texto foi desmontado (§mounted = false§).** **Também é o que acontece com o §State§ de um §StatefulWidget§: ele mora no elemento e sobrevive às reconstruções enquanto o tipo e a chave não mudam.**

### const: a otimização mais barata
**Um construtor §const§ cria uma instância *canônica* (a mesma para os mesmos argumentos): quando o pai reconstrói e fornece a MESMA instância, o Flutter percebe (§identical(oldWidget, newWidget)§) e pula o §build§ do filho.** **Medido (11 construções = 1 inicial + 10 §setState§ no pai):**
| Filho | Builds |
|---|---|
| **§const FilhoConst()§** | **1** |
| **§const FilhoN(0, 2)§ (const com argumento fixo)** | **1** |
| **§FilhoN(n, 0)§ (argumento muda a cada build)** | **11** |
| **§FilhoN(0, 1)§ (argumento fixo, mas SEM const)** | **11** |
**O último caso é a pegadinha: sem §const§, cada §build§ do pai cria um objeto novo, mesmo com argumentos iguais, e o filho reconstrói.** **Regra prática: use §const§ sempre que possível (o lint §prefer_const_constructors§ ajuda); extraia sub-árvores estáticas para widgets const; divida widgets grandes para limitar o que o §setState§ reconstrói.**

### Chaves (keys): identidade em listas
**Sem chave, o Flutter casa elementos por *posição e tipo*.** **Medido: lista §[A, B, C]§ de itens com contador interno; toque duas vezes em A (A:2) e reconstrua com §[B, C]§:**
- **SEM chaves: a tela mostra §[B:2, C:0]§ — o primeiro elemento (com o estado "2 toques") foi reaproveitado para o widget B: o estado migrou para o item errado.**
- **COM §ValueKey(nome)§: §[B:0, C:0]§ — o elemento de A foi descartado e B/C mantiveram seus estados.**
**Tipos de chave:** **§ValueKey§ (valor), §ObjectKey§ (identidade de objeto), §UniqueKey§ (sempre única: força recriar), §GlobalKey§ (única no app; permite acessar o §State§ de fora e mover o widget entre pais, mas é cara: use com parcimônia).** **Use chaves em listas dinâmicas de widgets com estado (reordenação, remoção, inserção no meio).**

### O ciclo de um quadro
**§setState§ marca o elemento como "sujo" → no próximo quadro o §build§ roda → os render objects afetados refazem *layout* e *pintura* → a árvore de camadas é enviada ao motor para rasterização.** **Fases do quadro: *build* (widgets), *layout*, *paint*, *composite*, *raster* (thread separada).** **O orçamento é ≈ 16 ms por quadro a 60 Hz (≈ 8 ms a 120 Hz) para as threads de UI e raster: o DevTools (aula 17) mostra cada uma.** **Esse modelo explica três regras: (1) §build§ deve ser puro e barato; (2) não chame §setState§ durante o build; (3) divida widgets para limitar a área reconstruída.**

### Tipos de widget
- **§StatelessWidget§: sem estado mutável (aula 2).** **§StatefulWidget§ + §State§ (aula 3).** **§InheritedWidget§ (propaga dados para baixo: §Theme.of(context)§, §MediaQuery§; base do Provider/Riverpod).** **§RenderObjectWidget§ (os que desenham).** **§ProxyWidget§ (§ParentDataWidget§ como §Expanded§).**
- **§BuildContext§ é o próprio §Element§ (visto por uma interface): é por ele que se sobe a árvore (§of(context)§).**

### Testes de widget (a ferramenta deste curso)
**§flutter test§ roda o código real do framework *sem dispositivo*, em um ambiente de teste (superfície de 800×600 e dispositivo de pixel 1 por padrão): §tester.pumpWidget§ monta, §tester.pump()§ avança um quadro, §find§ localiza, §tester.tap§ interage, §expect§ verifica.** **Mede builds, árvores e layout (como acima), mas NÃO mede desempenho de renderização real (GPU, tempo de quadro): isso exige dispositivo e o DevTools em modo *profile* (aula 17).** **Todos os números desta aula e das seguintes vêm de testes assim, executados no contêiner oficial (Flutter 3.44.0).**

### Boas práticas
- **Construtores §const§ sempre que possível.**
- **Chaves em listas dinâmicas de widgets com estado.**
- **§build§ puro: sem efeitos colaterais, sem trabalho pesado.**
- **Widgets pequenos e focados: o §setState§ reconstrói só o que precisa.**
- **Não confunda widget com elemento: não guarde estado em widgets Stateless.**
- **Meça com testes e DevTools antes de otimizar.**

### Executado e não executado
**Executado:** **contagem de builds com const, reaproveitamento de elementos, chaves, contagem das três árvores.** **Não executado:** **renderização real, Impeller/Skia, tempo de quadro em dispositivo, GlobalKey entre pais, Slivers.**`,
  concepts: [
    { term: 'Widget', def: 'Descrição imutável de uma parte da interface do Flutter.' },
    { term: 'Element', def: 'Instância de um widget em um ponto da árvore, que guarda o State e é reaproveitada.' },
    { term: 'RenderObject', def: 'Objeto responsável pelo layout e pela pintura de um widget de renderização.' },
    { term: 'Reconciliação', def: 'Processo de comparar a nova descrição com a árvore existente para reaproveitar elementos.' },
    { term: 'const widget', def: 'Widget criado com construtor const, canônico e reaproveitado entre reconstruções.' },
    { term: 'Key', def: 'Identificador que influencia o casamento de elementos entre reconstruções.' },
    { term: 'BuildContext', def: 'Referência ao elemento de um widget, usada para consultar a árvore.' },
    { term: 'Impeller', def: 'Motor de renderização do Flutter que substitui o Skia em várias plataformas.' }
  ],
  examples: R`**Analogia:** **a planta, o prédio e o engenheiro.** **O widget é a planta (barata, redesenhada à vontade); o elemento é o engenheiro que acompanha a obra e lembra o que já foi feito (estado); o render object é a obra em si (paredes, medidas). Quando a planta muda um pouco, o engenheiro reaproveita a obra existente em vez de demolir; mas se a planta troca o cômodo por outro tipo, a obra é refeita, e se dois cômodos trocam de lugar sem etiqueta (key), o engenheiro confunde qual é qual.**

**Exemplo concreto (executado):** **SEM chaves: [B:2, C:0] (estado no item errado); COM ValueKey: [B:0, C:0]; filho const: 1 build; sem const mesmo com argumento fixo: 11 builds.**`,
  code: [
    { title: 'const evita a reconstrução (arvore_test.dart)', lang: 'dart', code: R`Widget build(BuildContext context) => Column(children: [
  const FilhoConst(),          // 1 build em 11 construções do pai
  FilhoN(n, 0),                // 11 builds: argumento novo
  FilhoN(0, 1),                // 11 builds: instância nova (sem const)
  const FilhoN(0, 2),          // 1 build: instância canônica
]);`, notes: [{ l: 2, t: 'A mesma instância: o Flutter pula o build.' }, { l: 4, t: 'Sem const, a instância é nova mesmo com argumentos iguais.' }] },
    { title: 'Chave para preservar o estado ao remover itens', lang: 'dart', code: R`Column(children: [for (final n in nomes) Item(n, key: ValueKey(n))])
// Item tem State com um contador; sem key, remover "A" passa o estado de A para "B".`, notes: [{ l: 1, t: 'A chave identifica o item pelo valor, não pela posição.' }] }
  ],
  bestPractices: ['Use construtores const e extraia sub-árvores estáticas.', 'Use chaves em listas dinâmicas com widgets de estado.', 'Mantenha build puro e barato.', 'Divida widgets para limitar o setState.', 'Reserve GlobalKey para casos que realmente exigem.', 'Escreva testes de widget que contem builds quando otimizar.', 'Meça no DevTools em modo profile em dispositivo real.'],
  mistakes: ['Esquecer o const e reconstruir subárvores à toa.', 'Listas sem chaves com widgets de estado.', 'setState durante o build.', 'Widgets gigantes que reconstroem tudo.', 'Confundir widget com elemento.', 'Medir desempenho no modo debug.', 'Abusar de GlobalKey.'],
  market: R`**Entender as três árvores, const e keys** **é o que separa quem "monta telas" de quem diagnostica reconstruções desnecessárias;** **é pergunta padrão em entrevistas Flutter.**`,
  summary: R`Em Flutter a interface é descrita por widgets (imutáveis e baratos), executada por elementos (reaproveitados, com o State) e desenhada por render objects (layout e pintura): em um app simples foram 347 elementos para 101 render objects. A reconciliação reaproveita o elemento quando o tipo e a chave coincidem; const evita reconstruir (1 build contra 11 em 11 construções, e sem const mesmo com argumento fixo foram 11) e as chaves evitam que o estado migre entre itens (sem chaves: [B:2, C:0]; com ValueKey: [B:0, C:0]). O quadro passa por build, layout, paint, composite e raster no orçamento de ≈ 16 ms. Testes de widget medem builds e árvores sem dispositivo, mas não o desempenho real de renderização.`,
  refs: [REF.flutterArch, REF.flutterWidgets, REF.widgetApi, REF.flutterDocs],
  cards: [
    { q: 'Qual a diferença entre Widget, Element e RenderObject?', a: 'Widget descreve (imutável), Element é a instância reaproveitada que guarda o State, RenderObject faz layout e pintura.' },
    { q: 'Por que o const evita reconstruções?', a: 'A instância canônica é idêntica entre builds: o Flutter pula o build do filho (1 contra 11 no laboratório).' },
    { q: 'Quando usar keys?', a: 'Em listas dinâmicas de widgets com estado, para o estado acompanhar o item (sem chave o estado migrou: B:2).' },
    { q: 'Por que não medir desempenho em flutter test?', a: 'O teste não usa GPU nem tempo real de quadro; use profile em dispositivo e o DevTools.' }
  ]
},
{
  id: 'fl-02', moduleId: 'm1', order: 2, minutes: 70, tags: ['StatelessWidget', 'composição', 'InheritedWidget', 'Theme', 'build', 'imutabilidade'],
  title: 'StatelessWidget: composição, dados herdados (Theme, MediaQuery) e widgets puros e testáveis',
  objectives: ['Escrever StatelessWidgets puros que dependem apenas de seus parâmetros e do contexto', 'Usar InheritedWidgets (Theme.of, MediaQuery) e entender a dependência registrada', 'Compor widgets em vez de herdar e extrair widgets em vez de métodos auxiliares', 'Testar widgets stateless com testes de widget'],
  intro: R`**Um §StatelessWidget§ não guarda estado mutável: dado o mesmo conteúdo e o mesmo contexto, produz a mesma interface.** **É a base do Flutter idiomático: telas são composições de widgets pequenos, e dados que descem pela árvore (tema, tamanho da tela, localização) chegam por §InheritedWidget§.** **Medido: a mesma string em um §Text§ de 14 px mediu 224 px de largura na escala 1,0 e 448 px na escala 2,0 do sistema.**`,
  theory: R`### Anatomia
§§§
class Cartao extends StatelessWidget {
  const Cartao({super.key, required this.titulo, this.onTap});
  final String titulo; final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Card(child: ListTile(title: Text(titulo), onTap: onTap));
}
§§§
- **Campos §final§ (imutáveis) e construtor §const§ com parâmetros nomeados (aula Dart/2).**
- **§build§ recebe o §BuildContext§ e devolve outro widget; é chamado quando o widget é inserido, quando o pai o reconstrói com um widget diferente, ou quando um InheritedWidget do qual depende muda.**
- **§build§ deve ser *puro*: sem efeitos colaterais, sem I/O, sem criar controladores ou assinaturas (essas coisas pertencem a um §State§: aula 3).**

### Composição em vez de herança
**O Flutter favorece compor widgets pequenos ("Container de Padding de Column de ...") a criar hierarquias de herança.** **Para reaproveitar visual: crie uma §class§ (um widget) em vez de um método §_buildX()§ que devolve widget: widgets permitem §const§, têm identidade própria na árvore (otimização de reconstrução: aula 1) e aparecem no DevTools; métodos auxiliares sempre reconstroem junto com o pai.**
**Medido (aula 1): 1 build para o filho §const§ contra 11 do que não era.**

### Dados herdados: InheritedWidget
**§InheritedWidget§ torna um dado acessível a toda a subárvore: §Theme.of(context)§, §MediaQuery.of(context)§/§MediaQuery.sizeOf(context)§, §Directionality§, §Localizations§, §DefaultTextStyle§.** **Quando você chama §Theme.of(context)§ dentro de §build§, o elemento se *registra como dependente*: se o tema mudar, o widget é reconstruído (§didChangeDependencies§ no Stateful: aula 3).** **Medido (§layout_test.dart§): o mesmo §Text('Finalizar compra')§ de 14 px: **224,0 px** com §textScaler.linear(1.0)§ e **448,0 px** com 2,0 (o usuário pode aumentar a fonte do sistema: o layout precisa acomodar; aula 16).** **Cuidado: §MediaQuery.of(context)§ reconstrói o widget quando QUALQUER aspecto muda (teclado, orientação...); prefira os acessos específicos §MediaQuery.sizeOf(context)§, §MediaQuery.paddingOf(context)§, que dependem só de um aspecto.**
**Padrão de uso dos dados herdados em estado: Provider e Riverpod são, no fundo, InheritedWidgets/Elements com ergonomia (aulas 6 e 7).**

### Tema (ThemeData e Material 3)
**§ThemeData(colorSchemeSeed: Colors.deepPurple, useMaterial3: true)§ gera um esquema de cores (§colorScheme§) a partir de uma cor de semente (tokens de cor do Material 3: C10.1/03); §textTheme§ define a tipografia; use §Theme.of(context).colorScheme.primary§ em vez de cores fixas para suportar modo escuro e *dynamic color*.** **Contraste: verifique os pares texto/fundo (WCAG: C10.1/03: o §primary§ roxo do baseline tem 6,44:1 sobre branco).** **§ThemeData§ separados para claro e escuro (§theme§ e §darkTheme§) e §themeMode§.**

### Widgets de uso diário (stateless)
- **Texto e ícones: §Text§, §RichText§/§Text.rich§, §Icon§, §Image.asset/network§.**
- **Material: §Scaffold§, §AppBar§, §Card§, §ListTile§, §ElevatedButton§/§FilledButton§/§TextButton§, §IconButton§, §Chip§, §NavigationBar§.**
- **Estilo/estrutura: §Padding§, §SizedBox§, §Center§, §Align§, §DecoratedBox§/§Container§, §ClipRRect§.**
- **Listas: §ListView.builder§ (aula 17), §GridView§.**
**§Container§ é conveniente, mas combina vários widgets; prefira §SizedBox§, §Padding§, §DecoratedBox§ quando precisar de apenas um efeito (mais claro e barato).**

### Callbacks e comunicação com o pai
**Widgets stateless recebem dados por parâmetros e devolvem eventos por callbacks (§VoidCallback§, §ValueChanged<T>§): "dados descem, eventos sobem" (fluxo unidirecional: C10.1/06).** **O estado fica acima (no pai Stateful, em um gerenciador de estado: aulas 6–8).** **Evite passar dezenas de parâmetros em cascata ("prop drilling"): use InheritedWidget/Provider/Riverpod.**

### Testando um StatelessWidget
§§§
await tester.pumpWidget(const MaterialApp(home: Scaffold(body: Cartao(titulo: 'Olá'))));
expect(find.text('Olá'), findsOneWidget);
§§§
**Sem estado interno, o teste é determinístico: entrada → saída.** **Para temas e escalas: embrulhe em §MaterialApp§/§MediaQuery§ e teste variações (claro/escuro, fonte 200%: o overflow vira erro de teste, como na aula 4).**

### Boas práticas
- **Widgets pequenos, imutáveis e const; um widget por responsabilidade visual.**
- **Extraia §class§ em vez de método auxiliar.**
- **Use o tema (cores e textos) em vez de valores fixos.**
- **Prefira os acessos específicos de MediaQuery.**
- **Dados descem por parâmetros; eventos sobem por callbacks.**
- **Teste variações de tema, escala de fonte e idioma.**

### Executado e não executado
**Executado:** **largura do texto por escala (224 e 448 px), builds de const (aula 1).** **Não executado:** **Material 3 dynamic color em dispositivo, Localizations, golden tests.**`,
  concepts: [
    { term: 'StatelessWidget', def: 'Widget sem estado mutável cuja interface depende só de seus parâmetros e do contexto.' },
    { term: 'InheritedWidget', def: 'Widget que disponibiliza dados para a subárvore e reconstrói os dependentes quando mudam.' },
    { term: 'Composição', def: 'Construção de interfaces combinando widgets pequenos em vez de herança.' },
    { term: 'ThemeData', def: 'Objeto que define cores, tipografia e estilos de componentes do app.' },
    { term: 'ColorScheme', def: 'Conjunto de papéis de cor do Material 3 gerado de uma cor de semente.' },
    { term: 'TextScaler', def: 'Fator que escala o tamanho do texto conforme a preferência do usuário.' },
    { term: 'Callback', def: 'Função passada a um widget para notificar eventos ao pai.' },
    { term: 'Prop drilling', def: 'Passagem de dados por muitas camadas de widgets que não os usam.' }
  ],
  examples: R`**Analogia:** **a peça de Lego.** **Um StatelessWidget é uma peça pronta: sempre igual quando recebe as mesmas cores e encaixes (parâmetros). A caixa de peças do tema (InheritedWidget) é compartilhada por todos na mesa: se você troca a cor da caixa, toda peça que a consulta é remontada.**

**Exemplo concreto (executado):** **Text("Finalizar compra") de 14 px: 224,0 px de largura na escala 1,0 e 448,0 px na 2,0.**`,
  code: [
    { title: 'Widget stateless com callback', lang: 'dart', code: R`class Cartao extends StatelessWidget {
  const Cartao({super.key, required this.titulo, this.onTap});
  final String titulo; final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Card(child: ListTile(title: Text(titulo), onTap: onTap));
}`, notes: [{ l: 2, t: 'const + nomeados + required.' }] },
    { title: 'Acessos específicos do MediaQuery', lang: 'dart', code: R`final largura = MediaQuery.sizeOf(context).width;     // depende só do tamanho
final escala = MediaQuery.textScalerOf(context);       // depende só da escala do texto`, notes: [{ l: 1, t: 'Não reconstrói quando o teclado aparece.' }] }
  ],
  bestPractices: ['Extraia widgets em classes const, não em métodos.', 'Use o tema em vez de valores fixos.', 'Use MediaQuery.sizeOf e similares.', 'Dados por parâmetros, eventos por callbacks.', 'Mantenha o build puro.', 'Teste variações de tema e escala.', 'Prefira SizedBox/Padding a Container quando bastar.'],
  mistakes: ['Métodos _buildX no lugar de widgets.', 'Cores fixas ignorando o modo escuro.', 'MediaQuery.of(context) que reconstrói demais.', 'Efeitos colaterais no build.', 'Prop drilling excessivo.', 'Ignorar a escala de fonte do usuário.', 'Container para tudo.'],
  market: R`**Código Flutter limpo é composição de widgets const pequenos e temáveis;** **revisões de código cobram essa disciplina.**`,
  summary: R`StatelessWidgets são puros: sem estado, build barato, parâmetros final e construtores const; a reutilização se faz extraindo classes (que permitem const e aparecem no DevTools) e não métodos auxiliares. Dados da subárvore chegam por InheritedWidgets (Theme.of, MediaQuery): a chamada registra a dependência e reconstrói quando muda; use os acessos específicos do MediaQuery. Um Text de 14 px mediu 224 px na escala 1,0 e 448 px na 2,0. O tema Material 3 gera o ColorScheme de uma semente e deve ser usado no lugar de cores fixas. Dados descem por parâmetros e eventos sobem por callbacks. Golden tests e dynamic color em dispositivo não foram executados.`,
  refs: [REF.flutterWidgets, REF.widgetApi, REF.flutterDocs],
  cards: [
    { q: 'Por que extrair uma classe em vez de um método _buildX?', a: 'Classes permitem const, têm identidade na árvore e evitam reconstruir junto com o pai.' },
    { q: 'O que registra Theme.of(context)?', a: 'A dependência do elemento no tema: se o tema mudar, o widget é reconstruído.' },
    { q: 'Por que preferir MediaQuery.sizeOf?', a: 'Depende só do tamanho; MediaQuery.of reconstrói a cada mudança de qualquer aspecto.' },
    { q: 'Qual o fluxo de dados entre pais e filhos?', a: 'Dados descem por parâmetros; eventos sobem por callbacks.' }
  ]
},
{
  id: 'fl-03', moduleId: 'm1', order: 3, minutes: 80, tags: ['StatefulWidget', 'State', 'initState', 'dispose', 'didUpdateWidget', 'setState', 'mounted'],
  title: 'StatefulWidget e o ciclo de vida do State: ordem real dos callbacks, setState e erros após dispose',
  objectives: ['Escrever StatefulWidgets e entender a divisão Widget/State', 'Conhecer a ordem dos callbacks (initState, didChangeDependencies, build, didUpdateWidget, deactivate, dispose)', 'Criar e liberar recursos (controllers, assinaturas, timers) com initState e dispose', 'Evitar setState após dispose e o uso de BuildContext após await'],
  intro: R`**O §State§ é o objeto de longa vida que guarda o estado mutável de um widget e seu ciclo de vida.** **Medido: a ordem real foi §construtor do State → initState → didChangeDependencies → build → didUpdateWidget 1->2 → build → build → deactivate → dispose§, e chamar §setState§ depois do §dispose§ lançou §setState() called after dispose()§ (§mounted§ era §false§).**`,
  theory: R`### Widget imutável, State mutável
§§§
class Contador extends StatefulWidget {
  const Contador({super.key, this.inicial = 0});
  final int inicial;
  @override State<Contador> createState() => _ContadorState();
}
class _ContadorState extends State<Contador> {
  late int n = widget.inicial;
  @override Widget build(BuildContext context) => FilledButton(onPressed: () => setState(() => n++), child: Text('$n'));
}
§§§
**O §StatefulWidget§ é só configuração (imutável); o §State§ vive no *Element* (aula 1) e sobrevive às reconstruções do pai enquanto o tipo e a chave não mudam.** **Acesse a configuração atual por §widget§.**

### A ordem real do ciclo de vida (medido)
**Medida em §ciclo_test.dart§ ao montar o widget, atualizá-lo com um novo valor, chamar §setState§, mudar o tema e removê-lo:**
| Ordem observada | Quando |
|---|---|
| **construtor do State, §initState§** | **uma vez, ao inserir na árvore** |
| **§didChangeDependencies§** | **logo após o §initState§ e quando um InheritedWidget do qual depende muda** |
| **§build§** | **a cada reconstrução** |
| **§didUpdateWidget(old)§ → §build§** | **o pai reconstruiu com um widget novo (compare §old§ e §widget§)** |
| **§setState§ → §build§** | **a chamada de setState** |
| **§deactivate§ → §dispose§** | **ao remover da árvore** |
**Sequência registrada: construtor do State → initState → didChangeDependencies → build → didUpdateWidget 1->2 → build → build → didUpdateWidget 2->2 → build → deactivate → dispose.** **(O terceiro §build§ veio do §setState§; o §didUpdateWidget 2->2§ do rebuild causado pela troca do tema do §MaterialApp§. Na troca de tema o framework NÃO chamou §didChangeDependencies§ nessa execução — o tema é animado; não presuma o instante: trate o callback como "pode ser chamado várias vezes".)**
**Regras por callback:**
- **§initState§: inicialize campos que dependem de §widget§ (sem §context§ de InheritedWidget: ainda não disponível), crie controladores e assine streams; chame §super.initState()§ primeiro.**
- **§didChangeDependencies§: use §Theme.of(context)§/§MediaQuery§ (e Provider) para reagir a dados herdados.**
- **§didUpdateWidget§: o pai mudou a configuração; atualize controladores (ex.: duração de um §AnimationController§) e reassine fontes se o parâmetro mudou.**
- **§dispose§: cancele assinaturas e timers, chame §dispose()§ de controllers (§AnimationController§, §TextEditingController§, §FocusNode§, §ScrollController§), depois §super.dispose()§.**
- **§deactivate§: removido da árvore (pode ser reinserido por GlobalKey).**

### setState: o que faz e o que não faz
**§setState(() { ... })§ executa a função, marca o elemento como sujo e agenda o §build§ no próximo quadro.** **Não é assíncrono: a mudança acontece dentro do callback; o *build* é que acontece depois.** **Faça só a mutação de estado dentro dele (trabalho pesado fora).** **Não chame §setState§ dentro do §build§ nem depois do §dispose§.**
**Medido: depois de remover o widget, §estado.mounted§ foi §false§ e §estado.setState(...)§ lançou "setState() called after dispose(): S#...(lifecycle state: defunct, not mounted)".** **Origem típica do bug: um §await§ (rede, atraso) que termina depois de o usuário sair da tela.** **Correções: verifique §if (!mounted) return;§ ANTES de usar §setState§ ou §context§ depois de um §await§ (o lint §use_build_context_synchronously§ avisa); cancele operações em §dispose§; use gerenciadores de estado que não dependem do ciclo da tela (aulas 6–8).**

### BuildContext depois de await
**O §context§ pode estar desmontado após um §await§: usar §Navigator.of(context)§ ou §ScaffoldMessenger.of(context)§ nesse ponto é um erro clássico.** **Padrão:** §final nav = Navigator.of(context); await op(); if (!mounted) return; nav.pop();§ **(captura antes ou testa §mounted§ — em §StatelessWidget§ use §context.mounted§).**

### Estado: onde colocar
- **Estado local e efêmero (aba selecionada, campo de texto, animação): §StatefulWidget§.**
- **Estado compartilhado (usuário, carrinho, configurações): acima na árvore e gerenciado por Provider/Riverpod/Bloc (aulas 6–8).**
- **"Lifting state up": mova o estado para o ancestral comum mais próximo dos widgets que o usam.**

### Recursos que exigem dispose
**§AnimationController§, §TextEditingController§, §FocusNode§, §ScrollController§, §StreamSubscription§, §Timer§, §TabController§, §PageController§, listeners.** **Medido (aula 15): remover um widget que animava em repetição, com §dispose§ correto, não gerou exceção; sem o dispose o ticker vazaria e o Flutter acusaria erro.** **Dica: os lints (§cancel_subscriptions§, §close_sinks§) ajudam; o DevTools mostra vazamentos de memória.**

### Boas práticas
- **Crie recursos em §initState§ e libere em §dispose§.**
- **Compare em §didUpdateWidget§ e reaja só quando o parâmetro mudou.**
- **Verifique §mounted§ após await antes de §setState§/§context§.**
- **Mantenha §setState§ pequeno e síncrono.**
- **Eleve estado compartilhado em vez de duplicá-lo.**
- **Teste o ciclo de vida com testes de widget (montar, atualizar, remover).**

### Executado e não executado
**Executado:** **ordem real dos callbacks, mounted, erro de setState após dispose.** **Não executado:** **reinserção por GlobalKey (deactivate sem dispose), AutomaticKeepAliveClientMixin, hot reload e reassemble, depuração em dispositivo.**`,
  concepts: [
    { term: 'State', def: 'Objeto de longa vida que guarda o estado mutável de um StatefulWidget.' },
    { term: 'initState', def: 'Callback chamado uma vez ao inserir o State na árvore.' },
    { term: 'didUpdateWidget', def: 'Callback chamado quando o pai fornece uma nova configuração ao mesmo State.' },
    { term: 'dispose', def: 'Callback final em que o State libera seus recursos.' },
    { term: 'mounted', def: 'Propriedade que indica se o State ainda está na árvore.' },
    { term: 'setState', def: 'Método que executa uma mudança de estado e agenda a reconstrução.' },
    { term: 'Lifting state up', def: 'Mover o estado para o ancestral comum dos widgets que o usam.' },
    { term: 'use_build_context_synchronously', def: 'Lint que avisa sobre o uso de BuildContext após um await sem verificar mounted.' }
  ],
  examples: R`**Analogia:** **o inquilino e o contrato.** **O widget é o contrato (pode ser reescrito a cada mês: didUpdateWidget); o State é o inquilino, que mora ali (initState = mudança, dispose = entrega das chaves). Tentar entregar uma encomenda ao inquilino depois que ele saiu (setState após dispose) gera erro.**

**Exemplo concreto (executado):** **construtor → initState → didChangeDependencies → build → didUpdateWidget 1->2 → build → build → ... → deactivate → dispose; depois disso mounted=false e setState lança "called after dispose()".**`,
  code: [
    { title: 'Criar e liberar recursos', lang: 'dart', code: R`class _TelaState extends State<Tela> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 300));
  StreamSubscription<int>? sub;
  @override void initState() { super.initState(); sub = widget.fluxo.listen((v) { if (mounted) setState(() => valor = v); }); }
  @override void dispose() { sub?.cancel(); c.dispose(); super.dispose(); }
}`, notes: [{ l: 4, t: 'Verifique mounted antes de setState.' }, { l: 5, t: 'Libere antes do super.dispose().' }] },
    { title: 'Contexto depois de await', lang: 'dart', code: R`Future<void> salvar() async {
  await repo.salvar(dados);
  if (!mounted) return;                 // a tela pode ter sido fechada
  Navigator.of(context).pop();
}`, notes: [{ l: 3, t: 'Evita o erro clássico de BuildContext desmontado.' }] }
  ],
  bestPractices: ['Libere todo recurso criado em initState dentro de dispose.', 'Reaja a mudanças de parâmetros em didUpdateWidget.', 'Verifique mounted após qualquer await antes de setState ou context.', 'Mantenha setState síncrono e pequeno.', 'Eleve o estado compartilhado.', 'Teste montagem, atualização e remoção.', 'Ative os lints de cancelamento e de BuildContext.'],
  mistakes: ['setState depois de dispose.', 'Usar context após await.', 'Esquecer de cancelar assinaturas e controladores.', 'Trabalho pesado dentro de setState.', 'Ler InheritedWidget no initState.', 'Duplicar estado entre pai e filho.', 'Presumir a ordem exata de didChangeDependencies.'],
  market: R`**O ciclo de vida do State e os erros de "setState after dispose" são pergunta recorrente;** **mostrar a ordem medida e os guardas com mounted** **indica quem já corrigiu esses bugs em produção.**`,
  summary: R`O StatefulWidget guarda a configuração e o State, de longa vida, guarda o estado mutável. A ordem medida foi: construtor do State, initState, didChangeDependencies, build, didUpdateWidget (ao receber um widget novo do pai), build, setState → build, deactivate e dispose. initState cria recursos e dispose os libera; didUpdateWidget reage a novos parâmetros. Depois do dispose, mounted é false e setState lança "setState() called after dispose()"; após qualquer await verifique mounted antes de usar setState ou context. Estado compartilhado sobe na árvore e vai para Provider, Riverpod ou Bloc. Reinserção por GlobalKey e keep-alive não foram executados.`,
  refs: [REF.stateApi, REF.flutterWidgets, REF.flutterDocs],
  cards: [
    { q: 'Qual a ordem inicial dos callbacks de um State?', a: 'Construtor, initState, didChangeDependencies e build.' },
    { q: 'Como evitar setState após dispose?', a: 'Verificar mounted após os await e cancelar assinaturas e timers em dispose.' },
    { q: 'Para que serve didUpdateWidget?', a: 'Reagir a uma nova configuração do pai, comparando o widget antigo e o atual.' },
    { q: 'O que sempre liberar em dispose?', a: 'Controllers, assinaturas, timers e listeners criados no State.' }
  ]
},
{
  id: 'fl-04', moduleId: 'm1', order: 4, minutes: 85, tags: ['layout', 'Row', 'Column', 'Stack', 'Expanded', 'constraints', 'overflow', 'LayoutBuilder'],
  title: 'Layout: restrições descem, tamanhos sobem, Row/Column/Stack/Expanded e os erros clássicos, medidos',
  objectives: ['Aplicar a regra central do layout: restrições descem, tamanhos sobem, o pai posiciona', 'Usar Row, Column, Expanded/Flexible, Stack/Positioned, Align, Padding, SizedBox e Wrap', 'Diagnosticar os erros de overflow e de viewport sem altura', 'Inspecionar restrições com LayoutBuilder e testar o layout'],
  intro: R`**O layout do Flutter segue uma regra de uma linha: *constraints go down, sizes go up, parent sets position*.** **Medido: em uma §Row§ de 800 px com um §SizedBox§ de 100 px, dois §Expanded§ de flex 1 e 2 receberam 233,33 e 466,67 px; três caixas de 300 px na mesma linha estouraram "A RenderFlex overflowed by 100 pixels on the right"; e um §ListView§ dentro de uma §Column§ gerou "Vertical viewport was given unbounded height" (14 erros em cascata), resolvido com §Expanded§.**`,
  theory: R`### A regra de ouro
**1. O pai passa ao filho *restrições* (largura e altura mínimas e máximas). 2. O filho escolhe um tamanho DENTRO delas e o devolve. 3. O pai posiciona o filho.** **Consequências: um widget não conhece sua posição, não escolhe o tamanho livremente e depende do pai.** **Restrições são "apertadas" (min = max: tamanho fixo), "soltas" (min = 0) ou "ilimitadas" (max = infinito, comum na direção de rolagem).**
**Medido (§LayoutBuilder§ mostrando as restrições recebidas):**
| Posição | Restrições recebidas |
|---|---|
| **dentro de §SizedBox(width: 300, height: 200)§** | **§BoxConstraints(w=300.0, h=200.0)§ (apertadas)** |
| **dentro de §Align§** | **§0.0<=w<=800.0, 0.0<=h<=Infinity§ (soltas na tela de 800 px; altura ilimitada na §Column§)** |
| **§Flexible§ em uma §Column§** | **§0.0<=w<=800.0, 0.0<=h<=400.0§ (a altura do espaço restante)** |

### Row, Column e Expanded
**§Row§ (horizontal) e §Column§ (vertical) são *flex*: o eixo principal (§mainAxisAlignment§: start, center, spaceBetween...) e o eixo transversal (§crossAxisAlignment§).** **Filhos normais recebem o tamanho que querem no eixo principal (até o limite); §Expanded§/§Flexible§ dividem o espaço restante pelos §flex§.** **Medido: §Row§ de 800 px: §SizedBox§ de 100 px; restantes 700 px divididos em flex 1:2 → **233,33 px** e **466,67 px**.** **§Expanded§ = §Flexible(fit: FlexFit.tight)§ (ocupa o espaço); §Flexible(fit: loose)§ aceita ser menor.** **§Spacer§ ocupa espaço vazio.** **§MainAxisSize.min§ faz a linha/coluna encolher ao conteúdo.**

### Stack, Align e posicionamento
**§Stack§ sobrepõe filhos (o último fica na frente): filhos não posicionados seguem §alignment§; §Positioned(top: .., left: ..)§ os coloca em relação à caixa do Stack.** **§Align§, §Center§ posicionam um filho dentro do espaço do pai; §Padding§ afasta; §SizedBox§ fixa tamanho (ou §SizedBox.expand§); §ConstrainedBox§/§UnconstrainedBox§ alteram restrições; §FittedBox§ escala o filho; §AspectRatio§ fixa a proporção; §Wrap§ quebra linha quando falta espaço (use no lugar de uma Row que estouraria); §IntrinsicWidth/Height§ são caros (evite).**

### Erros clássicos (medidos)
1. **Overflow: "A RenderFlex overflowed by 100 pixels on the right."** **Três §SizedBox§ de 300 px em uma §Row§ de 800 px (900 px de conteúdo) estouram em 100 px: no modo debug aparece a faixa listrada amarela e preta. Soluções: §Expanded§/§Flexible§ nos filhos, §Wrap§, rolagem (§SingleChildScrollView§), reduzir conteúdo, §FittedBox§.**
2. **Viewport sem altura: "Vertical viewport was given unbounded height." (14 erros relatados em cascata).** **Uma §Column§ dá altura ILIMITADA a seus filhos e um §ListView§ (que quer ocupar o máximo) precisa de uma altura limitada: o resultado é o erro. Correção medida: embrulhar em §Expanded§ (a lista passa a ter a altura restante: sem exceção), ou usar §shrinkWrap: true§ (com cuidado: perde a virtualização) ou §SizedBox§ com altura.**
3. **Texto com fonte aumentada:** **em uma tela de 320 px com texto em 200%, uma §Row§ com um §Text§ longo e um §Icon§ estourou em **636 pixels** (medido): envolva o texto em §Expanded§/§Flexible§ e permita quebra (§softWrap§, §maxLines§, §overflow: TextOverflow.ellipsis§).**
4. **Altura ilimitada em §Container§/§Expanded§ fora de Flex: "RenderBox was not laid out" ou "Incorrect use of ParentDataWidget" (§Expanded§ só dentro de §Row§/§Column§/§Flex§).**

### LayoutBuilder e construtores responsivos
**§LayoutBuilder(builder: (context, constraints) { ... })§ expõe as restrições e permite escolher a árvore pelo espaço disponível (base das interfaces adaptativas: aula 16).** **§MediaQuery§ dá o tamanho da TELA/janela; §LayoutBuilder§ dá o tamanho do PAI: use este em componentes reutilizáveis.**

### Sobre unidades e densidade
**Flutter usa *pixels lógicos* (independentes de densidade): um dispositivo com razão de pixels 3,0 desenha 3×3 pixels físicos por pixel lógico.** **Nos testes use §tester.view.physicalSize§ e §devicePixelRatio§ (aqui: 800×600 com razão 1,0).**

### Testando o layout
**§tester.getSize(find.byKey(...))§ e §tester.getTopLeft(...)§ medem a posição real; §tester.takeException()§ captura erros de layout (overflow) em testes de widget: assim um *overflow* vira falha de teste antes de chegar ao usuário.** **Testes com escala de fonte 200% e telas estreitas (320 px) previnem o erro nº 3.**

### Boas práticas
- **Pense em restrições: quem decide o tamanho? Qual restrição chega?**
- **Use Expanded/Flexible em Row/Column quando o conteúdo variável puder estourar.**
- **Prefira ListView/GridView com altura limitada (Expanded) a shrinkWrap.**
- **Teste telas estreitas e fonte grande; trate overflow como falha.**
- **Prefira Wrap, FittedBox e rolagem a tamanhos fixos.**
- **Evite aninhamento profundo: extraia widgets.**

### Executado e não executado
**Executado:** **flex 1:2 em 800 px, overflow de 100 px, viewport sem altura, restrições por LayoutBuilder, escala de texto, overflow de 636 px a 200%.** **Não executado:** **Slivers, CustomMultiChildLayout, renderização em dispositivos de diferentes densidades.**`,
  concepts: [
    { term: 'Restrições (constraints)', def: 'Limites mínimo e máximo de largura e altura que o pai impõe ao filho.' },
    { term: 'Expanded', def: 'Widget que faz o filho ocupar o espaço restante do eixo principal de uma Row ou Column.' },
    { term: 'Flex', def: 'Fator de divisão do espaço restante entre filhos flexíveis.' },
    { term: 'Overflow', def: 'Erro em que o conteúdo é maior que o espaço disponível.' },
    { term: 'Stack', def: 'Widget que sobrepõe os filhos, com posicionamento opcional.' },
    { term: 'LayoutBuilder', def: 'Widget que expõe as restrições do pai para construir a interface.' },
    { term: 'Pixel lógico', def: 'Unidade independente de densidade usada pelo layout do Flutter.' },
    { term: 'Altura ilimitada', def: 'Restrição sem máximo, comum na direção de rolagem, incompatível com widgets que querem ocupar tudo.' }
  ],
  examples: R`**Analogia:** **o síndico, as vagas e os carros.** **O síndico (pai) informa a faixa de vaga disponível (restrições); cada motorista (filho) escolhe como estacionar dentro dela; o síndico decide onde fica cada vaga. Se três ônibus de 300 pés tentam entrar em um corredor de 800 (overflow), alguém precisa ceder; e uma fila infinita de carros (ListView) não cabe em um corredor sem fim (Column).**

**Exemplo concreto (executado):** **Row de 800 px: flex 1:2 → 233,33 e 466,67 px; 3 × 300 px → overflow de 100 px; ListView em Column → "Vertical viewport was given unbounded height"; em Expanded → sem exceção.**`,
  code: [
    { title: 'Dividir o espaço com flex (layout_test.dart)', lang: 'dart', code: R`Row(children: [
  Expanded(flex: 1, child: Container(key: const Key('a'))),   // 233,33 px
  Expanded(flex: 2, child: Container(key: const Key('b'))),   // 466,67 px
  const SizedBox(width: 100, height: 10),
])`, notes: [{ l: 2, t: 'Espaço restante: 700 px, dividido 1:2.' }] },
    { title: 'Lista em uma coluna', lang: 'dart', code: R`Column(children: [
  const Text('Título'),
  Expanded(child: ListView.builder(itemCount: n, itemBuilder: (_, i) => Text('linha $i'))),   // altura limitada
])`, notes: [{ l: 3, t: 'Sem o Expanded: altura ilimitada → exceção.' }] }
  ],
  bestPractices: ['Raciocine por restrições antes de ajustar tamanhos.', 'Use Expanded/Flexible para conteúdo variável.', 'Use Wrap, FittedBox ou rolagem para evitar overflow.', 'Teste telas estreitas e escala de fonte alta, capturando exceções.', 'Use LayoutBuilder em componentes reutilizáveis.', 'Evite shrinkWrap em listas grandes.', 'Evite IntrinsicHeight/Width e aninhamentos profundos.'],
  mistakes: ['ListView direto em Column.', 'Row com texto longo sem Flexible.', 'Tamanhos fixos que ignoram a escala de fonte.', 'Expanded fora de Flex.', 'Confundir MediaQuery com LayoutBuilder.', 'Aninhar Container sem necessidade.', 'Ignorar o erro amarelo e preto do overflow.'],
  market: R`**Os erros de layout (overflow e altura ilimitada) são o primeiro obstáculo de quem aprende Flutter;** **explicá-los pela regra das restrições** **mostra domínio do modelo de layout.**`,
  summary: R`O layout do Flutter segue constraints descem, sizes sobem e o pai posiciona. Medido: em uma Row de 800 px com um SizedBox de 100 px, Expanded com flex 1 e 2 receberam 233,33 e 466,67 px; três caixas de 300 px estouraram 100 pixels; um ListView em uma Column gerou "Vertical viewport was given unbounded height" (14 erros em cascata) e funcionou dentro de Expanded; com texto em 200% numa tela de 320 px o overflow foi de 636 pixels. LayoutBuilder revela as restrições recebidas (apertadas no SizedBox, soltas no Align, 0 a 400 no Flexible). Testes com takeException transformam overflow em falha de teste. Slivers e densidades reais não foram executados.`,
  refs: [REF.flutterLayout, REF.flutterConstraints, REF.flutterDocs],
  cards: [
    { q: 'Qual a regra central do layout do Flutter?', a: 'Restrições descem, tamanhos sobem e o pai define a posição.' },
    { q: 'Por que ListView em Column causa erro?', a: 'A Column dá altura ilimitada e o ListView precisa de altura limitada; use Expanded.' },
    { q: 'Como o flex 1:2 dividiu 700 px?', a: '233,33 e 466,67 px.' },
    { q: 'Como evitar overflow de texto com fonte grande?', a: 'Flexible/Expanded no texto, quebra de linha ou ellipsis e testes com escala 200%.' }
  ]
},
{
  id: 'fl-05', moduleId: 'm2', order: 5, minutes: 85, tags: ['Navigator', 'go_router', 'rotas', 'deep link', 'redirect', 'parâmetros', 'pilha de navegação'],
  title: 'Navegação e roteamento: Navigator, pilha de rotas, go_router, parâmetros, redirect e deep links, executados',
  objectives: ['Usar o Navigator imperativo (push/pop) e entender a pilha de rotas', 'Declarar rotas com go_router, parâmetros de caminho e de consulta e redirecionamento', 'Diferenciar go e push e a pilha resultante', 'Tratar deep links e proteção de rotas'],
  intro: R`**Navegar é manipular uma pilha de telas e mapear URLs/links para elas.** **Executado: §Navigator.pushNamed§ registrou §[push /, push /detalhe, pop /detalhe]§ e manteve a rota de baixo montada (2 §Scaffold§ na árvore); com go_router, §go('/produto/42?cor=azul')§ resultou em "produto 42 cor=azul" sem rota para voltar, §push§ empilhou, um redirect mandou o usuário deslogado de §/conta§ para §login volta=/conta§ e o deep link inicial §/produto/99?cor=verde§ abriu a tela certa.**`,
  theory: R`### Navigator: a pilha imperativa
**§Navigator§ mantém uma *pilha de rotas*: §push§ empilha, §pop§ desempilha, §pushReplacement§ troca o topo, §pushAndRemoveUntil§ limpa até um ponto.** **Medido (§navegacao_test.dart§): observador registrou §[push /, push /detalhe, pop /detalhe]§; com duas rotas na pilha, os dois §Scaffold§ continuam montados na árvore (a de baixo fica fora da tela, mas viva, mantendo seu estado); depois do §pop§ restou 1.** **Implicações: a tela de baixo mantém seu estado, mas também seu custo; rotas empilhadas "infinitamente" vazam memória.** **Dados entre telas: argumentos na chamada (§pushNamed(arguments:)§ ou construtor na rota), resultado no retorno (§final r = await Navigator.push<T>(...)§; use §mounted§ depois do await: aula 3).** **O botão voltar do sistema/gesto chama §pop§ (§PopScope§ intercepta, por exemplo, para confirmar saída).**

### Navigator 2.0 e go_router
**O Navigator imperativo não mapeia URLs, deep links nem o histórico do navegador (web).** **O Flutter oferece a API declarativa (§Router§), pesada de usar direto; o pacote oficial §go_router§ a encapsula:** **rotas declaradas por caminho, parâmetros, redirecionamento, navegação aninhada (§ShellRoute§/§StatefulShellRoute§ para abas) e integração com deep links.**
§§§
final router = GoRouter(initialLocation: '/', redirect: ..., routes: [
  GoRoute(path: '/', builder: (_, __) => const Home()),
  GoRoute(path: '/produto/:id', builder: (_, st) => Produto(id: st.pathParameters['id']!, cor: st.uri.queryParameters['cor'])),
]);
MaterialApp.router(routerConfig: router)
§§§

### go x push (medido)
- **§context.go('/produto/42?cor=azul')§ SUBSTITUI a pilha pelo destino (e pelos pais declarados): medido: tela "produto 42 cor=azul" e **§canPop() = false§** (não há como voltar).**
- **§context.push('/produto/7')§ EMPILHA sobre a tela atual: "produto 7 cor=null" (sem a consulta) e **§canPop() = true§**; §pop()§ volta.**
**Regra: use §go§ para navegação "de URL" (menu, abas, links) e §push§ para fluxos que precisam voltar (detalhe, seleção).** **Parâmetros: §state.pathParameters['id']§ (obrigatórios no caminho), §state.uri.queryParameters['cor']§ (opcionais), §state.extra§ (objeto em memória: NÃO sobrevive a deep links nem recarga: use só para dados efêmeros).**

### Redirect e proteção de rotas (medido)
**§redirect: (context, state) => ...§ roda antes de cada navegação: devolve outra localização ou §null§ para seguir.** **No laboratório, com o usuário deslogado, §go('/conta')§ foi redirecionado para §/login?volta=%2Fconta§ e a tela mostrou "login volta=/conta" (a tela de login recupera o destino original); depois de "logar", §go('/conta')§ abriu "conta".** **Para reavaliar o redirect quando o estado de autenticação muda, passe §refreshListenable§ (um §ChangeNotifier§ que notifica no login/logout).** **Atenção: o redirect protege a NAVEGAÇÃO NO CLIENTE; a segurança real continua no servidor (autorização por requisição: C7).**

### Deep links
**Deep links abrem o app em uma tela específica a partir de uma URL:** **Android *App Links* (§intent-filter§ com §autoVerify§ e arquivo §assetlinks.json§ no domínio), iOS *Universal Links* (arquivo §apple-app-site-association§ e §Associated Domains§), esquemas personalizados (§meuapp://§), e na web a própria URL.** **Com go_router, a rota que casa com o caminho recebido é aberta e a pilha é construída a partir dos pais declarados.** **Medido: com §initialLocation: '/produto/99?cor=verde'§ a primeira tela foi "produto 99 cor=verde".** **O teste de verificação do domínio, o manifesto e a configuração nativa NÃO foram executados (exigem dispositivo e domínio).**

### Navegação aninhada e abas
**§StatefulShellRoute.indexedStack§ mantém uma pilha por aba (cada aba preserva seu histórico e estado); §ShellRoute§ apresenta um "casco" comum (barra de navegação) em torno de rotas filhas.** **Transições: §CustomTransitionPage§; navegação em tablets (rail/menu lateral: aula 16).**

### Boas práticas
- **Rotas nomeadas/tipadas e caminhos centralizados.**
- **go para links e abas; push para fluxos que voltam.**
- **IDs em parâmetros de caminho, filtros opcionais na consulta, objetos grandes não vão em extra.**
- **Redirect para autenticação, com refreshListenable e retorno ao destino.**
- **Teste a navegação (rotas, pilha, redirect) em testes de widget.**
- **Não confie no cliente para segurança.**

### Executado e não executado
**Executado:** **push/pop com observador, go x push, parâmetros de caminho e consulta, redirect, deep link inicial.** **Não executado:** **App Links/Universal Links reais, ShellRoute/abas, transições personalizadas, navegação na web (histórico do navegador).**`,
  concepts: [
    { term: 'Navigator', def: 'Gerenciador de uma pilha de rotas com operações push e pop.' },
    { term: 'go_router', def: 'Pacote oficial de roteamento declarativo baseado em caminhos e URLs.' },
    { term: 'Deep link', def: 'Link que abre diretamente uma tela específica do app.' },
    { term: 'Redirect', def: 'Função que desvia a navegação para outro caminho antes de abrir a rota.' },
    { term: 'Parâmetro de caminho', def: 'Parte variável da URL, como :id em /produto/:id.' },
    { term: 'ShellRoute', def: 'Rota que envolve rotas filhas em uma estrutura comum, como a barra de navegação.' },
    { term: 'App Links', def: 'Links verificados do Android que abrem o app para um domínio próprio.' },
    { term: 'PopScope', def: 'Widget que intercepta o gesto ou botão de voltar.' }
  ],
  examples: R`**Analogia:** **a pilha de pratos e o mapa da cidade.** **O Navigator é a pilha de pratos: você coloca e tira do topo. O go_router é o mapa com endereços: dado um endereço (URL), ele leva direto ao prato certo (e monta os pratos de baixo), sem depender da ordem em que você os empilhou. O porteiro (redirect) desvia quem não tem crachá.**

**Exemplo concreto (executado):** **go('/produto/42?cor=azul') → "produto 42 cor=azul", canPop=false; push('/produto/7') → canPop=true; deslogado em /conta → "login volta=/conta"; deep link inicial → "produto 99 cor=verde".**`,
  code: [
    { title: 'Rotas, parâmetros e redirect (navegacao_test.dart)', lang: 'dart', code: R`GoRouter(
  redirect: (ctx, st) => (!logado() && st.matchedLocation.startsWith('/conta'))
      ? '/login?volta=DOLAR{Uri.encodeComponent(st.uri.toString())}' : null,
  routes: [
    GoRoute(path: '/produto/:id', builder: (_, st) => Text('produto DOLAR{st.pathParameters['id']} cor=DOLAR{st.uri.queryParameters['cor']}')),
  ],
);`, notes: [{ l: 2, t: 'null = segue; outra string = desvia.' }, { l: 5, t: 'Parâmetro de caminho e de consulta.' }] },
    { title: 'go x push', lang: 'dart', code: R`context.go('/produto/42');     // troca a pilha (sem voltar)
context.push('/produto/7');    // empilha (pode voltar)
final pode = GoRouter.of(context).canPop();`, notes: [{ l: 1, t: 'Para links e abas.' }, { l: 2, t: 'Para fluxos que voltam.' }] }
  ],
  bestPractices: ['Centralize as rotas e use caminhos claros.', 'Use go para links e abas e push para fluxos que voltam.', 'Parâmetros de caminho para IDs; consulta para filtros.', 'Evite extra para dados que precisam sobreviver a deep links.', 'Redirect com refreshListenable e retorno ao destino original.', 'Teste a navegação em testes de widget.', 'Mantenha a segurança no servidor.'],
  mistakes: ['Empilhar rotas sem limite.', 'Usar extra e perder o dado em deep links.', 'Depender do redirect como única proteção.', 'Misturar Navigator imperativo e go_router sem critério.', 'Esquecer de configurar App Links/Universal Links.', 'Usar o context depois do await sem verificar mounted.', 'Rotas sem tratamento de 404.'],
  market: R`**go_router é o padrão recomendado e o roteamento com deep links e proteção de rotas** **é requisito em apps com login e marketing por links.**`,
  summary: R`O Navigator mantém uma pilha de rotas (push, pop): o observador registrou [push /, push /detalhe, pop /detalhe] e a rota de baixo continuou montada. O go_router declara rotas por caminho com parâmetros (/produto/:id) e consulta, redirect e deep links: go('/produto/42?cor=azul') substituiu a pilha (canPop=false), push empilhou (canPop=true), o redirect levou o deslogado de /conta a "login volta=/conta" e o deep link inicial /produto/99?cor=verde abriu a tela certa. O redirect protege só o cliente; a segurança fica no servidor. App Links e Universal Links, ShellRoute e web não foram executados.`,
  refs: [REF.flutterNav, REF.goRouter, REF.flutterDocs],
  cards: [
    { q: 'Qual a diferença entre go e push no go_router?', a: 'go substitui a pilha (canPop=false no laboratório); push empilha e permite voltar.' },
    { q: 'Para que serve o redirect?', a: 'Desviar a navegação antes de abrir a rota, por exemplo para o login, preservando o destino.' },
    { q: 'Por que evitar extra para dados importantes?', a: 'Ele não sobrevive a deep links nem a recarga; use parâmetros de caminho ou consulta.' },
    { q: 'O redirect basta para proteger uma tela?', a: 'Não: protege o cliente; a autorização real é do servidor.' }
  ]
},
{
  id: 'fl-06', moduleId: 'm2', order: 6, minutes: 80, tags: ['Provider', 'ChangeNotifier', 'InheritedWidget', 'select', 'watch', 'read'],
  title: 'Estado com Provider: ChangeNotifier, watch/read/select e o custo de reconstruir, medido',
  objectives: ['Usar ChangeNotifier e ChangeNotifierProvider para expor estado à árvore', 'Distinguir context.watch, context.read e context.select e usar Consumer/Selector', 'Medir reconstruções e escolher o escopo certo para evitá-las', 'Reconhecer os limites do Provider e quando migrar para Riverpod ou Bloc'],
  intro: R`**Provider é o pacote que tornou o InheritedWidget ergonômico: expõe um objeto observável a toda uma subárvore e reconstrói só quem depende dele.** **Medido: com um modelo de dois campos (§a§ e §b§) e 10 mudanças em §b§ mais uma em §a§, um widget com §context.watch<Modelo>()§ reconstruiu 12 vezes e outro com §context.select((m) => m.a)§, apenas 2.**`,
  theory: R`### O problema e a ideia
**Estado compartilhado precisa chegar a vários widgets sem passar por parâmetros ("prop drilling") e sem que cada mudança reconstrua tudo.** **O §InheritedWidget§ (aula 2) resolve a propagação; o Provider o embrulha com criação, descarte e escuta automáticos.**

### ChangeNotifier + ChangeNotifierProvider
§§§
class Modelo extends ChangeNotifier {
  int a = 0, b = 0;
  void incA() { a++; notifyListeners(); }
  void incB() { b++; notifyListeners(); }
}
ChangeNotifierProvider(create: (_) => Modelo(), child: const App())
§§§
**§ChangeNotifier§ (do Flutter) avisa os ouvintes com §notifyListeners()§.** **§ChangeNotifierProvider§ cria o modelo (§create§ é *preguiçoso*: só na primeira leitura), o descarta com §dispose§ e o expõe à subárvore.** **Para valores já existentes use §.value§ (não descarta).**

### watch, read e select (medido)
| API | Reconstrói quando | Uso |
|---|---|---|
| **§context.watch<T>()§** | **QUALQUER mudança em T** | **dentro do §build§ para exibir dados** |
| **§context.select<T, R>((m) => m.campo)§** | **só quando o valor selecionado muda** | **dentro do §build§, para uma parte** |
| **§context.read<T>()§** | **nunca (leitura única)** | **em callbacks (§onPressed§), §initState§** |
**Medido (§estado_test.dart§): 1 build inicial + 10 mudanças em §b§ + 1 em §a§ = 12:** **§watch<Modelo>()§ reconstruiu **12 vezes**; §select((m) => m.a)§ **2 vezes** (inicial e quando §a§ mudou).** **Regras: nunca use §watch§ em callbacks e §read§ no §build§ para exibir dados (a UI não atualizaria).** **Equivalentes em widgets: §Consumer<T>§ (builder com o modelo; limita a reconstrução ao builder), §Selector<T, R>§ (seleção + builder), §Consumer§ com §child§ para partes estáticas.**

### Outros tipos de provider
- **§Provider<T>§: valor imutável (serviços, repositórios).**
- **§ProxyProvider§: depende de outros providers.**
- **§FutureProvider§/§StreamProvider§: expõem Future/Stream com estado de carregamento (existem, mas hoje costuma-se preferir Riverpod/Bloc para esse papel).**
- **§MultiProvider§ agrupa vários.**
**Escopo: o provider deve ficar ACIMA de todos os widgets que o usam (inclusive de rotas novas do Navigator: provider de tela empilhada não é visto por outras rotas; coloque acima do §MaterialApp§ o que for global).** **Erro comum: "Could not find the correct Provider<T> above this widget" (provider fora do escopo da subárvore).**

### Imutabilidade e granularidade
**Mutar campos de um §ChangeNotifier§ e notificar é simples, mas o §notifyListeners§ não compara valores: qualquer chamada notifica todos os que fazem §watch§.** **Estratégias: dividir em vários notifiers menores (um por responsabilidade), usar §select§, notificar só quando o valor realmente mudar (§if (novo == atual) return;§), expor estado imutável (§copyWith§) em vez de campos mutáveis, e manter lógica de negócio fora da UI.** **O Provider não impõe padrão de estado assíncrono, cancelamento nem testes; essas decisões são suas (daí Riverpod e Bloc).**

### Testes
**Teste o ChangeNotifier como uma classe comum (sem widgets): chame os métodos e verifique estado e notificações (um listener contador).** **Teste de widget: envolva em §ChangeNotifierProvider.value(value: fake)§ para injetar modelos simulados.**

### Provider hoje
**Provider continua mantido e adequado a apps pequenos e médios; a documentação do Flutter o lista como uma das abordagens; o próprio autor criou o Riverpod como sucessor conceitual (aula 7).** **Decida pela equipe e pela complexidade: estado assíncrono, injeção por escopo, testes e escala favorecem Riverpod/Bloc.**

### Boas práticas
- **Posicione o provider no menor escopo que cubra os consumidores, e globais acima do MaterialApp.**
- **Use select/Selector para limitar reconstruções.**
- **read em callbacks; watch/select no build.**
- **Notifiers pequenos e coesos; notifique só se mudou.**
- **Lógica de negócio fora de widgets e testável sem UI.**
- **Prefira estado imutável quando crescer.**

### Executado e não executado
**Executado:** **watch x select com contagem de builds.** **Não executado:** **ProxyProvider, FutureProvider/StreamProvider, MultiProvider, testes com ChangeNotifierProvider.value, DevTools Provider.**`,
  concepts: [
    { term: 'ChangeNotifier', def: 'Classe observável que notifica ouvintes por notifyListeners.' },
    { term: 'ChangeNotifierProvider', def: 'Widget do pacote provider que cria e expõe um ChangeNotifier à subárvore.' },
    { term: 'context.watch', def: 'Leitura que escuta o provider e reconstrói o widget a cada mudança.' },
    { term: 'context.read', def: 'Leitura única do provider sem escutar mudanças.' },
    { term: 'context.select', def: 'Leitura que reconstrói só quando o valor selecionado muda.' },
    { term: 'Consumer', def: 'Widget que escuta um provider e reconstrói apenas seu builder.' },
    { term: 'Escopo do provider', def: 'Parte da árvore em que o provider é visível.' },
    { term: 'notifyListeners', def: 'Método que avisa todos os ouvintes de um ChangeNotifier sobre uma mudança.' }
  ],
  examples: R`**Analogia:** **o quadro de avisos do prédio.** **O ChangeNotifier é o síndico que afixa um aviso e toca o sino (notifyListeners). watch é o morador que sai correndo a cada toque, mesmo que o aviso não seja com ele; select é o que só levanta se o aviso for sobre o seu apartamento; read é quem olha o quadro uma vez ao passar.**

**Exemplo concreto (executado):** **12 notificações (1 inicial + 10 de b + 1 de a): watch reconstruiu 12 vezes; select(a) reconstruiu 2 vezes.**`,
  code: [
    { title: 'watch x select (estado_test.dart)', lang: 'dart', code: R`Builder(builder: (c) => Text('wDOLAR{c.watch<Modelo>().a}'))                       // 12 builds
Builder(builder: (c) => Text('sDOLAR{c.select<Modelo, int>((m) => m.a)}'))           // 2 builds
ElevatedButton(onPressed: () => context.read<Modelo>().incB(), child: const Text('b'))   // read no callback`, notes: [{ l: 2, t: 'Só reconstrói quando a muda.' }, { l: 3, t: 'read nunca escuta.' }] }
  ],
  bestPractices: ['Use select ou Selector para limitar reconstruções.', 'read em callbacks e watch/select no build.', 'Divida modelos grandes em notifiers coesos.', 'Notifique apenas quando o valor mudou.', 'Coloque providers globais acima do MaterialApp.', 'Teste os notifiers sem widgets.', 'Considere Riverpod/Bloc quando a complexidade crescer.'],
  mistakes: ['watch dentro de callbacks.', 'read no build para exibir dados.', 'Provider fora do escopo dos consumidores.', 'Notifier gigante com tudo.', 'Mutar estado sem notificar.', 'Notificar sem mudança real.', 'Lógica de negócio nos widgets.'],
  market: R`**Provider ainda é muito presente em bases Flutter existentes;** **saber quando usar watch, read e select** **evita reconstruções desnecessárias e é pergunta clássica.**`,
  summary: R`Provider expõe ChangeNotifiers à subárvore por InheritedWidget: ChangeNotifierProvider cria o modelo de forma preguiçosa e o descarta. context.watch reconstrói a cada mudança, context.select só quando o valor selecionado muda e context.read é leitura única para callbacks. Medido: com 1 build inicial, 10 mudanças em b e 1 em a, watch reconstruiu 12 vezes e select(a), 2. O provider deve estar acima de todos os consumidores; modelos pequenos, notificação só quando muda e lógica fora da UI mantêm o código testável. ProxyProvider, StreamProvider e testes com .value não foram executados.`,
  refs: [REF.provider, REF.flutterState, REF.flutterDocs],
  cards: [
    { q: 'Qual a diferença entre watch, select e read?', a: 'watch reconstrói a cada mudança; select só se o valor selecionado muda; read não escuta (callbacks).' },
    { q: 'Quantos builds teve o watch no laboratório?', a: '12 (1 inicial + 10 de b + 1 de a), contra 2 do select(a).' },
    { q: 'Onde posicionar um provider global?', a: 'Acima do MaterialApp, para valer em todas as rotas.' },
    { q: 'Quando considerar migrar do Provider?', a: 'Estado assíncrono complexo, escopos, testes e escala favorecem Riverpod ou Bloc.' }
  ]
}
];
