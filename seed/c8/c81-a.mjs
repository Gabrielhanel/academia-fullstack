// C8.1 — Estilos arquiteturais. Aulas 1 a 3 (camadas; monólito modular; Clean Architecture).
const R = String.raw;

export const REF = {
  fowlerLayering: { title: 'Martin Fowler — PresentationDomainDataLayering', url: 'https://martinfowler.com/bliki/PresentationDomainDataLayering.html', kind: 'artigo' },
  fowlerAnemic: { title: 'Martin Fowler — Anemic Domain Model', url: 'https://martinfowler.com/bliki/AnemicDomainModel.html', kind: 'artigo' },
  fowlerMonolithFirst: { title: 'Martin Fowler — MonolithFirst', url: 'https://martinfowler.com/bliki/MonolithFirst.html', kind: 'artigo' },
  fowlerMicroservices: { title: 'Martin Fowler e James Lewis — Microservices', url: 'https://martinfowler.com/articles/microservices.html', kind: 'artigo' },
  fowlerMicroPrereq: { title: 'Martin Fowler — Microservice Prerequisites', url: 'https://martinfowler.com/bliki/MicroservicePrerequisites.html', kind: 'artigo' },
  fowlerConway: { title: 'Martin Fowler — Conway’s Law', url: 'https://martinfowler.com/bliki/ConwaysLaw.html', kind: 'artigo' },
  fowlerStrangler: { title: 'Martin Fowler — Strangler Fig Application', url: 'https://martinfowler.com/bliki/StranglerFigApplication.html', kind: 'artigo' },
  cleanArch: { title: 'Robert C. Martin — The Clean Architecture', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html', kind: 'artigo' },
  hexagonal: { title: 'Alistair Cockburn — Hexagonal architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/', kind: 'artigo' },
  fowlerBoundedContext: { title: 'Martin Fowler — Bounded Context', url: 'https://martinfowler.com/bliki/BoundedContext.html', kind: 'artigo' },
  fowlerDdd: { title: 'Martin Fowler — Domain Driven Design', url: 'https://martinfowler.com/bliki/DomainDrivenDesign.html', kind: 'artigo' },
  fowlerValueObject: { title: 'Martin Fowler — Value Object', url: 'https://martinfowler.com/bliki/ValueObject.html', kind: 'artigo' },
  fowlerAggregate: { title: 'Martin Fowler — DDD Aggregate', url: 'https://martinfowler.com/bliki/DDD_Aggregate.html', kind: 'artigo' },
  dddReference: { title: 'Domain Language — Domain-Driven Design Reference (Eric Evans)', url: 'https://www.domainlanguage.com/ddd/reference/', kind: 'livro' },
  acl: { title: 'Microsoft Learn — Anti-corruption Layer pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer', kind: 'guia' },
  sagaPattern: { title: 'microservices.io — Saga pattern', url: 'https://microservices.io/patterns/data/saga.html', kind: 'guia' },
  nodeTest: { title: 'Node.js — Test runner', url: 'https://nodejs.org/api/test.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'sty-01', moduleId: 'm1', order: 1, minutes: 75, tags: ['arquitetura em camadas', 'layered', 'regras de dependência', 'anemic domain', 'acoplamento'],
  title: 'Arquitetura em camadas: apresentação, negócio e dados, com a regra de dependência verificada por código',
  objectives: ['Explicar o estilo em camadas, suas variantes (estrita e relaxada) e a regra de dependência', 'Reconhecer violações (pular camada, dependência para cima) e verificá-las automaticamente', 'Avaliar vantagens e riscos: simplicidade, vazamento de camadas e modelo de domínio anêmico', 'Decidir quando o estilo basta e quando evoluir'],
  intro: R`**Arquitetura em camadas é o estilo mais comum e mais ensinado**: **separa a aplicação em níveis, cada um com uma responsabilidade, e restringe quem pode chamar quem.** **Ela é simples e barata, e por isso funciona bem por muito tempo; mas sem disciplina vira uma "bola de lama" em camadas.** **Nesta aula você vê o mesmo sistema de pedidos em 3 arquivos e 20 linhas e aprende a **verificar a regra de dependência por análise estática**, nas duas direções.**`,
  theory: R`### A ideia
**Camadas organizam o código por responsabilidade técnica.** **O modelo clássico de três camadas** (**e a discussão de Fowler sobre separar apresentação, domínio e dados**):
| Camada | Responsabilidade | No laboratório |
|---|---|---|
| **Apresentação** | **interface, entrada/saída (HTTP, CLI, telas)** | §apresentacao/controller.mjs§ |
| **Negócio (domínio/serviço)** | **regras e casos de uso** | §negocio/pedidoService.mjs§ |
| **Dados (persistência)** | **acesso a armazenamento** | §dados/repositorios.mjs§ |
**Regra de dependência: as dependências apontam para baixo.** **A apresentação conhece o negócio; o negócio conhece os dados; os dados não conhecem ninguém acima.**
- **Camadas estritas:** **cada camada só chama a imediatamente inferior** (**apresentação → negócio → dados**).
- **Camadas relaxadas:** **uma camada pode chamar qualquer inferior** (**pular camadas é permitido**); **mais flexível e com mais acoplamento.**
**Camadas lógicas x físicas:** **camadas são uma organização do código; "tiers" são a implantação em processos/servidores diferentes.** **Podem coincidir, mas não precisam.**

### O sistema do laboratório
**O comportamento** (**idêntico nas três variantes da onda**): **criar pedido** (**valida cliente e itens, calcula total em centavos, aplica 10% de desconto para cliente "ouro" em pedidos de pelo menos R$ 100,00**), **pagar** (**muda o status e notifica**). **A versão em camadas tem 3 arquivos e 20 linhas não vazias**: **é difícil ser mais simples, e isso é uma qualidade.**

### Verificando a regra de dependência (medido)
**Regras que ninguém verifica deixam de existir.** **O verificador do laboratório (§dependencias.mjs§) lê os §import§ de cada arquivo, classifica cada um por camada e aplica a regra estrita.**
| Código | Violações encontradas |
|---|---|
| **camadas (real)** | **0** |
| **amostra com erro deliberado** | **2** |
**As duas violações da amostra:**
1. **§controllerRuim.mjs§ → §dados/repositorios.mjs§: "pula camada (apresentacao → dados)"** (**a apresentação acessa o repositório e contorna as regras de negócio**).
2. **§servicoRuim.mjs§ → §apresentacao/controller.mjs§: "dependência para cima (negocio → apresentacao)"** (**o negócio passa a depender da interface: não dá mais para reutilizá-lo ou testá-lo sem ela**).
**Em projetos reais** use **ferramentas**: **ESLint (§no-restricted-imports§, *boundaries*), dependency-cruiser, ArchUnit (Java), NetArchTest (.NET)** **no CI.** **O laboratório usa uma heurística própria** (**regex nos §import§ estáticos; não vê §import()§ dinâmico nem aliases**); **as ferramentas citadas não foram executadas.**

### Vantagens
- **Simplicidade e familiaridade**: **qualquer pessoa da equipe entende.**
- **Boa para CRUDs e domínios simples**; **rápida de começar**; **poucas peças móveis.**
- **Testes por camada** (**negócio testável sem HTTP nem banco, se não houver dependências indevidas**).
- **Substituição de uma camada** (**trocar a UI, trocar o banco**) **é possível se as fronteiras forem respeitadas.**

### Riscos e armadilhas
- **Vazamento de camadas** (***leaky abstractions***): **detalhes de banco (SQL, ORM) aparecem no negócio e na UI.**
- **Modelo de domínio anêmico** (***Anemic Domain Model***, **Fowler**): **as "entidades" só têm dados e o negócio fica em serviços procedurais**: **o código vira transações com getters e setters; invariantes não são protegidas.** **(O sistema do laboratório em camadas é propositalmente simples; a aula de DDD tático mostra a alternativa.)**
- **Camadas por tipo técnico** (**controllers/, services/, repositories/**) **espalham uma funcionalidade por muitas pastas**: **mudar uma regra exige tocar vários lugares.**
- **Acoplamento ao banco**: **o fluxo de dados costuma ser "de baixo para cima" na prática** (**o esquema dita o modelo**).
- **Sinecure layers:** **camadas que só repassam chamadas** (**cada operação "passa" por três classes sem fazer nada**).
- **Escala de equipe:** **muitas pessoas na mesma camada compartilhada geram conflitos**; **mudanças de negócio cortam todas as camadas.**

### Quando usar e quando evoluir
**Use** **para aplicações pequenas e médias, com domínio simples, prazos curtos e equipes pequenas.** **Evolua quando:** **o domínio ganha regras complexas** (**→ domínio rico e DDD tático, aula 5**), **o acoplamento ao framework/banco atrapalha os testes** (**→ clean/hexagonal, aulas 3 e 4**), **equipes diferentes mudam o mesmo código** (**→ monólito modular, aula 2**) **ou partes escalam e mudam em ritmos distintos** (**→ serviços separados, aula 7**).
**Dica prática:** **mesmo em camadas, depende-se de abstrações do domínio, não de detalhes de infraestrutura** (**inversão de dependência**), **e se organiza o código por funcionalidade dentro de cada camada.**

### Executado e não executado
**Executado:** **sistema em camadas (3 arquivos), verificador de dependências e amostras com violações, testes de paridade.** **Não executado:** **dependency-cruiser, ArchUnit, ESLint boundaries, bancos reais, frameworks (Express, NestJS).**`,
  concepts: [
    { term: 'Arquitetura em camadas', def: 'Estilo que organiza o código em níveis de responsabilidade, em que cada camada depende apenas das inferiores.' },
    { term: 'Camadas estritas', def: 'Variante em que cada camada só pode chamar a camada imediatamente abaixo.' },
    { term: 'Camadas relaxadas', def: 'Variante em que uma camada pode chamar qualquer camada abaixo dela.' },
    { term: 'Regra de dependência', def: 'Restrição sobre quais módulos podem importar quais, verificável por análise estática.' },
    { term: 'Modelo de domínio anêmico', def: 'Objetos de domínio só com dados, com as regras de negócio em serviços procedurais.' },
    { term: 'Abstração vazada', def: 'Detalhe de implementação de uma camada que aparece e afeta camadas que deveriam ignorá-lo.' },
    { term: 'Tier', def: 'Divisão física de implantação (processo ou servidor), distinta das camadas lógicas do código.' },
    { term: 'Análise estática de dependências', def: 'Verificação das relações de importação do código sem executá-lo.' }
  ],
  examples: R`**Analogia:** **um restaurante em camadas**: **o salão (apresentação) fala com a cozinha (negócio), e a cozinha com a despensa (dados).** **Garçom que vai direto à despensa pula a cozinha e serve prato sem receita** (**pula camada**); **a despensa que dá ordens ao salão** (**dependência para cima**) **bagunça tudo.**

**Exemplo concreto (medido):** **o sistema em camadas tem 3 arquivos e 20 linhas, com 0 violações; a amostra deliberadamente errada gerou exatamente 2 violações (pular camada e dependência para cima), apontadas pelo verificador.**`,
  code: [
    { title: 'Serviço de negócio em camadas (camadas/negocio/pedidoService.mjs, trecho)', lang: 'javascript', code: R`import { clientesRepo, catalogoRepo, pedidosRepo } from '../dados/repositorios.mjs';
export function criarPedido({ clienteId, itens }) {
  const c = clientesRepo.buscar(clienteId); if (!c) throw new Error('cliente inexistente');
  let total = 0;
  for (const { sku, qtd } of itens) {
    const p = catalogoRepo.preco(sku); if (p === undefined) throw new Error('sku inexistente');
    if (!(qtd >= 1 && qtd <= 10)) throw new Error('quantidade inválida');
    total += p * qtd;
  }
  const desconto = c.nivel === 'ouro' && total >= 10000 ? Math.round(total * 0.1) : 0;
  const id = pedidosRepo.salvar({ clienteId, itens, total: total - desconto, desconto, status: 'pendente' });
  return { id, total: total - desconto, desconto };
}`, notes: [{ l: 1, t: 'Negócio depende de dados (para baixo), nunca da apresentação.' }, { l: 10, t: 'Regra de desconto no serviço; as entidades são objetos simples (estilo anêmico).' }] },
    { title: 'Regra de camadas verificada por código (dependencias.mjs, trecho)', lang: 'javascript', code: R`const CAMADAS = ['apresentacao', 'negocio', 'dados'];
export function checarCamadas(dir) {
  const v = [];
  for (const f of arquivos(dir)) for (const i of importsDe(f)) {
    const a = camadaDe(f), b = camadaDe(i); if (!a || !b || a === b) continue;
    const d = CAMADAS.indexOf(b) - CAMADAS.indexOf(a);
    if (d < 0) v.push(f + ' → ' + i + ': dependência para cima');
    else if (d > 1) v.push(f + ' → ' + i + ': pula camada');
  }
  return v;
}`, notes: [{ l: 6, t: 'Distância negativa = apontando para cima.' }, { l: 8, t: 'Distância maior que 1 = pulou uma camada (regra estrita).' }] }
  ],
  bestPractices: ['Defina e escreva a regra de dependência e verifique-a no CI com uma ferramenta.', 'Escolha conscientemente entre camadas estritas e relaxadas.', 'Evite abstrações vazadas: o negócio não deve conhecer SQL nem HTTP.', 'Organize por funcionalidade dentro das camadas para reduzir o espalhamento de mudanças.', 'Dê comportamento às entidades quando o domínio tiver regras (evitar o modelo anêmico).', 'Evite camadas que só repassam chamadas.', 'Reavalie o estilo quando o domínio, as equipes ou a escala mudarem.'],
  mistakes: ['Apresentação acessando o repositório diretamente.', 'Negócio dependendo de classes de interface ou do framework web.', 'Regras de negócio espalhadas em controllers e SQL.', 'Camadas por tipo técnico em sistemas grandes sem organização por funcionalidade.', 'Nenhuma verificação automática das dependências.', 'Confundir camadas lógicas com tiers.', 'Evoluir para microsserviços para "resolver" um monólito em camadas desorganizado.'],
  market: R`**Arquitetura em camadas** **é ponto de partida em quase toda entrevista de arquitetura**; **explicar suas regras, riscos (anêmico, vazamento) e como verificá-las automaticamente** **mostra maturidade.**`,
  summary: R`A arquitetura em camadas separa apresentação, negócio e dados com dependências apontando para baixo, em variante estrita ou relaxada. No laboratório o sistema de pedidos em camadas tem 3 arquivos e 20 linhas com 0 violações, e um verificador estático de imports encontrou as 2 violações de uma amostra deliberada (pular camada e dependência para cima). Vantagens: simplicidade e testes por camada; riscos: abstrações vazadas, modelo de domínio anêmico, espalhamento por tipo técnico e camadas de repasse. Evolua quando o domínio, as equipes ou a escala exigirem. dependency-cruiser, ArchUnit e frameworks reais não foram executados.`,
  refs: [REF.fowlerLayering, REF.fowlerAnemic, REF.nodeTest],
  cards: [
    { q: 'O que diferencia camadas estritas de relaxadas?', a: 'Na estrita cada camada só chama a imediatamente inferior; na relaxada pode chamar qualquer inferior.' },
    { q: 'Que violações o verificador do laboratório encontrou?', a: 'Duas na amostra: apresentação pulando a camada de negócio e negócio dependendo da apresentação (para cima); 0 no código real.' },
    { q: 'O que é modelo de domínio anêmico?', a: 'Entidades só com dados e as regras em serviços procedurais, sem proteger invariantes.' },
    { q: 'Camadas e tiers são a mesma coisa?', a: 'Não: camadas organizam o código; tiers são a divisão física de implantação.' }
  ]
},
{
  id: 'sty-02', moduleId: 'm1', order: 2, minutes: 80, tags: ['monólito modular', 'módulos', 'API pública', 'encapsulamento', 'fronteiras', 'propriedade de dados', 'evolução'],
  title: 'Monólito modular: fronteiras fortes dentro de um único deploy, verificadas por código',
  objectives: ['Explicar o monólito modular e como ele difere de camadas e de microsserviços', 'Definir a API pública de um módulo e proibir o acesso ao seu interior', 'Verificar as fronteiras por análise estática e discutir a propriedade de dados', 'Planejar a evolução: comunicação por eventos e extração de módulos'],
  intro: R`**Um monólito modular é uma única aplicação implantada de uma vez, organizada em módulos com fronteiras claras**: **cada um expõe uma API pública e esconde o resto.** **É o ponto de equilíbrio entre a simplicidade operacional do monólito e a independência do código de microsserviços** (**sem rede no meio**). **Nesta aula você vê o mesmo sistema de pedidos em 8 arquivos e 34 linhas, com 4 módulos, e verifica a fronteira por código.**`,
  theory: R`### Por que módulos
**Em camadas, a unidade de organização é técnica; no monólito modular, é de negócio** (**catálogo, clientes, pedidos, notificações**). **Cada módulo agrupa tudo o que muda junto** (**regras, dados, interface**) **e esconde o interior.** **Resultado:** **mudanças ficam localizadas, equipes se dividem por módulo e a aplicação continua sendo um deploy só.** **É a forma recomendada de começar pelo "monólito primeiro" (*MonolithFirst*, Fowler): estabilizar as fronteiras antes de pagar o custo de distribuir.**

### A estrutura do laboratório
§§§
modulos/
  catalogo/     index.mjs  (API pública)   interno/dados.mjs
  clientes/     index.mjs  (API pública)   interno/dados.mjs
  pedidos/      index.mjs  interno/{servico,repo}.mjs
  notificacoes/ index.mjs
§§§
**Regra:** **um módulo só pode importar outro pelo §index.mjs§ dele.** **Dentro do módulo, o que está em §interno/§ é privado.** **Exemplo de API mínima:** **o módulo de clientes expõe §nivelDe(id)§ e §existe(id)§, não o objeto interno do cliente**: **os outros módulos não conhecem o formato de armazenamento nem campos que não precisam.**

### Verificando a fronteira (medido)
**O verificador aplica a regra "só via §index.mjs§" a cada §import§ entre módulos.**
| Código | Violações |
|---|---|
| **monólito modular (real, 8 arquivos, 34 linhas)** | **0** |
| **amostra deliberada** | **1:** **§pedidosRuim.mjs§ → §modulos/catalogo/interno/dados.mjs§: "acessa o interno do módulo catalogo"** |
**Os testes de paridade passam também nesta variante**: **o monólito modular tem o mesmo comportamento das outras estruturas.** **Ferramentas reais para impor a regra no CI:** **ESLint (§no-restricted-imports§, §eslint-plugin-boundaries§), dependency-cruiser, Nx *module boundaries*, ArchUnit** (**não executados**). **A linguagem ajuda quando oferece visibilidade** (**§internal§ no Kotlin/C#, módulos Java 9+, *package-private***); **em JavaScript, a convenção + verificação automática substitui o compilador.**

### Propriedade de dados (o ponto que mais falha)
**Fronteira de código sem fronteira de dados é cosmética.** **Regras:**
- **Cada módulo é dono das suas tabelas** (**esquemas ou prefixos separados**); **outros módulos não fazem §JOIN§ nelas nem as alteram.**
- **Para dados de outro módulo: chame a API pública ou consuma eventos** (**e, se precisar, mantenha uma cópia somente-leitura**).
- **Chaves estrangeiras entre módulos são acopladas demais**; **prefira referências por identificador.**
- **Transações:** **a vantagem do monólito é a transação local; use-a dentro de um módulo e evite abranger vários** (**ou aceite a consistência eventual entre eles, aula 2 do curso de eventos**).

### Comunicação entre módulos
1. **Chamada síncrona via API pública** (**o que o laboratório faz: pedidos chama catálogo e clientes**): **simples; acoplamento temporal.**
2. **Eventos de domínio em memória** (**publicar/assinar dentro do processo**): **desacopla; o produtor não conhece os consumidores** (**o módulo de notificações reage ao pedido pago**; **no laboratório, a chamada é direta, por simplicidade**).
3. **Fila/Outbox** (**mensageria real, curso de brokers**) **quando for preciso confiabilidade ou preparar a extração.**
**Evite dependências circulares entre módulos**: **se A e B se chamam, falta um módulo ou um evento.**

### Vantagens e custos
**Vantagens:** **um deploy, um processo, debugging e transações simples**; **latência de chamada de função** (**medido na aula 7: ≈ 61 ns contra ≈ 125 µs por HTTP**); **fronteiras claras para equipes e para o futuro.** **Custos:** **disciplina (as fronteiras precisam de verificação e revisão)**, **escala conjunta (tudo escala junto)**, **um defeito grave pode derrubar tudo**, **o mesmo repositório e *pipeline* para todas as equipes.**
**Mais tamanho (8 arquivos, 34 linhas, contra 3 e 20 em camadas): o custo estrutural é pequeno e compra isolamento.**

### Evolução: módulos como candidatos a serviço
**Um módulo bem encapsulado pode virar serviço depois**: **a API pública vira API remota (HTTP/mensagens), e os dados dele já são só dele.** **Sinais para extrair:** **requisitos de escala ou disponibilidade diferentes, ritmo de mudança e equipe próprios, tecnologia distinta, isolamento de falhas.** **Sinais para NÃO extrair:** **fronteira instável, muitas chamadas síncronas entre os módulos, dados compartilhados, equipe pequena.** **O padrão *Strangler Fig* ajuda a migrar aos poucos.**

### Armadilhas
- **"Módulos" que são só pastas** (**qualquer um importa qualquer coisa**).
- **Módulo "utilitários/comum" que vira depósito** (**acoplamento de todos a todos**).
- **API pública gigante que expõe o interior** (**objetos de domínio que vazam**).
- **Banco único acessado por todos.**
- **Fronteira "em torno de tabelas" em vez de capacidades de negócio** (**veja DDD estratégico, aula 6**).

### Executado e não executado
**Executado:** **sistema em 4 módulos, verificação de fronteira, testes de paridade.** **Não executado:** **eventos em memória, bancos por módulo, ESLint boundaries/dependency-cruiser/Nx, extração real de um módulo.**`,
  concepts: [
    { term: 'Monólito modular', def: 'Aplicação implantada como uma unidade, organizada em módulos de negócio com fronteiras e APIs públicas bem definidas.' },
    { term: 'API pública do módulo', def: 'Conjunto mínimo de funções que um módulo expõe a outros, escondendo seu interior.' },
    { term: 'Encapsulamento de módulo', def: 'Proibição de acessar diretamente o código e os dados internos de outro módulo.' },
    { term: 'Propriedade de dados', def: 'Regra de que cada módulo é o único a ler e escrever em seus dados.' },
    { term: 'Capacidade de negócio', def: 'Função do negócio (catálogo, pedidos) usada como critério para delimitar módulos.' },
    { term: 'Strangler Fig', def: 'Estratégia de substituir partes de um sistema gradualmente, redirecionando funcionalidades para o novo.' },
    { term: 'Acoplamento temporal', def: 'Dependência de que o outro lado esteja disponível no momento da chamada.' },
    { term: 'Monolith first', def: 'Abordagem de começar por um monólito bem modularizado e só distribuir quando as fronteiras estiverem estáveis.' }
  ],
  examples: R`**Analogia:** **um shopping**: **cada loja (módulo) tem fachada pública, estoque interno e equipe próprios, e todas dividem o mesmo prédio, estacionamento e segurança** (**um deploy**). **Cliente entra pela porta da loja, nunca pelo estoque.** **Se uma loja crescer demais, pode se mudar para um prédio próprio** (**virar serviço**) **sem reformar as outras, porque a porta de entrada já era bem definida.**

**Exemplo concreto (medido):** **o monólito modular do laboratório tem 4 módulos, 8 arquivos e 34 linhas, com 0 violações; uma amostra que importou §catalogo/interno/dados.mjs§ foi apontada como "acessa o interno do módulo catalogo".**`,
  code: [
    { title: 'API pública mínima do módulo de clientes (modulos/clientes/index.mjs)', lang: 'javascript', code: R`import { buscar } from './interno/dados.mjs';
// expõe só o necessário, não o objeto interno do cliente
export const nivelDe = (id) => buscar(id)?.nivel;
export const existe = (id) => buscar(id) !== undefined;`, notes: [{ l: 2, t: 'Quem precisa do nível não precisa conhecer nome, e-mail etc.' }, { l: 3, t: 'Mudar o armazenamento interno não afeta os consumidores.' }] },
    { title: 'Regra de fronteira de módulo (dependencias.mjs, trecho)', lang: 'javascript', code: R`export function checarModulos(dir) {
  const v = [];
  for (const f of arquivos(dir)) for (const i of importsDe(f)) {
    const a = moduloDe(f), b = moduloDe(i); if (!a || !b || a === b) continue;
    if (path.basename(i) !== 'index.mjs' || i.includes(path.sep + 'interno' + path.sep))
      v.push(f + ' → ' + i + ': acessa o interno do módulo ' + b);
  }
  return v;
}`, notes: [{ l: 4, t: 'Dentro do mesmo módulo, tudo é permitido.' }, { l: 5, t: 'Entre módulos, só pelo index.mjs.' }] }
  ],
  bestPractices: ['Delimite módulos por capacidade de negócio, não por tabela ou camada técnica.', 'Exponha uma API pública mínima e esconda o interior.', 'Verifique as fronteiras no CI com ferramenta ou regra de lint.', 'Dê a cada módulo a propriedade exclusiva dos seus dados.', 'Prefira eventos a chamadas síncronas quando o acoplamento temporal incomodar.', 'Evite módulos "comum" ou "utilitários" gigantes e dependências circulares.', 'Extraia um módulo para serviço só com motivos claros e fronteira estável.'],
  mistakes: ['Módulos que são apenas pastas sem regra.', 'Um módulo de utilidades de que todos dependem.', 'Todos os módulos lendo as mesmas tabelas.', 'API pública que devolve objetos internos.', 'Dividir por entidade de banco em vez de capacidade.', 'Extrair serviços antes de estabilizar as fronteiras.', 'Não ter testes que protejam a fronteira.'],
  market: R`**Monólito modular** **voltou ao centro do debate depois de equipes sofrerem com microsserviços prematuros**; **saber desenhar e impor fronteiras** **é muito valorizado em vagas de arquitetura e backend sênior.**`,
  summary: R`O monólito modular implanta uma única aplicação organizada em módulos de negócio com APIs públicas e interior privado. No laboratório são 4 módulos, 8 arquivos e 34 linhas, com 0 violações de fronteira e comportamento idêntico ao das outras estruturas; uma amostra que acessou o interno de outro módulo foi apontada pelo verificador. A propriedade exclusiva dos dados por módulo é o ponto mais importante; a comunicação pode ser por API pública, eventos em memória ou fila. Um módulo bem encapsulado pode virar serviço depois, com o Strangler Fig. Ferramentas de boundaries, eventos e bancos por módulo não foram executados.`,
  refs: [REF.fowlerMonolithFirst, REF.fowlerStrangler, REF.fowlerConway, REF.nodeTest],
  cards: [
    { q: 'O que define a fronteira de um módulo?', a: 'Uma API pública mínima (o index) e o interior privado; os outros módulos só importam pela API pública.' },
    { q: 'Por que a propriedade de dados importa mais que a fronteira de código?', a: 'Sem dados exclusivos por módulo, qualquer mudança de esquema quebra os outros e a fronteira é só cosmética.' },
    { q: 'Quando extrair um módulo para serviço?', a: 'Quando há requisitos de escala, disponibilidade, ritmo de mudança ou equipe distintos e a fronteira está estável.' },
    { q: 'Quantas violações o verificador achou no modular real e na amostra?', a: '0 no código real e 1 na amostra (acesso ao interno do catálogo).' }
  ]
},
{
  id: 'sty-03', moduleId: 'm2', order: 3, minutes: 85, tags: ['Clean Architecture', 'regra de dependência', 'casos de uso', 'entidades', 'inversão de dependência', 'portas'],
  title: 'Clean Architecture: a regra de dependência, casos de uso e um domínio que não conhece o mundo',
  objectives: ['Explicar os anéis da Clean Architecture e a regra de dependência (tudo aponta para dentro)', 'Separar entidades, casos de uso e adaptadores e aplicar a inversão de dependência', 'Montar a raiz de composição e verificar a regra por análise estática', 'Avaliar custos (mais código e indireção) e quando o benefício compensa'],
  intro: R`**A Clean Architecture** (**Robert C. Martin**) **coloca as regras de negócio no centro e empurra para fora tudo o que é detalhe**: **banco, framework web, mensageria, interface.** **A regra única: dependências apontam sempre para dentro.** **O negócio não sabe que existe um banco.** **Você vê o sistema de pedidos com domínio rico, casos de uso e adaptadores (71 linhas, contra 20 em camadas) e mede o que se ganha.**`,
  theory: R`### Os anéis
**De dentro para fora:**
1. **Entidades** (***Entities***): **regras de negócio da empresa** (**no laboratório: §Pedido§ e §Dinheiro§**).
2. **Casos de uso** (***Use Cases***): **regras da aplicação**; **orquestram as entidades** (§criarPedido§, §pagar§).
3. **Adaptadores de interface**: **convertem dados entre o mundo externo e os casos de uso** (**controllers, presenters, repositórios concretos**).
4. **Frameworks e drivers**: **web, banco, filas, UI.**
**A regra de dependência:** **código de um anel só pode conhecer anéis internos.** **Nada interno sabe o nome de algo externo** (**uma função, classe ou variável de um anel externo**).

### Como atravessar a fronteira: inversão de dependência
**O caso de uso precisa salvar um pedido, mas não pode importar o banco.** **Solução: o caso de uso declara a *porta* de que precisa** (**um contrato: "algo que sabe §salvar§ e §obter§"**) **e recebe uma implementação de fora** (**injeção de dependência**). **O fluxo de controle vai para fora (caso de uso → repositório); a dependência de código aponta para dentro (o adaptador implementa o contrato do anel interno).**
**No laboratório:**
§§§
export const criarCasosDeUso = ({ repositorio, catalogo, clientes, notificador }) => ({
  criarPedido({ clienteId, itens }) { ... repositorio.salvar(p, ...); ... },
  pagar(id) { ... },
  obter(id) { ... }
});
§§§
**Os casos de uso recebem as portas por parâmetro; quem conhece os adaptadores concretos é a **raiz de composição** (§raiz.mjs§), o único lugar que monta tudo:**
§§§
const notificador = notificadorMemoria();
return { ...criarCasosDeUso({ repositorio, catalogo: catalogoMemoria, clientes: clientesMemoria, notificador }) };
§§§

### Estrutura e regra verificada (medido)
| Anel/diretório | Pode importar |
|---|---|
| **§dominio/§** | **só §dominio/§** |
| **§aplicacao/§** | **§dominio/§ e §aplicacao/§** |
| **§adaptadores/§** | **§dominio/§, §aplicacao/§, §adaptadores/§** |
| **§raiz.mjs§** | **todos** |
**Resultado do verificador:** **0 violações no código real**; **na amostra, §dominioRuim.mjs§ → §adaptadores/memoria.mjs§ foi apontado: "dominio não pode depender de adaptadores".** **Nenhum arquivo do domínio ou da aplicação importa Node, banco ou HTTP: dá para testá-los com objetos simples em milissegundos** (**os testes de paridade e de DDD rodam sem I/O**).

### O domínio rico, não anêmico
**As entidades carregam comportamento e protegem invariantes** (**detalhado no DDD tático, aula 5**): **o §Pedido§ não deixa adicionar itens depois de pago, rejeita quantidade fora de 1–10 e calcula desconto e total; o §Dinheiro§ não aceita centavos negativos ou fracionários.** **O caso de uso só coordena.**

### Custos e benefícios (medidos e conceituais)
| Aspecto | Camadas simples | Clean/hexagonal |
|---|---|---|
| **Arquivos / linhas (lab)** | **3 / 20** | **6 / 71** (**com domínio rico**) |
| **Testar regras sem banco/HTTP** | **possível só se disciplinado** | **natural** |
| **Trocar banco/framework** | **espalhado** | **localizado nos adaptadores** (aula 4) |
| **Indireção e nomes** | **pouca** | **mais** (**portas, adaptadores, mapeamentos**) |
**Custos reais:** **mais código e mapeamentos entre modelos** (**domínio ↔ persistência ↔ API**), **indireção que atrapalha quem não conhece o estilo**, **risco de burocracia** (**"casos de uso" que só repassam**) **e de abstrair antes da hora** (**uma interface para cada coisa**). **Benefícios:** **independência de frameworks, testabilidade, adiamento de decisões técnicas (banco, fila), longevidade das regras.** **Para CRUD simples, é exagero**: **use camadas simples.**

### Armadilhas
- **Entidades de ORM no domínio** (**vazamento do banco para dentro**): **mapeie.**
- **Casos de uso que retornam objetos de domínio ao mundo externo** (**exponha DTOs**).
- **Interfaces de repositório "genéricas" que vazam detalhes de consulta.**
- **Um caso de uso por método de controller sem regra alguma.**
- **Importar o framework de injeção dentro do domínio.**
- **Pastas §controllers/§, §services/§ renomeadas, sem a regra de dependência de fato.**

### Executado e não executado
**Executado:** **domínio, casos de uso e adaptadores em memória, raiz de composição, verificação de regras, testes.** **Não executado:** **framework web, ORM real, DI container, presenters/DTOs e múltiplas interfaces de entrada.**`,
  concepts: [
    { term: 'Clean Architecture', def: 'Estilo em anéis concêntricos em que as regras de negócio ficam no centro e as dependências apontam para dentro.' },
    { term: 'Caso de uso', def: 'Regra de aplicação que orquestra entidades e portas para cumprir uma intenção do usuário.' },
    { term: 'Entidade', def: 'Objeto com identidade e regras de negócio centrais, independente de frameworks.' },
    { term: 'Inversão de dependência', def: 'Princípio em que módulos de alto nível definem contratos e os detalhes os implementam, invertendo a direção do código.' },
    { term: 'Porta', def: 'Contrato que um caso de uso declara para acessar algo externo (repositório, notificador).' },
    { term: 'Raiz de composição', def: 'Ponto único da aplicação onde implementações concretas são ligadas às portas.' },
    { term: 'Adaptador', def: 'Implementação de uma porta para uma tecnologia específica.' },
    { term: 'DTO', def: 'Objeto de transferência de dados usado para cruzar fronteiras sem expor o modelo interno.' }
  ],
  examples: R`**Analogia:** **o domínio é a cozinha de um chef que só conhece receitas e ingredientes**; **os adaptadores são os fornecedores, o balcão e o aplicativo de pedidos.** **O chef pede "manteiga" (porta), não "a manteiga da marca X do caminhão Y"; trocar de fornecedor não muda a receita.** **A raiz de composição é o gerente que assina os contratos com os fornecedores.**

**Exemplo concreto (medido):** **o sistema hexagonal/clean tem 6 arquivos e 71 linhas, com 0 violações; uma amostra em que o domínio importa um adaptador foi apontada ("dominio não pode depender de adaptadores"); e os casos de uso passaram os mesmos cenários dos outros estilos.**`,
  code: [
    { title: 'Caso de uso que depende só de portas (aplicacao/casosDeUso.mjs, trecho)', lang: 'javascript', code: R`export const criarCasosDeUso = ({ repositorio, catalogo, clientes, notificador }) => ({
  criarPedido({ clienteId, itens }) {
    const c = clientes.buscar(clienteId); if (!c) throw new Error('cliente inexistente');
    const p = new Pedido({ clienteId, descontoPercentual: c.nivel === 'ouro' ? 0.1 : 0 });
    for (const { sku, qtd } of itens) {
      const preco = catalogo.preco(sku); if (preco === undefined) throw new Error('sku inexistente');
      p.adicionar(sku, qtd, new Dinheiro(preco));          // regras no agregado
    }
    p.id = repositorio.proximoId(); p.confirmarCriacao(); repositorio.salvar(p, /* itens com preço */);
    return { id: p.id, total: p.total.centavos, desconto: p.desconto.centavos };
  }
});`, notes: [{ l: 1, t: 'Tudo o que é externo entra por parâmetro (portas).' }, { l: 7, t: 'As invariantes ficam no domínio; o caso de uso apenas coordena.' }] },
    { title: 'Raiz de composição (hexagonal/raiz.mjs)', lang: 'javascript', code: R`import { criarCasosDeUso } from './aplicacao/casosDeUso.mjs';
import { clientesMemoria, catalogoMemoria, repositorioMemoria, notificadorMemoria } from './adaptadores/memoria.mjs';
export function criarApp({ repositorio = repositorioMemoria() } = {}) {
  const notificador = notificadorMemoria();
  return { ...criarCasosDeUso({ repositorio, catalogo: catalogoMemoria, clientes: clientesMemoria, notificador }), notificacoes: notificador.lista };
}`, notes: [{ l: 2, t: 'Único arquivo que importa adaptadores concretos.' }, { l: 3, t: 'O repositório pode ser trocado por parâmetro (próxima aula).' }] }
  ],
  bestPractices: ['Mantenha o domínio livre de frameworks, banco e I/O e verifique a regra de dependência no CI.', 'Declare portas nos casos de uso e injete as implementações pela raiz de composição.', 'Dê comportamento às entidades e use objetos de valor.', 'Mapeie entre modelos (domínio, persistência, API) e não exponha entidades diretamente.', 'Evite abstrair tudo: crie portas onde houver variação ou necessidade de teste.', 'Use camadas simples para CRUDs sem regras complexas.', 'Escreva testes de casos de uso com adaptadores em memória.'],
  mistakes: ['Entidades do ORM dentro do domínio.', 'Casos de uso que apenas repassam chamadas.', 'Uma interface para cada classe sem motivo.', 'Domínio importando adaptadores ou bibliotecas de infraestrutura.', 'Vários lugares conhecendo adaptadores concretos em vez de uma raiz de composição.', 'Aplicar o estilo completo a um CRUD trivial.', 'Confundir a estrutura de pastas com a regra de dependência.'],
  market: R`**Clean Architecture** **é um dos tópicos mais perguntados em entrevistas de arquitetura**; **saber explicar a regra de dependência, a inversão e o custo do estilo (e quando não usá-lo)** **diferencia profissionais maduros.**`,
  summary: R`A Clean Architecture organiza o código em anéis (entidades, casos de uso, adaptadores, frameworks) com uma regra: as dependências apontam para dentro. Os casos de uso declaram portas e recebem implementações por injeção na raiz de composição; o domínio rico protege invariantes sem conhecer infraestrutura. No laboratório, o sistema de pedidos tem 6 arquivos e 71 linhas, com 0 violações de dependência, uma amostra com domínio importando adaptador apontada pelo verificador e os mesmos cenários dos outros estilos passando. O custo é mais código e indireção: para CRUD simples, camadas bastam. Framework web, ORM, DI container e DTOs não foram executados.`,
  refs: [REF.cleanArch, REF.fowlerAnemic, REF.nodeTest],
  cards: [
    { q: 'Qual é a regra de dependência da Clean Architecture?', a: 'O código de um anel só pode depender de anéis internos; nada interno conhece algo externo.' },
    { q: 'Como o caso de uso salva dados sem conhecer o banco?', a: 'Declara uma porta (contrato) e recebe a implementação por injeção; o adaptador implementa o contrato.' },
    { q: 'O que é a raiz de composição?', a: 'O único lugar onde os adaptadores concretos são conectados às portas dos casos de uso.' },
    { q: 'Qual o custo medido no laboratório?', a: '71 linhas em 6 arquivos contra 20 em 3 do estilo em camadas, em troca de domínio rico e independência de infraestrutura.' }
  ]
}
];
