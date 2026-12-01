// C10.7 — Flutter. Aulas fl-15 a fl-21.
import { REF as B } from './c107-b.mjs';
const R = String.raw;
export const REF = {
  ...B,
  flutterAnimations: { title: 'Flutter — Introduction to animations', url: 'https://docs.flutter.dev/ui/animations', kind: 'guia' },
  flutterImplicit: { title: 'Flutter — Implicit animations', url: 'https://docs.flutter.dev/ui/animations/implicit-animations', kind: 'guia' },
  flutterAdaptive: { title: 'Flutter — Adaptive and responsive design', url: 'https://docs.flutter.dev/ui/adaptive-responsive', kind: 'guia' },
  flutterPerf: { title: 'Flutter — Performance best practices', url: 'https://docs.flutter.dev/perf/best-practices', kind: 'guia' },
  flutterDevtools: { title: 'Flutter — DevTools', url: 'https://docs.flutter.dev/tools/devtools', kind: 'guia' },
  flutterAppSize: { title: 'Flutter — Measuring your app\'s size', url: 'https://docs.flutter.dev/perf/app-size', kind: 'guia' },
  fcmFlutter: { title: 'Firebase — Receive messages in a Flutter app', url: 'https://firebase.google.com/docs/cloud-messaging/flutter/receive', kind: 'guia' },
  androidNotifPerm: { title: 'Android — Notification runtime permission', url: 'https://developer.android.com/develop/ui/views/notifications/notification-permission', kind: 'doc' },
  apns: { title: 'Apple — Setting up a remote notification server', url: 'https://developer.apple.com/documentation/usernotifications/setting-up-a-remote-notification-server', kind: 'doc' },
  platformChannels: { title: 'Flutter — Writing custom platform-specific code', url: 'https://docs.flutter.dev/platform-integration/platform-channels', kind: 'guia' },
  pigeon: { title: 'pigeon (pub.dev)', url: 'https://pub.dev/packages/pigeon', kind: 'doc' },
  flutterAndroidRelease: { title: 'Flutter — Build and release an Android app', url: 'https://docs.flutter.dev/deployment/android', kind: 'guia' },
  flutterIosRelease: { title: 'Flutter — Build and release an iOS app', url: 'https://docs.flutter.dev/deployment/ios', kind: 'guia' },
  playConsole: { title: 'Google Play — Publicar apps (Play Console)', url: 'https://developer.android.com/distribute/console', kind: 'doc' },
  appStoreConnect: { title: 'Apple — App Store Connect', url: 'https://developer.apple.com/help/app-store-connect/', kind: 'doc' },
  flutterObfuscate: { title: 'Flutter — Obfuscate Dart code', url: 'https://docs.flutter.dev/deployment/obfuscate', kind: 'guia' },
  flutterCd: { title: 'Flutter — Continuous delivery', url: 'https://docs.flutter.dev/deployment/cd', kind: 'guia' },
  ghActions: { title: 'GitHub Actions — Documentação', url: 'https://docs.github.com/actions', kind: 'doc' },
  flutterAction: { title: 'subosito/flutter-action', url: 'https://github.com/subosito/flutter-action', kind: 'doc' },
  fastlane: { title: 'fastlane — Documentação', url: 'https://docs.fastlane.tools/', kind: 'doc' },
  codemagic: { title: 'Codemagic — Documentação', url: 'https://docs.codemagic.io/', kind: 'doc' },
  material3: { title: 'Material Design 3', url: 'https://m3.material.io/', kind: 'doc' },
  playPolicy: { title: 'Google Play — Políticas do desenvolvedor', url: 'https://support.google.com/googleplay/android-developer/answer/16810878', kind: 'doc' },
  appStoreGuidelines: { title: 'Apple — App Store Review Guidelines', url: 'https://developer.apple.com/app-store/review/guidelines/', kind: 'doc' },
  actionlint: { title: 'actionlint (GitHub)', url: 'https://github.com/rhysd/actionlint', kind: 'doc' }
};

