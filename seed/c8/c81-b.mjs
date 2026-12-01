// C8.1 — Estilos arquiteturais. Aulas 4 a 7 (hexagonal; DDD tático; DDD estratégico; monólito x microsserviços).
import { REF } from './c81-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'sty-04', moduleId: 'm2', order: 4, minutes: 80, tags: ['arquitetura hexagonal', 'portas e adaptadores', 'driving', 'driven', 'testabilidade', 'troca de adaptador'],
  title: 'Arquitetura hexagonal: portas e adaptadores, e a prova de que trocar o banco não toca o negócio',
  objectives: ['Explicar portas e adaptadores e distinguir portas de entrada (driving) e de saída (driven)', 'Relacionar hexagonal e clean architecture e usar a mesma estrutura para testes', 'Trocar um adaptador (memória por arquivo) sem alterar domínio nem aplicação e comprovar por teste', 'Reconhecer os custos e os erros comuns do estilo'],
  intro: R`**A arquitetura hexagonal** (***Ports and Adapters***, **Alistair Cockburn**) **pensa a aplicação como um núcleo cercado de "portas"**: **cada porta é um ponto de interação** (**entrada: usuários e outros sistemas chamam; saída: o núcleo chama banco, e-mail, pagamentos**), **e cada tecnologia se liga por um adaptador.** **A promessa: o núcleo roda com qualquer combinação de adaptadores, inclusive os de teste.** **Aqui você comprova a promessa: o mesmo núcleo passa os mesmos testes com um repositório em memória e com um em arquivo JSON, sem mexer em uma linha do domínio ou da aplicação.**`,
  theory: R`### O modelo
**O hexágono é só uma metáfora de "vários lados":** **a aplicação tem muitos pontos de contato, todos tratados do mesmo jeito.**
- **Núcleo da aplicação:** **domínio + casos de uso.**
- **Porta:** **contrato definido pelo núcleo** (**uma interface/forma de objeto**).
- **Adaptador:** **implementação ou tradução entre uma tecnologia e a porta.**
- **Portas de entrada (*driving/primary*):** **quem aciona o núcleo** (**HTTP, CLI, fila, teste**). **O adaptador chama o caso de uso.**
- **Portas de saída (*driven/secondary*):** **o que o núcleo precisa do mundo** (**repositório, catálogo, notificador, relógio**). **O adaptador é chamado pelo caso de uso.**
**No laboratório:** **entrada: o objeto devolvido por §criarApp()§ (§criarPedido§, §pagar§, §obter§), usado pelos testes; saída: §repositorio§, §catalogo§, §clientes§ e §notificador§ (**implementados em §adaptadores/§**).**

### Hexagonal x Clean
**São a mesma família** (**junto com a *Onion Architecture***): **núcleo independente, dependências para dentro, inversão de dependência.** **A diferença é de ênfase:** **Cockburn destaca portas e adaptadores e a simetria entre entrada e saída**; **Martin detalha anéis e papéis** (**entidades, casos de uso, presenters**). **Na prática a estrutura do laboratório serve aos dois nomes.**

### A prova: trocar o adaptador (medido)
**O mesmo conjunto de cenários** (**criar pedidos com e sem desconto, validar erros, pagar uma vez, notificar**) **foi executado contra 4 variantes:** **camadas, modular, hexagonal com repositório em memória e hexagonal com repositório em arquivo JSON.** **Resultado: os 4 passam (§paridade.test.mjs§).** **Nas duas versões hexagonais, domínio e aplicação são os mesmos arquivos**: **a troca consistiu em passar um argumento:**
§§§
import { repositorioArquivo } from './hexagonal/adaptadores/arquivo.mjs';
const app = criarApp({ repositorio: repositorioArquivo('/tmp/pedidos.json') });
§§§
**O que mudou para trocar de armazenamento: um arquivo novo no anel de adaptadores e um argumento na raiz de composição; arquivos de domínio e aplicação alterados: 0.** **O verificador de dependências continua com 0 violações.**
**Por que funciona:** **o repositório só precisa ser um objeto com §proximoId()§, §salvar(pedido, itens)§ e §obter(id)§**; **o agregado §Pedido§ é restaurado a partir de dados simples pelo adaptador** (§Pedido.restaurar§), **sem que o banco conheça os detalhes internos do agregado.**
**Limite:** **o laboratório não usou um banco de dados real nem um framework web**; **trocar para PostgreSQL traria questões novas** (**transações, concorrência, mapeamento, migrações**) **que a porta simples não captura.** **Uma porta mal projetada é a causa mais comum de "abstração que não resiste à troca".**

### Testes
**Pirâmide a favor:** **testes de caso de uso com adaptadores em memória são rápidos e cobrem as regras** (**milissegundos**); **testes de adaptadores validam cada integração** (**contra um banco real em contêiner, curso de testes**); **poucos testes ponta a ponta.** **Com portas de entrada explícitas, o teste chama o caso de uso diretamente, sem HTTP.** **Para o relógio, o gerador de IDs e a aleatoriedade, use portas também** (**determinismo nos testes**).

### Projetando boas portas
- **Nomeie pela intenção do núcleo, não pela tecnologia** (§repositorio§, §notificador§, não §postgres§ ou §smtp§).
- **Mantenha-as pequenas e específicas por caso de uso** (**princípio da segregação de interfaces**).
- **Evite vazar detalhes** (**SQL, paginação do ORM, exceções de driver**): **traduza erros na fronteira.**
- **Defina semântica de concorrência e de erro no contrato** (**o que acontece se salvar falha? versões otimistas?**).
- **Um adaptador de teste (§notificadorMemoria§) pode servir de verificação** (§notificacoes()§ lista os avisos enviados).

### Quando vale
**Vale** **para domínios com regras relevantes, sistemas que durarão anos, várias formas de entrada** (**API, fila, CLI**) **ou integrações que mudam.** **Não vale** **para scripts, protótipos e CRUD sem regras.** **Evite "frameworks de arquitetura" que geram dezenas de arquivos vazios: comece com poucas portas e acrescente quando a variação aparecer.**

### Executado e não executado
**Executado:** **hexagonal com dois adaptadores de repositório e a prova de paridade (4 variantes), verificação de dependências.** **Não executado:** **banco real, adaptador HTTP/framework, fila como porta de entrada, testes de contrato dos adaptadores.**`,
  concepts: [
    { term: 'Arquitetura hexagonal', def: 'Estilo em que o núcleo da aplicação se comunica com o mundo por portas, às quais se ligam adaptadores de tecnologia.' },
    { term: 'Porta de entrada (driving)', def: 'Interface pela qual atores externos acionam a aplicação.' },
    { term: 'Porta de saída (driven)', def: 'Interface que o núcleo usa para obter ou enviar algo ao mundo externo.' },
    { term: 'Adaptador', def: 'Componente que liga uma tecnologia a uma porta, traduzindo dados e chamadas.' },
    { term: 'Onion Architecture', def: 'Estilo em camadas concêntricas com domínio no centro, equivalente em espírito à clean e à hexagonal.' },
    { term: 'Teste de contrato', def: 'Teste que verifica que um adaptador cumpre a semântica da porta.' },
    { term: 'Agregado restaurado', def: 'Instância de um agregado reconstruída a partir de dados persistidos sem quebrar suas invariantes.' },
    { term: 'Adaptador de teste', def: 'Implementação em memória de uma porta usada para testar o núcleo sem I/O.' }
  ],
  examples: R`**Analogia:** **o núcleo é um aparelho com tomadas padronizadas**: **a tomada é a porta, e o plugue do fabricante é o adaptador.** **O aparelho funciona na tomada de qualquer país com o adaptador certo e na bancada de testes com uma tomada falsa.** **Trocar o fornecedor de energia não exige abrir o aparelho.**

**Exemplo concreto (medido):** **os mesmos cenários passaram com o repositório em memória e com o em arquivo JSON; arquivos de domínio e aplicação alterados na troca: 0; violações de dependência: 0.**`,
  code: [
    { title: 'Adaptador de repositório em arquivo (mesma porta do de memória)', lang: 'javascript', code: R`import fs from 'node:fs';
import { Pedido } from '../dominio/Pedido.mjs';
export function repositorioArquivo(caminho) {
  const ler = () => (fs.existsSync(caminho) ? JSON.parse(fs.readFileSync(caminho, 'utf8')) : {});
  return {
    proximoId: () => Object.keys(ler()).length + 1,
    salvar(p, itensComPreco) {
      const t = ler(); const antigo = t[p.id];
      t[p.id] = { id: p.id, clienteId: p.clienteId, descontoPercentual: p.descontoPercentual, status: p.status, itens: itensComPreco || antigo.itens };
      fs.writeFileSync(caminho, JSON.stringify(t));
    },
    obter(id) { const d = ler()[id]; return d && Pedido.restaurar(d); }
  };
}`, notes: [{ l: 5, t: 'proximoId, salvar e obter formam a porta de saída.' }, { l: 12, t: 'O adaptador restaura o agregado sem expor detalhes ao banco.' }] },
    { title: 'Teste de paridade com adaptadores diferentes', lang: 'javascript', code: R`const variantes = {
  camadas: () => camadas(),
  modular: () => modular(),
  'hexagonal (memória)': () => hexagonal(),
  'hexagonal (arquivo JSON)': () => hexagonal({ repositorio: repositorioArquivo(caminhoTemporario()) })
};
for (const [nome, fab] of Object.entries(variantes)) test('paridade: ' + nome, () => { const app = fab(); /* mesmos cenários */ });`, notes: [{ l: 4, t: 'A única diferença é o adaptador injetado.' }] }
  ],
  bestPractices: ['Nomeie portas pela intenção do núcleo e mantenha-as pequenas.', 'Teste os casos de uso com adaptadores em memória e os adaptadores contra a tecnologia real.', 'Use portas também para relógio, aleatoriedade e identificadores.', 'Traduza erros e detalhes de infraestrutura na fronteira do adaptador.', 'Defina a semântica de erro e de concorrência no contrato da porta.', 'Mantenha uma única raiz de composição.', 'Comece com poucas portas e acrescente quando a variação aparecer.'],
  mistakes: ['Portas que vazam detalhes de SQL ou do ORM.', 'Nomear portas pela tecnologia (postgres, smtp).', 'Criar uma interface para cada classe, sem variação.', 'Não testar os adaptadores reais, só os de memória.', 'Domínio importando adaptadores.', 'Adaptador de memória que se comporta diferente do real (concorrência, ordenação).', 'Aplicar o estilo a scripts e protótipos.'],
  market: R`**Hexagonal e clean** **aparecem juntas em entrevistas e em bases de código maduras**; **demonstrar com um teste que a troca de adaptador não afeta o núcleo** **é mais convincente que repetir a teoria.**`,
  summary: R`Na arquitetura hexagonal o núcleo (domínio e casos de uso) fala com o mundo por portas de entrada (quem aciona) e de saída (o que ele precisa), às quais se ligam adaptadores. É da mesma família da clean architecture. No laboratório, os mesmos cenários passaram em 4 variantes, incluindo o hexagonal com repositório em memória e com repositório em arquivo JSON, e a troca alterou 0 arquivos de domínio e aplicação, com 0 violações de dependência. O custo e o risco estão no projeto das portas (vazamento de detalhes, semântica de concorrência); banco real, framework web e testes de contrato dos adaptadores não foram executados.`,
  refs: [REF.hexagonal, REF.cleanArch, REF.nodeTest],
  cards: [
    { q: 'Qual a diferença entre porta e adaptador?', a: 'A porta é o contrato definido pelo núcleo; o adaptador é a implementação ou tradução de uma tecnologia para essa porta.' },
    { q: 'O que são portas de entrada e de saída?', a: 'Entrada (driving) é por onde atores acionam a aplicação; saída (driven) é o que o núcleo usa do mundo, como repositório e notificador.' },
    { q: 'O que o laboratório provou ao trocar o repositório?', a: 'Os mesmos cenários passaram com memória e arquivo JSON, alterando 0 arquivos de domínio e aplicação.' },
    { q: 'Qual é o principal risco de uma porta mal desenhada?', a: 'Vazar detalhes da tecnologia, de modo que a troca do adaptador deixe de ser trivial.' }
  ]
},
{
  id: 'sty-05', moduleId: 'm3', order: 5, minutes: 90, tags: ['DDD tático', 'entidade', 'objeto de valor', 'agregado', 'invariantes', 'eventos de domínio', 'repositório'],
  title: 'DDD tático: objetos de valor, entidades e agregados que protegem as regras do negócio',
  objectives: ['Distinguir entidade, objeto de valor, agregado, repositório, serviço de domínio e evento de domínio', 'Implementar um objeto de valor imutável e um agregado que protege invariantes e emite eventos', 'Aplicar as regras de projeto de agregados (pequenos, referência por identidade, uma transação)', 'Testar o domínio sem infraestrutura'],
  intro: R`**O DDD tático é o conjunto de padrões de modelagem do código de domínio**: **como representar conceitos do negócio de forma que as regras fiquem no lugar certo e não possam ser violadas por engano.** **Aqui você implementa e testa um §Dinheiro§ (objeto de valor) e um §Pedido§ (agregado) com invariantes e eventos.** **Os testes rodam em milissegundos, sem banco nem framework.**`,
  theory: R`### Os blocos
| Bloco | Característica | No laboratório |
|---|---|---|
| **Objeto de valor** | **definido pelos valores, sem identidade, imutável, comparado por valor** | §Dinheiro§ |
| **Entidade** | **identidade contínua; o estado muda ao longo do tempo** | §Pedido§ (por §id§) |
| **Agregado** | **grupo de objetos tratado como unidade de consistência, com uma raiz** | §Pedido§ + itens |
| **Repositório** | **abstração de coleção para obter/guardar agregados** | porta §repositorio§ |
| **Serviço de domínio** | **regra que não pertence a uma entidade** | (**ex.: cálculo envolvendo vários agregados**) |
| **Evento de domínio** | **fato relevante que aconteceu** | §PedidoCriado§, §PedidoPago§ |
| **Fábrica** | **encapsula a criação complexa** | §Pedido.restaurar§ |

### Objeto de valor: Dinheiro (medido)
**Dinheiro em centavos inteiros, imutável (§Object.freeze§), sem valores negativos ou fracionários:**
§§§
class Dinheiro {
  #c; constructor(centavos) { if (!Number.isInteger(centavos) || centavos < 0) throw new Error('valor inválido'); this.#c = centavos; Object.freeze(this); }
  somar(o) { return new Dinheiro(this.#c + o.centavos); }
  menos(o) { return new Dinheiro(this.#c - o.centavos); }   // subtrair além do saldo lança "valor inválido"
  igual(o) { return this.#c === o.centavos; }
}
§§§
**Testes (passam):** **500 + 250 = 750; §new Dinheiro(-1)§ e §new Dinheiro(10.5)§ lançam; §100 − 200§ lança; igualdade por valor; tentativa de alterar uma instância falha (**imutabilidade**).** **Benefício:** **a regra "dinheiro é inteiro e não negativo" vive em UM lugar e vale em todo o sistema** (**elimina o erro de ponto flutuante da aula de secure coding**).

### Agregado: Pedido (medido)
**O agregado é uma fronteira de consistência: tudo o que precisa ser verdade ao mesmo tempo é verificado dentro dele**, **e o mundo externo só conversa com a raiz.** **Invariantes do §Pedido§ testadas:**
1. **pedido vazio não pode ser confirmado** (§"pedido vazio"§);
2. **quantidade por item entre 1 e 10** (§"quantidade inválida"§);
3. **depois de pago não pode ser alterado** (§"pedido não pode ser alterado"§) **e não pode ser pago de novo** (§"pedido já pago"§);
4. **total = bruto − desconto**, **com desconto de 10% só se o bruto for ≥ R$ 100,00** (**exemplo medido: 2 × R$ 50,00 = 10.000 bruto, 1.000 de desconto, 9.000 total**).
**Eventos coletados e esvaziados:** §puxarEventos()§ **devolveu §['PedidoCriado','PedidoPago']§ na ordem, e uma segunda chamada devolveu §[]§.** **Os casos de uso publicam os eventos** (**aula do curso de eventos**) **depois de salvar.**

### Regras de projeto de agregados
1. **Proteja invariantes de negócio dentro do agregado** (**não em serviços que alteram os dados "por fora"**).
2. **Projete agregados pequenos**: **só o que precisa ser consistente na mesma transação**; **agregados grandes causam contenção e lentidão.**
3. **Referencie outros agregados por identidade** (§clienteId§, não o objeto cliente).
4. **Uma transação modifica um agregado**; **a consistência entre agregados é eventual** (**por eventos**).
5. **Acesse o agregado só pela raiz** (**os itens não são expostos para alteração direta; §itens§ devolve cópias**).
6. **Repositório por agregado** (**obter e salvar o agregado inteiro**).
7. **Os métodos têm linguagem do negócio** (§pagar()§, §adicionar()§), **não §setStatus()§** (**a linguagem ubíqua, aula 6**).

### Entidade x objeto de valor: como decidir
**Pergunte: "dois objetos com os mesmos valores são o mesmo?"** **Duas notas de R$ 50 são intercambiáveis (valor); dois clientes com o mesmo nome não são a mesma pessoa (entidade).** **O mesmo conceito pode ser valor em um contexto e entidade em outro** (**um endereço pode ser valor no pedido e entidade no cadastro de imóveis**). **Prefira valores: são mais simples, seguros e testáveis.**

### Domínio anêmico x rico (retomando a aula 1)
**No estilo anêmico, as regras vivem nos serviços e as entidades são sacos de dados.** **No rico, as entidades expõem comportamento e escondem o estado** (**campos privados §#§ no laboratório**). **O domínio rico vale quando há regras; para CRUD, é custo desnecessário.**

### Erros comuns
- **Getters e setters para tudo** (**o estado vira público**).
- **Agregados enormes** (**"o cliente" com todos os pedidos dentro**).
- **Objetos de valor mutáveis.**
- **Persistir diretamente o modelo de domínio em tabelas e deixar o ORM ditar o modelo.**
- **Eventos sem significado de negócio** (§PedidoAtualizado§ **genérico**).
- **Lógica de validação duplicada na UI e no serviço, mas não no domínio.**

### Executado e não executado
**Executado:** **Dinheiro e Pedido com invariantes e eventos, testes (§ddd.test.mjs§: 3 testes passam).** **Não executado:** **persistência com concorrência otimista, publicação real dos eventos, serviços de domínio, event sourcing (curso seguinte).**`,
  concepts: [
    { term: 'Objeto de valor', def: 'Objeto definido por seus atributos, imutável e comparado por valor, sem identidade própria.' },
    { term: 'Entidade', def: 'Objeto com identidade que persiste enquanto seus atributos mudam.' },
    { term: 'Agregado', def: 'Conjunto de objetos tratado como uma unidade de consistência, acessado por uma raiz.' },
    { term: 'Raiz do agregado', def: 'Entidade pela qual todo acesso externo ao agregado deve passar.' },
    { term: 'Invariante', def: 'Regra de negócio que deve ser sempre verdadeira para um agregado em qualquer estado visível.' },
    { term: 'Evento de domínio', def: 'Registro de um fato relevante ocorrido no domínio, nomeado no passado.' },
    { term: 'Repositório', def: 'Abstração que fornece acesso a agregados como se fossem uma coleção.' },
    { term: 'Linguagem ubíqua', def: 'Vocabulário compartilhado por negócio e desenvolvimento, refletido no código.' }
  ],
  examples: R`**Analogia:** **um objeto de valor é uma cédula de R$ 50: vale pelo que representa, qualquer outra igual serve, e ela não muda** (**você troca, não altera**). **Uma entidade é uma pessoa: continua sendo ela mesma ao mudar de endereço.** **O agregado é uma ficha de pedido num balcão: só o atendente (a raiz) altera a ficha; depois de "pago", ele carimba e ninguém mais rasura.**

**Exemplo concreto (medido):** **dois itens de R$ 50,00 deram bruto 10.000, desconto 1.000 e total 9.000; tentar adicionar item depois de pago lançou "pedido não pode ser alterado"; e os eventos saíram na ordem PedidoCriado → PedidoPago.**`,
  code: [
    { title: 'Agregado Pedido com invariantes e eventos (dominio/Pedido.mjs, trecho)', lang: 'javascript', code: R`export class Pedido {
  #itens = []; #status = 'pendente'; #eventos = [];
  adicionar(sku, qtd, preco) {
    if (this.#status !== 'pendente') throw new Error('pedido não pode ser alterado');
    if (!(qtd >= 1 && qtd <= 10)) throw new Error('quantidade inválida');
    this.#itens.push({ sku, qtd, subtotal: preco.vezes(qtd) });
  }
  get total() { return this.bruto.menos(this.desconto); }
  confirmarCriacao() { if (!this.#itens.length) throw new Error('pedido vazio'); this.#eventos.push({ tipo: 'PedidoCriado', pedidoId: this.id, total: this.total.centavos }); }
  pagar() { if (this.#status === 'pago') throw new Error('pedido já pago'); this.#status = 'pago'; this.#eventos.push({ tipo: 'PedidoPago', pedidoId: this.id }); }
  puxarEventos() { const e = this.#eventos; this.#eventos = []; return e; }
}`, notes: [{ l: 2, t: 'Estado privado: só o comportamento é público.' }, { l: 4, t: 'Invariante: não altera depois de pago.' }, { l: 12, t: 'Eventos são coletados e entregues uma vez.' }] },
    { title: 'Teste das invariantes (ddd.test.mjs, trecho)', lang: 'javascript', code: R`const p = new Pedido({ id: 1, clienteId: 1, descontoPercentual: 0.1 });
assert.throws(() => p.confirmarCriacao(), /vazio/);
p.adicionar('LIV-1', 2, new Dinheiro(5000)); p.confirmarCriacao();
assert.equal(p.total.centavos, 9000);                       // 10000 - 1000 de desconto
p.pagar();
assert.throws(() => p.adicionar('LIV-2', 1, new Dinheiro(7000)), /não pode ser alterado/);
assert.deepEqual(p.puxarEventos().map((e) => e.tipo), ['PedidoCriado', 'PedidoPago']);`, notes: [{ l: 4, t: 'Valores medidos no laboratório.' }, { l: 7, t: 'Sem banco, sem framework: o teste roda em milissegundos.' }] }
  ],
  bestPractices: ['Prefira objetos de valor imutáveis para conceitos como dinheiro, e-mail e intervalo.', 'Proteja as invariantes dentro do agregado e exponha comportamento, não setters.', 'Mantenha agregados pequenos e referencie outros por identidade.', 'Use uma transação por agregado e consistência eventual entre agregados, com eventos.', 'Nomeie métodos e eventos na linguagem do negócio (pagar, PedidoPago).', 'Teste o domínio sem infraestrutura.', 'Use domínio rico só onde houver regras que mereçam proteção.'],
  mistakes: ['Entidades anêmicas com setters públicos.', 'Agregados gigantes que bloqueiam concorrência.', 'Objetos de valor mutáveis.', 'Referências de objeto entre agregados em vez de identidades.', 'Regras duplicadas fora do domínio.', 'Eventos genéricos sem significado de negócio.', 'Modelar o domínio a partir das tabelas.'],
  market: R`**DDD tático** **é cobrado em vagas de backend sênior e arquitetura**; **saber diferenciar valor, entidade e agregado e justificar fronteiras de consistência** **é pergunta frequente.**`,
  summary: R`O DDD tático modela o domínio com objetos de valor (imutáveis, por valor), entidades (por identidade), agregados (fronteira de consistência com raiz), repositórios, serviços de domínio e eventos de domínio. No laboratório, Dinheiro (centavos inteiros, imutável, sem negativos) e Pedido (invariantes: não vazio, quantidade 1 a 10, imutável depois de pago, sem pagamento duplo; total 9.000 a partir de bruto 10.000 e desconto 1.000) foram testados sem infraestrutura, com eventos PedidoCriado e PedidoPago na ordem. Regras: agregados pequenos, referência por identidade, uma transação por agregado. Persistência com concorrência otimista, publicação real de eventos e serviços de domínio não foram executados.`,
  refs: [REF.dddReference, REF.fowlerValueObject, REF.fowlerAggregate, REF.fowlerDdd, REF.fowlerAnemic],
  cards: [
    { q: 'Quando usar objeto de valor em vez de entidade?', a: 'Quando dois objetos com os mesmos valores são intercambiáveis e não precisam de identidade; prefira valores por serem simples e imutáveis.' },
    { q: 'O que é um agregado?', a: 'Um grupo de objetos tratado como unidade de consistência, acessado só pela raiz, que protege as invariantes.' },
    { q: 'Por que referenciar outros agregados por identidade?', a: 'Mantém os agregados pequenos e permite consistência eventual entre eles, evitando transações e contenção grandes.' },
    { q: 'Por que testar o domínio sem infraestrutura?', a: 'As regras ficam rápidas de testar e independentes de banco e framework (no laboratório, em milissegundos).' }
  ]
},
{
  id: 'sty-06', moduleId: 'm3', order: 6, minutes: 85, tags: ['DDD estratégico', 'contexto delimitado', 'linguagem ubíqua', 'mapa de contextos', 'subdomínios', 'anticorruption layer', 'event storming'],
  title: 'DDD estratégico: contextos delimitados, linguagem ubíqua e mapas de contexto, com uma camada anticorrupção testada',
  objectives: ['Explicar contexto delimitado, linguagem ubíqua e subdomínios (núcleo, apoio, genérico)', 'Desenhar um mapa de contextos com padrões de relacionamento (customer-supplier, published language, ACL, conformist, shared kernel)', 'Implementar e testar uma camada anticorrupção sobre um modelo legado', 'Usar os contextos como fronteiras de módulos e serviços'],
  intro: R`**O DDD estratégico trata do grande desenho**: **onde passam as fronteiras do sistema e como os pedaços conversam.** **A ideia central: não existe um único modelo "correto" para a empresa toda; cada contexto tem o seu, com sua linguagem.** **"Cliente" para Vendas não é "cliente" para Faturamento.** **Aqui você lê um mapa de contextos e testa uma camada anticorrupção que traduz o formato de um fornecedor legado.**`,
  theory: R`### Contexto delimitado (*Bounded Context*)
**Um contexto delimitado é a fronteira dentro da qual um modelo e sua linguagem são consistentes.** **Fora dela, os mesmos termos podem significar outra coisa.** **Exemplo: em Vendas, "produto" é o que se anuncia, com preço e descrição; em Estoque, é uma unidade armazenada, com localização e lote; em Faturamento, é um item com NCM e impostos.** **Tentar um modelo único de "Produto" cria uma classe gigante e conflitos entre equipes.** **Cada contexto tem seu modelo, seu código e (idealmente) seus dados.**
**Linguagem ubíqua:** **vocabulário usado por especialistas e desenvolvedores em conversas, documentos e código dentro de UM contexto.** **Se o especialista diz "pagar um pedido" e o código diz §setStatus('PAID')§, há tradução e perda de informação.** **No laboratório o código usa §pedido.pagar()§ e eventos §PedidoPago§.**

### Subdomínios: onde investir
- **Núcleo (*core*):** **o que diferencia a empresa e dá vantagem competitiva**: **invista seus melhores engenheiros e o domínio rico** (**ex.: motor de precificação**).
- **Apoio (*supporting*):** **necessário, específico do negócio, mas não diferencial**: **desenvolvimento simples ou sob medida.**
- **Genérico (*generic*):** **problemas resolvidos por todos** (**autenticação, pagamentos, e-mail, notas fiscais**): **compre ou use código aberto.**
**Consequência:** **a arquitetura certa não é a mesma em todo lugar**: **clean/hexagonal e DDD tático no núcleo; camadas simples ou CRUD no apoio; produtos prontos no genérico.**

### Mapa de contextos
**O mapa de contextos descreve as relações entre contextos** (**equipes, dependências, tradução**). **Padrões de relacionamento:**
| Padrão | Ideia |
|---|---|
| **Parceria** (*Partnership*) | **duas equipes têm sucesso ou falham juntas e coordenam mudanças** |
| **Núcleo compartilhado** (*Shared Kernel*) | **partilham um subconjunto do modelo, com acordo e testes conjuntos** |
| **Cliente-fornecedor** (*Customer-Supplier*) | **o fornecedor (upstream) atende às necessidades do cliente (downstream), que negocia o contrato** |
| **Conformista** (*Conformist*) | **o downstream adota o modelo do upstream sem poder influenciá-lo** |
| **Camada anticorrupção** (*Anticorruption Layer*) | **o downstream isola seu modelo traduzindo o do upstream** |
| **Serviço de código aberto** (*Open Host Service*) | **o upstream oferece um protocolo bem definido para vários consumidores** |
| **Linguagem publicada** (*Published Language*) | **formato documentado e versionado para trocas (eventos, JSON/XML com esquema)** |
| **Caminhos separados** (*Separate Ways*) | **não integrar: o custo supera o benefício** |
**O mapa do laboratório** (§contextos.mjs§, dados): **Estoque → Vendas: *Customer-Supplier*; Vendas → Faturamento: *Published Language* (eventos §PedidoPago§ em formato versionado); Fornecedor (legado, externo) → Estoque: *Anticorruption Layer*.** **O teste confirma que a relação ACL consta no mapa.**

### Camada anticorrupção em prática (medido)
**O fornecedor legado manda §{ cod_prod: "LIV001", vlr: "50,00", und: "UN" }§ (**nomes abreviados, preço em texto com vírgula, unidade em código**). **O modelo do Estoque quer §{ sku: "LIV-001", precoCentavos: 5000 }§.** **A ACL traduz e valida na fronteira:**
- **§"LIV001"/"50,00"/"UN"§ → §{ sku: "LIV-001", precoCentavos: 5000 }§;**
- **§"CAN07"/"1.234,56"§ → §{ sku: "CAN-07", precoCentavos: 123456 }§;**
- **valor §"abc"§ → erro "valor inválido do fornecedor"; unidade §"KG"§ → "unidade não suportada".**
**Benefício: o formato do legado não vaza para dentro do domínio; se o fornecedor mudar, só a ACL muda.** **Custo: código de tradução e testes** (**vale: o legado costuma ser a maior fonte de poluição do modelo**). **Em integrações reais, a ACL também trata erros, limites de taxa, versões e dados faltantes** (**não executado**).

### Descobrindo contextos
- **Event Storming:** **oficina colaborativa em que especialistas e devs mapeiam eventos de negócio em post-its; as mudanças de vocabulário e os grupos de eventos sugerem fronteiras.** **(Não executado: é atividade presencial.)**
- **Linguagem:** **onde o mesmo termo muda de significado há uma fronteira.**
- **Organização:** **equipes, processos e dados reais** (**lei de Conway**): **a arquitetura reflete a comunicação entre as pessoas.**
- **Capacidades de negócio** (**o que a empresa faz**), **não entidades de banco.**

### Contextos viram fronteiras técnicas
**Contexto → módulo no monólito modular** (**aula 2**) **→ eventualmente serviço** (**aula 7**). **A propriedade dos dados segue o contexto.** **Contextos pequenos demais criam coordenação excessiva; grandes demais, o modelo gigante de novo.** **Reavalie quando a linguagem evoluir.**

### Erros comuns
- **Um modelo "canônico" único para toda a empresa.**
- **Contextos por camada técnica** (**"contexto de banco de dados"**).
- **Integrar via banco compartilhado** (**acopla todos os modelos**).
- **Ignorar subdomínios e usar o mesmo investimento em tudo.**
- **ACL ausente: o modelo do legado contamina o domínio.**
- **Tratar DDD como só tático (padrões de código) e esquecer o estratégico.**

### Executado e não executado
**Executado:** **mapa de contextos como dados, ACL com 4 casos testados.** **Não executado:** **Event Storming, descoberta com especialistas, integrações reais com legados, versionamento de linguagem publicada.**`,
  concepts: [
    { term: 'Contexto delimitado', def: 'Fronteira dentro da qual um modelo de domínio e sua linguagem têm significado consistente.' },
    { term: 'Linguagem ubíqua', def: 'Vocabulário comum a especialistas e desenvolvedores, usado em conversas, documentos e código de um contexto.' },
    { term: 'Subdomínio núcleo', def: 'Parte do negócio que diferencia a empresa e recebe o maior investimento de modelagem.' },
    { term: 'Mapa de contextos', def: 'Diagrama ou descrição das relações e dos padrões de integração entre contextos delimitados.' },
    { term: 'Camada anticorrupção', def: 'Camada que traduz o modelo de outro sistema para o seu, protegendo o domínio de conceitos alheios.' },
    { term: 'Published Language', def: 'Formato de troca documentado e versionado entre contextos.' },
    { term: 'Event Storming', def: 'Oficina colaborativa de mapeamento de eventos de negócio usada para descobrir processos e fronteiras.' },
    { term: 'Lei de Conway', def: 'Observação de que sistemas refletem a estrutura de comunicação das organizações que os constroem.' }
  ],
  examples: R`**Analogia:** **um hospital com ambulatório, farmácia e faturamento**: **"paciente" é prontuário no ambulatório, receita na farmácia e convênio no faturamento.** **Cada setor tem seu sistema e seu vocabulário, trocando só o necessário em formulários combinados** (**linguagem publicada**). **O setor que recebe fichas do hospital parceiro tem um "tradutor" que as converte ao seu formato** (**camada anticorrupção**).

**Exemplo concreto (medido):** **a ACL converteu §"50,00"§ em 5000 centavos, §"1.234,56"§ em 123.456, recusou §"abc"§ e a unidade §"KG"§; e o mapa registra Fornecedor → Estoque como Anticorruption Layer.**`,
  code: [
    { title: 'Mapa de contextos como dados (contextos.mjs)', lang: 'javascript', code: R`export const MAPA_DE_CONTEXTOS = {
  contextos: ['Vendas', 'Estoque', 'Faturamento', 'Fornecedor (legado, externo)'],
  relacoes: [
    { de: 'Estoque', para: 'Vendas', padrao: 'Customer-Supplier', nota: 'Vendas negocia o contrato de reserva com Estoque' },
    { de: 'Vendas', para: 'Faturamento', padrao: 'Published Language', nota: 'eventos PedidoPago em formato publicado e versionado' },
    { de: 'Fornecedor (legado, externo)', para: 'Estoque', padrao: 'Anticorruption Layer', nota: 'traduz o legado para o modelo do Estoque' }
  ]
};`, notes: [{ l: 4, t: 'Dados são verificáveis por teste e geram diagramas.' }] },
    { title: 'Camada anticorrupção (contextos.mjs)', lang: 'javascript', code: R`export function traduzirFornecedor({ cod_prod, vlr, und }) {
  if (und !== 'UN') throw new Error('unidade não suportada');
  const m = /^([A-Z]{3})(\d{2,3})$/.exec(cod_prod); if (!m) throw new Error('código inválido do fornecedor');
  if (!/^\d{1,3}(\.\d{3})*,\d{2}$/.test(vlr)) throw new Error('valor inválido do fornecedor');
  return { sku: m[1] + '-' + m[2], precoCentavos: Number(vlr.replace(/\./g, '').replace(',', '')) };
}`, notes: [{ l: 1, t: 'Nomes e formatos do legado ficam confinados aqui.' }, { l: 4, t: 'Validação na fronteira: dado inválido não entra no domínio.' }] }
  ],
  bestPractices: ['Defina contextos pela linguagem e pelas capacidades de negócio, não por tabelas ou camadas.', 'Identifique subdomínios e concentre o domínio rico no núcleo; compre o genérico.', 'Mantenha um mapa de contextos atualizado com os padrões de relacionamento.', 'Use camada anticorrupção diante de legados e sistemas externos.', 'Use linguagem publicada e versionada nas integrações.', 'Dê a cada contexto seus dados e evite banco compartilhado.', 'Use Event Storming e conversas com especialistas para descobrir fronteiras.'],
  mistakes: ['Modelo único e canônico para a empresa.', 'Contextos por camada técnica.', 'Banco compartilhado como integração.', 'Sem ACL: o legado contamina o domínio.', 'Mesmo investimento em núcleo, apoio e genérico.', 'Contextos grandes demais ou pequenos demais.', 'Só aplicar padrões táticos e ignorar o estratégico.'],
  market: R`**DDD estratégico** **é o que arquitetos e líderes técnicos usam para decidir fronteiras de módulos e serviços**; **explicar contexto delimitado e ACL com exemplo** **é diferencial em entrevistas de arquitetura.**`,
  summary: R`O DDD estratégico divide o sistema em contextos delimitados, cada um com seu modelo e linguagem ubíqua, e classifica subdomínios em núcleo, apoio e genérico para direcionar o investimento. O mapa de contextos descreve padrões de relacionamento (parceria, núcleo compartilhado, cliente-fornecedor, conformista, anticorruption layer, open host, published language). No laboratório, a ACL traduziu o formato de um fornecedor legado ("50,00" para 5000 centavos; "1.234,56" para 123.456) e recusou valor e unidade inválidos. Contextos viram módulos e, quando justificado, serviços. Event Storming e integrações reais com legados não foram executados.`,
  refs: [REF.fowlerBoundedContext, REF.fowlerDdd, REF.dddReference, REF.acl, REF.fowlerConway],
  cards: [
    { q: 'O que é um contexto delimitado?', a: 'A fronteira dentro da qual um modelo e sua linguagem são consistentes; o mesmo termo pode significar outra coisa em outro contexto.' },
    { q: 'Para que serve a camada anticorrupção?', a: 'Para traduzir o modelo de um sistema externo ou legado ao do seu domínio, evitando que conceitos alheios o contaminem.' },
    { q: 'Como os subdomínios guiam o investimento?', a: 'Núcleo recebe domínio rico e os melhores engenheiros; apoio, soluções simples; genérico, produtos prontos.' },
    { q: 'Qual relacionamento do mapa do laboratório liga o legado ao Estoque?', a: 'Anticorruption Layer.' }
  ]
},
{
  id: 'sty-07', moduleId: 'm3', order: 7, minutes: 100, tags: ['monólito', 'microsserviços', 'latência', 'consistência', 'saga', 'Conway', 'strangler', 'monólito distribuído'],
  title: 'Monólito versus microsserviços: o custo medido da rede e da consistência, e quando dividir',
  objectives: ['Comparar monólito e microsserviços em implantação, escala, equipe, falhas e consistência', 'Interpretar a medição: latência de chamada local x HTTP e novas conexões', 'Demonstrar o problema de consistência entre serviços e o efeito de compensações idempotentes (saga)', 'Decidir com critérios (e evitar o monólito distribuído)'],
  intro: R`**"Monólito x microsserviços" é a pergunta de arquitetura mais mal formulada**: **não é moda, é troca de problemas.** **Microsserviços compram independência de equipes, de implantação e de escala, e cobram em rede, consistência, observabilidade e operação.** **Aqui você MEDE o preço: a mesma consulta de preço no mesmo processo e por HTTP, e 1.000 tentativas de reservar estoque e gravar um pedido quando o segundo passo falha em 10% dos casos.**`,
  theory: R`### O que são
- **Monólito:** **uma unidade implantável.** **Pode ser bem ou mal estruturado** (**camadas, modular**). **Chamadas entre partes são chamadas de função.**
- **Microsserviços** (**Fowler e Lewis**): **conjunto de serviços pequenos, cada um em seu processo, comunicando por mecanismos leves (HTTP, mensagens), organizados em torno de capacidades de negócio, implantáveis de forma independente, com dados e equipes próprios.**
**Eles não são sinônimo de "serviços pequenos"**: **a independência de implantação e de dados é o que define.**

### Medição 1 — o preço da chamada (loopback, uma máquina)
**Buscar o preço de um SKU:**
| Forma da chamada | Latência |
|---|---|
| **função no mesmo processo (monólito)** | **≈ 61 ns** (média em 20.000 chamadas; limite inferior, laço quente) |
| **HTTP, conexão reutilizada, outro processo** | **p50 124,8 µs · p95 232 µs · p99 375 µs** (**≈ 2.000×** o p50 do monólito) |
| **HTTP com nova conexão a cada chamada** | **p50 263 µs · p95 450 µs · p99 698 µs** |
**Leituras:** (1) **mesmo em loopback, a chamada remota custa milhares de vezes mais**; (2) **a cauda (p99) é ≈ 3× a mediana**; (3) **abrir conexões a cada chamada dobra a latência** (**use *keep-alive*/pools**); (4) **em rede real** (**datacenter, zonas, regiões**) **soma-se latência de rede (centenas de µs a dezenas de ms), serialização, *timeouts*, retentativas e filas.** **Em um fluxo que atravessa 6 serviços em série, os custos se acumulam e as caudas se multiplicam.** **O experimento não mediu redes reais.**

### Medição 2 — consistência entre serviços (1.000 tentativas, "gravar" falha em 10%: 102 falhas)
**Fluxo: reservar estoque → gravar pedido.**
| Variante | Reservas órfãs (sem pedido) |
|---|---|
| **A) transação local no monólito (desfaz a reserva na falha)** | **0** |
| **B) dois serviços, sem compensação** | **102** (**todas as falhas deixam reserva presa**) |
| **C) saga com 1 tentativa de compensação (liberar falha em 10%)** | **11** |
| **D) saga com até 5 tentativas e liberação idempotente** | **0** |
**O que isto ensina:**
1. **No monólito, a transação local resolve de graça** (**ACID**).
2. **Entre serviços não há transação distribuída barata**: **sem tratamento, cada falha deixa lixo** (**102 de 1.000**).
3. **A saga** (**sequência de transações locais com compensações**) **reduz o problema, mas compensações também falham** (**11 órfãs com uma tentativa**).
4. **Compensações precisam ser idempotentes e retentadas** (**liberar duas vezes não pode ter efeito duplo: no experimento, a liberação por id é idempotente**), **chegando a 0** **(com 5 tentativas e 10% de falha: a chance de falhar todas é 0,1⁵ = 0,001%).** **Em produção, soma-se persistência do estado da saga, *timeouts*, reconciliação periódica e monitoramento** (**não executado**: **o experimento não persistiu o estado da saga nem tratou falha do orquestrador**).
**Custo oculto: o design de cada fluxo precisa considerar falhas parciais**; **o que era um *commit* vira um protocolo.**

### Comparação ampla
| Aspecto | Monólito (modular) | Microsserviços |
|---|---|---|
| **Implantação** | **uma só; simples; tudo ou nada** | **independente; exige pipelines e automação** (**C6**) |
| **Escala** | **tudo junto** | **por serviço** |
| **Equipes** | **bom até um certo tamanho** | **autonomia por serviço (Conway)** |
| **Consistência** | **transações ACID** | **eventual; sagas** |
| **Falhas** | **uma falha pode derrubar tudo** | **isolamento possível; falhas parciais e em cascata** |
| **Depuração/observabilidade** | **um processo, pilha de chamadas** | **traces distribuídos, logs correlacionados, métricas (C6.6)** |
| **Tecnologia** | **uniforme** | **heterogênea (com custo)** |
| **Latência interna** | **ns** | **µs a ms (medido)** |
| **Dados** | **banco único (cuidado com acoplamento)** | **um por serviço; junções viram integração** |
| **Custo operacional** | **menor** | **maior (rede, descoberta, segurança, versões)** |

### Quando dividir (e quando não)
**Pré-requisitos** (**Fowler, *Microservice Prerequisites*): **implantação rápida e automatizada, provisionamento simples, monitoramento básico** (**sem isso, microsserviços viram dor**).
**Divida quando:** **equipes grandes se atrapalham; partes têm escala, disponibilidade, segurança ou ritmo de mudança diferentes; fronteiras estão estáveis** (**monólito modular com contextos claros**).
**Não divida quando:** **a equipe é pequena; o domínio ainda muda; as fronteiras são incertas; não há automação e observabilidade.** **A abordagem *MonolithFirst*: comece modular, extraia depois.**
**Migração gradual: *Strangler Fig*** (**um proxy desvia funcionalidades, uma de cada vez, do monólito para serviços novos, até o antigo encolher**).

### Monólito distribuído: o pior dos mundos
**Serviços que precisam ser implantados juntos, compartilham banco ou se chamam em cadeias síncronas**: **têm os custos de rede e de operação e nenhuma independência.** **Sinais:** **mudar um serviço exige mudar outros; "release trains"; banco compartilhado; ciclos entre serviços; testes de integração gigantes.** **Prevenção: fronteiras por contexto de negócio, dados próprios, contratos versionados, comunicação assíncrona onde fizer sentido.**

### Alternativas intermediárias
**Monólito modular** (**aula 2**), **"macroserviços" por contexto** (**poucos serviços grandes**), **funções/serverless para cargas específicas** (**C6.4**), **extrair apenas o que tem necessidade real** (**ex.: processamento pesado ou a parte que escala diferente**).

### Executado e não executado
**Executado:** **medição de latência local x HTTP (processo separado, loopback) e experimento de consistência com 4 variantes (1.000 tentativas, falhas injetadas determinísticas).** **Não executado:** **rede real, orquestrador de saga com estado persistente, tracing distribuído, descoberta de serviços, circuit breakers (curso de resiliência), mensageria.**`,
  concepts: [
    { term: 'Microsserviços', def: 'Estilo em que a aplicação é um conjunto de serviços pequenos, implantáveis de forma independente e com dados próprios, organizados por capacidades de negócio.' },
    { term: 'Monólito distribuído', def: 'Sistema dividido em serviços que continuam acoplados em implantação ou dados, com os custos de ambos os mundos.' },
    { term: 'Saga', def: 'Sequência de transações locais coordenadas por compensações para manter consistência entre serviços.' },
    { term: 'Compensação', def: 'Ação que desfaz o efeito de uma etapa já concluída de uma saga.' },
    { term: 'Consistência eventual', def: 'Garantia de que, sem novas atualizações, as réplicas ou serviços convergem para o mesmo estado.' },
    { term: 'Strangler Fig', def: 'Migração incremental em que funcionalidades são redirecionadas do sistema antigo para o novo até substituí-lo.' },
    { term: 'Falha parcial', def: 'Situação em que parte de uma operação distribuída conclui e outra falha.' },
    { term: 'Acoplamento de implantação', def: 'Dependência em que mudanças em um componente exigem implantar outros junto.' }
  ],
  examples: R`**Analogia:** **o monólito é uma cozinha única, onde o chef grita "salada!" e a resposta vem em um segundo.** **Os microsserviços são uma praça de alimentação**: **cada barraca é independente e pode abrir mais caixas, mas pedir "um combo" exige ir a três balcões, esperar em cada fila e, se a bebida acabar depois de pagar o lanche, alguém precisa devolver o dinheiro** (**compensar**).

**Exemplo concreto (medido):** **buscar um preço custou ≈ 61 ns no mesmo processo e p50 de 125 µs por HTTP (≈ 2.000×); e, em 1.000 reservas com 102 falhas no passo seguinte, a transação local deixou 0 órfãs, duas chamadas remotas sem compensação deixaram 102, a saga com uma tentativa deixou 11 e com cinco tentativas idempotentes deixou 0.**`,
  code: [
    { title: 'Medição de latência por HTTP com conexão reutilizada (medir.mjs, trecho)', lang: 'javascript', code: R`const keep = new http.Agent({ keepAlive: true, maxSockets: 1 });
const lat = [];
for (let i = 0; i < N; i++) {
  const a = performance.now();
  await get(39101, '/preco/' + skus[i % 3], keep);
  lat.push(performance.now() - a);
}
lat.sort((a, b) => a - b);
const p = (q) => lat[Math.min(lat.length - 1, Math.ceil(q * lat.length) - 1)];
console.log('p50', p(0.5), 'p95', p(0.95), 'p99', p(0.99));`, notes: [{ l: 1, t: 'Um agente com keep-alive evita abrir uma conexão por chamada.' }, { l: 8, t: 'Meça percentis, não médias.' }] },
    { title: 'Saga com compensação idempotente e retentativas (medir.mjs, trecho)', lang: 'javascript', code: R`for (let i = 0; i < T; i++) {
  const { id } = JSON.parse((await get(porta, '/reservar', agent)).corpo);   // etapa 1: reservar
  if (!falhas[i]) { pedidos++; continue; }                                    // etapa 2 deu certo
  for (let k = 0; k < 5; k++) {                                                // etapa 2 falhou: compensar
    const r = await get(porta, '/liberar?id=' + id, agent);                   // idempotente por id
    if (r.st === 200) break;
  }
}`, notes: [{ l: 4, t: 'Compensar até 5 vezes; liberar duas vezes não tem efeito duplo.' }] }
  ],
  bestPractices: ['Comece com um monólito modular e extraia serviços com motivos claros e fronteiras estáveis.', 'Garanta automação de implantação, observabilidade e provisionamento antes de distribuir.', 'Dê a cada serviço seus dados e contratos versionados e evite banco compartilhado.', 'Projete cada fluxo distribuído para falhas parciais: sagas com compensações idempotentes e retentativas.', 'Meça latência por percentis e use conexões persistentes.', 'Evite cadeias longas de chamadas síncronas; prefira eventos quando possível.', 'Use Strangler Fig para migrar gradualmente.'],
  mistakes: ['Adotar microsserviços por moda ou para "escalar" uma equipe de cinco pessoas.', 'Dividir por entidade de banco em vez de contexto de negócio.', 'Banco compartilhado entre serviços.', 'Ignorar falhas parciais e deixar reservas ou pagamentos presos.', 'Compensações não idempotentes.', 'Chamadas síncronas em cadeia sem timeouts e circuit breakers.', 'Começar pelos serviços sem pipeline de implantação e observabilidade.'],
  market: R`**A escolha entre monólito e microsserviços é pergunta obrigatória de arquitetura**; **quem responde com custos medidos e critérios** (**não com opinião**) **demonstra senioridade.**`,
  summary: R`Microsserviços compram independência de implantação, escala e equipe e cobram em rede, consistência e operação. Medido em loopback: uma busca de preço custou ≈ 61 ns no mesmo processo contra p50 de 125 µs por HTTP com conexão reutilizada (≈ 2.000x; p99 375 µs) e p50 de 263 µs com nova conexão. Em 1.000 tentativas de reservar estoque e gravar o pedido, com 102 falhas no segundo passo, a transação local deixou 0 reservas órfãs, duas chamadas remotas sem compensação deixaram 102, a saga com uma tentativa de compensação deixou 11 e a saga com até cinco tentativas idempotentes deixou 0. Divida com pré-requisitos, motivos e fronteiras estáveis e evite o monólito distribuído. Rede real, estado persistente da saga e tracing não foram executados.`,
  refs: [REF.fowlerMicroservices, REF.fowlerMonolithFirst, REF.fowlerMicroPrereq, REF.fowlerStrangler, REF.sagaPattern, REF.fowlerConway],
  cards: [
    { q: 'Quanto custou uma chamada HTTP em relação a uma chamada de função no laboratório?', a: 'Cerca de 2.000 vezes mais (p50 de 125 µs contra ≈ 61 ns), mesmo em loopback.' },
    { q: 'O que a saga resolveu e o que ainda exige?', a: 'Reduziu as reservas órfãs de 102 para 11 e para 0 com compensação idempotente e retentativas; ainda exige estado persistente, timeouts e reconciliação.' },
    { q: 'O que é monólito distribuído?', a: 'Serviços acoplados em implantação ou dados: têm os custos da distribuição sem a independência.' },
    { q: 'Quando evitar microsserviços?', a: 'Com equipe pequena, domínio instável, fronteiras incertas ou sem automação de implantação e observabilidade.' }
  ]
}
];
