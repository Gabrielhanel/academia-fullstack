// C10.4 — Swift e iOS (complementar). Aulas ios-01 a ios-04.
const R = String.raw;
export const REF = {
  swiftBook: { title: 'The Swift Programming Language', url: 'https://docs.swift.org/swift-book/', kind: 'guia' },
  swiftConc: { title: 'Swift — Concurrency (The Swift Programming Language)', url: 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/', kind: 'guia' },
  swiftOptionals: { title: 'Swift — The Basics (Optionals)', url: 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/thebasics/', kind: 'guia' },
  swiftUI: { title: 'Apple — SwiftUI', url: 'https://developer.apple.com/documentation/swiftui', kind: 'doc' },
  swiftUITutorials: { title: 'Apple — SwiftUI tutorials', url: 'https://developer.apple.com/tutorials/swiftui', kind: 'guia' },
  scenePhase: { title: 'Apple — ScenePhase', url: 'https://developer.apple.com/documentation/swiftui/scenephase', kind: 'doc' },
  uikitLifecycle: { title: 'Apple — Managing your app’s life cycle', url: 'https://developer.apple.com/documentation/uikit/managing-your-app-s-life-cycle', kind: 'doc' },
  swiftMigration: { title: 'Swift — Migrating to Swift 6', url: 'https://www.swift.org/migration/documentation/migrationguide/', kind: 'guia' },
  swiftTesting: { title: 'Swift Testing', url: 'https://developer.apple.com/documentation/testing', kind: 'doc' },
  hig: { title: 'Apple — Human Interface Guidelines', url: 'https://developer.apple.com/design/human-interface-guidelines/', kind: 'guia' },
  swiftOrg: { title: 'Swift.org — Getting started', url: 'https://www.swift.org/getting-started/', kind: 'doc' }
};
export const lessonsA = [
{
  id: 'ios-01', moduleId: 'm1', order: 1, minutes: 80, tags: ['Swift', 'optionals', 'struct', 'class', 'enum', 'throws', 'value types'],
  title: 'Swift: sintaxe, tipos de valor, enums e optionals, executados no Swift 6.0.3',
  objectives: ['Usar let/var, tipos, optionals (if let, guard let, ??, map) e erros com throws', 'Distinguir tipos de valor (struct, enum) e de referência (class) e escolher entre eles', 'Modelar estados com enums de valores associados e switch exaustivo', 'Ler as mensagens do compilador sobre optionals'],
  intro: R`**Swift é a linguagem da Apple para iOS, macOS e outras plataformas; também compila em Linux, e foi assim que tudo aqui foi executado (Swift 6.0.3 em contêiner).** **Medido: um optional §nil§ virou "ausente" com §??§; §["1","2","x","4"].compactMap { Int($0) }§ deu §[1, 2, 4]§; uma §struct§ copiada ficou independente (§a.x=0§, §b.x=9§) enquanto uma §class§ compartilhou o estado (§c1.x=9§); e §s.count§ em um §String?§ foi reprovado pelo compilador.**`,
  theory: R`### Visão geral
**Swift é tipada estaticamente, com inferência de tipos, segurança de memória (ARC: contagem automática de referências, sem coletor de lixo), tipos de valor como cidadãos de primeira classe, protocolos, genéricos, enums poderosos e concorrência estruturada.** **Declarações: §let§ (constante) e §var§ (variável): prefira §let§.** **Funções com rótulos de argumento (§func soma(_ a: Int, com b: Int)§), valores padrão, closures (§{ $0 * 2 }§), tuplas.**

### Optionals: a ausência no tipo
**Um tipo §T?§ pode ser §nil§; §T§ nunca é.** **Desempacotamento seguro:**
- **§if let v = x { ... }§ e §guard let v = x else { return }§ (sai cedo; §v§ fica disponível depois).**
- **§x ?? padrão§; §x?.propriedade§ (encadeamento opcional); §x.map { ... }§; §x!§ (força: falha em execução se for nil: evite).**
**Medido: §ProcessInfo.processInfo.environment["VARIAVEL_INEXISTENTE"]§ é §String?§: §env ?? "ausente"§ → "ausente"; §env.map { $0.count } ?? -1§ → §-1§.** **Erro real do compilador: §print(s.count)§ com §s: String?§ → "value of optional type 'String?' must be unwrapped to refer to member 'count' of wrapped base type 'String'" (sugere §?§ ou §!§).** **Igual ao null safety de Kotlin/Dart (C9.3 e C10.6): a ausência vira erro de compilação.**
**§compactMap§ descarta os nils na transformação: §["1","2","x","4"].compactMap { Int($0) }§ → §[1, 2, 4]§ (medido), com §Int("x")§ = §nil§.**

### Erros: throws, try, do/catch
**§func exige(_ s: String?) throws -> Int { guard let s, let n = Int(s) else { throw Erro.invalido(s ?? "nil") }; return n }§.** **Quem chama usa §try§ dentro de §do/catch§ (medido: §Erro.invalido("abc")§ capturado), §try?§ (vira optional) ou §try!§.** **Erros são tipos (§enum Erro: Error§); Swift 6 acrescenta *typed throws* (§throws(Erro)§). Para falhas esperadas também há §Result<Success, Failure>§.**

### struct x class (medido)
| | struct / enum (valor) | class (referência) |
|---|---|---|
| **Atribuição** | **copia** | **compartilha a referência** |
| **Medido** | **§var b = a; b.x = 9§ → §a.x=0§, §b.x=9§** | **§let c2 = c1; c2.x = 9§ → §c1.x=9§** |
| **Herança** | **não** | **sim** |
| **Mutação** | **§mutating§** | **livre (cuidado com concorrência)** |
| **Uso recomendado** | **modelos de dados, estado de UI** | **objetos com identidade, ciclo de vida, interop com UIKit** |
**A Apple recomenda começar por §struct§. Em SwiftUI (aula 2) as Views são §struct§.** **Cópias são *copy-on-write* em coleções: baratas até a mutação.** **Classes exigem atenção a ciclos de referência (§weak§/§unowned§) por causa do ARC.**

### Enums com valores associados e switch exaustivo
**§enum Resultado { case ok(Int), falha(String) }§ e §switch r { case .ok(let n): ...; case .falha(let m): ... }§ — sem §default§ o compilador exige cobrir todos os casos (como sealed no Kotlin/Dart).** **Medido: §descrever(.ok(5))§ → "ok(5)"; §descrever(.falha("x"))§ → "falha(x)".** **Enums modelam estados de tela (§carregando§, §dados([Item])§, §erro(String)§).**

### Protocolos, extensões e genéricos
**§protocol§ define um contrato (§Equatable§, §Codable§, §Identifiable§, §Sendable§); *extensions* acrescentam funcionalidade e conformidade; genéricos com restrições (§func maior<T: Comparable>(_ xs: [T]) -> T?§).** ***Protocol-oriented programming*: composição por protocolos em vez de herança.** **§Codable§ (JSON automático) é essencial em apps de rede.**

### Ferramentas e testes
**Swift Package Manager (§Package.swift§, §swift build/run/test§), Xcode no macOS, Swift Testing (§@Test§, §#expect§: medido, 2 testes passaram com a biblioteca 6.0.3) e XCTest.** **Build de debug de um pacote mínimo: 12,3 s na primeira vez (contêiner).** **O que não existe em Linux: UIKit, SwiftUI, Combine, Core Data, o simulador: aulas 2 e 3 são baseadas na documentação oficial e NÃO foram executadas.**

### Boas práticas
- **let por padrão; structs e enums para modelos.**
- **Evite ! e try!; use guard let para sair cedo.**
- **Enums de valores associados para estados e erros.**
- **Protocolos pequenos; extensões para organizar.**
- **Atenção a ciclos de referência com classes e closures.**
- **Teste a lógica com Swift Testing/XCTest.**

### Executado e não executado
**Executado:** **optionals, compactMap, throws, struct x class, enums, build e testes (Swift 6.0.3, Linux).** **Não executado:** **Foundation completa da Apple, UIKit, SwiftUI, Xcode.**`,
  concepts: [
    { term: 'Optional', def: 'Tipo que pode conter um valor ou nil, indicado por ?.' },
    { term: 'guard let', def: 'Desempacotamento que sai do escopo quando o valor é nil e mantém o valor disponível depois.' },
    { term: 'Tipo de valor', def: 'Tipo copiado na atribuição, como struct e enum.' },
    { term: 'ARC', def: 'Contagem automática de referências que libera objetos sem coletor de lixo.' },
    { term: 'Enum com valores associados', def: 'Enum cujos casos carregam dados, usado para modelar estados.' },
    { term: 'throws', def: 'Marca uma função que pode lançar erros tratados com try.' },
    { term: 'Protocolo', def: 'Contrato de métodos e propriedades que tipos podem adotar.' },
    { term: 'Codable', def: 'Protocolo para converter tipos de e para formatos como JSON.' }
  ],
  examples: R`**Analogia:** **o documento original e a fotocópia.** **Uma struct é entregar uma fotocópia: quem recebe rabisca sem afetar o original (a.x=0, b.x=9). Uma class é entregar a chave do cofre: todos mexem no mesmo conteúdo (c1.x=9). O optional é a caixa que pode estar vazia: você precisa abrir com cuidado antes de usar.**

**Exemplo concreto (executado):** **optional nil → "ausente"; compactMap → [1, 2, 4]; struct copia, class compartilha; compilador reprova s.count em String?.**`,
  code: [
    { title: 'Optionals, enums e valor x referência (main.swift)', lang: 'swift', code: R`let env: String? = ProcessInfo.processInfo.environment["VARIAVEL_INEXISTENTE"]
print(env ?? "ausente")
enum Resultado { case ok(Int), falha(String) }
func descrever(_ r: Resultado) -> String { switch r { case .ok(let n): return "ok(DOLAR{n})"; case .falha(let m): return "falha(DOLAR{m})" } }
struct Ponto { var x = 0 }; var a = Ponto(); var b = a; b.x = 9      // a.x == 0`, notes: [{ l: 4, t: 'switch exaustivo, sem default.' }, { l: 5, t: 'Cópia independente.' }] }
  ],
  bestPractices: ['Use let e tipos de valor por padrão.', 'Trate optionals com guard let, ?? e map; evite !.', 'Modele estados e erros com enums.', 'Prefira protocolos pequenos e composição.', 'Cuidado com ciclos de referência (weak).', 'Teste com Swift Testing.', 'Use Codable para JSON.'],
  mistakes: ['Force unwrap generalizado.', 'Classes onde structs bastariam.', 'Ciclos de referência com closures.', 'try! em código de produção.', 'Enums com default escondendo novos casos.', 'Misturar tipos de valor e referência sem perceber.', 'Ignorar os avisos do compilador.'],
  market: R`**Swift e optionals são o ponto de partida de toda vaga iOS;** **explicar valor x referência e ARC** **é pergunta padrão em entrevistas.**`,
  summary: R`Swift (6.0.3 no laboratório, em Linux) tem optionals na tipagem (guard let, ??, map; o compilador reprova s.count em String?), erros com throws, tipos de valor e referência (struct copia: a.x=0 e b.x=9; class compartilha: c1.x=9), enums com valores associados e switch exaustivo, protocolos e genéricos. ARC libera objetos por contagem de referências, exigindo cuidado com ciclos. O pacote compilou em 12,3 s e 2 testes com Swift Testing passaram. UIKit, SwiftUI e Xcode não existem em Linux e não foram executados.`,
  refs: [REF.swiftBook, REF.swiftOptionals, REF.swiftOrg, REF.swiftTesting],
  cards: [
    { q: 'Qual a diferença entre struct e class?', a: 'Struct é tipo de valor (copia); class é de referência (compartilha); medido: a.x=0/b.x=9 contra c1.x=9.' },
    { q: 'Como desempacotar um optional com segurança?', a: 'if let, guard let, ?? ou map; evite o ! que falha em execução.' },
    { q: 'O que o compactMap faz?', a: 'Transforma e descarta os nils: ["1","2","x","4"] → [1, 2, 4].' },
    { q: 'O que o ARC exige do desenvolvedor?', a: 'Atenção a ciclos de referência (weak/unowned) em classes e closures.' }
  ]
},
{
  id: 'ios-02', moduleId: 'm1', order: 2, minutes: 75, tags: ['SwiftUI', 'View', 'State', 'Binding', 'ObservableObject', 'Observable', 'declarativo'],
  title: 'SwiftUI essencial: Views declarativas, estado (@State, @Binding, @Observable) e o fluxo de dados (documentação oficial)',
  objectives: ['Descrever a interface como funções do estado com Views struct', 'Usar @State, @Binding, @Environment e @Observable/@ObservedObject para o fluxo de dados', 'Compor layouts (VStack, HStack, ZStack, List, NavigationStack) e modificadores', 'Entender o que não foi executado e como testar a lógica fora da View'],
  intro: R`**SwiftUI é o framework declarativo da Apple: a interface é uma *função do estado*; quando o estado muda, o sistema recalcula o §body§ e atualiza a tela.** **IMPORTANTE: SwiftUI só existe nas plataformas Apple (precisa de macOS e Xcode): NADA desta aula foi executado no laboratório (Linux). O conteúdo vem da documentação oficial; o que PODE ser testado fora da UI (lógica em structs, enums e actors) foi executado na aula 1 e na aula 4.**`,
  theory: R`### A ideia
§§§
struct Contador: View {
    @State private var n = 0
    var body: some View {
        VStack { Text("Cliques: \(n)"); Button("Somar") { n += 1 } }
    }
}
§§§
**Uma §View§ é uma §struct§ (tipo de valor, leve) com uma propriedade §body§ que descreve a interface.** **Não se guardam referências a views: a SwiftUI mantém o estado separadamente (como o Element do Flutter: C10.7/1) e re-executa o §body§ quando o estado muda.** **Modificadores (§.padding()§, §.font(.title)§, §.foregroundStyle(...)§) devolvem novas views: a ORDEM importa.**

### Layout
**Pilhas: §VStack§, §HStack§, §ZStack§; §Spacer§, §List§/§LazyVStack§ (virtualização como o ListView.builder), §ScrollView§, §Grid§/§LazyVGrid§, §NavigationStack§ (navegação baseada em dados: §NavigationLink(value:)§ + §.navigationDestination§), §TabView§, §Form§.** **Layout em três passos: o pai propõe um tamanho, o filho escolhe o seu, o pai posiciona (a mesma regra do Flutter: C10.7/4).** **Adaptação: tamanho de classe (§horizontalSizeClass§), §ViewThatFits§, *Dynamic Type* e áreas seguras (HIG: C10.1/03).**

### Propriedades de estado
| Wrapper | Para quê |
|---|---|
| **§@State§** | **estado local e simples de UMA view (privado)** |
| **§@Binding§** | **referência de leitura/escrita ao estado de outra view (§$n§)** |
| **§@Observable§ (macro, iOS 17+) / §ObservableObject§ + §@Published§ (anterior)** | **modelo de dados observável; a view reconstrói só o que usa (com @Observable)** |
| **§@Environment§** | **valores do ambiente (§scenePhase§, §colorScheme§, §dismiss§)** |
| **§@AppStorage§, §@SceneStorage§** | **persistência simples (UserDefaults) e restauração de estado** |
**Princípio: *fonte única de verdade*: o estado mora em UM dono; os outros recebem §@Binding§ ou observam o modelo (mesmo princípio do "levantar o estado" no Flutter: C10.7/3 e C10.1/06).** **Efeitos assíncronos: §.task { await carregar() }§ (cancelado quando a view some).**

### Arquitetura em SwiftUI
**Modelos e lógica fora das views: §@Observable final class PedidosModel§ (ou §struct§ + actor) com métodos §async§; a view só desenha (MVVM/MV).** **Isso permite testar a lógica com Swift Testing em Linux (modelo sem importar SwiftUI), como o domínio em Dart puro (C10.7/13).** **Persistência: SwiftData (iOS 17+), Core Data, arquivos, Keychain para segredos.** **Rede: §URLSession§ com §async/await§ e §Codable§ (aula 4).**

### Testes e pré-visualização
**§#Preview§ no Xcode renderiza a view sem rodar o app (não executado); testes de unidade para modelos; testes de UI (XCUITest) em simulador/dispositivo (não executados); *snapshot tests* por bibliotecas.**

### UIKit e interoperabilidade
**UIKit é o framework imperativo anterior (§UIViewController§, §UITableView§); apps podem misturar: §UIHostingController§ (SwiftUI dentro de UIKit) e §UIViewRepresentable§ (UIKit dentro de SwiftUI).** **Muitos apps existentes usam UIKit; recursos novos chegam primeiro ao SwiftUI.**

### Boas práticas
- **Views pequenas e compostas; estado no menor escopo; um dono por dado.**
- **Lógica e I/O em modelos testáveis, não no body.**
- **Use .task para trabalho assíncrono atrelado à view.**
- **Respeite Dynamic Type, modo escuro e safe areas.**
- **Prefira @Observable (iOS 17+) quando o alvo permitir.**

### Checklist de revisão de uma tela SwiftUI
- **Cada dado tem UM dono? Quem só lê usa parâmetro; quem escreve recebe §@Binding§.**
- **O §body§ está livre de I/O e de trabalho pesado?**
- **O modelo pode ser testado sem importar SwiftUI (Swift Testing em qualquer plataforma)?**
- **Há §.task§ para o carregamento e tratamento de cancelamento e de erro?**
- **A ordem dos modificadores produz o resultado visual pretendido (fundo antes ou depois do padding)?**
- **A tela se comporta com Dynamic Type grande, modo escuro e áreas seguras (HIG)?**

### Executado e não executado
**Executado:** **nada de SwiftUI (Linux).** **Não executado:** **Views, @State, previews, NavigationStack, SwiftData, UIKit.**`,
  concepts: [
    { term: 'SwiftUI', def: 'Framework declarativo da Apple para construir interfaces como funções do estado.' },
    { term: 'View', def: 'Struct que descreve uma parte da interface por meio da propriedade body.' },
    { term: '@State', def: 'Wrapper para estado local de uma view que dispara reconstrução ao mudar.' },
    { term: '@Binding', def: 'Referência de leitura e escrita ao estado de outra view.' },
    { term: '@Observable', def: 'Macro que torna uma classe observável pela SwiftUI.' },
    { term: 'NavigationStack', def: 'Contêiner de navegação por pilha baseado em valores.' },
    { term: 'Modificador', def: 'Método que devolve uma nova view com um ajuste de aparência ou comportamento.' },
    { term: 'UIHostingController', def: 'Controlador UIKit que hospeda uma view SwiftUI.' }
  ],
  examples: R`**Analogia:** **o painel que se redesenha sozinho.** **Você descreve como o painel deve ficar para cada valor do estado; ao girar o botão (mudar o estado) o painel é refeito pela descrição, sem você mexer em cada luz.**

**Exemplo concreto (conceitual, não executado):** **uma View Contador com @State n incrementa ao tocar e a SwiftUI reexecuta o body; a mesma lógica em um modelo @Observable seria testada fora da UI.**`,
  code: [{ title: 'View com estado e modelo observável (conceitual)', lang: 'swift', code: R`@Observable final class PedidosModel {
    var itens: [String] = []
    func carregar() async { itens = await repositorio.listar() }
}
struct PedidosView: View {
    @State private var modelo = PedidosModel()
    var body: some View {
        List(modelo.itens, id: \.self) { Text(DOLAR{0}) }.task { await modelo.carregar() }
    }
}`, notes: [{ l: 6, t: 'Estado local com a referência do modelo.' }, { l: 8, t: 'task cancela quando a view some.' }] }],
  bestPractices: ['Estado no menor escopo e um dono por dado.', 'Lógica em modelos testáveis.', 'Views pequenas.', 'Use .task para trabalho assíncrono.', 'Respeite acessibilidade e Dynamic Type.', 'Use previews para iterar.', 'Prefira @Observable quando possível.'],
  mistakes: ['Lógica e I/O no body.', 'Estado duplicado entre views.', 'Esquecer a ordem dos modificadores.', 'Ignorar o cancelamento de tarefas.', 'Views gigantes.', 'Misturar UIKit e SwiftUI sem fronteiras.', 'Não testar o modelo.'],
  market: R`**SwiftUI é o padrão para novos apps iOS;** **dominar o fluxo de dados** **é o que se avalia em entrevistas.**`,
  summary: R`SwiftUI descreve a interface como função do estado: Views são structs com body, modificadores devolvem novas views e a ordem importa. Estado: @State (local), @Binding, @Observable/ObservableObject (modelos), @Environment, com fonte única de verdade; .task liga trabalho assíncrono à vida da view. A lógica deve ficar em modelos testáveis fora do body. Nada de SwiftUI foi executado (não existe em Linux): o conteúdo vem da documentação oficial.`,
  refs: [REF.swiftUI, REF.swiftUITutorials, REF.hig],
  cards: [
    { q: 'O que é uma View em SwiftUI?', a: 'Uma struct com a propriedade body que descreve a interface em função do estado.' },
    { q: 'Quando usar @State e @Binding?', a: '@State para estado local; @Binding para ler/escrever o estado de outra view.' },
    { q: 'Onde deve ficar a lógica?', a: 'Em modelos observáveis testáveis, não no body.' },
    { q: 'Por que a ordem dos modificadores importa?', a: 'Cada modificador devolve uma nova view que envolve a anterior.' }
  ]
},
{
  id: 'ios-03', moduleId: 'm2', order: 3, minutes: 75, tags: ['ciclo de vida', 'scenePhase', 'UIApplication', 'UIScene', 'background', 'estados do app'],
  title: 'Ciclo de vida de apps iOS: estados, cenas, scenePhase e trabalho em segundo plano (documentação oficial)',
  objectives: ['Descrever os estados do app e da cena e as transições', 'Reagir às mudanças com scenePhase (SwiftUI) e os delegates (UIKit)', 'Persistir estado e agendar trabalho em segundo plano com as APIs corretas', 'Distinguir o que foi modelado (máquina de estados) do que exige dispositivo'],
  intro: R`**O iOS controla quando o app executa: ele é iniciado, vai para o primeiro plano, é suspenso e pode ser encerrado sem aviso.** **Esta aula resume o ciclo de vida oficial e reaproveita a máquina de estados da C10.1/01. NADA aqui foi executado em dispositivo ou simulador (sem macOS): a parte executável é a lógica de estados e a concorrência (aula 4).**`,
  theory: R`### Estados do app e da cena
**Estados clássicos: *não executando*, *inativo* (em primeiro plano, sem receber eventos: ligação, transições), *ativo*, *em segundo plano* (executando por tempo limitado) e *suspenso* (na memória, sem executar; pode ser encerrado sem aviso).** **Desde o iOS 13 o ciclo é por *cena* (§UIScene§), pois o iPad tem várias janelas: o app tem várias cenas, cada uma com seu ciclo.** **Em SwiftUI: §@Environment(\.scenePhase)§ com §.active§, §.inactive§ e §.background§; no UIKit: §sceneWillEnterForeground§, §sceneDidBecomeActive§, §sceneWillResignActive§, §sceneDidEnterBackground§, §sceneDidDisconnect§.**
§§§
@Environment(\.scenePhase) private var fase
.onChange(of: fase) { _, nova in if nova == .background { salvarRascunho() } }
§§§

### O que fazer em cada transição
| Transição | Ação recomendada |
|---|---|
| **→ ativo** | **retomar animações, atualizar dados, reiniciar sensores/câmera** |
| **ativo → inativo** | **pausar o que consome recurso (jogos, vídeos)** |
| **→ segundo plano** | **salvar o estado e rascunhos RAPIDAMENTE, liberar recursos, agendar trabalho** |
| **cena desconectada/encerramento** | **não confie em ser avisado: o app pode ser morto sem callback** |
**Persistência: salve continuamente ou ao entrar em segundo plano; restaure o estado (§@SceneStorage§ por cena, §NSUserActivity§ para continuidade; UserDefaults e arquivos/SwiftData para dados).** **O sistema pode encerrar apps suspensos para liberar memória: a máquina de estados da C10.1/01 (estados, eventos e a regra "§onDestroy§ não é garantido") vale igualmente aqui.**

### Trabalho em segundo plano
- **§beginBackgroundTask§: pede alguns segundos extras para terminar um trabalho curto ao sair para segundo plano.**
- **§BGTaskScheduler§: tarefas agendadas (*refresh* e *processing*); o sistema decide quando executar (sem hora garantida, depende de uso, bateria e rede).**
- **Notificações push silenciosas (§content-available§): gatilhos limitados e sem garantia (C10.7/18).**
- **Downloads/uploads em segundo plano com §URLSession§ em modo background (o sistema continua mesmo com o app suspenso).**
- **Modos de segundo plano específicos (localização, áudio, VoIP, Bluetooth) exigem justificativa e passam pela revisão (App Store).**
**Mesma conclusão da C10.1/05: use o segundo plano como otimização, não como garantia; sincronize ao voltar ao primeiro plano.**

### Início do app
**Partida a frio (processo novo), morna e quente: orçamento de partida (poucos segundos até a primeira tela útil: guias da Apple; não medido aqui); evite trabalho pesado em §init§/§App.init§, adie inicializações, use *launch screen* leve.** **Restrição: o sistema encerra apps que demoram demais para iniciar (*watchdog*).**

### Estados no Flutter e no React Native
**Flutter §AppLifecycleState§ (§resumed§, §inactive§, §hidden§, §paused§, §detached§) e React Native §AppState§ (§active§, §background§, §inactive§) são mapeamentos desses estados (C10.1/01).**

### Testando
**A lógica de reação (o que salvar em cada transição) deve ficar em um modelo testável: um enum de estados e uma função pura de transição, testada com Swift Testing em qualquer plataforma; os eventos reais exigem simulador/dispositivo (Debug → Simulate Memory Warning; suspender e encerrar pelo Xcode), não executados.**

### Boas práticas
- **Salve estado cedo e continuamente; não dependa de callbacks finais.**
- **Reaja a scenePhase para pausar/retomar recursos.**
- **Trabalho longo: BGTaskScheduler ou URLSession em segundo plano; curto: beginBackgroundTask.**
- **Mantenha a partida leve.**
- **Teste a lógica de transição fora da UI.**

### Executado e não executado
**Executado:** **nada em iOS (sem macOS).** **Não executado:** **scenePhase, delegates, BGTaskScheduler, restauração de estado, partida a frio.**`,
  concepts: [
    { term: 'UIScene', def: 'Unidade de interface de um app iOS com seu próprio ciclo de vida, usada por várias janelas.' },
    { term: 'ScenePhase', def: 'Valor do ambiente SwiftUI com a fase da cena: active, inactive ou background.' },
    { term: 'BGTaskScheduler', def: 'API para agendar tarefas em segundo plano executadas quando o sistema decide.' },
    { term: 'beginBackgroundTask', def: 'Pedido de alguns segundos extras para terminar trabalho ao ir para segundo plano.' },
    { term: 'Suspenso', def: 'Estado em que o app está na memória sem executar código.' },
    { term: 'SceneStorage', def: 'Armazenamento por cena para restaurar o estado da interface.' },
    { term: 'Watchdog', def: 'Mecanismo que encerra apps que demoram demais para iniciar ou responder.' },
    { term: 'Partida a frio', def: 'Abertura do app sem processo existente.' }
  ],
  examples: R`**Analogia:** **o cliente do restaurante que pode ser chamado a qualquer momento.** **Quando o garçom avisa que a mesa será liberada (segundo plano), você tem pouco tempo para guardar suas coisas (salvar). Se o restaurante fechar sem avisar (encerrado), o que não foi guardado se perde.**

**Exemplo concreto (conceitual, não executado):** **ao receber .background, o app salva o rascunho em segundos e agenda uma sincronização com BGTaskScheduler, sem hora garantida.**`,
  code: [{ title: 'Reagir à fase da cena (conceitual)', lang: 'swift', code: R`struct RaizView: View {
    @Environment(\.scenePhase) private var fase
    var body: some View {
        ConteudoView().onChange(of: fase) { _, nova in
            switch nova { case .background: salvar(); agendarSincronizacao(); case .active: atualizar(); default: break }
        }
    }
}`, notes: [{ l: 5, t: 'Salvar rápido; sem garantia de término.' }] }],
  bestPractices: ['Salve cedo e continuamente.', 'Reaja a scenePhase.', 'Use as APIs de segundo plano corretas e sem garantias.', 'Partida leve.', 'Lógica de transição testável.', 'Restaure o estado por cena.', 'Siga as regras de modos de segundo plano da App Store.'],
  mistakes: ['Confiar em um callback de encerramento.', 'Trabalho pesado no segundo plano sem API apropriada.', 'Partida lenta e watchdog.', 'Ignorar várias cenas no iPad.', 'Perder rascunhos.', 'Declarar modos de segundo plano sem uso real.', 'Testar só no simulador sem pressão de memória.'],
  market: R`**Ciclo de vida e segundo plano são fonte de bugs e de rejeições na App Store.**`,
  summary: R`O app iOS passa por não executando, inativo, ativo, segundo plano e suspenso, por cena (UIScene) desde o iOS 13; em SwiftUI usa-se scenePhase (active, inactive, background) e em UIKit os delegates de cena. Ao ir para segundo plano salvam-se estado e rascunhos rapidamente; trabalho longo usa BGTaskScheduler ou URLSession em segundo plano, sem hora garantida, e o app pode ser encerrado sem aviso. A lógica de transição deve ser testável fora da UI. Nada disto foi executado (sem macOS, Xcode ou dispositivo).`,
  refs: [REF.scenePhase, REF.uikitLifecycle, REF.swiftUI, REF.hig],
  cards: [
    { q: 'Quais as fases do scenePhase?', a: '.active, .inactive e .background.' },
    { q: 'O que fazer ao ir para segundo plano?', a: 'Salvar estado e rascunhos rapidamente e agendar trabalho com a API apropriada.' },
    { q: 'O trabalho em segundo plano tem hora garantida?', a: 'Não: BGTaskScheduler e push silencioso dependem do sistema.' },
    { q: 'Por que o ciclo é por cena?', a: 'O iPad permite várias janelas, cada uma com seu ciclo.' }
  ]
},
{
  id: 'ios-04', moduleId: 'm2', order: 4, minutes: 90, tags: ['async/await', 'Task', 'TaskGroup', 'actor', 'Sendable', 'Swift 6', 'cancelamento', 'data race'],
  title: 'Concorrência em Swift: async/await, TaskGroup, actors e a segurança contra data races do Swift 6, executados',
  objectives: ['Escrever funções async e usar await, Task e TaskGroup para paralelismo estruturado', 'Proteger estado mutável com actors e entender Sendable e o modo de linguagem Swift 6', 'Tratar cancelamento cooperativo', 'Medir sequencial x paralelo e ler os erros do compilador sobre concorrência'],
  intro: R`**A concorrência do Swift é estruturada e verificada pelo compilador. Executado (Swift 6.0.3): 10 tarefas de 100 ms levaram **1.006 ms** em sequência e **101 ms** em um §TaskGroup§; 1.000 tarefas × 100 incrementos em um §actor§ somaram exatamente **100.000**; uma tarefa cancelada recebeu §CancellationError§; e o modo Swift 6 REPROVOU em compilação a captura de uma classe mutável por tarefas concorrentes.**`,
  theory: R`### async/await
§§§
func trabalho(_ ms: Int, _ v: Int) async -> Int { try? await Task.sleep(for: .milliseconds(ms)); return v }
let x = await trabalho(100, 1)
§§§
**§async§ marca funções que podem suspender; §await§ marca os pontos de suspensão (a thread é liberada, como em Dart/Kotlin: C10.6/4 e C9.3/2).** **Executam em um *executor* (pool de threads cooperativo do sistema); o código não escolhe a thread.** **Medido: 10 chamadas de 100 ms em sequência: **1.006 ms**.**

### Paralelismo estruturado: async let e TaskGroup
- **§async let a = f(); async let b = g(); await (a, b)§: um número fixo de tarefas filhas.**
- **§withTaskGroup(of:)§ / §withThrowingTaskGroup§: um número dinâmico de filhas; o grupo só termina quando todas terminam; o cancelamento e os erros propagam.**
**Medido: as mesmas 10 chamadas de 100 ms em um §TaskGroup§: **101 ms** (≈ 10× mais rápido; cada tarefa dorme sem ocupar thread).** **Compare: Dart §Future.wait§ 111 ms (C10.6/4) e Kotlin §coroutineScope§ (C9.3/2).** **Concorrência *estruturada*: tarefas filhas não escapam do escopo do pai: sem vazamentos de tarefas "soltas" (diferente de §Task { }§ não estruturada e §Task.detached§).**

### Cancelamento cooperativo (medido)
**§task.cancel()§ apenas marca a tarefa; ela para em pontos de suspensão cancelaveis (§Task.sleep§ lança §CancellationError§) ou quando verifica §Task.isCancelled§/§try Task.checkCancellation()§.** **Medido: uma tarefa dormindo 5 s, cancelada após 50 ms, retornou **"cancelada: true"** (o erro era §CancellationError§).** **Mesmo princípio de Kotlin (laço sem suspensão ignora o cancelamento: C9.3/2): inclua verificações em laços longos.** **Em SwiftUI, §.task { }§ cancela automaticamente quando a view some.**

### Actors: estado mutável sem corridas (medido)
§§§
actor Contador { private(set) var n = 0; func inc() { n += 1 } }
§§§
**Um actor serializa o acesso ao seu estado: só uma tarefa por vez executa dentro dele; chamadas de fora são §await§.** **Medido: 1.000 tarefas × 100 incrementos = **100.000** exatamente (sem perda).** **Compare com o §var§ compartilhado sem proteção do Kotlin (161.063 de 1.000.000: C9.3/2) e do Java (C9.1/06).** **§@MainActor§ marca código que deve rodar na thread principal (toda a UI): funções e tipos anotados garantem o isolamento em compilação.** **Cuidado com a *reentrância*: após cada §await§ dentro de um actor, o estado pode ter mudado.**

### Sendable e o modo Swift 6 (erro real)
**§Sendable§ marca tipos seguros para cruzar fronteiras de concorrência (structs imutáveis, actors, classes finais imutáveis).** **No modo de linguagem Swift 6 as *data races* são erros de compilação.** **Erro capturado no laboratório:**
§§§
class Contador { var n = 0 }
let c = Contador()
func rodar() async { await withTaskGroup(of: Void.self) { g in for _ in 0..<10 { g.addTask { c.n += 1 } } } }
// error: let 'c' is not concurrency-safe because non-'Sendable' type 'Contador' may have shared mutable state
§§§
**Correções: transformar em §actor§, tornar imutável/§Sendable§, isolar em §@MainActor§, ou proteger com um lock (§Mutex§) e §@unchecked Sendable§ (assumindo a responsabilidade).** **A migração do código existente é gradual: avisos no Swift 5 (modo "strict concurrency"), erros no Swift 6 (guia oficial de migração).**

### Rede e dados
**§URLSession§ com §async/await§ (§let (dados, resposta) = try await URLSession.shared.data(from: url)§) e §JSONDecoder§ com §Codable§.** **Tarefas em segundo plano de rede (aula 3); *AsyncSequence*/§AsyncStream§ para fluxos (equivalente a Stream/Flow).** **Não executados neste laboratório (sem rede em testes, sem URLSession completa em Linux).**

### Testando
**Swift Testing suporta §async§ (§@Test func x() async { ... }§); torne as dependências injetáveis (relógio, cliente) e evite sleeps reais; teste cancelamento e erros.** **Medido: o pacote com 2 testes passou com a biblioteca 6.0.3.**

### Boas práticas
- **Prefira concorrência estruturada (async let, TaskGroup) a Tasks soltas.**
- **Estado compartilhado em actors ou @MainActor; tipos Sendable.**
- **Verifique o cancelamento em laços longos.**
- **Cuidado com reentrância de actors.**
- **Ative o modo Swift 6 (ou strict concurrency) para pegar data races em compilação.**
- **Injete dependências para testar.**

### Executado e não executado
**Executado:** **async/await, TaskGroup, actor, cancelamento, erro do Swift 6 (Sendable).** **Não executado:** **URLSession, AsyncStream, @MainActor em UI, migração de código legado, Mutex.**`,
  concepts: [
    { term: 'async/await', def: 'Sintaxe para funções que podem suspender sem bloquear a thread.' },
    { term: 'TaskGroup', def: 'Grupo de tarefas filhas dinâmicas com término e cancelamento estruturados.' },
    { term: 'Actor', def: 'Tipo de referência que serializa o acesso ao seu estado mutável.' },
    { term: 'Sendable', def: 'Protocolo que marca tipos seguros para cruzar fronteiras de concorrência.' },
    { term: '@MainActor', def: 'Atributo que isola código na thread principal.' },
    { term: 'Concorrência estruturada', def: 'Modelo em que tarefas filhas não sobrevivem ao escopo do pai.' },
    { term: 'Cancelamento cooperativo', def: 'Cancelamento que só tem efeito quando a tarefa verifica ou suspende.' },
    { term: 'Data race', def: 'Acesso concorrente a uma variável por duas threads com ao menos uma escrita, sem sincronização.' }
  ],
  examples: R`**Analogia:** **a cozinha com um balcão protegido.** **O TaskGroup é chamar dez cozinheiros ao mesmo tempo; o actor é o balcão de uma única chave: só um cozinheiro mexe no caderno de pedidos por vez (100.000 anotações sem perda). O compilador do Swift 6 age como um fiscal que impede levar o caderno para fora sem a chave.**

**Exemplo concreto (executado):** **10 × 100 ms: 1.006 ms (sequencial) e 101 ms (TaskGroup); actor: 100.000 de 100.000; cancelamento: cancelada: true; Swift 6: erro "not concurrency-safe because non-'Sendable' type".**`,
  code: [
    { title: 'TaskGroup e actor (main.swift)', lang: 'swift', code: R`actor Contador { private(set) var n = 0; func inc() { n += 1 } }
let cont = Contador()
await withTaskGroup(of: Void.self) { g in
    for _ in 0..<1000 { g.addTask { for _ in 0..<100 { await cont.inc() } } }
}
print(await cont.n)   // 100000`, notes: [{ l: 1, t: 'Acesso serializado.' }, { l: 4, t: 'Todas as tarefas terminam antes do grupo.' }] },
    { title: 'Cancelamento', lang: 'swift', code: R`let tarefa = Task { () -> String in
    do { try await Task.sleep(for: .seconds(5)); return "terminou" } catch { return "cancelada: DOLAR{error is CancellationError}" }
}
tarefa.cancel()`, notes: [{ l: 2, t: 'sleep lança CancellationError.' }] }
  ],
  bestPractices: ['Concorrência estruturada em vez de Tasks soltas.', 'Estado compartilhado em actors/@MainActor.', 'Tipos Sendable; ative o modo Swift 6.', 'Verifique o cancelamento em laços.', 'Atenção à reentrância dos actors.', 'Injete dependências nos testes.', 'Evite Task.detached sem necessidade.'],
  mistakes: ['Variáveis globais mutáveis compartilhadas.', 'Esquecer o cancelamento.', 'Supor que o actor garante atomicidade entre awaits.', 'unchecked Sendable sem proteção real.', 'Bloquear a thread principal.', 'Task dentro de Task sem estrutura.', 'Ignorar avisos de concorrência.'],
  market: R`**Concorrência em Swift 6 é tema obrigatório em vagas iOS atuais;** **explicar actors, Sendable e cancelamento** **mostra domínio do modelo moderno.**`,
  summary: R`Swift tem concorrência estruturada: async/await, async let e TaskGroup, com cancelamento cooperativo, actors para estado mutável e Sendable verificado pelo compilador no modo Swift 6. Medido no Swift 6.0.3: 10 tarefas de 100 ms levaram 1.006 ms em sequência e 101 ms em TaskGroup; 1.000 tarefas × 100 incrementos em um actor somaram 100.000; uma tarefa cancelada devolveu "cancelada: true"; e o compilador reprovou uma classe mutável capturada por tarefas concorrentes. URLSession, AsyncStream, @MainActor em UI e migração de código legado não foram executados.`,
  refs: [REF.swiftConc, REF.swiftMigration, REF.swiftTesting, REF.swiftBook],
  cards: [
    { q: 'Quanto foi mais rápido o TaskGroup que o laço sequencial?', a: '101 ms contra 1.006 ms para 10 tarefas de 100 ms.' },
    { q: 'O que o actor garante?', a: 'Acesso serializado ao estado (100.000 de 100.000 incrementos), mas com reentrância nos awaits.' },
    { q: 'O que o Swift 6 reprova na concorrência?', a: 'Estado mutável não Sendable compartilhado entre tarefas (data races viram erros).' },
    { q: 'Como cancelar uma tarefa?', a: 'task.cancel(); ela para em pontos de suspensão ou ao verificar isCancelled.' }
  ]
}
];