export const lessonsC = [
{
  id: 'fl-15', moduleId: 'm4', order: 15, minutes: 80, tags: ['animações', 'implícitas', 'explícitas', 'AnimationController', 'Tween', 'curvas', 'ticker'],
  title: 'Animações implícitas e explícitas: Tween, curvas, AnimationController e a contagem de quadros, medidas',
  objectives: ['Escolher entre animações implícitas (AnimatedContainer, TweenAnimationBuilder) e explícitas (AnimationController)', 'Usar Tween, curvas e AnimatedBuilder e entender o ticker (um callback por quadro)', 'Amostrar uma animação por tempo e contar quadros em testes de widget', 'Evitar vazamentos: dispose do controller e animações fora da tela'],
  intro: R`**Animar é mudar um valor ao longo do tempo, quadro a quadro.** **Medido em testes (sem dispositivo): um §AnimatedContainer§ de 200 ms com curva linear de 100 para 300 px marcou **100, 150, 200 e 300** em 0, 50, 100 e 200 ms; uma animação explícita de 500 ms com §Curves.easeIn§ levou **32 quadros** de 16 ms e amostrou **158,9** aos 240 ms e **297,2** aos 496 ms; e a curva §easeIn§ vale **0,316** em t = 0,5 contra **0,684** do §easeOut§.**`,
  theory: R`### Implícitas: declare o destino
**Widgets §Animated*§ animam sozinhos entre valores antigos e novos: §AnimatedContainer§, §AnimatedOpacity§, §AnimatedAlign§, §AnimatedPositioned§, §AnimatedSwitcher§, §AnimatedCrossFade§, e o genérico §TweenAnimationBuilder<T>§.** **Você muda os parâmetros (§width: aberto ? 300 : 100§) em um §setState§ e informa §duration§ e §curve§; o framework interpola.** **Medido (§animacao_test.dart§): §AnimatedContainer§ 100→300 px em 200 ms, curva linear: largura **100** (t = 0), **150** (50 ms), **200** (100 ms), **300** (200 ms): linear, 1 px por 1 ms.** **Use implícitas por padrão: zero ciclo de vida para gerenciar.**

### Explícitas: controle total
**Quando é preciso repetir, reverter, pausar, sincronizar vários elementos ou reagir a gestos, use um §AnimationController§ (um valor de 0.0 a 1.0 por duração) e animações derivadas:**
§§§
late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));   // State com SingleTickerProviderStateMixin
late final Animation<double> largura = Tween<double>(begin: 100, end: 300).animate(CurvedAnimation(parent: c, curve: Curves.easeIn));
AnimatedBuilder(animation: largura, builder: (_, __) => SizedBox(width: largura.value, height: 10))
§§§
- **§vsync§ (um *TickerProvider*, normalmente o mixin §SingleTickerProviderStateMixin§) liga o controller ao *ticker*, que chama o framework uma vez por quadro e PAUSA quando o widget está fora da tela (economiza bateria).**
- **§forward()§, §reverse()§, §repeat(reverse: true)§, §animateTo§, §stop()§; §dispose()§ no §State§ (aula 3).**
- **§Tween§ mapeia 0–1 para outro intervalo (números, cores §ColorTween§, tamanhos); §CurvedAnimation§/§CurveTween§ aplicam uma curva; §Interval§ escalona vários elementos; §TweenSequence§ encadeia.**
- **§AnimatedBuilder§ reconstrói só a subárvore animada (passe o filho estático em §child§); §FadeTransition§, §SlideTransition§, §ScaleTransition§ são "transitions" prontos (não reconstroem o build do pai).**
**Medido: §forward()§ de 500 ms em passos de 16 ms levou **32 quadros** até terminar (500 ÷ 16 ≈ 31,25 → 32); a largura valia **158,9** aos 240 ms (§easeIn§: começa devagar) e **297,2** aos 496 ms, terminando em **300,0**; o §AnimatedBuilder§ foi construído **34 vezes** (1 inicial + 32 quadros + 1).**

### Curvas (medidas em t = 0,5)
| Curva | Valor |
|---|---|
| **§linear§** | **0,500** |
| **§easeIn§ (começa devagar)** | **0,316** |
| **§easeOut§ (termina devagar)** | **0,684** |
| **§easeInOut§** | **0,500** |
| **§bounceOut§** | **0,766** |
**Em uma animação de 500 ms, a §easeIn§ cobre só 31,6% do trajeto na metade do tempo; a §easeOut§, 68,4%.** **Material Design 3 define curvas e durações padrão de movimento (ex.: *emphasized*) para transições consistentes (C10.1/03).**

### Testando animações
**Em testes de widget o tempo é simulado: §await tester.pump(Duration(milliseconds: 50))§ avança o relógio e processa um quadro; §pumpAndSettle()§ avança até acabar (falha por timeout se houver animação infinita).** **Assim é possível afirmar valores intermediários exatos (como acima) sem esperar tempo real.** **Medido: um widget com §repeat()§ removido da árvore com §dispose§ correto não gerou exceção (o ticker foi cancelado); sem o §dispose§ o Flutter acusa vazamento do ticker.**

### Desempenho de animações
- **Anime propriedades baratas: transformações (§Transform§, §Opacity§ via §FadeTransition§) e não layout (tamanho/posição) em listas grandes.**
- **Isole com §RepaintBoundary§ (aula 17: o irmão que muda deixou de repintar: +0 contra +10).**
- **Evite reconstruir telas inteiras por quadro: §AnimatedBuilder§ com §child§ e *transitions*.**
- **Respeite "reduzir movimento" (§MediaQuery.disableAnimationsOf(context)§) por acessibilidade (C10.1/03).**
- **A fluidez real (60/120 quadros por segundo, *jank*) só se mede em dispositivo com o DevTools em modo *profile* (aula 17): os testes aqui validam a lógica de tempo e valores, NÃO a suavidade na tela.**

### Hero, transições de página e pacotes
**§Hero§ anima um widget entre telas; §PageRouteBuilder§/§CustomTransitionPage§ definem transições; o pacote §animations§ (Material motion), §flutter_animate§, Lottie/Rive para animações de design (não executados); §CustomPainter§ + controller para animações de desenho.**

### Boas práticas
- **Prefira animações implícitas; use explícitas quando precisar de controle.**
- **Libere AnimationControllers em dispose; use SingleTickerProviderStateMixin.**
- **Anime transformações e use RepaintBoundary/transitions.**
- **Duração e curva coerentes com o design (200–500 ms típicos).**
- **Respeite a preferência de reduzir movimento.**
- **Teste valores intermediários com pump(Duration).**

### Executado e não executado
**Executado:** **AnimatedContainer amostrado, AnimationController com Tween e curva, contagem de quadros, dispose do ticker, valores das curvas.** **Não executado:** **fluidez em dispositivo, Hero, transições de página, Lottie/Rive, flutter_animate, reduzir movimento.**`,
  concepts: [
    { term: 'Animação implícita', def: 'Widget que anima automaticamente entre valores antigos e novos de seus parâmetros.' },
    { term: 'AnimationController', def: 'Objeto que gera valores de 0 a 1 ao longo do tempo, sincronizado com o ticker.' },
    { term: 'Tween', def: 'Mapeamento linear dos valores 0–1 de um controller para outro intervalo.' },
    { term: 'Curva', def: 'Função que distorce o tempo da animação, como easeIn e easeOut.' },
    { term: 'Ticker', def: 'Callback chamado uma vez por quadro que alimenta os controllers.' },
    { term: 'vsync', def: 'Parâmetro que liga o controller ao ticker do widget, pausando-o fora da tela.' },
    { term: 'AnimatedBuilder', def: 'Widget que reconstrói só a subárvore dependente de uma animação.' },
    { term: 'Jank', def: 'Perda perceptível de quadros que causa travadas na animação.' }
  ],
  examples: R`**Analogia:** **o elevador e o piloto.** **A animação implícita é o elevador: você aperta o andar de destino e ele cuida do trajeto. A explícita é o piloto: você controla aceleração, pausa e retorno, e precisa desligar o motor ao pousar (dispose). A curva é o estilo de pilotagem: easeIn arranca devagar; easeOut freia suave.**

**Exemplo concreto (executado):** **AnimatedContainer: 100, 150, 200, 300 px em 0, 50, 100, 200 ms; explícita de 500 ms: 32 quadros, 158,9 aos 240 ms; easeIn(0,5) = 0,316; widget removido com dispose: sem exceção.**`,
  code: [
    { title: 'Implícita (animacao_test.dart)', lang: 'dart', code: R`AnimatedContainer(duration: const Duration(milliseconds: 200), width: largo ? 300 : 100, height: 10)
// setState(() => largo = true): 100 → 150 → 200 → 300 px em 0/50/100/200 ms`, notes: [{ l: 2, t: 'Sem controller, sem dispose.' }] },
    { title: 'Explícita com curva', lang: 'dart', code: R`class _S extends State<W> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));
  late final largura = Tween<double>(begin: 100, end: 300).animate(CurvedAnimation(parent: c, curve: Curves.easeIn));
  @override void dispose() { c.dispose(); super.dispose(); }
}`, notes: [{ l: 4, t: 'Sempre libere o controller.' }] }
  ],
  bestPractices: ['Prefira implícitas; explícitas só quando precisar de controle.', 'Dispose dos controllers e vsync com o mixin.', 'Anime transformações e isole com RepaintBoundary.', 'Use AnimatedBuilder com child e transitions prontas.', 'Respeite reduzir movimento.', 'Teste valores com pump(Duration).', 'Meça a suavidade em dispositivo no modo profile.'],
  mistakes: ['Esquecer o dispose do AnimationController.', 'Reconstruir a tela inteira a cada quadro.', 'Animar layout em listas grandes.', 'pumpAndSettle com animação infinita.', 'Durações longas demais.', 'Ignorar acessibilidade de movimento.', 'Julgar fluidez só pelo teste.'],
  market: R`**Animações bem feitas diferenciam produto; saber** **usar implícitas, controlar explícitas e testá-las por tempo** **é esperado de quem entrega UI de qualidade.**`,
  summary: R`Animações implícitas (AnimatedContainer e similares) animam entre valores informados e dispensam controller; as explícitas usam AnimationController com vsync, Tween, curvas e AnimatedBuilder. Medido em testes com tempo simulado: AnimatedContainer 100→300 px em 200 ms linear marcou 100, 150, 200 e 300 em 0, 50, 100 e 200 ms; uma animação explícita de 500 ms com easeIn levou 32 quadros de 16 ms, amostrou 158,9 aos 240 ms e 297,2 aos 496 ms; as curvas em t = 0,5 valem linear 0,500, easeIn 0,316, easeOut 0,684 e bounceOut 0,766; remover o widget com dispose correto não gerou exceção. A suavidade real (jank) só se mede em dispositivo em modo profile; Hero, Lottie e transições de página não foram executados.`,
  refs: [REF.flutterAnimations, REF.flutterImplicit, REF.flutterDocs],
  cards: [
    { q: 'Quando usar animações explícitas?', a: 'Quando for preciso repetir, reverter, pausar, sincronizar vários elementos ou reagir a gestos.' },
    { q: 'Por que o AnimationController precisa de dispose?', a: 'Para cancelar o ticker; sem isso há vazamento e erro.' },
    { q: 'Quantos quadros teve a animação de 500 ms a 16 ms por quadro?', a: '32 quadros (o AnimatedBuilder foi construído 34 vezes).' },
    { q: 'O que a curva easeIn faz em t=0,5?', a: 'Vale 0,316: começa devagar e cobre só 31,6% do trajeto na metade do tempo.' }
  ]
},
{
  id: 'fl-16', moduleId: 'm4', order: 16, minutes: 75, tags: ['responsivo', 'adaptativo', 'breakpoints', 'NavigationRail', 'MediaQuery', 'LayoutBuilder', 'dobráveis', 'tablet'],
  title: 'Interfaces responsivas e adaptativas: classes de tamanho de janela, navegação por largura e texto ampliado, medidos',
  objectives: ['Diferenciar responsivo (reflui conforme o espaço) de adaptativo (muda a estrutura/entrada por plataforma e formato)', 'Aplicar as classes de tamanho de janela (compacta, média, expandida) e escolher o padrão de navegação por largura', 'Usar LayoutBuilder e MediaQuery.sizeOf corretamente e testar tamanhos, orientações e escalas de fonte', 'Considerar teclado, mouse, dobráveis, tablets e acessibilidade'],
  intro: R`**Um app Flutter roda em celulares, dobráveis, tablets, web e desktop; o mesmo código precisa se acomodar a larguras de 320 px a mais de 1.200 px.** **Medido em testes (§tester.view.physicalSize§): com o mesmo widget raiz, **360 px** → §compacta§ com §NavigationBar§; **600 e 839 px** → §média§ com §NavigationRail§; **840 e 1280 px** → §expandida§ com menu lateral permanente; e uma tela de **320 px com texto em 200%** estourou uma §Row§ em **636 pixels**.**`,
  theory: R`### Responsivo x adaptativo
- **Responsivo: a mesma interface se *reajusta* ao espaço (colunas que viram uma, grades que mudam o número de colunas, texto que quebra).**
- **Adaptativo: a interface muda de *estrutura e comportamento* conforme o dispositivo (barra inferior no celular, rail no tablet, menu lateral no desktop; hover e atalhos de teclado onde há mouse; diálogos nativos Cupertino no iOS).**
**Na prática se combinam; a base é a *classe de tamanho da janela* (a janela, não o aparelho: dobráveis, janelas redimensionáveis, multi-janela no Android e iPad, e a web mudam de tamanho em execução).**

### Classes de tamanho (Material 3) e a implementação medida
| Classe | Largura | Navegação típica |
|---|---|---|
| **compacta** | **< 600 dp** | **§NavigationBar§ (inferior)** |
| **média** | **600 a < 840 dp** | **§NavigationRail§** |
| **expandida** | **≥ 840 dp** | **menu lateral permanente (§NavigationDrawer§ fixo / painel)** |
**No laboratório uma função §classeDe(largura)§ e um §LayoutBuilder§ escolheram a árvore (§responsivo_test.dart§): 360 → compacta/§NavigationBar§; 600 → média/§NavigationRail§; 839 → média/§NavigationRail§; 840 → expandida/menu lateral; 1280 → expandida/menu lateral.** **Os limites (600 e 840) são fronteiras de teste óbvias (C9.4/01: teste 599/600 e 839/840).** **Materiais prontos: §NavigationSuiteScaffold§ (pacote oficial adaptive) escolhe o componente automaticamente; §AdaptiveScaffold§ e layouts de lista-detalhe (*canonical layouts*: lista-detalhe, painel de suporte, feed).**

### LayoutBuilder x MediaQuery
**§MediaQuery.sizeOf(context)§: tamanho da janela/tela (use para a *estrutura global*).** **§LayoutBuilder§: restrições do PAI (use em *componentes reutilizáveis*: o mesmo cartão em uma coluna estreita ou em uma grade).** **Em janelas redimensionáveis, ambos reagem ao mudar o tamanho.** **Evite decisões por *tipo de dispositivo* (§Platform.isIOS§ para layout): o tamanho da janela é o que importa; use a plataforma só para estilo e comportamento (§Theme.of(context).platform§).**

### Grades e conteúdo fluido
- **§GridView§ com §SliverGridDelegateWithMaxCrossAxisExtent§ (largura máxima do item: o número de colunas se ajusta).**
- **§Wrap§, §Flexible§/§Expanded§, §ConstrainedBox(maxWidth: ...)§ para limitar a largura de leitura em telas largas (conteúdo de texto legível: ≈ 60–75 caracteres por linha).**
- **§AspectRatio§, §FittedBox§, imagens com §BoxFit§; evite alturas fixas que cortam conteúdo.**
- **Lista-detalhe: em telas compactas navega-se para a tela de detalhe; em expandidas mostram-se lado a lado (mesmo estado, apresentações diferentes).**

### Texto ampliado e acessibilidade (medido)
**Em uma tela de **320 px** com §textScaler.linear(2)§ (200%), uma §Row§ com um §Text§ longo e um §Icon§ gerou "A RenderFlex overflowed by **636** pixels on the right" (aula 4: o teste captura a exceção).** **Correções: §Flexible§/§Expanded§ no texto, quebra de linha, §maxLines§/§ellipsis§, layouts verticais quando a escala é grande.** **Verifique também: orientação (retrato/paisagem), dobráveis (dobra e *postures*), *safe areas* (§SafeArea§), teclado (§viewInsets§), densidade (aula 4).**

### Entrada: toque, mouse e teclado
**Web e desktop: foco e navegação por teclado (§Focus§, §Shortcuts§, §Actions§), estados de *hover* (§MouseRegion§, §InkWell§), cursores, rolagem com roda e barras de rolagem visíveis, menus de contexto, seleção de texto (§SelectionArea§).** **Alvos de toque de 48 dp continuam valendo em telas sensíveis ao toque; em desktop podem ser menores, mas mantenha a acessibilidade (C10.1/03).**

### Estratégia de teste
**Testes de widget parametrizados por tamanho e escala (§tester.view.physicalSize§ + §devicePixelRatio§, §MediaQuery§ com §textScaler§): monte a mesma tela em 320, 360, 600, 840 e 1280 px e escalas 1,0 e 2,0, e afirme (1) sem exceções de layout, (2) o componente de navegação esperado, (3) conteúdo essencial visível.** **Golden tests por tamanho (não executados) cobrem regressões visuais.** **Dispositivos reais e emuladores de dobráveis completam (não executados).**

### Boas práticas
- **Projete por classe de tamanho de janela, não por modelo de aparelho.**
- **Use LayoutBuilder para componentes e MediaQuery.sizeOf para a estrutura.**
- **Limite a largura de leitura e use grades fluidas.**
- **Teste larguras de fronteira e fonte em 200%.**
- **Preveja mouse, teclado e foco em web/desktop.**
- **Reaproveite estado e lógica; varie só a apresentação.**
- **Respeite safe areas e o teclado.**

### Executado e não executado
**Executado:** **escolha de navegação por largura (5 larguras), overflow a 320 px com texto em 200%.** **Não executado:** **dobráveis, multi-janela, NavigationSuiteScaffold, golden por tamanho, web/desktop reais, teclado e mouse.**`,
  concepts: [
    { term: 'Design responsivo', def: 'Interface que reflui e se ajusta conforme o espaço disponível.' },
    { term: 'Design adaptativo', def: 'Interface que muda estrutura e comportamento conforme dispositivo e formato.' },
    { term: 'Classe de tamanho de janela', def: 'Categoria de largura (compacta, média, expandida) que orienta o layout.' },
    { term: 'NavigationRail', def: 'Barra de navegação lateral para telas médias e grandes.' },
    { term: 'Layout canônico', def: 'Padrão de layout adaptativo, como lista-detalhe.' },
    { term: 'SafeArea', def: 'Widget que evita recortes e barras do sistema.' },
    { term: 'MediaQuery.sizeOf', def: 'Acesso ao tamanho da janela que reconstrói só quando ele muda.' },
    { term: 'Dobrável (foldable)', def: 'Dispositivo cujo formato muda ao dobrar e desdobrar a tela.' }
  ],
  examples: R`**Analogia:** **a mesma loja em três endereços.** **Em uma barraca (tela compacta) os produtos ficam em uma prateleira e o menu na base; em uma loja média, a lista de seções vira uma coluna lateral estreita (rail); no hipermercado (expandida) há um painel fixo com seções e produtos lado a lado. O mesmo estoque (estado), três apresentações.**

**Exemplo concreto (executado):** **360 px → NavigationBar; 600 e 839 px → NavigationRail; 840 e 1280 px → menu lateral; 320 px com fonte 200% → overflow de 636 px.**`,
  code: [
    { title: 'Escolher a navegação por largura (responsivo_test.dart)', lang: 'dart', code: R`enum Classe { compacta, media, expandida }
Classe classeDe(double w) => w < 600 ? Classe.compacta : w < 840 ? Classe.media : Classe.expandida;

LayoutBuilder(builder: (c, cs) => switch (classeDe(cs.maxWidth)) {
  Classe.compacta => Scaffold(bottomNavigationBar: const NavigationBar(destinations: [...])),
  Classe.media => Scaffold(body: Row(children: [NavigationRail(...), Expanded(child: corpo)])),
  Classe.expandida => Scaffold(body: Row(children: [const SizedBox(width: 240, child: Menu()), Expanded(child: corpo)])),
});`, notes: [{ l: 4, t: 'switch exaustivo sobre o enum.' }] },
    { title: 'Teste por largura', lang: 'dart', code: R`for (final w in [360.0, 600.0, 839.0, 840.0, 1280.0]) {
  tester.view.physicalSize = Size(w, 800); tester.view.devicePixelRatio = 1.0;
  await tester.pumpWidget(const MaterialApp(home: Raiz()));
}`, notes: [{ l: 1, t: 'Inclua as fronteiras 839 e 840.' }] }
  ],
  bestPractices: ['Decida pela classe de tamanho da janela.', 'Use LayoutBuilder em componentes e MediaQuery.sizeOf na estrutura.', 'Limite a largura de leitura.', 'Teste as fronteiras (599/600, 839/840) e a fonte em 200%.', 'Reaproveite estado e lógica, varie a apresentação.', 'Considere mouse, teclado e foco.', 'Respeite safe areas e o teclado.'],
  mistakes: ['Decidir por Platform.isIOS para layout.', 'Larguras e alturas fixas.', 'Ignorar fonte grande e telas estreitas.', 'Layout só para retrato.', 'Texto em larguras enormes sem limite.', 'Duplicar a lógica por layout.', 'Não testar dobráveis e janelas redimensionáveis.'],
  market: R`**Apps Flutter para tablet, web e desktop crescem; dominar** **classes de tamanho e navegação adaptativa** **abre projetos além do celular.**`,
  summary: R`Responsivo reflui conforme o espaço; adaptativo muda estrutura e comportamento. A base é a classe de tamanho da janela (compacta < 600, média até 840, expandida a partir de 840 dp) e a navegação correspondente (NavigationBar, NavigationRail, menu lateral). Medido: 360 px → NavigationBar; 600 e 839 px → NavigationRail; 840 e 1280 px → menu lateral; em 320 px com texto em 200% uma Row estourou 636 pixels. Use LayoutBuilder em componentes e MediaQuery.sizeOf na estrutura, limite a largura de leitura e teste fronteiras e fonte grande. Dobráveis, multi-janela, web e desktop reais não foram executados.`,
  refs: [REF.flutterAdaptive, REF.flutterLayout, REF.material3],
  cards: [
    { q: 'Quais as classes de largura do Material 3?', a: 'Compacta (< 600 dp), média (600 a < 840) e expandida (≥ 840).' },
    { q: 'Quando usar LayoutBuilder e quando MediaQuery.sizeOf?', a: 'LayoutBuilder em componentes reutilizáveis (restrições do pai); sizeOf para a estrutura global.' },
    { q: 'Por que não usar Platform.isIOS para layout?', a: 'O tamanho da janela é o que importa; a plataforma serve para estilo e comportamento.' },
    { q: 'O que o teste de 320 px com fonte 200% revelou?', a: 'Overflow de 636 pixels em uma Row sem Flexible.' }
  ]
},
{
  id: 'fl-17', moduleId: 'm4', order: 17, minutes: 90, tags: ['desempenho', 'DevTools', 'jank', 'ListView.builder', 'RepaintBoundary', 'const', 'tamanho do app', 'profile'],
  title: 'Performance e Flutter DevTools: o que medir, listas virtualizadas, repaint, const e tamanho do app',
  objectives: ['Entender o orçamento de quadro (≈ 16 ms a 60 Hz; ≈ 8 ms a 120 Hz) e os modos debug, profile e release', 'Usar listas virtualizadas, const e RepaintBoundary e medir o efeito em testes', 'Conhecer o DevTools (Performance, CPU, Memory, Widget Inspector, App Size) e quando usá-lo em dispositivo', 'Medir e reduzir o tamanho do app com --analyze-size, split por ABI e ofuscação'],
  intro: R`**Desempenho em Flutter é medir antes de otimizar, no modo certo e no lugar certo.** **Medido em testes: uma lista de 10.000 itens com §ListView§ de filhos e com §ListView.builder§ construiu apenas **17 linhas** visíveis nos dois casos (a virtualização é do viewport), mas o primeiro criou os 10.000 objetos e levou 149–171 ms de teste contra 23–42 ms do builder; um irmão que muda 10 vezes repintou o §CustomPaint§ **10 vezes sem** §RepaintBoundary§ e **0 vezes com**; e o APK de release do app mínimo tem **43,4 MB** (debug: **146,1 MB**).**`,
  theory: R`### O orçamento de quadro e os três modos
**A 60 Hz há ≈ 16,7 ms por quadro (≈ 8,3 ms a 120 Hz) para as duas threads: *UI* (build, layout, paint: código Dart) e *raster* (o motor desenha a árvore de camadas na GPU).** **Passar do orçamento causa *jank* (quadros perdidos).**
| Modo | Para quê | Desempenho |
|---|---|---|
| **debug** | **desenvolvimento (hot reload, asserts)** | **LENTO de propósito (JIT, verificações): NUNCA meça aqui** |
| **profile** | **medir desempenho em dispositivo real** | **AOT, com instrumentação do DevTools** |
| **release** | **produção** | **AOT otimizado, sem ferramentas** |
**Regra de ouro: meça em §flutter run --profile§ em um dispositivo real (de preferência um aparelho modesto).** **Testes de widget (§flutter test§) e emuladores NÃO medem desempenho real (sem GPU real, sem tempo de quadro): servem para contar builds, árvores e custo relativo de construção.** **Este laboratório não tem dispositivo: o que segue é o que PODE ser medido sem ele.**

### Listas: construção e virtualização (medido)
**§ListView(children: [...])§ recebe todos os widgets já criados; §ListView.builder(itemCount, itemBuilder)§ cria cada item sob demanda.** **Medido (§perf_test.dart§, 10.000 itens, viewport de 600 px, itens de 50 px):**
| | Linhas construídas na carga | Tempo do teste |
|---|---|---|
| **§ListView(children)§** | **17** | **149 a 171 ms** |
| **§ListView.builder§** | **17** | **23 a 42 ms** |
**Os dois *constroem* só as ≈ 17 linhas visíveis (a lista é virtualizada pelo viewport), mas o primeiro instancia os 10.000 objetos de widget antecipadamente (memória e tempo); o builder, nenhum além dos visíveis. Depois de rolar 5.000 px, o builder construiu mais **100 linhas** e mantém só **12 na árvore** (os itens que saem da tela são descartados).** **Dicas: §itemExtent§/§prototypeItem§ ajudam o layout; §ListView.separated§; §cacheExtent§; use chaves estáveis; evite §shrinkWrap: true§ em listas grandes (perde a virtualização); para rolagem avançada, *slivers* (§CustomScrollView§).**

### const e reconstruções
**Medido na aula 1: um filho §const§ foi construído 1 vez em 11 construções do pai, e um sem const, 11.** **Em listas e telas com muito texto estático, §const§ economiza trabalho a cada quadro.** **Divida widgets grandes para limitar o §setState§; use §select§/§buildWhen§ (12 contra 2 builds nas aulas 6–8); evite criar objetos caros no §build§ (formatadores, listas ordenadas): faça no estado ou memoize.**

### Repaint: RepaintBoundary (medido)
**Quando um widget se repinta, todos os que compartilham a mesma *camada* repintam.** **§RepaintBoundary§ cria uma camada própria: o irmão que muda não força o repaint do conteúdo caro.** **Medido: um §CustomPaint§ ao lado de um §Text§ que mudou 10 vezes foi pintado **+10 vezes SEM** §RepaintBoundary§ e **+0 vezes COM** ele.** **Use em partes caras e independentes (gráficos, mapas, animações); não espalhe sem medir (cada camada custa memória).** **O DevTools mostra as repinturas (§Highlight repaints§).**

### As ferramentas: Flutter DevTools
- **Performance: linha do tempo de quadros UI/raster, quadros acima do orçamento, eventos de build/layout/paint.**
- **CPU Profiler: onde o Dart gasta tempo (chamadas).**
- **Memory: heap, alocações, vazamentos (instâncias de §State§ que não morrem), snapshots.**
- **Widget Inspector: a árvore (aula 1), propriedades, *Highlight repaints*, *Track widget rebuilds*.**
- **Network, Logging, App Size (analisa o §--analyze-size§).**
**Nada disso foi executado aqui (sem dispositivo e sem UI do DevTools). Fluxo recomendado: reproduzir o problema em §--profile§ → Performance (qual thread estoura?) → se UI: CPU Profiler e rebuilds; se raster: reduzir camadas/saveLayer/sombras/clipes, usar RepaintBoundary, evitar §Opacity§ em subárvores grandes (prefira §FadeTransition§).**

### Impeller e *shader jank*
**O Impeller (renderizador novo, padrão no iOS e, em versões recentes, no Android: confira a documentação da versão) pré-compila shaders para evitar travadas na primeira animação (o *shader jank* do Skia).** **Em apps que ainda usam o Skia, o aquecimento de shaders ajuda.** **Não executado.**

### Tamanho do app (medido, app mínimo)
**Medido em um app contador (§app_build§, Flutter 3.44.0):**
| Artefato | Tamanho |
|---|---|
| **APK debug** | **146.130.804 bytes (146,1 MB)** |
| **APK release (todas as ABIs)** | **43.422.980 bytes (43,4 MB)** |
| **APK release só arm64-v8a (§--split-per-abi§)** | **15.259.654 bytes (15,3 MB)** |
| **APK release armeabi-v7a / x86_64** | **12.524.902 / 16.667.624 bytes** |
| **AAB release** | **43.703.662 bytes (43,7 MB)** |
| **APK release com §--obfuscate --split-debug-info§** | **41.850.116 bytes (41,9 MB; −1,57 MB) + 4.155.400 bytes de símbolos** |
| **web (§build/web§)** | **41.776.232 bytes** |
**Composição do APK (maiores arquivos): §libflutter.so§ (o motor) 11,6 MB em arm64 (8,5 MB em armv7 e 12,9 MB em x86_64), §libapp.so§ (seu código Dart AOT) 2,7 MB em arm64 e §classes.dex§ ≈ 0,5 MB.** **Conclusões: o motor domina o app mínimo; um APK com várias ABIs triplica essas bibliotecas (o usuário não baixa isso: a Play entrega o pedaço da sua ABI a partir do AAB; para APKs fora da loja use §--split-per-abi§); ícones de fontes são "tree-shaken" automaticamente (MaterialIcons: de 1.645.184 para 1.368 bytes no APK).** **Reduza também com §--analyze-size§, imagens WebP/AVIF e compressão, remoção de pacotes, recursos sob demanda (*deferred components*), §--obfuscate§ (ganho pequeno; a motivação é dificultar engenharia reversa).**
**(Tamanho de download/instalação em dispositivos reais depende da loja e da compressão: não foi medido.)**

### Outras práticas de desempenho
- **Evite trabalho pesado no build e na thread de UI (isolates: Dart/aula 7).**
- **Imagens: redimensione no servidor, use §cacheWidth§/§cacheHeight§ e cache.**
- **Evite §Opacity§/§ClipRRect§/sombras pesadas em listas; prefira transformações.**
- **Partida: adie inicializações, aproveite *deferred loading*.**
- **Memória: cancele assinaturas e controllers (aulas 3 e 5); cuidado com imagens grandes.**
- **Meça de forma repetível (scripts de benchmark com §flutter drive§/§integration_test§ e §traceAction§: não executado).**

### Boas práticas
- **Meça em profile no dispositivo; nunca em debug.**
- **Use ListView.builder e itens simples; const sempre que possível.**
- **Limite o setState/rebuild e isole pinturas caras com RepaintBoundary (medindo).**
- **Mova CPU pesada para isolates.**
- **Acompanhe o tamanho do app e distribua por ABI/AAB.**
- **Automatize regressões de desempenho em CI quando possível.**
- **Otimize o que o profiler aponta, não o que parece lento.**

### Executado e não executado
**Executado:** **construção de lista (children x builder), repaint com e sem RepaintBoundary, tamanhos de APK/AAB/web (debug, release, ABI, ofuscação), composição do APK, builds com const (aula 1).** **Não executado:** **DevTools, profile em dispositivo, tempo de quadro/jank, Impeller x Skia, memória real, benchmarks com flutter drive.**`,
  concepts: [
    { term: 'Jank', def: 'Quadros perdidos que causam travadas visíveis.' },
    { term: 'Modo profile', def: 'Modo de execução AOT com instrumentação para medir desempenho em dispositivo real.' },
    { term: 'ListView.builder', def: 'Lista que cria os itens sob demanda conforme entram no viewport.' },
    { term: 'RepaintBoundary', def: 'Widget que isola a pintura de uma subárvore em sua própria camada.' },
    { term: 'DevTools', def: 'Conjunto de ferramentas de diagnóstico de apps Dart e Flutter.' },
    { term: 'Impeller', def: 'Motor de renderização do Flutter que pré-compila shaders.' },
    { term: 'AAB', def: 'Android App Bundle, formato de publicação que a Play converte em APKs por dispositivo.' },
    { term: 'Tree shaking', def: 'Remoção de código e recursos não usados no build.' }
  ],
  examples: R`**Analogia:** **o palco e o ensaio de luz.** **Medir desempenho no modo debug é ensaiar com as luzes de serviço acesas e o diretor gritando (verificações): tudo parece lento. O ensaio de verdade (profile) é no teatro, com o equipamento final. O teste de widget é o ensaio de marcações sem luz: conta passos, não mede o brilho.**

**Exemplo concreto (executado):** **lista de 10.000: 17 linhas construídas nos dois casos; children 149–171 ms x builder 23–42 ms; RepaintBoundary: +10 x +0 repinturas; APK release 43,4 MB (arm64 15,3 MB); debug 146,1 MB.**`,
  code: [
    { title: 'Lista sob demanda e isolamento de pintura (perf_test.dart)', lang: 'dart', code: R`ListView.builder(itemCount: 10000, itemBuilder: (_, i) => Linha(i))        // 17 linhas construídas, não 10.000
Column(children: [Text('DOLAR{n}'), RepaintBoundary(child: GraficoCaro())])        // o gráfico não repinta quando o Text muda`, notes: [{ l: 1, t: 'Cria só o necessário.' }, { l: 2, t: 'Camada própria para a parte cara.' }] },
    { title: 'Medir o tamanho do app', lang: 'bash', code: R`flutter build apk --release --split-per-abi          # um APK por ABI
flutter build appbundle --release                    # a Play entrega por dispositivo
flutter build apk --analyze-size --target-platform android-arm64   # gera o JSON para o DevTools`, notes: [{ l: 1, t: 'arm64: 15,3 MB contra 43,4 MB do APK universal.' }] }
  ],
  bestPractices: ['Meça no modo profile em dispositivo real.', 'Use ListView.builder e const.', 'Isole pinturas caras com RepaintBoundary medindo antes.', 'Mova CPU pesada para isolates.', 'Publique AAB e use split por ABI fora da loja.', 'Acompanhe o tamanho do app a cada versão.', 'Otimize o que o profiler aponta.'],
  mistakes: ['Medir desempenho em debug ou no emulador.', 'ListView com milhares de filhos criados de uma vez.', 'RepaintBoundary em todo lugar.', 'Trabalho pesado no build.', 'Ignorar o tamanho do motor e das ABIs.', 'Otimizar sem medir.', 'Opacity em subárvores grandes.'],
  market: R`**Desempenho e tamanho de app afetam retenção e conversão;** **saber medir (profile, DevTools, analyze-size)** **separa otimização com evidência de palpite.**`,
  summary: R`O orçamento é ≈ 16 ms por quadro a 60 Hz nas threads de UI e de raster; meça sempre em profile em dispositivo real, nunca em debug, e saiba que flutter test não mede desempenho de renderização. Medido em testes: uma lista de 10.000 itens construiu 17 linhas nos dois formatos, mas ListView(children) criou os objetos de antemão (149–171 ms contra 23–42 ms do builder), que após rolar 5.000 px construiu mais 100 linhas e manteve 12 na árvore; sem RepaintBoundary um CustomPaint repintou +10 vezes com um irmão mudando e com ele, +0. Tamanhos do app mínimo: APK debug 146,1 MB, release 43,4 MB, arm64 15,3 MB, AAB 43,7 MB, ofuscado 41,9 MB (−1,57 MB), web 41,8 MB; libflutter.so (11,6 MB em arm64) domina. DevTools, jank real e Impeller x Skia não foram executados.`,
  refs: [REF.flutterPerf, REF.flutterDevtools, REF.flutterAppSize, REF.flutterDocs],
  cards: [
    { q: 'Por que não medir desempenho em modo debug?', a: 'Debug é lento de propósito (JIT, verificações); meça em profile em dispositivo real.' },
    { q: 'Qual o orçamento de quadro a 60 Hz e a 120 Hz?', a: '≈ 16 ms e ≈ 8 ms para UI e raster.' },
    { q: 'O que o RepaintBoundary fez no laboratório?', a: 'O CustomPaint passou de +10 repinturas para +0 quando o irmão mudava.' },
    { q: 'Quanto o APK release split por ABI (arm64) economizou?', a: '15,3 MB contra 43,4 MB do APK com todas as ABIs.' }
  ]
},
{
  id: 'fl-18', moduleId: 'm4', order: 18, minutes: 70, tags: ['push', 'FCM', 'APNs', 'permissão de notificações', 'mensagens de dados', 'segundo plano', 'deep link'],
  title: 'Notificações push: FCM e APNs, permissões, mensagens de notificação x de dados e tratamento seguro de payloads',
  objectives: ['Explicar a cadeia push (servidor → FCM/APNs → dispositivo → app) e os tipos de mensagem', 'Tratar permissões (Android 13+, iOS) e estados do app (primeiro plano, segundo plano, encerrado)', 'Validar payloads com tipos selados, deduplicar e rotear para telas por deep link', 'Distinguir o que foi executado (tratamento de payloads) do que exige dispositivo e conta'],
  intro: R`**Notificações push chegam por serviços da plataforma: FCM (Firebase Cloud Messaging) no Android e APNs no iOS, sempre intermediados pelo seu servidor.** **O que foi executado aqui é só a parte que depende de código seu: um modelo de payloads com tipos selados que classificou uma notificação com rota §/pedido/42§, uma mensagem silenciosa de dados §{sync: pedidos, n: 3}§, rejeitou payloads sem §messageId§ ou de formato desconhecido e deduplicou 4 entregas em 2.** **FCM, APNs, permissões e entrega em dispositivo NÃO foram executados (sem conta, sem dispositivo).**`,
  theory: R`### A cadeia push
**1. O app obtém um *token* de registro do dispositivo (FCM: §FirebaseMessaging.instance.getToken()§; iOS: o APNs fornece um token ao FCM). 2. Envia o token ao SEU servidor. 3. O servidor (ou o console/API) envia a mensagem ao FCM (API HTTP v1, com credenciais de conta de serviço) endereçada ao token, a um *tópico* ou a um grupo. 4. O FCM entrega via conexão persistente (Android) ou via APNs (iOS). 5. O sistema exibe ou entrega ao app.** **Tokens mudam (reinstalação, restauração, expiração): trate §onTokenRefresh§ e remova tokens inválidos no servidor (resposta *UNREGISTERED*).**

### Tipos de mensagem
| Tipo | Quem exibe | Uso |
|---|---|---|
| **Notificação (§notification§: título e corpo)** | **o SISTEMA, se o app estiver em segundo plano ou fechado; o app recebe em primeiro plano** | **avisos ao usuário** |
| **Dados (§data§: pares chave-valor)** | **o APP decide (pode não exibir nada)** | **sincronização, atualização silenciosa, conteúdo personalizado** |
| **Combinada** | **sistema + dados para o toque** | **notificação com rota** |
**Limites (verifique a documentação atual): o payload é pequeno (≈ 4 KB), a entrega não é garantida nem instantânea (prioridade *normal* x *alta*; economia de bateria, Doze e restrições do iOS para mensagens silenciosas), e mensagens podem ser colapsadas/expirar (*TTL*).** **Nunca use push como transporte confiável de dados: ele é um *gatilho* para o app sincronizar (C10.1/05).**

### Permissões e estados do app
**Android 13+ exige a permissão de execução §POST_NOTIFICATIONS§; o iOS exige autorização (§requestPermission§: alerta, som, selo; autorização *provisória* silenciosa) e só mostra o diálogo uma vez (C10.1/04): peça no momento certo, explicando o benefício, com alternativa (central de mensagens no app).** **Canais de notificação (Android 8+): categorias que o usuário pode silenciar individualmente; o iOS tem categorias/ações e níveis de interrupção.** **Estados:**
- **Primeiro plano: §FirebaseMessaging.onMessage§ (o sistema NÃO exibe a notificação: o app decide, por exemplo com notificações locais).**
- **Segundo plano e toque: §onMessageOpenedApp§.**
- **Encerrado e aberto pelo toque: §getInitialMessage()§.**
- **Tratamento em segundo plano de mensagens de dados: uma função de nível superior (isolate separado: sem acesso ao estado da UI) registrada com §FirebaseMessaging.onBackgroundMessage§ e anotada com §@pragma('vm:entry-point')§.**
**(API do pacote §firebase_messaging§; não executada.)**

### Tratar payloads com tipos selados (executado)
**O laboratório modela a mensagem com §sealed class Msg§ (§Notif§, §Silenciosa§, §Invalida§) e uma função §tratar(Map)§ com patterns (Dart/aulas 8–9):**
| Entrada | Resultado medido |
|---|---|
| **§messageId§ + §notification§ (título, corpo) + §data.rota§** | **§Notif§ com rota §/pedido/42§** |
| **§messageId§ + só §data§** | **§Silenciosa§ com §{sync: pedidos, n: 3}§ (valores convertidos a texto)** |
| **§notification§ sem §messageId§** | **§Invalida§: "sem messageId"** |
| **qualquer outro formato** | **§Invalida§: "formato desconhecido"** |
**Roteamento seguro: §rotaDe(msg)§ só devolve rotas que começam com §/§ (rotas internas), ignorando URLs externas ou valores inesperados: o payload é dado EXTERNO, não confiável (um atacante que descubra o token ou um servidor comprometido poderia enviar rotas maliciosas): valide e use uma lista de rotas permitidas.** **Deduplicação por §messageId§: 4 entregas (§m1, m2, m1, m1§) → **2 processadas**: entregas repetidas acontecem.**

### Deep links a partir do toque
**O payload carrega uma rota (§/pedido/42§) e o app navega com go_router (aula 5): em §getInitialMessage§ (app encerrado) e §onMessageOpenedApp§ (segundo plano).** **Estado de autenticação: se o usuário estiver deslogado, o redirect (aula 5) leva ao login e volta ao destino.** **Dados sensíveis NÃO devem ir no corpo da notificação (aparece na tela de bloqueio): envie um identificador e busque o conteúdo autenticado ao abrir (LGPD/C7).**

### Notificações locais e imagens/ações
**§flutter_local_notifications§ exibe notificações geradas pelo app (por exemplo mensagens de dados em segundo plano ou em primeiro plano) e agenda lembretes; ações (botões), imagens grandes e canais exigem configuração nativa.** **Notificações com mídia no iOS exigem uma *Notification Service Extension* (código nativo).** **Nada disso foi executado.**

### Operação do envio
**Servidor: API HTTP v1 do FCM com OAuth de conta de serviço (credencial secreta no servidor, nunca no app); lotes e tópicos; tratar erros por código (token inválido → remover; limite de taxa → backoff: C10.1/05); segmentar por usuário/dispositivo; respeitar o consentimento (LGPD) e permitir configurar preferências e cancelar; métricas de entrega e abertura.** **Testar: console do Firebase para envios de teste, dispositivos reais/emuladores com Google Play Services, iOS exige dispositivo físico e APNs configurado (certificado/chave): impossível neste laboratório.**

### Boas práticas
- **Peça a permissão no contexto, explique o benefício e ofereça alternativa.**
- **Trate payloads como dados externos: valide com tipos selados e rotas permitidas.**
- **Deduplique por messageId; trate tokens renovados e inválidos.**
- **Use push como gatilho para sincronizar, não como transporte.**
- **Não coloque dados sensíveis no corpo; busque o conteúdo autenticado.**
- **Trate os três estados do app e o toque (inicial e em segundo plano).**
- **Credenciais do FCM só no servidor.**

### Executado e não executado
**Executado:** **modelo de tratamento de payloads, roteamento seguro e deduplicação (Dart puro).** **Não executado:** **firebase_messaging, FCM/APNs, tokens, permissões, notificações locais, handlers em segundo plano, entrega em dispositivo.**`,
  concepts: [
    { term: 'FCM', def: 'Firebase Cloud Messaging, serviço que entrega mensagens push a Android, iOS e web.' },
    { term: 'APNs', def: 'Apple Push Notification service, canal de entrega de push do iOS.' },
    { term: 'Token de registro', def: 'Identificador do app em um dispositivo usado para endereçar mensagens push.' },
    { term: 'Mensagem de dados', def: 'Push com pares chave-valor tratados pelo app, sem exibição automática.' },
    { term: 'Mensagem de notificação', def: 'Push com título e corpo exibido pelo sistema quando o app está em segundo plano.' },
    { term: 'POST_NOTIFICATIONS', def: 'Permissão de execução do Android 13+ para exibir notificações.' },
    { term: 'Deduplicação', def: 'Descarte de mensagens repetidas identificadas por um id.' },
    { term: 'Canal de notificação', def: 'Categoria do Android que o usuário pode configurar individualmente.' }
  ],
  examples: R`**Analogia:** **o correio com campainha.** **O push é o carteiro tocando a campainha (notificação) ou deixando um bilhete na caixa para você ler quando quiser (dados). O carteiro pode tocar duas vezes pelo mesmo aviso (duplicata), o bilhete pode chegar atrasado ou se perder, e você não abre a porta para qualquer um: confere o remetente e o endereço do bilhete (validação).**

**Exemplo concreto (executado, modelo):** **notificação com rota /pedido/42 → Notif; dados {sync: pedidos, n: 3} → Silenciosa; sem messageId → Invalida; 4 entregas com 2 ids → 2 processadas.**`,
  code: [
    { title: 'Tratar o payload com patterns (push_test.dart)', lang: 'dart', code: R`Msg tratar(Map<String, Object?> j) => switch (j) {
  {'messageId': String id, 'notification': {'title': String t, 'body': String b}, 'data': Map d} => Notif(id, t, b, d['rota'] as String?),
  {'messageId': String id, 'data': Map d} => Silenciosa(id, d.map((k, v) => MapEntry('DOLAR{k}', 'DOLAR{v}'))),
  {'notification': _} => const Invalida('sem messageId'),
  _ => const Invalida('formato desconhecido'),
};
String? rotaDe(Msg m) => switch (m) { Notif(:final rota) when rota != null && rota.startsWith('/') => rota, _ => null };`, notes: [{ l: 4, t: 'Entrada externa: valide.' }, { l: 7, t: 'Só rotas internas.' }] },
    { title: 'Handler em segundo plano (conceitual, não executado)', lang: 'dart', code: R`@pragma('vm:entry-point')
Future<void> aoReceberEmSegundoPlano(RemoteMessage m) async { /* isolate separado: sem estado da UI */ }
FirebaseMessaging.onBackgroundMessage(aoReceberEmSegundoPlano);`, notes: [{ l: 1, t: 'Função de nível superior com a anotação obrigatória.' }] }
  ],
  bestPractices: ['Peça a permissão no contexto e explique o benefício.', 'Valide payloads e rotas; trate-os como dados externos.', 'Deduplique por messageId e trate tokens renovados.', 'Use push como gatilho de sincronização.', 'Não envie dados sensíveis no corpo.', 'Trate primeiro plano, segundo plano, encerrado e toque.', 'Guarde credenciais do FCM só no servidor.'],
  mistakes: ['Pedir a permissão na abertura.', 'Confiar na rota do payload sem validar.', 'Assumir entrega garantida.', 'Dados sensíveis na notificação.', 'Não remover tokens inválidos.', 'Processar duplicatas.', 'Credencial do servidor dentro do app.'],
  market: R`**Push é central em retenção, mas é também superfície de ataque e de reclamação;** **tratar payloads com tipos seguros e respeitar permissões** **é sinal de maturidade.**`,
  summary: R`Push segue a cadeia servidor, FCM ou APNs, dispositivo, app, com token de registro que muda. Mensagens de notificação são exibidas pelo sistema em segundo plano; as de dados são tratadas pelo app e servem de gatilho de sincronização, sem entrega garantida. Android 13+ exige POST_NOTIFICATIONS e o iOS mostra o diálogo uma vez. Executado em Dart puro: um modelo com tipos selados classificou uma notificação com rota /pedido/42, uma mensagem de dados {sync: pedidos, n: 3}, rejeitou payloads sem messageId ou de formato desconhecido, só aceitou rotas internas e deduplicou 4 entregas em 2. firebase_messaging, FCM, APNs, permissões e entrega em dispositivo não foram executados.`,
  refs: [REF.fcmFlutter, REF.androidNotifPerm, REF.apns, REF.firebaseFlutter],
  cards: [
    { q: 'Qual a diferença entre mensagem de notificação e de dados?', a: 'A de notificação é exibida pelo sistema em segundo plano; a de dados é tratada pelo app (pode não exibir nada).' },
    { q: 'Por que validar a rota do payload?', a: 'O payload é entrada externa: aceite só rotas internas permitidas (o modelo só aceitou caminhos iniciados em /).' },
    { q: 'Por que deduplicar por messageId?', a: 'Entregas repetidas acontecem (4 entregas viraram 2 processadas no modelo).' },
    { q: 'O que o Android 13 exigiu de novo?', a: 'A permissão de execução POST_NOTIFICATIONS.' }
  ]
},
{
  id: 'fl-19', moduleId: 'm4', order: 19, minutes: 85, tags: ['platform channels', 'MethodChannel', 'Kotlin', 'Swift', 'pigeon', 'FFI', 'plugins', 'codec'],
  title: 'Platform channels e recursos nativos: MethodChannel, codec padrão, erros e o lado Kotlin compilado',
  objectives: ['Explicar como o Dart conversa com Kotlin/Java e Swift/Objective-C por canais de mensagens binárias', 'Usar MethodChannel (e conhecer EventChannel, BasicMessageChannel, Pigeon e FFI)', 'Tratar PlatformException e MissingPluginException e conhecer os tipos suportados pelo codec', 'Testar canais com a plataforma simulada e saber o que só um dispositivo executa'],
  intro: R`**Quando o Flutter não tem um recurso (bateria, sensores, SDKs nativos), usa-se um *platform channel*: o Dart envia uma mensagem nomeada e o código nativo responde.** **Executado nos testes (plataforma simulada): §invokeMethod('nivel')§ → **87**; um método que lança §PlatformException§ chegou como "SEM_PERMISSAO: permissão negada"; sem handler registrado → §MissingPluginException§; o codec padrão codificou um mapa em **54 bytes** e **recusou um §DateTime§** (§ArgumentError§). E o lado Kotlin do canal **foi compilado** dentro do APK release de **43,4 MB** (não executado: sem dispositivo).**`,
  theory: R`### O mecanismo
**Flutter e a plataforma hospedeira trocam *mensagens binárias* por canais nomeados; um *codec* converte valores Dart em bytes e vice-versa.** **O canal mais usado, §MethodChannel§, faz chamadas de método assíncronas:**
§§§
const canal = MethodChannel('lab.academia/bateria');
final nivel = await canal.invokeMethod<int>('nivel');
§§§
**Lado Android (Kotlin, compilado no laboratório em §MainActivity.kt§):**
§§§
MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "lab.academia/bateria").setMethodCallHandler { call, result ->
    when (call.method) {
        "nivel" -> result.success((getSystemService(Context.BATTERY_SERVICE) as BatteryManager).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
        else -> result.notImplemented()
    }
}
§§§
**No iOS, o lado equivalente é Swift (§FlutterMethodChannel§ no §AppDelegate§: não compilado aqui, sem Xcode/macOS).** **O nome do canal deve ser único (convenção: domínio reverso/nome do app).** **As mensagens atravessam a fronteira entre a thread de UI do Dart e a thread principal da plataforma: faça trabalho nativo pesado em outras threads (Kotlin: corrotinas ou executores; Swift: filas).**

### Tipos suportados (StandardMessageCodec) — medido
**§null§, §bool§, §int§ (até 64 bits), §double§, §String§, §Uint8List§/§Int32List§/§Int64List§/§Float64List§, §List§ e §Map§ de valores suportados.** **Medido: o mapa §{i: 1, d: 1.5, s: é, l: [1, 2], n: null, b: true}§ ocupou **54 bytes** e voltou idêntico; §DateTime§ lançou **§ArgumentError§** (tipo não suportado: converta para milissegundos ou texto ISO).** **Objetos próprios exigem serialização manual (mapa) ou geração (Pigeon).**

### Erros e ausência de implementação (medido)
- **Erro do lado nativo: §result.error("SEM_PERMISSAO", "permissão negada", detalhes)§ → no Dart, uma §PlatformException(code, message, details)§. Medido: capturada como "SEM_PERMISSAO: permissão negada".**
- **Método desconhecido: §result.notImplemented()§ → §MissingPluginException§ no Dart. Medido: sem handler registrado, a chamada lançou §MissingPluginException§ (o mesmo que acontece quando um plugin só existe em Android e o app roda em iOS ou na web: proteja com §Platform§/§kIsWeb§ e trate a exceção).**
- **Chamadas no §main§ antes do engine pronto: use §WidgetsFlutterBinding.ensureInitialized()§.**

### Outros canais e alternativas
| Mecanismo | Uso |
|---|---|
| **§EventChannel§** | **fluxos do nativo para o Dart (sensores, mudanças de conectividade): um §Stream§** |
| **§BasicMessageChannel§** | **mensagens bidirecionais simples** |
| **Pigeon** | **gera o código dos dois lados com tipos (classes) e verificação em compilação: elimina strings mágicas e codec manual** |
| **FFI (§dart:ffi§) / JNI-FFI (§jnigen§) / ffigen** | **chamar bibliotecas C diretamente (sem canais, sem serialização), mais rápido para alto volume/binários** |
| **Platform views** | **embutir uma view nativa (mapa, WebView) no Flutter** |
| **Plugins** | **pacotes que empacotam o código dos dois lados (§camera§, §geolocator§, §url_launcher§): prefira um plugin mantido a escrever canais** |
**Plugin federado: um pacote "app-facing" + implementações por plataforma + interface comum; é o modelo dos plugins oficiais.** **Publicação de plugins segue as regras de pacotes (Dart/aula 10).**

### Testando canais (medido)
**Em testes, simule o lado nativo com §TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(canal, (call) async { ... })§ (precisa de §TestWidgetsFlutterBinding.ensureInitialized()§).** **O laboratório simulou três métodos (§nivel§, §info§, §falha§) e verificou: retorno inteiro 87; um mapa de resposta que incluiu os §arguments§ enviados; a exceção com código e mensagem; remover o handler (§null§) → §MissingPluginException§.** **Isso valida o código Dart (conversões, tratamento de erros) e o contrato, mas NÃO o código nativo: ele só é verificado compilando (feito: o APK foi gerado com a §MainActivity.kt§) e executando em um dispositivo/emulador (não feito: não há como).** **Para o lado nativo, testes unitários na JVM (Kotlin) e XCTest (Swift).**

### Segurança, ciclo de vida e desempenho
- **Valide toda entrada que vem do Dart no código nativo (e vice-versa): o canal é uma fronteira de confiança.**
- **Permissões nativas (manifesto, §Info.plist§: C10.1/04) continuam necessárias e o pedido pode ser feito no lado nativo ou no Dart.**
- **Volumes grandes de dados por canais são copiados (serialização): prefira FFI ou arquivos/URIs para binários grandes.**
- **Chame o canal fora do §build§ (initState/eventos) e trate cancelamento/descarte de EventChannels.**
- **Mantenha a API do canal pequena e versionada; documente.**

### Boas práticas
- **Prefira plugins mantidos; escreva canais só quando necessário.**
- **Use Pigeon para APIs tipadas.**
- **Trate PlatformException e MissingPluginException; proteja por plataforma.**
- **Converta tipos não suportados (datas, objetos) explicitamente.**
- **Trabalho nativo pesado fora da thread principal.**
- **Teste o lado Dart com canais simulados e o nativo em dispositivo/unitários nativos.**
- **Valide entradas nos dois lados.**

### Executado e não executado
**Executado:** **MethodChannel simulado (retorno, erro, ausência), codec padrão, compilação do Kotlin no APK release.** **Não executado:** **execução em dispositivo, EventChannel, Pigeon, FFI, lado Swift/iOS, plugins federados, platform views.**`,
  concepts: [
    { term: 'Platform channel', def: 'Canal de mensagens binárias nomeado entre o Dart e o código nativo da plataforma.' },
    { term: 'MethodChannel', def: 'Canal que realiza chamadas de método assíncronas entre Dart e código nativo.' },
    { term: 'StandardMessageCodec', def: 'Codec padrão que serializa tipos básicos, listas e mapas.' },
    { term: 'PlatformException', def: 'Exceção Dart lançada quando o lado nativo devolve um erro.' },
    { term: 'MissingPluginException', def: 'Exceção lançada quando não há implementação nativa para o canal ou método.' },
    { term: 'Pigeon', def: 'Gerador de código para canais tipados entre Dart e plataformas.' },
    { term: 'dart:ffi', def: 'Interface para chamar código C diretamente a partir do Dart.' },
    { term: 'Plugin federado', def: 'Plugin dividido em interface comum e implementações por plataforma.' }
  ],
  examples: R`**Analogia:** **o telefone entre dois departamentos.** **O canal é uma linha com um nome; o Dart liga e pede "nível da bateria"; o outro departamento atende e responde um número (ou diz "sem permissão", ou "esse ramal não existe"). O telefone só transmite certos tipos de mensagem (o codec): tentar enviar um objeto pesado como uma data é recusado.**

**Exemplo concreto (executado):** **nivel = 87; erro SEM_PERMISSAO: permissão negada; sem handler → MissingPluginException; codec: 54 bytes e DateTime → ArgumentError; MainActivity.kt compilada no APK de 43,4 MB.**`,
  code: [
    { title: 'Dart: chamar e tratar erros (canal_test.dart)', lang: 'dart', code: R`const canal = MethodChannel('lab.academia/bateria');
try {
  final nivel = await canal.invokeMethod<int>('nivel');
} on PlatformException catch (e) { /* e.code, e.message */ }
on MissingPluginException { /* sem implementação nesta plataforma */ }`, notes: [{ l: 4, t: 'Erro devolvido pelo nativo.' }, { l: 5, t: 'Plugin ausente: web, desktop ou teste.' }] },
    { title: 'Teste com a plataforma simulada', lang: 'dart', code: R`TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(canal, (call) async {
  if (call.method == 'nivel') return 87;
  throw PlatformException(code: 'SEM_PERMISSAO', message: 'permissão negada');
});`, notes: [{ l: 1, t: 'Requer TestWidgetsFlutterBinding.ensureInitialized().' }] }
  ],
  bestPractices: ['Prefira plugins mantidos a canais próprios.', 'Use Pigeon para APIs tipadas.', 'Trate PlatformException e MissingPluginException.', 'Converta tipos não suportados explicitamente.', 'Trabalho nativo pesado fora da thread principal.', 'Teste o lado Dart com canais simulados e o nativo em dispositivo.', 'Valide entradas nos dois lados.'],
  mistakes: ['Strings mágicas de métodos sem contrato.', 'Enviar objetos não suportados.', 'Ignorar plataformas sem implementação.', 'Trabalho pesado na thread principal nativa.', 'Dados grandes por canal.', 'Achar que o teste com mock valida o código nativo.', 'Esquecer permissões nativas.'],
  market: R`**Integrações nativas são o que sobra quando os plugins não bastam;** **saber escrever, tipar e testar canais** **é diferencial em apps com SDKs proprietários.**`,
  summary: R`Platform channels conectam Dart e código nativo por mensagens binárias nomeadas e um codec. No MethodChannel simulado em testes, invokeMethod("nivel") devolveu 87; um erro nativo chegou como PlatformException "SEM_PERMISSAO: permissão negada"; sem handler houve MissingPluginException; o StandardMessageCodec codificou um mapa em 54 bytes e recusou DateTime com ArgumentError. O lado Kotlin (MainActivity.kt com o canal de bateria) foi compilado no APK release de 43,4 MB, sem execução em dispositivo, e o lado Swift não foi compilado. Alternativas: EventChannel, Pigeon e FFI; prefira plugins mantidos. Execução em dispositivo, EventChannel, Pigeon, FFI e iOS não foram executados.`,
  refs: [REF.platformChannels, REF.pigeon, REF.flutterDocs],
  cards: [
    { q: 'O que lança MissingPluginException?', a: 'Chamar um canal sem implementação nativa (plugin ausente na plataforma ou handler não registrado).' },
    { q: 'Por que DateTime falhou no canal?', a: 'O StandardMessageCodec não suporta o tipo (ArgumentError): converta para milissegundos ou texto.' },
    { q: 'O que o teste com mock do canal valida?', a: 'O código Dart e o contrato; o código nativo só é validado compilando e executando em dispositivo.' },
    { q: 'Quando usar Pigeon ou FFI?', a: 'Pigeon para APIs tipadas de canais; FFI para chamar C com alto volume sem serialização.' }
  ]
},
{
  id: 'fl-20', moduleId: 'm5', order: 20, minutes: 90, tags: ['publicação', 'Google Play', 'App Store', 'AAB', 'assinatura', 'ofuscação', 'versões', 'políticas'],
  title: 'Publicação na Google Play e na App Store: builds, assinatura, AAB, versões e políticas, com os artefatos medidos',
  objectives: ['Gerar APK, App Bundle (AAB) e variantes por ABI e medir tamanho e tempo', 'Entender assinatura (chave de upload x Play App Signing), o certificado de debug e a verificação com apksigner', 'Conhecer o fluxo da Play Console e do App Store Connect (TestFlight, revisão) e as políticas', 'Versionar (versionName/versionCode, CFBundleVersion) e proteger segredos e símbolos de ofuscação'],
  intro: R`**Publicar é transformar o código em artefatos assinados e passar pela revisão das lojas.** **Executado no contêiner oficial (Flutter 3.44.0, Android SDK): APK debug de **146,1 MB**; APK release de **43,4 MB**; por ABI, **arm64 15,3 MB**, armv7 12,5 MB e x86_64 16,7 MB; AAB de **43,7 MB** (22,6 s com cache); ofuscado **41,9 MB** com **4,16 MB** de símbolos; e a verificação de assinatura mostrou que o APK de release saiu assinado com o certificado **"CN=Android Debug"** (que a Play não aceita) e foi reassinado com uma chave de teste. Nada foi enviado a loja alguma: o App Store/iOS exige macOS e conta, impossíveis aqui.**`,
  theory: R`### Artefatos (medidos)
| Comando | Resultado | Tempo |
|---|---|---|
| **§flutter build apk --debug§** | **146.130.804 B (146,1 MB)** | **160 s (inclui baixar dependências do Gradle)** |
| **§flutter build apk --release§** | **43.422.980 B (43,4 MB)** | **53 s; 5,4 s na repetição sem mudança** |
| **§flutter build apk --release --split-per-abi§** | **arm64 15.259.654; armv7 12.524.902; x86_64 16.667.624 B** | **18,4 s** |
| **§flutter build appbundle --release§** | **43.703.662 B (43,7 MB)** | **22,6 s** |
| **§--obfuscate --split-debug-info=build/simbolos§** | **41.850.116 B (−1,57 MB, −3,6%) + 4.155.400 B de símbolos** | **158 s** |
| **§flutter build web --release§** | **41.776.232 B (pasta §build/web§)** | **55,5 s** |
**(Primeiras execuções baixam o Android SDK/NDK e dependências do Gradle: tempos variam muito com cache e carga da máquina.)** **O APK debug é grande por conter código JIT e símbolos de depuração: NUNCA publique debug.** **A Play exige o formato **AAB** para novos apps (APK não é aceito em novas publicações); o AAB contém o código de todas as ABIs/densidades/idiomas e a Play gera o APK ideal para cada dispositivo (o download fica próximo do APK por ABI, ≈ 15 MB neste app mínimo, e não os 43,7 MB do bundle).**

### Assinatura (medida)
**Todo APK/AAB precisa ser assinado; a identidade do desenvolvedor é a chave.** **Verificação executada com §apksigner verify --print-certs§:**
- **O APK de release gerado pelo §flutter build§ sem configuração saiu assinado com o certificado de depuração: §CN=Android Debug§ (SHA-256 §5ff039...§). A Play Console REJEITA esse certificado.**
- **Reassinado (§zipalign -f 4§ + §apksigner sign§) com uma chave de teste criada por §keytool§ (§CN=Laboratorio Academia§, validade de 30 dias, senha de laboratório): o §apksigner verify§ confirmou o novo certificado (SHA-256 §981ca2...§).** **(Chave descartada ao fim do laboratório; ela NÃO serve para publicação.)**
**Fluxo real recomendado: **Play App Signing**: você assina o AAB com uma *chave de upload* (guardada com cuidado) e a Google guarda e usa a *chave de assinatura do app* (perdê-la não impede atualizações: dá para trocar a chave de upload). Configure em §android/key.properties§ (fora do Git) e §build.gradle§ lendo as variáveis; em CI, guarde o keystore em segredo codificado (aula 21). Nunca versione keystores nem senhas.**
**iOS: certificados e perfis de provisionamento (Distribution), identificador do app (*Bundle ID*), *capabilities* e assinatura pelo Xcode ou pelo fastlane §match§; exige macOS e conta Apple Developer (paga).**

### Versionamento
**Flutter lê §version: 1.2.3+45§ do §pubspec.yaml§: nome de versão (§versionName§/§CFBundleShortVersionString§ = 1.2.3) e número de build (§versionCode§/§CFBundleVersion§ = 45).** **§versionCode§ tem de AUMENTAR a cada envio à Play; o iOS exige build crescente por versão.** **Use versionamento semântico e automatize o número de build (CI).**

### Ofuscação e símbolos
**§--obfuscate --split-debug-info=<dir>§ troca nomes de classes/métodos Dart no binário por nomes curtos e tira os símbolos para outro diretório: medido −1,57 MB (−3,6%) no APK e 4,16 MB de símbolos.** **Guarde os símbolos de CADA versão publicada: sem eles, os stack traces de produção (Crashlytics/Sentry) ficam ilegíveis (§flutter symbolize§).** **Ofuscação dificulta engenharia reversa, não a impede: NÃO guarde segredos no app (chaves de API privadas, tokens): são extraíveis (C7).** **Android: o R8/ProGuard reduz/ofusca o código Java/Kotlin (§minifyEnabled§).**

### Google Play: o fluxo
1. **Conta de desenvolvedor (taxa única), app criado na Play Console, identidade/verificação (exigida).**
2. **Ficha da loja: título, descrição, capturas, ícone, categoria; política de privacidade (URL).**
3. **Conteúdo do app: classificação etária, *Data safety* (dados coletados/compartilhados: deve refletir o app e SDKs: C10.1/04), anúncios, público-alvo.**
4. **Trilhas de teste: interno (até 100 testadores), fechado, aberto, produção; para contas pessoais novas há exigências de teste fechado com testadores por um período (verifique a política vigente).**
5. **Envio do AAB, notas de versão, *staged rollout* (percentual: C10.1/06), revisão (horas a dias).**
6. **Metas de *target API level* e políticas (permissões sensíveis, localização em segundo plano, SMS, etc.) mudam todo ano: leia as políticas do desenvolvedor.**

### App Store (iOS): o fluxo (não executado)
1. **Apple Developer Program (assinatura anual), identificador, certificados e perfis.**
2. **Build no macOS: §flutter build ipa§ (Xcode instalado), ou CI com macOS (aula 21).**
3. **Envio ao *App Store Connect* (Transporter/§xcrun altool§/fastlane §pilot§/§deliver§), *TestFlight* (testes internos e externos) e envio para revisão.**
4. **Exigências: política de privacidade, *privacy nutrition labels*, textos de uso de permissões (C10.1/04), login Sign in with Apple quando há logins sociais, compras digitais pelo *In-App Purchase* (sem desviar), conteúdo e funcionalidade completos, guideline de design.** **Revisão costuma levar de horas a poucos dias; rejeições são comuns por metadados, permissões vagas e crashes.**
**Este laboratório não pode executar nenhuma dessas etapas (sem macOS, sem Xcode, sem contas); as informações vêm da documentação oficial citada.**

### Checklist de lançamento
- **Ícone, splash e nome por plataforma; Bundle ID/applicationId final; permissões mínimas.**
- **Build release testado em dispositivos reais (não só emulador); crash reporting configurado; símbolos guardados.**
- **Servidor preparado para a versão e para versões antigas (C10.1/06); feature flags; política de atualização forçada.**
- **Textos legais: política de privacidade e termos; LGPD (C7).**
- **Capturas, descrições e idiomas.**
- **Liberação em etapas e monitoramento (crash-free, ANR).**
- **Plano de reversão: sem rollback na loja; corrija com nova versão (flags e OTA onde permitido).**

### Boas práticas
- **Publique AAB; use Play App Signing e proteja a chave de upload.**
- **Nunca publique o certificado de debug; verifique com apksigner.**
- **Automatize versões e builds em CI; guarde símbolos de cada versão.**
- **Segredos fora do app; ofuscação não é segurança.**
- **Teste em dispositivos reais e em trilhas internas antes da produção.**
- **Siga as políticas atualizadas das lojas.**
- **Libere em etapas com métricas.**

### Executado e não executado
**Executado:** **APK debug/release, split por ABI, AAB, ofuscação, web, verificação e reassinatura com apksigner, composição do APK.** **Não executado:** **Play Console, Play App Signing, trilhas, iOS/IPA, TestFlight, revisão das lojas, assinatura iOS, políticas em vigor, instalação em dispositivo.**`,
  concepts: [
    { term: 'AAB', def: 'Android App Bundle, formato de publicação a partir do qual a Play gera APKs por dispositivo.' },
    { term: 'Chave de upload', def: 'Chave com que o desenvolvedor assina o AAB enviado à Play.' },
    { term: 'Play App Signing', def: 'Serviço em que a Google guarda a chave de assinatura final do app.' },
    { term: 'versionCode', def: 'Número inteiro crescente de build exigido a cada envio ao Android.' },
    { term: 'Ofuscação', def: 'Transformação do código para dificultar a engenharia reversa.' },
    { term: 'TestFlight', def: 'Serviço da Apple para distribuir builds de teste.' },
    { term: 'apksigner', def: 'Ferramenta do Android SDK que assina e verifica APKs.' },
    { term: 'Staged rollout', def: 'Liberação gradual de uma versão para uma porcentagem crescente de usuários.' }
  ],
  examples: R`**Analogia:** **a editora e a gráfica.** **O AAB é o original completo enviado à editora (a Play), que imprime a edição certa para cada leitor (APK por dispositivo); o carimbo da assinatura prova quem é o autor: um carimbo de "rascunho" (debug) é recusado. Se você perder o carimbo definitivo (a chave), a editora, que o guarda, ainda pode autorizar novas edições com um carimbo de envio (upload).**

**Exemplo concreto (executado):** **APK release 43,4 MB; arm64 15,3 MB; AAB 43,7 MB; certificado CN=Android Debug detectado pelo apksigner e substituído por uma chave de teste; ofuscação −1,57 MB e 4,16 MB de símbolos.**`,
  code: [
    { title: 'Builds e verificação de assinatura (builds.sh)', lang: 'bash', code: R`flutter build appbundle --release                                  # envio à Play
flutter build apk --release --split-per-abi                        # APKs por ABI (fora da loja)
flutter build apk --release --obfuscate --split-debug-info=build/simbolos
apksigner verify --print-certs build/app/outputs/flutter-apk/app-release.apk   # mostra o certificado`, notes: [{ l: 3, t: 'Guarde build/simbolos de cada versão.' }, { l: 4, t: 'CN=Android Debug: a Play rejeita.' }] },
    { title: 'Versão no pubspec.yaml', lang: 'yaml', code: R`version: 1.2.3+45     # versionName 1.2.3 e versionCode/CFBundleVersion 45 (sempre crescente)`, notes: [{ l: 1, t: 'Automatize o número de build em CI.' }] }
  ],
  bestPractices: ['Publique AAB e use Play App Signing.', 'Verifique com apksigner que não é o certificado de debug.', 'Nunca versione keystores ou senhas.', 'Guarde os símbolos de cada versão ofuscada.', 'Não guarde segredos no app.', 'Teste em dispositivos reais e em trilhas internas.', 'Libere em etapas e acompanhe métricas.'],
  mistakes: ['Publicar com o certificado de debug.', 'Perder o keystore sem Play App Signing.', 'Esquecer de incrementar o versionCode.', 'Ofuscar sem guardar os símbolos.', 'Confiar que ofuscação protege segredos.', 'Declarações de privacidade incoerentes.', 'Testar só em emulador antes de publicar.'],
  market: R`**Publicação é onde muitos apps travam (assinatura, políticas, revisão);** **dominar o fluxo e as armadilhas** **economiza dias em cada lançamento.**`,
  summary: R`Medido no Flutter 3.44.0: APK debug 146,1 MB, release 43,4 MB, por ABI arm64 15,3 MB (armv7 12,5; x86_64 16,7), AAB 43,7 MB, ofuscado 41,9 MB (−1,57 MB) com 4,16 MB de símbolos e web 41,8 MB. O apksigner mostrou o release assinado com o certificado "CN=Android Debug", que a Play rejeita; foi reassinado com uma chave de teste. O fluxo real usa AAB com Play App Signing (chave de upload), versionCode crescente, símbolos guardados, trilhas de teste e liberação em etapas; no iOS exige macOS, conta Apple, TestFlight e revisão. Nada foi enviado às lojas e o fluxo iOS não foi executado.`,
  refs: [REF.flutterAndroidRelease, REF.flutterIosRelease, REF.playConsole, REF.appStoreConnect, REF.flutterObfuscate, REF.playPolicy, REF.appStoreGuidelines],
  cards: [
    { q: 'Qual a diferença entre APK e AAB?', a: 'O AAB é enviado à Play, que gera APKs por dispositivo; o APK é instalável diretamente (universal ou por ABI).' },
    { q: 'O que o apksigner revelou no APK de release sem configuração?', a: 'Certificado CN=Android Debug, que a Play rejeita.' },
    { q: 'Por que guardar os símbolos da ofuscação?', a: 'Sem eles, os stack traces de produção ficam ilegíveis.' },
    { q: 'O que a Play App Signing resolve?', a: 'A Google guarda a chave final; perder a chave de upload não impede novas versões.' }
  ]
},
{
  id: 'fl-21', moduleId: 'm5', order: 21, minutes: 85, tags: ['CI/CD', 'GitHub Actions', 'Codemagic', 'fastlane', 'pipeline', 'segredos', 'actionlint', 'cache'],
  title: 'CI/CD para Flutter: GitHub Actions, Codemagic e fastlane, com o pipeline validado e cronometrado',
  objectives: ['Desenhar um pipeline de qualidade (format, analyze, test, cobertura) e de entrega (AAB/IPA)', 'Escrever e validar um workflow do GitHub Actions (actionlint) com cache, concorrência e segredos', 'Conhecer Codemagic e fastlane e quando usar macOS na nuvem', 'Medir o custo de cada etapa e proteger credenciais de assinatura'],
  intro: R`**CI/CD automatiza o que você fez à mão nas aulas anteriores: verificar, testar, construir, assinar e entregar.** **Escrevi um workflow completo (§qualidade§ → §android§ e §ios§) e o validei com o **actionlint**: sem nenhum erro. Executei os MESMOS comandos de cada etapa no contêiner oficial e cronometrei: §flutter analyze§ (**"No issues found"**, ≈ 8–26 s conforme a carga), §flutter test§ (**43 testes**, 13,7 s sem carga, com cobertura), §flutter build appbundle --release§ (**22,6 s** com cache) e o APK release (**53 s**; 5,4 s se nada mudou). O job de iOS exige macOS e conta Apple: não foi executado.**`,
  theory: R`### O pipeline em duas partes
1. **Integração contínua (CI), a cada push/PR: *format* (§dart format --output=none --set-exit-if-changed .§), *análise* (§flutter analyze --fatal-infos§), *testes* (§flutter test --coverage§) e cobertura publicada; rápido (poucos minutos) e obrigatório para mesclar.**
2. **Entrega contínua (CD), em branch principal ou tag: build assinado (AAB/IPA), envio para a *trilha interna* da Play / *TestFlight*, notas de versão e, depois, promoção manual (ou automática) para produção em etapas.**
**Princípio: o que roda no CI é o que um desenvolvedor roda localmente: scripts versionados (§Makefile§, §melos§, scripts), sem lógica escondida na interface do CI.**

### O workflow do laboratório (validado)
**§ci/flutter-ci.yml§ (GitHub Actions): três jobs:**
| Job | Runner | O que faz |
|---|---|---|
| **§qualidade§** | **§ubuntu-latest§, 20 min** | **checkout, §subosito/flutter-action@v2§ (canal stable, §cache: true§), §pub get§, format, §analyze --fatal-infos§, §test --coverage§, upload da cobertura** |
| **§android§** | **§ubuntu-latest§, depende de §qualidade§, só na §main§** | **Java 17, Flutter, restaura o keystore de um segredo (base64), §flutter build appbundle --release --obfuscate --split-debug-info§, upload do AAB e dos símbolos** |
| **§ios§** | **§macos-latest§, só na §main§** | **§flutter build ipa --release --export-options-plist§ (precisa de certificados/perfis: aula 20)** |
**Recursos usados:** **§concurrency§ com §cancel-in-progress§ (cancela execuções antigas do mesmo ramo), §permissions: contents: read§ (princípio do menor privilégio no §GITHUB_TOKEN§), §timeout-minutes§, §needs§ (ordem), §if§ (só na main), §secrets§ via variáveis de ambiente (nunca no log), artefatos (§upload-artifact§).** **Validação: §actionlint§ (imagem §rhysd/actionlint§) analisou o arquivo e saiu com código 0 e nenhuma mensagem.** **(Isso verifica sintaxe, expressões e uso de contextos; NÃO executa o workflow no GitHub.)**

### O custo de cada etapa (medido, mesmos comandos)
| Etapa | Tempo medido | Observação |
|---|---|---|
| **§flutter pub get§** | **≈ 9 s (contêiner inteiro)** | **cache de pacotes ajuda** |
| **§flutter analyze§** | **8,1 s a 25,6 s** | **o projeto de exemplo; sob carga, mais lento** |
| **§flutter test§ (43 testes)** | **13,7 s com cobertura sem carga; 2 min 33 s com carga alta** | **lembrando que o laboratório rodava builds em paralelo** |
| **§flutter build apk --release§** | **53 s (1ª vez com Gradle quente); 5,4 s sem mudanças** | **cache do Gradle é decisivo** |
| **§flutter build appbundle --release§** | **22,6 s** | **depois do APK, com cache** |
| **primeira execução num ambiente limpo** | **>> 4 min** | **baixar SDK/NDK/dependências: a 1ª compilação do Android levou 253 s** |
**Consequências: cache (pub, Gradle, SDK do Flutter) corta minutos; a ordem de falha rápida (format → analyze → test → build) economiza tempo; builds de Android (Linux) são baratos, os de iOS exigem macOS (mais caros e escassos nos provedores); execute testes em paralelo (shards) quando a suíte crescer.** **(Valores desta máquina; runners de nuvem diferem.)**

### Segredos e assinatura no CI
- **Keystore e senhas em *secrets* do repositório/ambiente (§KEYSTORE_B64§, §KEYSTORE_PASSWORD§...), restaurados em arquivo no job e removidos ao fim; nunca imprimir; restringir a jobs da branch principal (PRs de forks não recebem segredos).**
- **Ambientes protegidos (GitHub *Environments*) com aprovação manual para produção.**
- **Credenciais de publicação: conta de serviço da Play (JSON) e chave da App Store Connect (API key), com o menor escopo.**
- **Dependência de *actions* de terceiros: fixe versões (ou SHA) e revise; permissões mínimas (§permissions§); cuidado com injeção por entradas de PRs (§pull_request_target§: C7).**
- **Rotacione chaves e tenha um plano para vazamento.**

### Alternativas e ferramentas
| Ferramenta | Papel |
|---|---|
| **GitHub Actions** | **CI/CD integrado ao repositório; runners Linux/Windows/macOS** |
| **Codemagic** | **CI/CD focado em Flutter/mobile: configuração visual ou §codemagic.yaml§, macOS na nuvem, assinatura e publicação integradas** |
| **fastlane** | **automação de build, assinatura (§match§), screenshots e envio (§supply§ para a Play; §pilot§/§deliver§ para TestFlight/App Store), usado dentro de qualquer CI** |
| **Bitrise, Azure DevOps, GitLab CI, Firebase App Distribution** | **alternativas e distribuição de builds de teste** |
**(Codemagic, fastlane e os runners macOS não foram executados.)**

### Estratégia de entrega
- **Trunk-based com *feature flags*; PRs pequenos com CI obrigatório.**
- **Tag ou *release branch* gera build assinado; número de build automático (§github.run_number§).**
- **Distribuição interna (App Distribution/TestFlight/trilha interna) antes de produção.**
- **Liberação em etapas e monitoramento (C10.1/06).**
- **Artefatos reproduzíveis: versões fixas do Flutter (§flutter-version§ ou FVM) para evitar "funciona no meu".**
- **Notificações de falha e relatórios de cobertura.**

### Boas práticas
- **Mesmos comandos localmente e no CI; scripts versionados.**
- **Falhe rápido, use cache e paralelismo.**
- **Menor privilégio no token e nos segredos; ambientes protegidos para produção.**
- **Valide os workflows com actionlint.**
- **Fixe versões do Flutter e das actions.**
- **Guarde símbolos e artefatos de cada versão.**
- **Meça o tempo de cada etapa e otimize o gargalo.**

### Executado e não executado
**Executado:** **validação do workflow com actionlint; os comandos de cada etapa (analyze, test, build apk/aab) com tempos.** **Não executado:** **execução real no GitHub Actions, runners macOS, flutter build ipa, Codemagic, fastlane, envio às lojas, ambientes protegidos.**`,
  concepts: [
    { term: 'Integração contínua', def: 'Prática de integrar mudanças com verificação automática a cada push.' },
    { term: 'Entrega contínua', def: 'Prática de manter o software sempre pronto para ser liberado por meio de um pipeline automatizado.' },
    { term: 'Workflow', def: 'Arquivo do GitHub Actions que define os jobs e etapas de automação.' },
    { term: 'actionlint', def: 'Verificador estático de workflows do GitHub Actions.' },
    { term: 'fastlane', def: 'Ferramenta de automação de build, assinatura e publicação de apps móveis.' },
    { term: 'Codemagic', def: 'Serviço de CI/CD voltado a apps Flutter e móveis.' },
    { term: 'Segredo (secret)', def: 'Valor sensível guardado de forma protegida e exposto como variável nos jobs.' },
    { term: 'Cache de dependências', def: 'Reutilização de pacotes e artefatos entre execuções para ganhar tempo.' }
  ],
  examples: R`**Analogia:** **a linha de montagem com inspetores.** **Cada peça (commit) passa pelos inspetores em ordem do mais barato ao mais caro: forma (format), medidas (analyze), teste de uso (test) e só então vai à pintura e embalagem (build e assinatura). O cofre das chaves só abre na linha final e só para o gerente (branch principal e ambiente protegido).**

**Exemplo concreto (executado):** **actionlint sem erros; analyze 8,1–25,6 s; 43 testes em 13,7 s (com cobertura, sem carga); AAB em 22,6 s; APK release em 53 s e 5,4 s sem mudanças.**`,
  code: [
    { title: 'Trecho do workflow validado (ci/flutter-ci.yml)', lang: 'yaml', code: R`concurrency:
  group: flutter-DOLAR{{ github.ref }}
  cancel-in-progress: true
permissions:
  contents: read
jobs:
  qualidade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with: { channel: stable, cache: true }
      - run: flutter pub get
      - run: dart format --output=none --set-exit-if-changed .
      - run: flutter analyze --fatal-infos
      - run: flutter test --coverage`, notes: [{ l: 3, t: 'Cancela execuções antigas do mesmo ramo.' }, { l: 5, t: 'Menor privilégio no GITHUB_TOKEN.' }] },
    { title: 'Validar o workflow localmente', lang: 'bash', code: R`docker run --rm -v "$PWD/ci:/ci" rhysd/actionlint:latest -color=false /ci/flutter-ci.yml
# sem saída e código 0: nenhum problema encontrado`, notes: [{ l: 2, t: 'Não executa o workflow: só o analisa.' }] }
  ],
  bestPractices: ['Mesmos comandos no CI e localmente.', 'Falhe rápido: format, analyze, test, build.', 'Cache de pub, Gradle e SDK; fixe a versão do Flutter.', 'Segredos no repositório/ambiente, restritos à branch principal.', 'Menor privilégio e actions fixadas por versão.', 'Valide workflows com actionlint.', 'Guarde artefatos e símbolos de cada versão.'],
  mistakes: ['Lógica escondida na interface do CI.', 'Segredos expostos em PRs de forks.', 'Sem cache (builds de 10+ min).', 'Versões flutuantes do Flutter.', 'Publicar para produção sem trilha interna.', 'Keystore no repositório.', 'Ignorar o custo e a escassez de runners macOS.'],
  market: R`**CI/CD de apps móveis (assinatura, macOS, lojas) é especialidade valorizada;** **um pipeline validado e cronometrado** **é evidência melhor que listar ferramentas.**`,
  summary: R`Um pipeline Flutter tem uma parte de integração (format, analyze, test com cobertura) e outra de entrega (AAB assinado para a Play e IPA no macOS para o TestFlight). O workflow do laboratório (jobs qualidade, android e ios, com concurrency, permissions mínimas, cache e segredos) passou no actionlint sem mensagens; os mesmos comandos foram cronometrados: analyze 8,1–25,6 s, 43 testes em 13,7 s (com cobertura, sem carga), AAB em 22,6 s e APK release em 53 s (5,4 s sem mudanças); a primeira compilação do Android levou 253 s. Segredos de assinatura ficam em secrets/ambientes protegidos, restritos à branch principal. A execução no GitHub, os runners macOS, Codemagic, fastlane e o envio às lojas não foram executados.`,
  refs: [REF.flutterCd, REF.ghActions, REF.flutterAction, REF.fastlane, REF.codemagic, REF.actionlint],
  cards: [
    { q: 'Qual a ordem de falha rápida no CI de Flutter?', a: 'Format, analyze, test e só então os builds.' },
    { q: 'Como proteger a chave de assinatura no CI?', a: 'Em secrets restritos à branch principal/ambiente protegido, restaurada no job e nunca versionada.' },
    { q: 'O que o actionlint valida?', a: 'Sintaxe e expressões do workflow, sem executá-lo no GitHub.' },
    { q: 'Por que o iOS complica o CI?', a: 'Exige runners macOS, certificados e conta Apple, mais caros e escassos.' }
  ]
}
];
