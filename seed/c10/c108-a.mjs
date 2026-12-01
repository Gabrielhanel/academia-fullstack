// C10.8 — Arquitetura de apps Flutter. Aulas fa-01 a fa-06.
import { REF as F } from './c107-c.mjs';
const R = String.raw;
export const REF = {
  ...F,
  androidModular: { title: 'Android — Guia de modularização', url: 'https://developer.android.com/topic/modularization', kind: 'guia' },
  melos: { title: 'Melos — Documentação', url: 'https://melos.invertase.dev/', kind: 'doc' },
  pubWorkspaces: { title: 'Dart — Pub workspaces', url: 'https://dart.dev/tools/pub/workspaces', kind: 'doc' },
  dependOnReferenced: { title: 'Dart linter — depend_on_referenced_packages', url: 'https://dart.dev/tools/linter-rules/depend_on_referenced_packages', kind: 'doc' },
  appArch: { title: 'Flutter — Architecture recommendations and resources', url: 'https://docs.flutter.dev/app-architecture/recommendations', kind: 'guia' },
  appArchCase: { title: 'Flutter — Architecture case study', url: 'https://docs.flutter.dev/app-architecture/case-study', kind: 'guia' }
};
const mk = (o) => o;
export const lessonsA = [
mk({
  id: 'fa-01', moduleId: 'm1', order: 1, minutes: 70, tags: ['feature-first', 'package by feature', 'organização', 'acoplamento', 'estrutura de pastas'],
  title: 'Organização por features: estrutura de pastas que escala e regras de visibilidade entre features',
  objectives: ['Comparar organização por camada (layer-first) e por funcionalidade (feature-first)', 'Definir a API pública de cada feature e proibir importações entre internos', 'Medir o acoplamento por imports e escolher o nível de compartilhamento (core, shared)', 'Decidir quando migrar de pastas para pacotes'],
  intro: R`**Como as pastas são organizadas decide quem encontra o quê e quanto uma mudança se espalha.** **No laboratório da C10.7, as três camadas do mini-domínio (§dominio§, §dados§, §apresentacao§: 8 arquivos e 20 imports) foram verificadas por um teste que lê os imports; esta aula amplia a ideia: cada *feature* tem suas três camadas e uma API pública, e a regra "não importe o interno de outra feature" também pode ser verificada automaticamente.**`,
  theory: R`### Layer-first x feature-first
| | Layer-first | Feature-first (package by feature) |
|---|---|---|
| **Estrutura** | **§lib/models§, §lib/views§, §lib/services§...** | **§lib/features/pedidos/{dominio,dados,apresentacao}§, §lib/features/perfil/...** |
| **Mudança de uma funcionalidade** | **espalhada por muitas pastas** | **concentrada em uma pasta** |
| **Escala de equipe** | **conflitos frequentes** | **cada equipe cuida de uma feature** |
| **Remover uma feature** | **caça a arquivos** | **apagar a pasta (com a navegação)** |
**Recomendação do guia de arquitetura do Flutter e prática comum: feature-first, com camadas DENTRO de cada feature e um núcleo (§core§) para o que é realmente comum (rede, tema, erros, utilitários).**

### Estrutura de referência
§§§
lib/
  core/            (cliente HTTP, tema, erros, roteamento base)
  shared/          (widgets e utilitários usados por 2+ features)
  features/
    pedidos/
      pedidos.dart            <- API pública (barrel): o que outras features podem importar
      dominio/  dados/  apresentacao/   <- internos
    perfil/ ...
  main.dart
§§§
**Regras:** **(1) uma feature só importa o §core§, o §shared§ e a *API pública* de outra feature, nunca seus internos; (2) dependências entre features devem ser raras e unidirecionais (sem ciclos); (3) o §core§ não importa features; (4) o §shared§ só ganha código quando ao menos duas features o usam (evita "lixeira" compartilhada).** **A API pública pequena (um arquivo de exportação) é o contrato: o resto pode mudar livremente.**

### Verificando as regras (modelo executado na C10.7)
**O teste de arquitetura do laboratório já lia os imports de cada camada e acusava violações (nenhuma em 20 imports; o detector apontou 2 violações sintéticas).** **Para features, estende-se a mesma ideia: para cada arquivo de §features/X/§, os imports que apontam para §features/Y/§ (Y ≠ X) devem terminar no arquivo público §Y.dart§.** **Nos exercícios você implementa esse verificador.** **Ferramentas: testes próprios (como o do curso), §import_lint§/§custom_lint§, ou isolamento por pacotes (aula 6), onde a regra é imposta pelo próprio gerenciador de pacotes.**

### Acoplamento e compartilhamento
- **Compartilhar por duplicação pequena costuma ser melhor que por abstração prematura: duas features parecidas hoje podem divergir amanhã.**
- **Comunicação entre features: por contratos (interfaces no domínio compartilhado), eventos ou navegação (parâmetros de rota), não por referências a classes internas.**
- **Modelos de domínio compartilhados (ex.: Usuario) ficam em um pacote/pasta de domínio comum, pequeno e estável.**
- **A navegação (go_router: C10.7/5) é o ponto de composição: cada feature exporta suas rotas; o app as junta.**

### Quando as pastas não bastam
**Pastas não impedem imports indevidos (só convenção e testes). Sinais para migrar para pacotes (aula 6): tempo de análise/compilação crescendo, equipes pisando umas nas outras, necessidade de reutilizar uma feature em outro app, regras violadas repetidamente.** **O custo é maior configuração (§pubspec§ por pacote, versões, CI).**

### Boas práticas
- **Feature-first com camadas internas e um core pequeno.**
- **API pública por feature; internos privados por convenção e por teste.**
- **Dependências entre features raras, unidirecionais e por contrato.**
- **Shared só para o que 2+ features usam.**
- **Verifique as regras automaticamente.**
- **Migre para pacotes quando a dor aparecer.**

### Executado e não executado
**Executado:** **teste de dependência por camadas (C10.7/13).** **Não executado:** **verificação entre features (modelada nos exercícios), import_lint/custom_lint, projeto real com várias features.**`,
  concepts: [
    { term: 'Feature-first', def: 'Organização do código por funcionalidade, com camadas dentro de cada uma.' },
    { term: 'Layer-first', def: 'Organização do código por tipo técnico, como models, views e services.' },
    { term: 'API pública de feature', def: 'Arquivo que exporta o que outras features podem usar.' },
    { term: 'Core', def: 'Código comum e estável usado por todas as features.' },
    { term: 'Barrel file', def: 'Arquivo que reexporta símbolos de uma pasta ou pacote.' },
    { term: 'Acoplamento', def: 'Grau de dependência entre partes do sistema.' },
    { term: 'Lixeira compartilhada', def: 'Pasta shared que acumula código sem dono ou sem uso real compartilhado.' },
    { term: 'Contrato entre features', def: 'Interface estável pela qual features se comunicam.' }
  ],
  examples: R`**Analogia:** **bairros e ruas.** **Organizar por camada é agrupar todas as padarias, escolas e farmácias da cidade em ruas separadas por tipo: para comprar pão e remédio você cruza a cidade. Organizar por feature é ter bairros completos; só se circula entre bairros pelas avenidas (API pública).**

**Exemplo concreto (modelo executado):** **o teste de dependências do laboratório leu 20 imports em 8 arquivos e acusou 2 violações sintéticas; a mesma leitura estendida a features reprovaria um import de features/perfil dentro de features/pedidos que não fosse o arquivo público.**`,
  code: [{ title: 'Estrutura e API pública', lang: 'dart', code: R`// lib/features/pedidos/pedidos.dart  (API pública)
export 'apresentacao/pedidos_page.dart' show PedidosPage;
export 'dominio/pedido.dart' show Pedido;
// outra feature: import 'package:app/features/pedidos/pedidos.dart';  // OK
// import 'package:app/features/pedidos/dados/pedido_dto.dart';        // PROIBIDO`, notes: [{ l: 2, t: 'show limita o que sai.' }, { l: 5, t: 'Interno de outra feature.' }] }],
  bestPractices: ['Prefira feature-first com camadas internas.', 'Defina a API pública de cada feature.', 'Evite ciclos e dependências diretas entre internos.', 'Mantenha shared pequeno e justificado.', 'Verifique as regras em testes ou por pacotes.', 'Evolua para pacotes quando a dor aparecer.', 'Documente a estrutura.'],
  mistakes: ['Pastas globais models/views/services em apps grandes.', 'Features importando internos umas das outras.', 'shared virando depósito.', 'Abstrações prematuras para reuso.', 'Regras só no papel, sem verificação.', 'Ciclos entre features.', 'Modularizar cedo demais.'],
  market: R`**Estrutura de projeto é a primeira coisa que um revisor sênior olha;** **feature-first com regras verificáveis** **mostra visão de manutenção.**`,
  summary: R`Organizar por feature concentra mudanças, facilita equipes e remoção; cada feature tem camadas internas e uma API pública, e só importa o core, o shared e a API pública de outras features. As regras são convenção até serem verificadas: o teste da C10.7 leu 20 imports em 8 arquivos e acusou 2 violações sintéticas, e a mesma técnica se estende às features. Evite shared como lixeira, ciclos e abstração prematura; migre para pacotes quando houver dor. Verificação entre features, import_lint e projeto real não foram executados.`,
  refs: [REF.appArch, REF.cleanArch, REF.effectiveDart],
  cards: [
    { q: 'Qual a vantagem do feature-first?', a: 'Concentra a mudança de uma funcionalidade em uma pasta e escala melhor para equipes.' },
    { q: 'O que uma feature pode importar de outra?', a: 'Somente a API pública (barrel), nunca os internos.' },
    { q: 'Quando o shared ganha código?', a: 'Quando duas ou mais features realmente o usam.' },
    { q: 'Como as regras deixam de ser só convenção?', a: 'Com testes que leem imports ou isolamento por pacotes.' }
  ]
}),
mk({
  id: 'fa-02', moduleId: 'm1', order: 2, minutes: 75, tags: ['UI', 'estado', 'dados', 'MVVM', 'ViewModel', 'fluxo unidirecional', 'camadas'],
  title: 'Separação entre UI, estado e dados: MVVM, fluxo unidirecional e o que cada camada pode saber',
  objectives: ['Dividir responsabilidades entre View, ViewModel (estado) e camada de dados', 'Aplicar o fluxo unidirecional (estado desce, eventos sobem) com estados imutáveis e selados', 'Manter regras fora dos widgets e testar a lógica sem UI', 'Reconhecer cheiros de acoplamento (setState com rede, widgets chamando http)'],
  intro: R`**O guia oficial de arquitetura do Flutter recomenda separar *UI* (views e view models) da camada de *dados* (repositórios e serviços), com um domínio opcional entre elas.** **No laboratório, o §PedidoCubit§ recebeu o caso de uso por construtor e emitiu §[Salvando, Criado(R$ 5.00)]§ e §[Salvando, Erro(banco indisponível)]§ em testes sem nenhum widget: a prova de que a lógica estava fora da UI.**`,
  theory: R`### As responsabilidades
| Peça | Faz | Não faz |
|---|---|---|
| **View (widget)** | **desenha o estado; captura gestos e os envia como intenções** | **chamar rede/banco, conter regras de negócio** |
| **ViewModel / Cubit / Notifier** | **mantém o estado da tela, chama repositórios/casos de uso, converte resultados em estado de UI** | **conhecer widgets ou BuildContext** |
| **Repositório** | **fonte única de verdade de um tipo de dado; combina serviços (API, banco) e cache** | **expor DTOs ou detalhes de rede à UI** |
| **Serviço / fonte de dados** | **fala com um recurso externo (HTTP, SQLite, plataforma)** | **regras de negócio** |
**Fluxo: o evento sobe (toque → ViewModel → repositório) e o estado desce (repositório → ViewModel → View).** **O estado de UI é imutável; a View é uma função dele.** **Os estados selados (§Carregando§, §Dados§, §Erro§: C10.6/9) tornam a tela exaustiva.**

### Medido na C10.7: lógica sem UI
- **§PedidoCubit§ depende do caso de uso §CriarPedido§ (que depende da porta §PedidoRepositorio§): os testes (§blocTest§) injetam um repositório real em memória ou um fake que falha, e afirmam a sequência de estados — milissegundos, sem §pumpWidget§.**
- **Regras de negócio estavam no domínio (R$ 37,00, rejeições antes de gravar: 1 única gravação).**
- **O widget só precisaria de um §switch§ sobre o estado selado.**

### Estado: de tela, de app e de dados
- **Estado efêmero de UI (aba atual, texto digitado, animação): no próprio widget (§State§).**
- **Estado de tela (carregando, lista, erro): no ViewModel; descartado com a tela (§autoDispose§ no Riverpod: C10.7/7).**
- **Estado de app (usuário logado, tema, carrinho): provider/bloc global.**
- **Estado de dados (persistido): repositório + banco; a UI observa um §Stream§ ou §Future§.**
**Evite duplicar a mesma verdade em dois lugares (UI e repositório): quem é a fonte? Sincronizações manuais geram bugs (C10.1/05).**

### Fluxo unidirecional e imutabilidade
**Estados imutáveis com §copyWith§ e igualdade por valor (medido: emitir estado igual não reconstruiu; §select§/§buildWhen§: 12 contra 2 builds).** **Eventos explícitos (métodos do ViewModel ou eventos do Bloc) deixam o histórico rastreável e a lógica testável.** **Efeitos colaterais de UI (navegar, SnackBar) saem como *eventos de uma vez só* (§BlocListener§, §ref.listen§), não como estado persistente.**

### Cheiros e correções
| Cheiro | Correção |
|---|---|
| **§http.get§ dentro de um widget** | **repositório injetado + ViewModel** |
| **§setState§ com rede e regras** | **mover para ViewModel; View só desenha** |
| **ViewModel com §BuildContext§** | **emitir efeitos de navegação como evento; a View navega** |
| **DTO da API em widgets** | **mapear para entidade/modelo de UI no repositório** |
| **vários ViewModels editando o mesmo dado** | **repositório como fonte única e reativa** |

### Boas práticas
- **Uma View, um ViewModel; lógica fora dos widgets.**
- **Estados imutáveis e selados; eventos explícitos.**
- **Repositório como fonte única de verdade, injetado.**
- **Testes do ViewModel sem widgets e de widget só para a apresentação.**
- **Não exponha DTOs à UI.**

### Checklist de revisão de uma tela
- **A View tem algum §http§, §sqflite§ ou regra de negócio? Mova para o ViewModel/repositório.**
- **O estado é imutável, comparável e selado? Há flags independentes (§isLoading§, §hasError§) que permitem estados impossíveis?**
- **O ViewModel recebe as dependências por construtor e pode ser testado com fakes?**
- **Quem é a fonte única de verdade do dado exibido? Há cópias que podem divergir?**
- **Os efeitos de uma vez (navegar, mostrar mensagem) saem por listener e não ficam no estado?**
- **Existe teste da sequência de estados (bloc_test) e um teste de widget para o layout em tela estreita e fonte 200%?**

### Executado e não executado
**Executado:** **Cubit com caso de uso e testes de sequência (C10.7/13), contagem de rebuilds.** **Não executado:** **app completo com Riverpod AsyncNotifier, efeitos de uma vez só em dispositivo.**`,
  concepts: [
    { term: 'ViewModel', def: 'Objeto que mantém o estado de uma tela e a lógica de apresentação, sem conhecer widgets.' },
    { term: 'Fonte única de verdade', def: 'Componente responsável por um dado, evitando cópias divergentes.' },
    { term: 'Estado de UI', def: 'Representação imutável do que a tela deve exibir.' },
    { term: 'Fluxo unidirecional', def: 'Estado desce da fonte para a UI e eventos sobem da UI para a lógica.' },
    { term: 'Repositório', def: 'Camada que abstrai as fontes de dados e expõe operações do domínio.' },
    { term: 'Efeito de uma vez', def: 'Evento transitório de UI, como navegação ou SnackBar, que não deve persistir no estado.' },
    { term: 'DTO', def: 'Objeto do formato de dados trocados com a infraestrutura.' },
    { term: 'Prop drilling', def: 'Passagem de dados por muitas camadas de widgets.' }
  ],
  examples: R`**Analogia:** **o restaurante.** **O garçom (ViewModel) leva o pedido do cliente (evento) à cozinha (repositório) e traz o prato (estado); o cliente (View) só come. O cozinheiro não conhece a mesa, o cliente não entra na cozinha, e o cardápio (estado) é o mesmo para todos que olham.**

**Exemplo concreto (executado):** **PedidoCubit: [Salvando, Criado(R$ 5.00)] e [Salvando, Erro(banco indisponível)] sem widgets.**`,
  code: [{ title: 'ViewModel que não conhece widgets', lang: 'dart', code: R`class PedidoCubit extends Cubit<PedidoEstado> {
  PedidoCubit(this._criar) : super(const Inicial());
  final CriarPedido _criar;
  Future<void> criar(int id, List<Entrada> itens) async {
    emit(const Salvando());
    final r = await _criar(id, itens);
    emit(switch (r) { Ok<Pedido>(:final valor) => Criado(valor.total.toString()), Falha<Pedido>(:final motivo) => Erro(motivo) });
  }
}`, notes: [{ l: 3, t: 'Dependência injetada.' }, { l: 6, t: 'Resultado selado vira estado selado.' }] }],
  bestPractices: ['Lógica fora dos widgets.', 'Estados imutáveis e selados.', 'Repositório como fonte única e injetado.', 'Testar ViewModels sem widgets.', 'Efeitos de uma vez fora do estado.', 'Mapear DTOs antes da UI.', 'Um ViewModel por tela.'],
  mistakes: ['Rede em widgets.', 'ViewModel com BuildContext.', 'Estado duplicado.', 'DTO na UI.', 'Estados mutáveis.', 'Navegação como estado persistente.', 'ViewModels gigantes.'],
  market: R`**Separar UI, estado e dados é o núcleo de qualquer entrevista de arquitetura Flutter.**`,
  summary: R`UI, estado e dados se separam em View, ViewModel (Cubit, Notifier), repositório e serviços, com estado imutável descendo e eventos subindo. No laboratório o PedidoCubit, com o caso de uso injetado, emitiu [Salvando, Criado(R$ 5.00)] e [Salvando, Erro(banco indisponível)] em testes sem widgets. O repositório é a fonte única de verdade; DTOs não chegam à UI; efeitos como navegação são eventos de uma vez. Um app completo com AsyncNotifier não foi executado.`,
  refs: [REF.appArch, REF.appArchCase, REF.flutterState],
  cards: [
    { q: 'O que o ViewModel não deve conhecer?', a: 'Widgets nem BuildContext.' },
    { q: 'Qual a fonte única de verdade de um dado?', a: 'O repositório, que combina API, banco e cache.' },
    { q: 'Como testar a lógica da tela?', a: 'Testando o ViewModel/Cubit com fakes e bloc_test, sem widgets.' },
    { q: 'Como tratar navegação disparada pela lógica?', a: 'Como evento de uma vez (listener), não como estado persistente.' }
  ]
}),
mk({
  id: 'fa-03', moduleId: 'm2', order: 3, minutes: 80, tags: ['Clean Architecture', 'camadas', 'portas e adaptadores', 'domínio', 'inversão de dependência', 'trade-offs'],
  title: 'Clean Architecture com Flutter na prática: portas e adaptadores, fronteiras e o custo da cerimônia',
  objectives: ['Aplicar portas e adaptadores: o domínio declara, a infraestrutura implementa', 'Posicionar cada tipo (entidade, DTO, modelo de UI, caso de uso) na camada certa', 'Comparar a arquitetura completa com uma versão enxuta e decidir pelo contexto', 'Verificar as fronteiras automaticamente'],
  intro: R`**A C10.7 mostrou o mini-domínio; aqui o foco é a decisão: quando usar a arquitetura completa e quando uma versão enxuta basta.** **Medido: o domínio de pedidos (§Dinheiro§, §Pedido§, §CriarPedido§) ficou em Dart puro (6 + 7 + 12 + 3 linhas cobertas de 9 + 7 + 12 + 3), foi testado sem Flutter e a verificação de imports leu 20 imports sem violação.**`,
  theory: R`### Portas e adaptadores
**O domínio define *portas* (interfaces: §PedidoRepositorio§); a infraestrutura fornece *adaptadores* (implementações: §PedidoRepositorioMemoria§, depois uma versão REST ou SQLite).** **A inversão de dependência (o adaptador depende da porta) permite trocar tecnologia sem tocar nas regras.** **A injeção (C10.7/12) liga os dois na raiz.**

### Quem fica onde
| Tipo | Camada | Observações |
|---|---|---|
| **Objeto de valor (§Dinheiro§), entidade (§Pedido§), regras** | **domínio** | **Dart puro; invariantes no construtor/fábrica** |
| **Porta (§PedidoRepositorio§)** | **domínio** | **interface** |
| **Caso de uso (§CriarPedido§)** | **domínio (ou aplicação)** | **orquestra regras e portas** |
| **DTO (§PedidoDto§), mapeador** | **dados** | **formato da API/banco** |
| **Repositório concreto, fontes de dados** | **dados** | **implementa a porta; cache; retentativa** |
| **Estado/ViewModel, telas** | **apresentação** | **Flutter** |
| **Modelo de UI (texto formatado, "R$ 37,00")** | **apresentação** | **o domínio não formata para a tela** |

### Versão completa x enxuta
| | Completa | Enxuta |
|---|---|---|
| **Camadas** | **apresentação, domínio (casos de uso), dados** | **apresentação, dados (repositório fino)** |
| **Casos de uso** | **um por operação** | **só onde há regra; o ViewModel chama o repositório** |
| **DTO x entidade** | **separados** | **o mesmo modelo se o formato for estável** |
| **Quando** | **regras complexas, vida longa, equipes grandes, várias fontes de dados** | **CRUD simples, protótipos, apps pequenos** |
**Regra de bolso: comece enxuto, extraia o domínio quando as regras aparecerem (ex.: preços, descontos, invariantes) — a regra de dependência é o essencial, não o número de pastas.** **Cuidado com casos de uso que só repassam chamadas ("pass-through") e mapeadores idênticos: cerimônia sem ganho.**

### Erros e resultados nas fronteiras
**Cada fronteira converte erros: a infraestrutura (exceções de rede) → falhas tipadas do domínio (§Falha('banco indisponível')§) → estados de UI.** **Medido: o caso de uso rejeitou lista vazia, quantidade 0 e preço negativo ANTES de gravar (1 gravação registrada).** **Regras de negócio não lançam exceções para fluxo normal (resultados selados).**

### Testes por camada (medidos)
- **Domínio: unitário em Dart puro (caso de uso com repositório em memória: R$ 37,00).**
- **Dados: DTO inválido rejeitado ("item inválido: {sku: A, qtd: 1}"), releitura via DTO preserva o pedido.**
- **Apresentação: bloc_test e testes de widget com repositório falso.**
- **Arquitetura: teste de imports (20 imports, 0 violações; detector com 2 violações sintéticas).**

### Boas práticas
- **A regra de dependência primeiro; o resto proporcional à complexidade.**
- **Portas no domínio e adaptadores na infraestrutura.**
- **Formatação para a tela na apresentação.**
- **Erros convertidos em cada fronteira.**
- **Evite pass-through e mapeadores vazios.**
- **Teste cada camada com os dublês certos.**

### Checklist de decisão
- **Há regras de negócio que mudam independentemente da UI e da API (preços, descontos, invariantes)? Se sim, extraia o domínio.**
- **A fonte de dados pode mudar (REST, Firebase, banco local)? Se sim, use portas e adaptadores.**
- **Mais de uma equipe trabalha no código? Fronteiras verificadas valem o custo.**
- **O app é um protótipo ou CRUD com vida curta? Mantenha enxuto e registre a decisão em um ADR (C8.8/06).**
- **O teste de dependências está no CI e prova que o detector funciona (violação sintética)?**

### Executado e não executado
**Executado:** **mini-domínio, DTO, repositório em memória, Cubit e verificação de imports (C10.7/13).** **Não executado:** **repositório REST/SQLite real atrás da porta, comparação de produtividade entre as versões.**`,
  concepts: [
    { term: 'Porta', def: 'Interface declarada pelo domínio para um serviço que ele precisa.' },
    { term: 'Adaptador', def: 'Implementação de uma porta usando uma tecnologia concreta.' },
    { term: 'Caso de uso', def: 'Operação de negócio que orquestra entidades e portas.' },
    { term: 'Pass-through', def: 'Camada que apenas repassa chamadas sem acrescentar regras.' },
    { term: 'Modelo de UI', def: 'Representação dos dados já formatada para exibição.' },
    { term: 'Fronteira', def: 'Limite entre camadas em que tipos e erros são convertidos.' },
    { term: 'Inversão de dependência', def: 'Princípio de que módulos de alto nível não dependem dos de baixo nível, mas de abstrações.' },
    { term: 'Cerimônia', def: 'Estrutura e código extra que não traz benefício proporcional.' }
  ],
  examples: R`**Analogia:** **a tomada e o aparelho.** **A porta é o padrão da tomada (definido pela casa); o adaptador é o plugue de cada aparelho. Trocar o liquidificador não exige refazer a parede. Já construir um transformador para cada lâmpada é cerimônia.**

**Exemplo concreto (executado):** **caso de uso: R$ 37,00 e 3 rejeições antes de gravar (1 gravação); DTO inválido rejeitado; 20 imports sem violações.**`,
  code: [{ title: 'Porta no domínio, adaptador nos dados', lang: 'dart', code: R`abstract interface class PedidoRepositorio { Future<Resultado<void>> salvar(Pedido p); Future<Pedido?> buscar(PedidoId id); }   // dominio/
final class PedidoRepositorioMemoria implements PedidoRepositorio { /* guarda JSON via PedidoDto */ }                      // dados/`, notes: [{ l: 1, t: 'Nenhum import de Flutter.' }, { l: 2, t: 'Pode virar REST ou SQLite sem tocar no domínio.' }] }],
  bestPractices: ['Regra de dependência acima de tudo.', 'Portas no domínio.', 'Comece enxuto e extraia o domínio quando surgirem regras.', 'Converta erros em cada fronteira.', 'Evite pass-through.', 'Teste cada camada.', 'Verifique as fronteiras automaticamente.'],
  mistakes: ['Domínio importando Flutter.', 'Casos de uso que só repassam.', 'DTO como entidade.', 'Formatar valores para a tela no domínio.', 'Estrutura completa em telas triviais.', 'Exceções como fluxo normal.', 'Sem verificação das fronteiras.'],
  market: R`**Saber justificar o nível de arquitetura pelo contexto** **vale mais que aplicar o diagrama completo em tudo.**`,
  summary: R`Portas e adaptadores deixam o domínio declarar o que precisa e a infraestrutura implementar, ligados por injeção. Entidades, objetos de valor, regras, portas e casos de uso ficam no domínio; DTOs, repositórios concretos e fontes na camada de dados; estado e telas na apresentação, com formatação para a UI. A versão completa serve a regras complexas e equipes grandes; a enxuta a CRUDs simples; a regra de dependência é o essencial. Medido: R$ 37,00 e três rejeições antes de gravar (uma gravação), DTO inválido rejeitado e 20 imports sem violações. Repositórios REST/SQLite reais atrás da porta não foram executados.`,
  refs: [REF.cleanArch, REF.appArch, REF.effectiveDart],
  cards: [
    { q: 'O que são portas e adaptadores?', a: 'O domínio declara a interface (porta) e a infraestrutura a implementa (adaptador).' },
    { q: 'Quando usar a versão enxuta?', a: 'CRUD simples e apps pequenos; extraia o domínio quando surgirem regras.' },
    { q: 'Onde formatar "R$ 37,00"?', a: 'Na apresentação, não no domínio.' },
    { q: 'O que é pass-through?', a: 'Camada que só repassa chamadas, sem regra: cerimônia sem ganho.' }
  ]
}),
mk({
  id: 'fa-04', moduleId: 'm2', order: 4, minutes: 80, tags: ['repositório', 'casos de uso', 'cache', 'fonte única de verdade', 'Resultado', 'testes com fakes'],
  title: 'Repositórios e casos de uso: fontes de dados, cache, resultados tipados e testes com fakes',
  objectives: ['Projetar repositórios que combinam fontes remota e local e expõem dados reativos', 'Modelar casos de uso pequenos com resultados selados', 'Implementar estratégia de cache e leitura (cache-then-network) e medir o efeito', 'Testar repositórios e casos de uso com fakes e servidores locais'],
  intro: R`**O repositório é onde o app decide de onde vêm os dados e quando eles são válidos.** **Na C10.7 o §PedidoRepositorioMemoria§ guardou JSON (via DTO) e devolveu o pedido na releitura (2 itens, R$ 37,00); a camada de rede mediu 503, 503, 200 recuperado em 3 chamadas e SQLite em batch (32 ms). Esta aula junta essas peças em um repositório com cache e testes.**`,
  theory: R`### O papel do repositório
**Único ponto de acesso a um tipo de dado para o resto do app: esconde API, banco, cache, retentativas e mapeamentos.** **Contrato no domínio (porta); implementação na camada de dados com *fontes de dados* (§RemotaDataSource§, §LocalDataSource§).** **Devolve entidades/modelos (nunca DTOs) e resultados tipados (§Resultado<T>§), ou *streams* quando o dado muda.**

### Estratégias de leitura
| Estratégia | Comportamento | Quando |
|---|---|---|
| **Só rede** | **sempre consulta a API** | **dados críticos e sempre frescos** |
| **Cache-first** | **usa o local; consulta a rede se faltar/expirar** | **dados estáveis, economia de rede** |
| **Cache-then-network (stale-while-revalidate)** | **emite o local imediatamente e depois o atualizado** | **listas e feeds; boa percepção de velocidade** |
| **Offline-first** | **a UI só lê o local; a sincronização atualiza em segundo plano (C10.1/05)** | **apps que funcionam sem rede** |
**Invalidação: tempo de vida (TTL), ETag/If-None-Match, eventos do servidor, ações do usuário. "Há duas coisas difíceis em computação: invalidar cache e dar nomes" — modele a regra explicitamente.**

### Escrita
**Gravar local + enviar à rede (outbox, idempotência: C10.1/05); otimismo (atualizar a UI antes da confirmação e reverter em falha); conflitos (versão/If-Match).** **O repositório decide a política e a esconde da UI.**

### Casos de uso: pequenos e com resultado tipado
**Um caso de uso por operação de negócio (§CriarPedido§, §CalcularFrete§), com §call()§ que devolve §Resultado<T>§.** **Valida, aplica regras do domínio, usa portas.** **Não crie um caso de uso para cada método de repositório sem regra (pass-through).** **Medido: §CriarPedido§ validou três entradas inválidas antes de persistir (1 gravação) e converteu a falha do repositório em §Falha('banco indisponível')§.**

### Reatividade
**Dados que mudam: o repositório expõe §Stream<List<Pedido>> observar()§ (Drift §watch()§, Firestore §snapshots()§); ViewModels assinam e cancelam em §dispose§ (C10.6/5).** **Cuidado com *broadcast* que perde eventos (medido: [A2, B3, A3]): para estado, use uma fonte que reemita o último valor.**

### Testes (medidos na C10.7)
- **Repositório com fonte remota falsa/servidor local: 404 → falha tipada; timeout; formato inválido; retentativa só em 5xx.**
- **Caso de uso com repositório fake: sem Flutter, milissegundos.**
- **SQLite em memória para o repositório local; migração testada.**
- **Contratos: o mesmo conjunto de testes executado contra o fake e contra a implementação real garante que o fake não mente.**

### Boas práticas
- **Porta no domínio, implementação com fontes local/remota.**
- **Explicite a estratégia de cache e a invalidação.**
- **Devolva modelos e resultados tipados; nunca DTOs.**
- **Casos de uso com regra; evite pass-through.**
- **Streams para dados que mudam, com cancelamento.**
- **Testes de contrato para fakes e implementações.**

### Checklist de um repositório
- **A porta está no domínio e devolve modelos e resultados tipados (nunca DTOs)?**
- **A estratégia de leitura (só rede, cache-first, cache-then-network, offline-first) e a invalidação estão escritas e testadas?**
- **As escritas usam transação, outbox e idempotência quando há rede incerta (C10.1/05)?**
- **Os erros de infraestrutura são convertidos em falhas tipadas, e só falhas retentáveis são repetidas?**
- **O relógio e o cliente HTTP são injetados para testar TTL, timeout e 5xx?**
- **Existe um teste de contrato executado contra o fake e a implementação real?**

### Executado e não executado
**Executado:** **repositório em memória com DTO, caso de uso, fonte remota local, retentativa, SQLite (C10.7).** **Não executado:** **repositório combinado com cache/TTL e streams em um app, testes de contrato.**`,
  concepts: [
    { term: 'Fonte de dados', def: 'Componente que acessa um recurso específico, como API ou banco.' },
    { term: 'Cache-then-network', def: 'Emite o dado local e depois o atualizado da rede.' },
    { term: 'TTL', def: 'Tempo de vida de um item em cache antes de ser considerado vencido.' },
    { term: 'Atualização otimista', def: 'Mostrar o efeito de uma operação antes da confirmação, revertendo se falhar.' },
    { term: 'Teste de contrato', def: 'Teste executado contra várias implementações da mesma interface.' },
    { term: 'Stream reativo', def: 'Fluxo que emite novos valores quando os dados mudam.' },
    { term: 'ETag', def: 'Validador HTTP que identifica a versão de um recurso.' },
    { term: 'Pass-through', def: 'Camada que só repassa chamadas sem regra.' }
  ],
  examples: R`**Analogia:** **a biblioteca com o bibliotecário.** **Você pede o livro ao bibliotecário (repositório); ele pode entregar a cópia da estante da sala (cache), buscar no depósito (rede) e avisar se a edição mudou. Você nunca precisa saber de qual prateleira veio.**

**Exemplo concreto (executado, em partes):** **503, 503, 200 → ok em 3 chamadas; 404 → falha com 1 chamada; caso de uso: 3 rejeições, 1 gravação; SQLite batch em 32 ms.**`,
  code: [{ title: 'Repositório com cache (esboço)', lang: 'dart', code: R`final class ProdutoRepositorioImpl implements ProdutoRepositorio {
  ProdutoRepositorioImpl(this._remota, this._local, this._agora);
  final RemotaDataSource _remota; final LocalDataSource _local; final DateTime Function() _agora;
  Future<Resultado<List<Produto>>> listar() async {
    final c = await _local.ler();
    if (c != null && _agora().difference(c.em) < const Duration(minutes: 5)) return Ok(c.itens);
    final r = await _remota.buscar();
    if (r case Ok(:final valor)) await _local.gravar(valor, _agora());
    return r;
  }
}`, notes: [{ l: 5, t: 'TTL explícito com relógio injetado.' }] }],
  bestPractices: ['Contrato no domínio e fontes separadas.', 'Estratégia de cache e invalidação explícitas.', 'Relógio injetado para testar o TTL.', 'Resultados tipados e modelos, sem DTOs.', 'Streams cancelados.', 'Testes de contrato.', 'Casos de uso com regra.'],
  mistakes: ['Repositório que devolve DTO.', 'Cache sem invalidação.', 'Duas fontes da verdade.', 'DateTime.now() dentro do repositório.', 'Casos de uso pass-through.', 'Streams sem cancelamento.', 'Fake que diverge do real.'],
  market: R`**Repositórios bem desenhados são o que torna apps offline-first e testáveis em equipes reais.**`,
  summary: R`O repositório é o ponto único de acesso a um dado: contrato no domínio, fontes local e remota na camada de dados, devolvendo modelos e resultados tipados ou streams. Estratégias de leitura: só rede, cache-first, cache-then-network e offline-first, com invalidação por TTL, ETag ou eventos; a escrita usa outbox e idempotência. Casos de uso pequenos com regra (CriarPedido validou três entradas antes de gravar). Medido na C10.7: 503, 503, 200 recuperados em 3 chamadas; 404 sem retentativa; SQLite em batch em 32 ms. Cache com TTL em um app completo e testes de contrato não foram executados.`,
  refs: [REF.appArch, REF.appArchCase, REF.flutterNetworking, REF.drift],
  cards: [
    { q: 'O que é cache-then-network?', a: 'Emitir o dado local e, em seguida, o atualizado da rede.' },
    { q: 'Por que injetar o relógio no repositório?', a: 'Para testar TTL e expiração sem esperar tempo real.' },
    { q: 'Quando um caso de uso é pass-through?', a: 'Quando só repassa a chamada sem regra; evite criá-lo.' },
    { q: 'O que um teste de contrato garante?', a: 'Que fakes e implementações reais se comportam da mesma forma.' }
  ]
}),
mk({
  id: 'fa-05', moduleId: 'm3', order: 5, minutes: 75, tags: ['injeção de dependências', 'composition root', 'Riverpod', 'get_it', 'escopos', 'flavors', 'testes'],
  title: 'Injeção de dependências em escala: composition root, escopos por sessão e flavors',
  objectives: ['Montar o grafo de dependências em um único composition root', 'Usar escopos para vida útil por app, sessão de usuário e tela', 'Configurar ambientes (dev, staging, prod) sem alterar o código de negócio', 'Verificar que o grafo resolve e substituir dependências em testes'],
  intro: R`**Em apps grandes, o difícil não é registrar dependências, e sim controlar a vida útil de cada uma e trocar implementações por ambiente e por teste.** **Medido na C10.7: o lazy singleton do get_it foi criado só no primeiro uso (0 antes, 1 depois), escopos de teste trocaram o relógio por um fixo ("bom dia" às 09h) e voltaram ao real após §await popScope()§; com Riverpod, overrides substituem providers.**`,
  theory: R`### Composition root
**Um único lugar (§main.dart§ ou §bootstrap()§) constrói o grafo: cria clientes, bancos, repositórios, casos de uso e entrega à árvore.** **O restante do código só recebe dependências por construtor (C10.7/12).** **Benefícios: um mapa claro do app, nenhuma instância escondida, ambiente configurável em um ponto.**

### Vida útil e escopos
| Escopo | Exemplos | Descarte |
|---|---|---|
| **App** | **cliente HTTP base, banco, tema, configuração** | **fim do processo** |
| **Sessão de usuário** | **repositórios que dependem do token/usuário, caches pessoais, conexões em tempo real** | **logout (recriar tudo)** |
| **Tela/feature** | **ViewModels, controladores, streams da tela** | **ao sair da tela** |
**Erro comum: guardar dados do usuário A em singletons de app — após logout e login do usuário B os dados vazam. Solução: dependências de sessão criadas em um escopo que é descartado no logout (get_it §pushNewScope§ + §popScope§; Riverpod: providers que dependem do provider de usuário e se recriam; ou um container por sessão).** **Medido (C10.7/12): escopo de teste sobrepõe registros e volta ao anterior no §popScope§ (que é §Future§: use §await§).**

### Ambientes e flavors
**Dev, staging e produção diferem em URLs, chaves e *feature flags*.** **Mecanismos: *flavors* (Android productFlavors, iOS schemes) e/ou §--dart-define§ / §--dart-define-from-file§ para valores de compilação (§String.fromEnvironment('API_URL')§); um objeto §Ambiente§ imutável injetado na raiz.** **Segredos NÃO entram no app (C10.7/20): valores via --dart-define ficam extraíveis; chaves privadas ficam no servidor.** **Estratégia: o mesmo código com configurações diferentes; verifique em CI que cada flavor compila.**

### Riverpod x get_it em escala
| | get_it (locator) | Riverpod |
|---|---|---|
| **Verificação** | **em execução (StateError se faltar)** | **em compilação (tipos dos providers)** |
| **Escopo/vida** | **manual (scopes)** | **automático (autoDispose, dependências)** |
| **Testes** | **escopos/reset** | **overrides no ProviderScope** |
| **Uso** | **raiz e serviços fora da árvore** | **DI + estado integrados** |
**Prática comum: Riverpod para tudo na árvore; ou get_it só na raiz alimentando providers/construtores.** **Seja qual for, evite o locator dentro do domínio.**

### Verificar o grafo
- **Teste que resolve TODOS os tipos registrados (get_it) ou que lê todos os providers raiz com overrides de fakes (Riverpod): o erro de registro ausente aparece no CI, não em produção.**
- **Teste de ciclo: dependências circulares falham com mensagem clara.**
- **Teste de descarte: após o logout nenhum dado da sessão anterior permanece (verifique com o escopo/ container descartado).**

### Boas práticas
- **Composition root único; construtores recebem dependências.**
- **Escopos: app, sessão e tela; descarte no logout.**
- **Ambientes por flavors e --dart-define; segredos fora do app.**
- **Testes que resolvem o grafo e substituem dependências.**
- **Documente a vida útil de cada dependência.**

### Checklist de injeção em um app com login
- **O logout descarta o escopo de sessão e todos os caches pessoais?**
- **Há um teste que faz login do usuário A, logout, login do usuário B e verifica que nenhum dado de A permanece?**
- **Cada flavor compila no CI e usa a URL e as flags do seu ambiente?**
- **Nenhum segredo está em §--dart-define§, no repositório ou no binário?**
- **O grafo inteiro resolve em um teste, com fakes para rede e plataforma?**
- **A vida útil (app, sessão, tela) de cada dependência está documentada?**

### Executado e não executado
**Executado:** **get_it (singleton, lazy, factory, escopos de teste) e overrides conceituais (C10.7/12).** **Não executado:** **flavors reais, --dart-define em builds, escopo de sessão em um app com logout, teste de resolução completa.**`,
  concepts: [
    { term: 'Composition root', def: 'Ponto único onde o grafo de objetos da aplicação é construído.' },
    { term: 'Escopo de sessão', def: 'Conjunto de dependências que vive enquanto o usuário está logado.' },
    { term: 'Flavor', def: 'Variante de build com configuração própria, como dev ou prod.' },
    { term: '--dart-define', def: 'Opção de build que injeta valores de configuração constantes no app.' },
    { term: 'Override', def: 'Substituição de uma dependência por outra, usada em testes e ambientes.' },
    { term: 'Vazamento entre sessões', def: 'Dados de um usuário permanecendo disponíveis após o logout.' },
    { term: 'Grafo de dependências', def: 'Conjunto de objetos e das dependências entre eles.' },
    { term: 'Service locator', def: 'Registro central do qual os objetos obtêm dependências.' }
  ],
  examples: R`**Analogia:** **a cozinha do restaurante por turno.** **Equipamentos fixos (app) ficam sempre; a bancada e os pedidos de cada cliente (sessão) são limpos na troca de mesa; a prancheta da comanda (tela) é descartada ao fim do pedido. Servir o pedido do cliente anterior ao próximo é o vazamento de sessão.**

**Exemplo concreto (executado):** **lazy singleton: criados 0 → 1; escopo de teste: relógio fixo → "bom dia"; após await popScope() → RelogioReal.**`,
  code: [{ title: 'Ambiente por --dart-define e raiz', lang: 'dart', code: R`const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://localhost:8080');
// flutter run --dart-define=API_URL=https://staging.exemplo.com
Future<void> bootstrap(Ambiente a) async { final http = ClienteHttp(a.apiUrl); runApp(ProviderScope(overrides: [clienteProvider.overrideWithValue(http)], child: const App())); }`, notes: [{ l: 1, t: 'Valores de build ficam extraíveis: sem segredos.' }, { l: 3, t: 'Um único ponto de composição.' }] }],
  bestPractices: ['Um composition root.', 'Escopos por app, sessão e tela.', 'Flavors e --dart-define para ambientes, sem segredos.', 'Teste que resolve o grafo.', 'Descarte a sessão no logout.', 'Evite locator no domínio.', 'Documente a vida útil.'],
  mistakes: ['Singletons com dados do usuário.', 'Segredos em --dart-define.', 'Registros esquecidos só descobertos em produção.', 'Ciclos de dependência.', 'Configuração de ambiente espalhada.', 'Sem await no popScope.', 'Locator em todas as classes.'],
  market: R`**Vazamento entre sessões e configuração por ambiente são fontes reais de incidentes;** **dominar escopos e flavors é diferencial em apps com login.**`,
  summary: R`Em escala, a injeção de dependências exige um composition root, escopos de vida útil (app, sessão de usuário, tela) e ambientes configuráveis (flavors e --dart-define, sem segredos). Medido: o lazy singleton do get_it foi criado só no primeiro uso, o escopo de teste trocou o relógio por um fixo e voltou ao real após await popScope(). Riverpod verifica em compilação e oferece overrides e autoDispose; get_it fica melhor só na raiz. Testes devem resolver todo o grafo e verificar o descarte no logout. Flavors reais, escopo de sessão com logout e teste de resolução completa não foram executados.`,
  refs: [REF.getIt, REF.riverpod, REF.appArch],
  cards: [
    { q: 'O que é o composition root?', a: 'O ponto único que constrói o grafo de dependências, normalmente o main/bootstrap.' },
    { q: 'Por que dados de usuário não ficam em singletons de app?', a: 'Vazam entre sessões; use um escopo de sessão descartado no logout.' },
    { q: 'O que --dart-define não protege?', a: 'Segredos: os valores são extraíveis do app.' },
    { q: 'Como evitar o erro de registro esquecido em produção?', a: 'Com um teste que resolve todos os tipos/providers no CI.' }
  ]
}),
mk({
  id: 'fa-06', moduleId: 'm3', order: 6, minutes: 85, tags: ['modularização', 'monorepo', 'Melos', 'pub workspaces', 'pacotes', 'dependências', 'CI'],
  title: 'Modularização de apps grandes e monorepos com Melos: pacotes, workspaces e fronteiras impostas pelo gerenciador, executados',
  objectives: ['Dividir um app em pacotes Dart/Flutter com dependências explícitas', 'Usar pub workspaces e Melos para um monorepo (bootstrap, execução em lote)', 'Entender como as fronteiras passam a ser verificadas pelo pubspec e pelo analisador', 'Avaliar custos e quando modularizar, medindo'],
  intro: R`**Pacotes transformam a regra de dependência em algo que o gerenciador faz cumprir: um pacote só enxerga o que declara no §pubspec.yaml§.** **Executado (Dart 3.14.1, §dart:stable§): um workspace com 3 pacotes (§dominio§, §dados§, §apresentacao§) e o Melos 7: §dart pub get§ resolveu o workspace em **2,8 s**; o §bootstrap§ preparou **3 pacotes**; os testes passaram em cada pacote; e uma violação sintética (§dominio§ importando §package:dados§) foi apontada pelo analisador, **mas apenas como *info* (§depend_on_referenced_packages§) e um aviso de import não usado, não como erro**.**`,
  theory: R`### Por que pacotes
- **Fronteiras reais: um pacote só importa o que está no seu §pubspec§; o domínio puro pode nem listar §flutter§ como dependência (então não consegue importá-lo).**
- **Compilação/análise/testes por pacote (cache e paralelismo; só o que mudou).**
- **Propriedade por equipe, reuso entre apps, publicação interna.**
- **Custos: configuração (um §pubspec§ por pacote), versionamento, CI mais complexo, "inferno de dependências" interno.** **Modularize quando a dor aparecer (tempo de build, conflitos, regras violadas), como na C10.1/06.**

### O workspace do laboratório
§§§
ws/
  pubspec.yaml        # workspace: [packages/dominio, packages/dados, packages/apresentacao] + dev: melos
  packages/dominio/   # dependencies: (nenhuma)
  packages/dados/     # dependencies: dominio
  packages/apresentacao/  # dependencies: dominio, dados
§§§
**Cada pacote usa §resolution: workspace§: uma única resolução de versões para todo o repositório (Dart pub workspaces, Dart 3.6+): um §dart pub get§ na raiz.** **Medido: §dart pub get§ **2.844 ms** (68 dependências); §dart analyze§ na raiz **2.170 ms**; §dart test§ em §dominio§ (12,3 s na primeira execução), §apresentacao§ (2,9 s) e §dados§ sem testes (código 79: "No tests were found").**

### Melos: orquestração do monorepo
**O Melos (7.x) lê o workspace e oferece: §melos bootstrap§ (prepara os pacotes: medido **"3 packages bootstrapped"** em 3,0 s), §melos exec§ (executa um comando em cada pacote: medido, o §echo§ rodou nos pacotes), §melos run§ (scripts nomeados no §pubspec§), filtros (§--scope§, §--diff§ para só os pacotes alterados), versionamento e changelogs por conventional commits (§melos version§: não executado).** **Em CI, §--diff§ roda análise e testes só nos pacotes afetados pela mudança: grande economia em monorepos.**

### A fronteira imposta (e o que ela NÃO impõe)
**Medido: ao adicionar em §dominio§ o import §package:dados/dados.dart§ (que não consta nas dependências de §dominio§), o analisador acusou:**
- **aviso: "Unused import";**
- **info: "The imported package 'dados' isn't a dependency of the importing package" (§depend_on_referenced_packages§).**
**Observação importante: no workspace o código compilaria (os pacotes irmãos são resolvidos no mesmo ambiente) e a violação veio só como INFO.** **Portanto: ligue o lint e use §dart analyze --fatal-infos§ no CI (ou transforme em erro em §analysis_options.yaml§). O isolamento verdadeiro vem de NÃO listar a dependência: se o domínio nunca lista §dados§ nem §flutter§, o código correto não depende deles — mas a garantia final é o lint no CI.** **(Em apps Flutter reais, o pacote de domínio escreve só §sdk: ^3.x§ e nenhum §flutter§: o analisador e os testes em Dart puro revelam qualquer uso indevido.)**

### Estrutura típica
- **§app/§ (composição, rotas, DI), §features/*§ (um pacote por feature, API pública), §core_*§ (rede, tema, erros), §domain_*§ (contratos e modelos compartilhados), §design_system§ (componentes), §test_utils§.**
- **Grafo: apps → features → core/domain; features NÃO dependem de features (comunicação por contratos/rotas); sem ciclos (o pub detecta ciclos de dependência).**
- **Geração de código, flavors e plataformas ficam no pacote do app.**

### Medindo o custo/benefício
**Antes de modularizar, meça (tempo de §flutter analyze§, de testes, de builds incrementais); depois de cada passo, meça de novo.** **No laboratório, os números são de um workspace minúsculo (3 pacotes, 3 arquivos de código), válidos só para mostrar o mecanismo (resolução em 2,8 s, bootstrap em 3,0 s): o ganho real aparece em bases com centenas de milhares de linhas, não medidas aqui.**

### Boas práticas
- **Modularize por necessidade medida; comece com poucos pacotes grandes.**
- **Domínio puro sem dependência de Flutter; contratos em pacotes pequenos e estáveis.**
- **Features sem dependências entre si; app compõe.**
- **Use workspaces + Melos; CI com --diff e --fatal-infos.**
- **Ligue o lint depend_on_referenced_packages.**
- **Versione e documente a API pública dos pacotes.**

### Executado e não executado
**Executado:** **workspace com 3 pacotes, melos bootstrap/exec, análise, testes e a violação de dependência.** **Não executado:** **melos run/version/--diff, monorepo Flutter com features, medição de build em escala, publicação de pacotes internos.**`,
  concepts: [
    { term: 'Pub workspace', def: 'Recurso do Dart que resolve as dependências de vários pacotes juntos em um repositório.' },
    { term: 'Melos', def: 'Ferramenta de gerenciamento de monorepos Dart e Flutter.' },
    { term: 'Monorepo', def: 'Repositório único que contém vários pacotes ou apps.' },
    { term: 'melos bootstrap', def: 'Comando que prepara e liga os pacotes do monorepo.' },
    { term: 'depend_on_referenced_packages', def: 'Lint que exige declarar no pubspec todo pacote importado.' },
    { term: 'API pública de pacote', def: 'Conjunto de símbolos exportados em lib/ para uso externo.' },
    { term: 'Design system', def: 'Pacote de componentes visuais e tokens de design compartilhados.' },
    { term: 'Filtro --diff', def: 'Opção do Melos que limita comandos aos pacotes alterados.' }
  ],
  examples: R`**Analogia:** **o condomínio de casas independentes.** **Cada casa (pacote) tem sua chave e lista de visitantes autorizados (pubspec); a administração (Melos) faz a ronda em todas de uma vez. Uma porta dos fundos esquecida (import sem dependência declarada) só é notada se a portaria (lint em CI) estiver ligada.**

**Exemplo concreto (executado):** **pub get do workspace em 2.844 ms; melos bootstrap: 3 pacotes; violação sintética: aviso de import não usado + info depend_on_referenced_packages (não erro).**`,
  code: [
    { title: 'pubspec da raiz (workspace) e de um pacote', lang: 'yaml', code: R`# ws/pubspec.yaml
name: ws
environment: { sdk: ^3.8.0 }
workspace: [packages/dominio, packages/dados, packages/apresentacao]
dev_dependencies: { melos: ^7.0.0 }
# packages/dados/pubspec.yaml
name: dados
resolution: workspace
dependencies: { dominio: any }`, notes: [{ l: 3, t: 'Resolução única para todo o repositório.' }, { l: 8, t: 'Só o que está aqui pode ser importado.' }] },
    { title: 'CI do monorepo', lang: 'bash', code: R`dart pub get
dart analyze --fatal-infos
dart run melos exec --diff=origin/main...HEAD -- "dart test"   # só pacotes alterados (conceitual)`, notes: [{ l: 2, t: 'Transforma o lint de dependência em falha.' }] }
  ],
  bestPractices: ['Modularize por necessidade medida.', 'Domínio sem dependência de Flutter.', 'Features independentes; o app compõe.', 'Workspace + Melos; CI com --diff e --fatal-infos.', 'Ligue depend_on_referenced_packages.', 'Documente a API pública dos pacotes.', 'Evite ciclos.'],
  mistakes: ['Modularizar um app pequeno.', 'Features dependendo de features.', 'Confiar na fronteira sem rodar o lint no CI.', 'Muitos pacotes minúsculos.', 'Versões divergentes sem workspace.', 'Domínio com dependência de Flutter.', 'Não medir antes e depois.'],
  market: R`**Monorepos com Melos são comuns em equipes grandes de Flutter;** **saber impor fronteiras com pacotes e CI** **é pergunta de nível sênior.**`,
  summary: R`Pacotes impõem fronteiras: um pacote só importa o que declara no pubspec; pub workspaces resolvem tudo de uma vez e o Melos orquestra (bootstrap, exec, run, --diff). Executado em Dart 3.14.1: workspace de 3 pacotes com pub get em 2,8 s, bootstrap de 3 pacotes e testes por pacote (dados sem testes retorna 79). Uma violação sintética (dominio importando dados sem declarar) apareceu só como aviso de import não usado e info depend_on_referenced_packages, então o CI precisa de dart analyze --fatal-infos. Os números são de um workspace minúsculo e não medem o ganho em bases grandes. melos version/--diff e monorepo Flutter real não foram executados.`,
  refs: [REF.melos, REF.pubWorkspaces, REF.dependOnReferenced, REF.androidModular, REF.appArch],
  cards: [
    { q: 'O que o pub workspace faz?', a: 'Resolve as dependências de vários pacotes juntos em um repositório, com uma única resolução de versões.' },
    { q: 'A violação de dependência foi erro no laboratório?', a: 'Não: apareceu como info (depend_on_referenced_packages); use --fatal-infos no CI.' },
    { q: 'Para que serve melos exec --diff?', a: 'Executar comandos só nos pacotes alterados, economizando CI.' },
    { q: 'Quando modularizar?', a: 'Quando tempo de build, conflitos entre equipes ou regras violadas justificarem, medindo antes e depois.' }
  ]
})
];
