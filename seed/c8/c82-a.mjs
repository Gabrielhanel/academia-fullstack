// C8.2 — Event-Driven, CQRS e Event Sourcing. Aulas 1 a 4.
const R = String.raw;

export const REF = {
  fowlerDomainEvent: { title: 'Martin Fowler — Domain Event', url: 'https://martinfowler.com/eaaDev/DomainEvent.html', kind: 'artigo' },
  fowlerEventDriven: { title: 'Martin Fowler — What do you mean by “Event-Driven”?', url: 'https://martinfowler.com/articles/201701-event-driven.html', kind: 'artigo' },
  fowlerCqrs: { title: 'Martin Fowler — CQRS', url: 'https://martinfowler.com/bliki/CQRS.html', kind: 'artigo' },
  fowlerEventSourcing: { title: 'Martin Fowler — Event Sourcing', url: 'https://martinfowler.com/eaaDev/EventSourcing.html', kind: 'artigo' },
  outbox: { title: 'microservices.io — Transactional outbox', url: 'https://microservices.io/patterns/data/transactional-outbox.html', kind: 'guia' },
  idempotentConsumer: { title: 'microservices.io — Idempotent Consumer', url: 'https://microservices.io/patterns/communication-style/idempotent-consumer.html', kind: 'guia' },
  msCqrs: { title: 'Microsoft Learn — CQRS pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs', kind: 'guia' },
  msEventSourcing: { title: 'Microsoft Learn — Event Sourcing pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing', kind: 'guia' },
  cloudEvents: { title: 'CloudEvents — especificação', url: 'https://github.com/cloudevents/spec', kind: 'norma' },
  nodeSqlite: { title: 'Node.js — SQLite (node:sqlite)', url: 'https://nodejs.org/api/sqlite.html', kind: 'doc' },
  sqliteTx: { title: 'SQLite — Transaction', url: 'https://www.sqlite.org/lang_transaction.html', kind: 'doc' },
  fowlerSagas: { title: 'microservices.io — Saga pattern', url: 'https://microservices.io/patterns/data/saga.html', kind: 'guia' }
};

export const lessonsA = [
{
  id: 'evt-01', moduleId: 'm1', order: 1, minutes: 75, tags: ['eventos de domínio', 'publicar/assinar', 'desacoplamento', 'eventos x comandos', 'versionamento', 'payload'],
  title: 'Eventos de domínio: registrar fatos relevantes e desacoplar quem produz de quem reage',
  objectives: ['Definir evento de domínio e distinguir evento, comando e mensagem', 'Projetar eventos (nome no passado, payload mínimo e suficiente, identificadores, versão)', 'Implementar um barramento em memória com isolamento de falhas e entender seus limites', 'Saber quando passar de eventos em memória para eventos duráveis'],
  intro: R`**Um evento de domínio é o registro de um fato relevante que já aconteceu no negócio**: **"Pedido pago", "Estoque esgotado".** **Ele muda a forma de pensar o código: em vez de o módulo de pedidos chamar notificações, faturamento e estoque, ele apenas anuncia o que aconteceu, e quem se interessa reage.** **Esta aula mostra como projetar bons eventos e implementa um barramento em memória, com os limites de cada abordagem.**`,
  theory: R`### Evento, comando e mensagem
| Conceito | Significado | Exemplo | Tempo verbal |
|---|---|---|---|
| **Evento** | **algo que JÁ aconteceu; não pode ser recusado** | §PedidoPago§ | **passado** |
| **Comando** | **um pedido para fazer algo; pode ser recusado** | §PagarPedido§ | **imperativo** |
| **Consulta** | **pergunta que não altera estado** | §ObterPedido§ | — |
| **Mensagem** | **o veículo (envelope) que carrega qualquer um dos anteriores** | JSON em uma fila | — |
**Quem emite um evento não sabe nem se importa com quem o consome.** **Um comando tem um destinatário específico; um evento tem zero ou mais assinantes.** **No laboratório da aula de DDD tático, o §Pedido§ emitiu §PedidoCriado§ e §PedidoPago§ (nessa ordem); o §notificador§ reagia a §PedidoPago§.**

### O barramento em memória (medido)
**Um barramento em memória é um mapa de tipo de evento para uma lista de funções.** **Testes do laboratório (2 testes, passam):**
- **três assinantes de §PedidoPago§ (notificação, faturamento que falha, estoque): o assinante que lançou erro NÃO impediu os outros; a falha foi registrada (2 falhas em 2 publicações);**
- **eventos sem assinantes são ignorados;** **a ordem de publicação é preservada;**
- **um assinante adicionado depois só recebe eventos posteriores** (**sem histórico**).
§§§
publicar(evento) { for (const fn of assinantes.get(evento.tipo) || []) { try { fn(evento); } catch (e) { falhas.push({ tipo: evento.tipo, erro: e.message }); } } }
§§§
**Pontos de atenção:** **(1) a execução é síncrona: um assinante lento atrasa o produtor; (2) se o processo cair, os eventos em memória somem; (3) não há reentrega nem histórico; (4) uma falha ocorre depois do fato: o produtor já concluiu a sua parte.** **Isso serve a reações locais, rápidas e que toleram perda** (**atualizar cache, registrar métrica**) **e a desacoplar módulos de um monólito** (**C8.1, aula 2**). **Para efeitos que não podem se perder (notificar o cliente, faturar), é preciso durabilidade (próxima aula).**

### Projetando um evento
1. **Nome no passado e no vocabulário do negócio** (§PedidoPago§, não §PedidoAtualizado§ nem §OrderStatusChanged§).
2. **Imutável**: **eventos são fatos; para corrigir, publique outro evento** (§PagamentoEstornado§).
3. **Identificadores:** **id do evento (único, para deduplicar), id do agregado (§pedidoId§), momento de ocorrência (§ocorridoEm§), versão do esquema (§versao§) e, quando útil, id de correlação e de causa.**
4. **Payload:** **só o necessário**:
   - **evento de notificação (*thin*):** **só o id e o tipo; o consumidor consulta os detalhes** (**payload pequeno; acoplamento por consulta e carga no produtor; os dados podem ter mudado quando o consumidor consulta**);
   - **evento com estado transferido (*fat*, *event-carried state transfer*):** **leva os dados necessários** (**consumidores independentes; payload maior; risco de vazar dados sensíveis, C7.4**).
5. **Compatibilidade:** **adicionar campos opcionais é seguro; remover ou mudar o significado exige nova versão** (**aula 4, upcasting**).
6. **Formato padrão:** **a especificação CloudEvents define atributos comuns (§id§, §source§, §type§, §time§, §specversion§, §data§)**; **útil entre sistemas.**

### Eventos internos x eventos de integração
- **Evento de domínio (interno ao contexto):** **expressa o modelo do domínio e pode mudar com ele.**
- **Evento de integração (publicado para outros contextos):** **contrato estável e versionado** (***Published Language***, **C8.1 aula 6**); **costuma ser derivado do evento de domínio, com tradução.** **Não exponha a estrutura interna do agregado como contrato.**

### Coreografia x orquestração (introdução)
**Coreografia:** **cada serviço reage a eventos e produz novos; não há coordenador** (**simples, desacoplado; o fluxo completo é difícil de enxergar**). **Orquestração:** **um orquestrador envia comandos e acompanha o estado do processo** (**o fluxo está explícito; o orquestrador pode virar ponto central**). **Detalhado na aula 2.**

### Armadilhas
- **Eventos como "chamadas de função disfarçadas"** (**o produtor espera um efeito específico**): **isso é um comando.**
- **Eventos genéricos** (§EntidadeAlterada§) **sem significado de negócio.**
- **Payload com o objeto de domínio inteiro, expondo o modelo interno.**
- **Depender da ordem entre eventos de agregados diferentes** (**só há ordem dentro de um fluxo/partição**).
- **Efeitos colaterais dentro do assinante que não toleram reexecução** (**aula 2: idempotência**).
- **"Evento" só para fazer log** (**ou não pensar em quem consome**).

### Executado e não executado
**Executado:** **barramento em memória com 3 assinantes e isolamento de falhas (2 testes).** **Não executado:** **eventos entre processos, esquemas versionados em registro, CloudEvents na prática, ordenação e entrega duráveis (curso de brokers).**`,
  concepts: [
    { term: 'Evento de domínio', def: 'Registro imutável de um fato relevante do negócio que já aconteceu, nomeado no passado.' },
    { term: 'Comando', def: 'Pedido para executar uma ação, dirigido a um destinatário e passível de recusa.' },
    { term: 'Event-carried state transfer', def: 'Estilo de evento que carrega os dados necessários aos consumidores, evitando consultas ao produtor.' },
    { term: 'Evento de integração', def: 'Evento publicado para outros contextos, com contrato estável e versionado.' },
    { term: 'Barramento de eventos', def: 'Mecanismo que entrega eventos publicados aos assinantes interessados.' },
    { term: 'Coreografia', def: 'Coordenação em que cada participante reage a eventos sem um coordenador central.' },
    { term: 'Orquestração', def: 'Coordenação em que um componente central dirige os passos de um processo.' },
    { term: 'CloudEvents', def: 'Especificação de atributos comuns para descrever eventos entre sistemas.' }
  ],
  examples: R`**Analogia:** **o evento é o aviso no mural do prédio: "a obra do 3º andar terminou".** **Quem quiser reage** (**o zelador limpa, o síndico confere, a portaria libera o acesso**); **quem avisou não sabe quem leu, e o aviso não se apaga.** **O comando é o recado entregue em mãos: "zelador, limpe o 3º andar"**, **dirigido a alguém, que pode responder que não pode.**

**Exemplo concreto (medido):** **o barramento em memória entregou §PedidoPago§ a 3 assinantes, registrou 2 falhas do assinante quebrado em 2 publicações sem afetar os outros dois, preservou a ordem e não entregou nada a um assinante adicionado depois.**`,
  code: [
    { title: 'Barramento de eventos em memória com isolamento de falhas (barramento.mjs)', lang: 'javascript', code: R`export function criarBarramento() {
  const assinantes = new Map(); const falhas = [];
  return {
    assinar(tipo, fn) { (assinantes.get(tipo) || assinantes.set(tipo, []).get(tipo)).push(fn); },
    publicar(evento) {
      for (const fn of assinantes.get(evento.tipo) || []) {
        try { fn(evento); } catch (e) { falhas.push({ tipo: evento.tipo, erro: e.message }); }
      }
    },
    falhas: () => falhas.slice()
  };
}`, notes: [{ l: 6, t: 'Cada assinante é isolado: um erro não impede os demais.' }, { l: 10, t: 'Em memória: se o processo cair, nada é reentregue.' }] },
    { title: 'Envelope de evento (exemplo de campos)', lang: 'json', code: R`{
  "id": "5b0f6c3e-9c1a-4d0e-8f1b-0a1c2d3e4f50",
  "tipo": "PedidoPago",
  "versao": 1,
  "ocorridoEm": "2026-11-26T12:00:00Z",
  "correlacaoId": "req-81f3",
  "dados": { "pedidoId": 42, "total": 10800, "clienteId": 1 }
}`, notes: [{ l: 2, t: 'id único permite deduplicar no consumidor.' }, { l: 4, t: 'versao do esquema permite evoluir o contrato.' }] }
  ],
  bestPractices: ['Nomeie eventos no passado e na linguagem do negócio e trate-os como imutáveis.', 'Inclua id do evento, id do agregado, momento, versão e correlação.', 'Escolha entre evento mínimo e evento com estado conforme o acoplamento aceitável e a sensibilidade dos dados.', 'Separe eventos de domínio internos de eventos de integração com contrato versionado.', 'Isole falhas de assinantes e não deixe um assinante lento bloquear o produtor.', 'Use eventos em memória só para reações locais e tolerantes a perda.', 'Documente o catálogo de eventos e seus consumidores.'],
  mistakes: ['Usar eventos como chamadas disfarçadas esperando uma resposta.', 'Eventos genéricos sem significado de negócio.', 'Expor o objeto de domínio inteiro como contrato.', 'Assumir ordem entre eventos de fluxos diferentes.', 'Assinantes que não toleram reexecução.', 'Perder eventos críticos por mantê-los só em memória.', 'Mudar o significado de um campo sem versionar o evento.'],
  market: R`**Eventos de domínio** **são a base de arquiteturas desacopladas e de DDD**; **distinguir evento, comando e mensagem e justificar o formato do evento** **é pergunta frequente em entrevistas.**`,
  summary: R`Um evento de domínio registra um fato relevante já ocorrido, nomeado no passado e imutável; difere do comando (pedido a um destinatário, recusável) e da mensagem (o envelope). Bons eventos têm id, agregado, momento, versão, correlação e payload adequado (mínimo ou com estado). O barramento em memória do laboratório entregou PedidoPago a 3 assinantes, isolou a falha de um (2 falhas registradas) e preservou a ordem, mas não oferece durabilidade, reentrega nem histórico. Eventos internos diferem dos de integração, que precisam de contrato versionado. Eventos entre processos e registros de esquema não foram executados.`,
  refs: [REF.fowlerDomainEvent, REF.fowlerEventDriven, REF.cloudEvents, REF.nodeSqlite],
  cards: [
    { q: 'Qual a diferença entre evento e comando?', a: 'O evento é um fato já ocorrido, sem destinatário específico e não recusável; o comando pede uma ação a um destinatário, que pode recusá-la.' },
    { q: 'Quando usar eventos apenas em memória?', a: 'Para reações locais, rápidas e que toleram perda, ou para desacoplar módulos de um monólito; efeitos críticos exigem durabilidade.' },
    { q: 'O que é event-carried state transfer?', a: 'Eventos que levam os dados necessários, para que os consumidores não precisem consultar o produtor; custa payload maior e risco de expor dados sensíveis.' },
    { q: 'Por que versionar eventos?', a: 'Para evoluir o contrato sem quebrar consumidores: campos opcionais são seguros; mudar significados exige nova versão.' }
  ]
},
{
  id: 'evt-02', moduleId: 'm1', order: 2, minutes: 90, tags: ['arquitetura orientada a eventos', 'outbox', 'escrita dupla', 'pelo menos uma vez', 'inbox', 'idempotência', 'coreografia', 'orquestração'],
  title: 'Arquitetura orientada a eventos: o problema da escrita dupla, o outbox transacional e consumidores idempotentes',
  objectives: ['Explicar a escrita dupla e demonstrar seus dois modos de falha (evento perdido e evento fantasma)', 'Implementar o padrão outbox e entender a entrega pelo menos uma vez', 'Tornar consumidores idempotentes com uma caixa de entrada (inbox)', 'Comparar coreografia e orquestração e os padrões de evento (notificação, estado, sourcing)'],
  intro: R`**Em um sistema orientado a eventos, o passo mais traiçoeiro é banal: gravar no banco E publicar o evento.** **São dois sistemas e não há transação que cubra os dois.** **Qualquer falha entre eles gera inconsistência.** **Aqui você MEDE o problema (2.000 pedidos com falhas injetadas), implementa a solução padrão (outbox) e mede o efeito colateral dela (duplicatas) e a cura (consumidores idempotentes).**`,
  theory: R`### Arquitetura orientada a eventos (EDA)
**Componentes reagem a eventos em vez de chamarem uns aos outros.** **Fowler distingue quatro padrões frequentemente confundidos sob o nome "event-driven":**
1. **Notificação de evento:** **avisa que algo ocorreu; o consumidor consulta o que precisar.**
2. **Transferência de estado por evento:** **o evento carrega os dados** (**evt-01**).
3. **Event sourcing:** **o log de eventos é a fonte da verdade** (**aula 4**).
4. **CQRS:** **modelos separados de escrita e de leitura** (**aula 3**).
**Benefícios:** **desacoplamento temporal e de conhecimento, extensibilidade (novos consumidores sem mudar o produtor), absorção de picos (com broker), auditoria.** **Custos:** **consistência eventual, depuração mais difícil (fluxos implícitos), duplicatas, ordenação, esquemas e operação de infraestrutura.**

### O problema: escrita dupla (medido)
**Fluxo: salvar o pedido no banco e publicar §PedidoCriado§. Falha com 10% de chance em um ponto do meio (2.000 pedidos):**
| Estratégia | Resultado |
|---|---|
| **A) *commit* e depois publicar** | **2.000 pedidos salvos; 1.781 eventos → 219 eventos PERDIDOS** |
| **B) publicar e depois *commit*** | **1.792 pedidos salvos; 2.000 eventos → 208 eventos FANTASMA (sem pedido)** |
**Nenhuma ordem resolve**: **ou se perde um fato real, ou se anuncia algo que não aconteceu.** **Transações distribuídas (2PC) entre banco e broker são raras e frágeis.** **A saída é transformar a "escrita dupla" em uma escrita só.**

### Outbox transacional (medido)
**Grave o evento em uma tabela §outbox§ NA MESMA TRANSAÇÃO que a mudança de estado; um processo separado (*relay*, ou CDC) lê a outbox e publica no broker.**
§§§
BEGIN;
  INSERT INTO pedidos(id, total) VALUES (?, ?);
  INSERT INTO outbox(pedido_id) VALUES (?);      -- o evento é gravado junto
COMMIT;                                           -- ou os dois, ou nenhum
-- relay: SELECT ... WHERE enviado = 0; publicar; UPDATE outbox SET enviado = 1
§§§
**Medido (2.000 pedidos, falha no meio da transação em 10%):** **1.815 pedidos salvos e 1.815 linhas na outbox: inconsistência = 0** (**o *rollback* desfaz os dois**).
**O efeito colateral: entrega pelo menos uma vez.** **O relay publica e depois marca como enviado; se cair (ou falhar ao marcar), reenvia.** **Medido (falha ao marcar em 10%):** **2.027 mensagens entregues para 1.815 eventos; 196 eventos foram entregues mais de uma vez; 3 ciclos de relay.**
**Garantias de entrega** (**qualquer sistema de mensagens distribuído**): **no máximo uma vez** (**pode perder**), **pelo menos uma vez** (**pode duplicar**) **e "exatamente uma vez"**, **que na prática é *pelo-menos-uma-vez + consumidor idempotente* (processamento efetivamente único).**

### Consumidor idempotente (medido)
**Uma caixa de entrada (*inbox*) guarda os ids dos eventos já processados; antes de aplicar o efeito, o consumidor verifica.** **Idealmente, grava o id e o efeito na MESMA transação** (**ou o efeito é naturalmente idempotente: "definir o status como pago", "inserir se não existe"**).
**Medido:** **o consumidor sem idempotência aplicou 2.027 efeitos (212 duplicados); com inbox aplicou 1.815 (= os pedidos): 0 duplicados.**
**Detalhes importantes:** **a chave de idempotência vem do produtor (id do evento), não do consumidor; guarde-a pelo tempo da janela possível de reentrega; efeitos externos (e-mail, cobrança) exigem as chaves de idempotência dos provedores** (**C8.3**).

### Ordem e particionamento (conceito)
**Mensagens podem chegar fora de ordem ou em paralelo.** **Garanta ordem apenas onde importa** (**por agregado: mesma chave de partição no broker**) **e projete consumidores que toleram reordenação** (**números de versão, comparações "último vence"**). **Aprofundado no curso de brokers.**

### Coreografia x orquestração
| Aspecto | Coreografia | Orquestração |
|---|---|---|
| **Controle** | **distribuído: cada serviço reage** | **central: o orquestrador comanda** |
| **Visibilidade do fluxo** | **implícita; difícil de rastrear** | **explícita, em um lugar** |
| **Acoplamento** | **baixo** | **os participantes conhecem comandos do orquestrador** |
| **Evolução** | **adicionar reação sem tocar o resto** | **mudar o fluxo = mudar o orquestrador** |
| **Risco** | **fluxos emaranhados e ciclos de eventos** | **ponto central de lógica e de falha** |
**Sagas** (**C8.1 aula 7: 102 → 11 → 0 órfãs**) **podem ser coreografadas ou orquestradas.** **Regra prática: coreografia para fluxos curtos e estáveis; orquestração quando há muitos passos, compensações e necessidade de visibilidade.**

### Operar uma EDA
- **Observabilidade:** **correlacionar eventos por id de correlação; acompanhar atraso do consumidor (*lag*), tamanho da fila e da outbox** (**C6.6**).
- **Reprocessamento:** **saber reler eventos e reaplicar com segurança (idempotência).**
- **Mensagens venenosas e DLQ:** **curso de resiliência em mensageria.**
- **Esquemas:** **registro, compatibilidade e testes de contrato.**
- **Testes:** **cenários de falha (queda entre commit e publicação), reentrega e reordenação.**

### Executado e não executado
**Executado:** **escrita dupla (A e B), outbox, relay com reentrega e consumidor com e sem inbox, SQLite em memória com falhas injetadas.** **Não executado:** **broker real, CDC (Debezium), entrega entre processos e ordenação por partição, orquestrador de saga, registro de esquemas.**`,
  concepts: [
    { term: 'Escrita dupla', def: 'Alteração em dois sistemas (por exemplo banco e broker) sem transação que cubra ambos, sujeita a inconsistência.' },
    { term: 'Outbox transacional', def: 'Padrão em que o evento é gravado, na mesma transação do estado, em uma tabela lida depois por um relay que o publica.' },
    { term: 'Relay', def: 'Processo que lê a outbox e publica as mensagens no broker, marcando-as como enviadas.' },
    { term: 'Entrega pelo menos uma vez', def: 'Garantia em que cada mensagem chega uma ou mais vezes, podendo haver duplicatas.' },
    { term: 'Inbox', def: 'Registro dos ids de mensagens já processadas, usado para tornar o consumo idempotente.' },
    { term: 'CDC', def: 'Captura de mudanças no banco a partir do log de transações, usada para publicar eventos.' },
    { term: 'Coreografia', def: 'Fluxo distribuído em que cada serviço reage a eventos sem coordenador.' },
    { term: 'Orquestrador', def: 'Componente que dirige os passos de um processo enviando comandos e acompanhando seu estado.' }
  ],
  examples: R`**Analogia:** **o carteiro e o cartório**: **registrar a escritura (banco) e avisar os interessados (broker) são dois balcões; se o escrivão registra e sai para almoçar antes de avisar, os interessados nunca sabem** (**evento perdido**); **se avisa e o registro falha, todos acreditam em algo que não existe** (**fantasma**). **O outbox é anotar o aviso NO MESMO LIVRO da escritura: o office-boy lê o livro e entrega os avisos, às vezes duas vezes se não anotou que entregou, e os destinatários, com uma lista de "avisos já recebidos", ignoram as repetições.**

**Exemplo concreto (medido):** **2.000 pedidos com 10% de falhas: 219 eventos perdidos (commit → publicar), 208 fantasmas (publicar → commit), 0 inconsistências com outbox; o relay entregou 2.027 mensagens para 1.815 eventos; o consumidor sem inbox aplicou 212 duplicatas, com inbox 0.**`,
  code: [
    { title: 'Outbox: estado e evento na mesma transação (outbox.mjs)', lang: 'javascript', code: R`for (let i = 1; i <= N; i++) {
  db.exec('BEGIN');
  db.prepare('insert into pedidos(id,total) values (?,?)').run(i, 100);
  db.prepare('insert into outbox(pedido_id) values (?)').run(i);
  if (falhaNoMeio[i - 1]) { db.exec('ROLLBACK'); continue; }   // desfaz pedido E evento
  db.exec('COMMIT');
}`, notes: [{ l: 4, t: 'O evento nasce junto com o fato, na mesma transação.' }, { l: 5, t: 'Falha no meio: nenhum dos dois persiste.' }] },
    { title: 'Relay com reentrega e consumidor idempotente', lang: 'javascript', code: R`// relay: publica os não enviados e marca; se falhar ao marcar, o evento será reenviado
for (const r of db.prepare('select id, pedido_id from outbox where enviado=0 order by id').all()) {
  canal.push(r.pedido_id);
  if (falhaAoMarcar()) continue;
  db.prepare('update outbox set enviado=1 where id=?').run(r.id);
}
// consumidor com inbox
const inbox = new Set();
for (const id of canal) { if (!inbox.has(id)) { inbox.add(id); aplicarEfeito(id); } }`, notes: [{ l: 3, t: 'Publicar antes de marcar garante pelo menos uma vez.' }, { l: 9, t: 'Na prática o id e o efeito são gravados na mesma transação.' }] }
  ],
  bestPractices: ['Nunca faça escrita dupla: use outbox transacional (ou CDC) para publicar eventos.', 'Assuma entrega pelo menos uma vez e torne os consumidores idempotentes com inbox ou efeitos naturalmente idempotentes.', 'Grave o id processado e o efeito na mesma transação.', 'Garanta ordem só onde necessário, por agregado.', 'Use coreografia para fluxos curtos e orquestração para fluxos longos com compensações.', 'Monitore o atraso do relay e dos consumidores e o tamanho da outbox.', 'Teste os cenários de falha entre as etapas e a reentrega.'],
  mistakes: ['Gravar no banco e publicar sem outbox.', 'Publicar antes do commit.', 'Achar que "exatamente uma vez" vem de graça do broker.', 'Consumidores que somam, cobram ou enviam e-mail a cada reentrega.', 'Outbox sem limpeza e sem monitoramento.', 'Depender da ordem global de eventos.', 'Coreografias com ciclos de eventos sem visibilidade do fluxo.'],
  market: R`**Outbox e consumidores idempotentes** **são o conhecimento que separa quem já operou EDA em produção de quem só leu a teoria**; **são tema obrigatório em entrevistas de arquitetura e backend sênior.**`,
  summary: R`Na arquitetura orientada a eventos, gravar no banco e publicar um evento é uma escrita dupla sem transação conjunta. Medido em 2.000 pedidos com 10% de falhas injetadas: commit e depois publicar perdeu 219 eventos; publicar e depois commit gerou 208 eventos fantasma. O outbox transacional gravou pedido e evento na mesma transação (1.815 e 1.815, 0 inconsistências), com um relay que entrega pelo menos uma vez (2.027 mensagens para 1.815 eventos; 196 duplicados); o consumidor sem inbox aplicou 212 efeitos duplicados e com inbox 0. Coreografia e orquestração têm trade-offs de visibilidade e acoplamento. Broker real, CDC, ordenação por partição e orquestrador não foram executados.`,
  refs: [REF.outbox, REF.idempotentConsumer, REF.fowlerEventDriven, REF.sqliteTx, REF.fowlerSagas],
  cards: [
    { q: 'Por que a escrita dupla falha?', a: 'Banco e broker não compartilham transação: commit antes de publicar perde o evento (219 em 2.000) e publicar antes do commit cria eventos fantasma (208).' },
    { q: 'Como o outbox resolve?', a: 'Grava o evento na mesma transação do estado; um relay o publica depois, trocando inconsistência por entrega pelo menos uma vez.' },
    { q: 'Como lidar com duplicatas?', a: 'Consumidores idempotentes: inbox com os ids processados ou efeitos naturalmente idempotentes (no laboratório, 212 duplicados viraram 0).' },
    { q: 'Quando preferir orquestração?', a: 'Em fluxos longos, com muitos passos e compensações e necessidade de visibilidade, aceitando o ponto central.' }
  ]
},
{
  id: 'evt-03', moduleId: 'm2', order: 3, minutes: 85, tags: ['CQRS', 'modelo de leitura', 'projeção', 'consistência eventual', 'reconstrução', 'read-your-writes'],
  title: 'CQRS: separar escrita e leitura, com projeções atualizadas por eventos e a consistência eventual medida',
  objectives: ['Explicar CQRS e distinguir o CQRS simples de CQRS com modelos e armazenamentos separados', 'Implementar um projetor que mantém um modelo de leitura a partir de eventos', 'Medir a defasagem (consistência eventual), o ganho de leitura e o custo de reconstrução', 'Decidir quando CQRS compensa e como lidar com leitura dos próprios dados (read-your-writes)'],
  intro: R`**CQRS** (***Command Query Responsibility Segregation***) **separa o modelo que altera o estado (comandos) do modelo que o consulta (consultas).** **Quem escreve precisa proteger invariantes; quem lê quer dados prontos para a tela.** **Quando os dois são o mesmo modelo, um prejudica o outro.** **Aqui você implementa um projetor sobre um log de eventos e mede o que CQRS compra (leituras 35.000 vezes mais rápidas) e o que cobra (leituras desatualizadas).**`,
  theory: R`### A ideia e os níveis
**Princípio:** **uma operação ou muda o estado (comando) ou o devolve (consulta), nunca os dois** (**CQS, de Meyer**); **CQRS leva a separação para os modelos.**
1. **CQRS simples:** **mesmo banco, mas classes/rotas distintas para comandos e consultas** (**consultas com SQL direto e DTOs; comandos pelo domínio**). **Barato e útil.**
2. **CQRS com modelo de leitura próprio:** **tabelas/documentos desnormalizados, otimizados para consultas, atualizados a partir dos eventos** (**o foco desta aula**).
3. **CQRS + Event Sourcing:** **o lado da escrita é o log de eventos** (**aula 4**).
**CQRS não exige event sourcing, nem mensageria, nem microsserviços.** **Fowler alerta: é um padrão poderoso que **aumenta a complexidade** e deve ser usado em partes específicas, não no sistema inteiro.**

### O desenho do laboratório
- **Lado da escrita:** **comandos validam regras (**saque exige saldo**) e acrescentam eventos (§Aberta§, §Depositado§, §Sacado§) a um log com versão por fluxo.**
- **Projetor:** **lê eventos novos a partir do último processado (§g§, o número global) e atualiza a tabela §saldos(stream, saldo, versao)§.**
- **Lado da leitura:** **consulta a tabela §saldos§ por chave: o modelo pronto.**
§§§
-- projeção de um evento (idempotente por posição: só eventos com g > último)
INSERT INTO saldos(stream, saldo, versao) VALUES (?, ?, ?)
  ON CONFLICT(stream) DO UPDATE SET saldo = saldo + ?, versao = ?;
§§§

### Medições
**1. Ganho de leitura** (**fluxo com 100.000 eventos; mediana**):
| Forma de obter o saldo | Tempo |
|---|---|
| **modelo de leitura (busca por chave)** | **0,006 ms** |
| **recalcular por replay do fluxo** | **214 ms** |
**≈ 35.000×** **mais rápido, porque o trabalho foi feito uma vez, na escrita (projeção), e não a cada leitura.**
**2. Consistência eventual** (**1.000 comandos; o projetor roda a cada 5º comando**):
- **leitura logo após o comando (antes do projetor): 1.000 de 1.000 desatualizadas;**
- **leitura logo após cada ciclo do projetor: 0 de 200 desatualizadas;**
- **maior atraso do projetor: 6 eventos;** **ao alcançar, o saldo lido foi 1.000 (correto).**
**3. Reconstrução:** **apagar o modelo de leitura e reprojetar TODO o log de 115.005 eventos levou ≈ 1,6 s** (**o saldo de §big100000§ voltou a 99.999**). **Isso é uma vantagem enorme (novos modelos de leitura a qualquer momento, correção de bugs de projeção) e um custo que cresce com o log** (**use snapshots, projeções incrementais, paralelização**).

### Lidando com a defasagem
**A leitura logo após um comando pode não refletir o comando (violação de *read-your-writes*).** **Estratégias:**
- **UI otimista:** **a tela mostra o resultado esperado do comando sem esperar a leitura.**
- **Devolver o resultado do comando** (**versão ou dados novos na resposta**) **e usar a versão para esperar a projeção chegar** (**"ler com versão mínima"**).
- **Projeção síncrona** (**na mesma transação**) **para modelos críticos** (**perde parte do ganho**).
- **Explicar ao usuário** ("**sua alteração aparecerá em instantes**") **quando for aceitável.**
- **Roteamento:** **ler do modelo de escrita logo após escrever (para o mesmo usuário, por um curto período).**
**Pergunta de projeto:** **quanto de atraso o negócio tolera para cada consulta?**

### Projeções: boas práticas
- **Idempotentes e reexecutáveis:** **guardar a posição processada (§ult.g§) e, se possível, atualizar posição e modelo na mesma transação.**
- **Um modelo por necessidade de consulta** (**tela, relatório, busca, API pública**), **em armazenamento adequado** (**relacional, documento, índice de busca, cache**).
- **Tolerantes a eventos fora de ordem e a versões antigas** (**upcasting**).
- **Observáveis:** **medir atraso (eventos ou tempo), erros e taxa de reprojeção.**
- **Reconstruíveis:** **saber recriar do zero e testar isso**; **o log (ou a base de escrita) é a fonte da verdade.**

### Quando usar CQRS
**Use quando:** **leituras e escritas têm perfis muito diferentes** (**carga, formato, escala**); **consultas complexas atrapalham o modelo de domínio**; **múltiplas visões dos mesmos dados** (**painéis, busca, relatórios**); **combinado a eventos/event sourcing.** **Evite quando:** **CRUD simples**; **o domínio é pequeno**; **a consistência imediata é indispensável em todo lugar**; **a equipe não tem experiência com consistência eventual.** **Uma boa prática: CQRS no recorte do sistema que realmente sofre, não em tudo.**

### Armadilhas
- **Projetor que faz regra de negócio** (**regras ficam no lado da escrita**).
- **Modelo de leitura como fonte da verdade** (**divergência impossível de corrigir**).
- **Projeção sem posição persistida: reprocessa ou perde eventos.**
- **Ignorar a defasagem na UX.**
- **Muitos modelos de leitura sem dono nem monitoramento.**
- **CQRS "por moda" em um CRUD.**

### Executado e não executado
**Executado:** **projetor sobre um log SQLite, medição de defasagem, leitura e reconstrução (115.005 eventos).** **Não executado:** **projetor em outro processo ou broker, múltiplos modelos em armazenamentos distintos (busca, cache), projeção paralela, frameworks (Axon, EventStoreDB, Marten).**`,
  concepts: [
    { term: 'CQRS', def: 'Padrão que separa o modelo de comandos (escrita) do modelo de consultas (leitura).' },
    { term: 'Modelo de leitura', def: 'Representação desnormalizada dos dados, otimizada para consultas e atualizada a partir de eventos ou de mudanças.' },
    { term: 'Projetor', def: 'Componente que consome eventos e atualiza um modelo de leitura.' },
    { term: 'Consistência eventual', def: 'Garantia de que o modelo de leitura converge para o estado correto depois que os eventos são processados.' },
    { term: 'Read-your-writes', def: 'Garantia de que quem escreve consegue ler o que acabou de escrever.' },
    { term: 'Reprojeção', def: 'Reconstrução do modelo de leitura a partir do início do log de eventos.' },
    { term: 'CQS', def: 'Princípio de que um método ou altera o estado ou o devolve, mas não ambos.' },
    { term: 'Posição do projetor', def: 'Marcador do último evento processado, usado para retomar sem perder nem repetir efeitos.' }
  ],
  examples: R`**Analogia:** **numa biblioteca, quem devolve livros (comandos) mexe no cadastro rigoroso do acervo; quem consulta (leituras) usa o fichário de assuntos, atualizado ao fim do dia por um bibliotecário** (**o projetor**). **Consultar o fichário é instantâneo; consultar o cadastro exigiria folhear tudo.** **Preço: logo após devolver um livro, a ficha ainda diz "emprestado" até a atualização das 18h** (**consistência eventual**). **Se a ficha se perder, o bibliotecário refaz tudo relendo o cadastro** (**reprojeção**).

**Exemplo concreto (medido):** **o saldo de um fluxo de 100.000 eventos levou 0,006 ms no modelo de leitura e 214 ms por replay; 1.000 leituras logo após o comando ficaram desatualizadas (0 de 200 depois de cada ciclo do projetor); reconstruir o modelo de 115.005 eventos levou ≈ 1,6 s.**`,
  code: [
    { title: 'Projetor com posição (es.mjs, trecho)', lang: 'javascript', code: R`const projetar = () => {
  const novos = db.prepare('select g, stream, tipo, dados, versao from eventos where g>? order by g').all(ult.g);
  db.exec('BEGIN');
  for (const e of novos) {
    const d = JSON.parse(e.dados);
    const delta = e.tipo === 'Depositado' ? d.valor : e.tipo === 'Sacado' ? -d.valor : 0;
    db.prepare('insert into saldos(stream,saldo,versao) values (?,?,?) on conflict(stream) do update set saldo=saldo+?, versao=?').run(e.stream, delta, e.versao, delta, e.versao);
    ult.g = e.g;
  }
  db.exec('COMMIT');
  return novos.length;
};`, notes: [{ l: 2, t: 'Só eventos depois da última posição processada.' }, { l: 4, t: 'Atualiza o modelo e a posição de forma consistente (transação).' }] },
    { title: 'Leitura pelo modelo x recálculo por replay', lang: 'javascript', code: R`// modelo de leitura: uma busca por chave (≈ 0,006 ms no fluxo de 100.000 eventos)
const saldo = db.prepare("select saldo from saldos where stream = ?").get('big100000').saldo;

// recalcular a partir dos eventos (≈ 214 ms no mesmo fluxo)
const { estado } = carregar('big100000');`, notes: [{ l: 2, t: 'O custo foi pago uma vez, na projeção.' }, { l: 5, t: 'O custo se repete a cada leitura sem o modelo.' }] }
  ],
  bestPractices: ['Aplique CQRS só no recorte do sistema que se beneficia, começando pelo CQRS simples.', 'Mantenha regras de negócio no lado da escrita e deixe o projetor só projetar.', 'Persista a posição do projetor e faça a projeção idempotente e reconstruível.', 'Projete a UX para a defasagem (UI otimista, versão no retorno, mensagens claras).', 'Crie um modelo de leitura por necessidade de consulta e monitore seu atraso.', 'Teste a reprojeção do zero regularmente.', 'Trate o log ou a base de escrita como fonte da verdade.'],
  mistakes: ['CQRS em um CRUD simples.', 'Regras de negócio no projetor.', 'Usar o modelo de leitura como fonte da verdade.', 'Ignorar a consistência eventual na interface.', 'Projeção sem posição e sem idempotência.', 'Muitos modelos de leitura sem donos nem métricas.', 'Nunca testar a reconstrução do modelo de leitura.'],
  market: R`**CQRS** **é um dos padrões mais discutidos (e mal aplicados) em arquitetura**; **explicar quando usar, o custo da consistência eventual e como projetar a UX** **é o que se espera de um sênior.**`,
  summary: R`CQRS separa o modelo de escrita (comandos que protegem invariantes) do de leitura (consultas desnormalizadas), atualizado por um projetor que consome eventos. No laboratório, consultar o saldo em um fluxo de 100.000 eventos custou 0,006 ms no modelo de leitura contra 214 ms por replay (≈ 35.000x); em 1.000 comandos, as leituras logo após o comando ficaram 1.000 de 1.000 desatualizadas e 0 de 200 depois de cada ciclo do projetor, com atraso máximo de 6 eventos; reconstruir o modelo a partir de 115.005 eventos levou ≈ 1,6 s. Use CQRS no recorte que sofre e projete a UX para a consistência eventual. Projetores em processos separados, múltiplos armazenamentos e frameworks não foram executados.`,
  refs: [REF.fowlerCqrs, REF.msCqrs, REF.nodeSqlite],
  cards: [
    { q: 'O que CQRS compra e o que cobra?', a: 'Compra leituras muito mais rápidas e modelos sob medida (0,006 ms contra 214 ms medidos); cobra complexidade e consistência eventual (leituras logo após o comando desatualizadas).' },
    { q: 'CQRS exige event sourcing?', a: 'Não: pode ser só classes e rotas separadas, ou um modelo de leitura atualizado por eventos ou mudanças do banco.' },
    { q: 'Como lidar com a leitura dos próprios dados?', a: 'UI otimista, devolver a versão do comando e esperar a projeção, projeção síncrona nos casos críticos ou ler do modelo de escrita por um período curto.' },
    { q: 'Para que serve a posição do projetor?', a: 'Para retomar o processamento sem perder nem repetir eventos, tornando a projeção idempotente.' }
  ]
},
{
  id: 'evt-04', moduleId: 'm2', order: 4, minutes: 95, tags: ['Event Sourcing', 'event store', 'replay', 'snapshots', 'concorrência otimista', 'upcasting', 'consulta temporal', 'LGPD'],
  title: 'Event Sourcing: o log de eventos como fonte da verdade, com replay, snapshots, concorrência otimista e evolução de esquema',
  objectives: ['Explicar event sourcing e reconstruir o estado de um agregado por replay (inclusive em um instante do passado)', 'Implementar um event store com concorrência otimista e medir conflitos', 'Usar snapshots e medir o ganho sobre o replay', 'Evoluir esquemas de eventos (upcasting) e conhecer os desafios (complexidade, apagamento de dados, consultas)'],
  intro: R`**No event sourcing não se guarda o estado atual: guardam-se todos os eventos que levaram a ele, e o estado é a soma desses eventos.** **É a ideia do livro-caixa de um contador: o saldo é calculado a partir dos lançamentos, e lançamentos nunca se apagam.** **Você ganha auditoria completa, viagem no tempo e novas projeções a qualquer momento; paga em complexidade, evolução de esquemas e consultas.** **Aqui você implementa um event store em SQLite e mede replay, snapshot e conflitos.**`,
  theory: R`### O modelo
**Em vez de §UPDATE conta SET saldo = saldo - 200§, acrescenta-se o evento §Sacado{valor: 200}§.** **O estado = reduzir(eventos).** **O log é só de acréscimo** (***append-only***) **e imutável.**
**Event store do laboratório (SQLite):**
§§§
eventos(g PK autoincremento, stream, versao, tipo, dados, ts, UNIQUE(stream, versao))
snapshots(stream PK, versao, estado)
§§§
**Agregado Conta:** **eventos §Aberta§, §Depositado§, §Sacado§; decisão de sacar valida o saldo (§"saldo insuficiente"§); estado por redução.**

### Reconstrução e consulta temporal (medido)
**Fluxo de exemplo: Aberta, Depositado(500), Sacado(200), Depositado(100).** **Estado atual: saldo 400 (versão 4); na versão 3: 300; na versão 2: 500.** **Isso é a consulta temporal: "qual era o estado em T?" sem estrutura extra** (**e a base de auditoria e de depuração: reproduzir o que aconteceu**). **Saque de valor acima do saldo: §saldo insuficiente§ (**a invariante vive na decisão, antes de gerar o evento**).**

### Concorrência otimista (medido)
**Cada fluxo tem uma versão; ao anexar, o escritor informa a versão esperada.** **Se outro escritor já anexou, há conflito e o segundo deve reler e repetir.**
§§§
function anexar(stream, esperada, eventos) {
  if (versaoAtual(stream) !== esperada) throw new Error('conflito de versão');
  /* insere versões esperada+1... (a UNIQUE(stream, versao) é a rede de segurança) */
}
§§§
**Medido: 1.000 pares de escritores que leram a mesma versão: 1.000 sucessos e 1.000 conflitos detectados (um por par), e nenhuma perda de atualização.** **Sem a verificação, o segundo escritor sobrescreveria decisões tomadas sobre um estado já superado (por exemplo, dois saques validados contra o mesmo saldo).** **Em bancos reais, a restrição de unicidade §(stream, versao)§ garante isso mesmo sob concorrência.**

### Replay x snapshot (medido, mediana de 5 execuções)
**O custo de reconstruir cresce com o número de eventos do fluxo:**
| Eventos no fluxo | Replay completo | Com snapshot (restam 100 eventos) |
|---|---|---|
| **1.000** | **2,1 ms** | **0,21 ms** |
| **10.000** | **21,4 ms** | **0,21 ms** |
| **100.000** | **243,6 ms** | **0,19 ms** |
**O replay cresce linearmente; o snapshot mantém o custo constante** (**carrega o estado salvo na versão N-100 e aplica só o restante**), **com o mesmo estado final (verificado).** **Quando criar snapshots:** **a cada N eventos ou quando o tempo de carga passa de um limite;** **são uma otimização: o log continua sendo a verdade** (**snapshots podem ser descartados e recriados**). **Mantenha fluxos de tamanho razoável pelo desenho do agregado** (**um agregado de vida longa pode ser dividido por período: "conta do mês"**).

### Evolução de esquema: upcasting (medido)
**Eventos duram anos e o esquema muda.** **O evento §Depositado§ antigo não tinha §moeda§.** **O *upcaster* converte na leitura: o evento v1 foi lido como §{valor:100, moeda:'BRL'}§ sem alterar o armazenado.** **Estratégias:** **(1) upcasting na leitura** (**simples, preserva o log**); **(2) migração do log** (**arriscada e cara; só com motivo forte**); **(3) novos tipos de evento** (§DepositadoV2§) **e tratamento de ambos.** **Regras: adicionar campos opcionais é compatível; renomear/mudar significado = novo tipo ou versão; teste os upcasters com amostras de eventos reais antigos.**

### Projeções e consultas
**O log é bom para reconstruir um agregado, ruim para consultas cruzadas** ("**todos os clientes com saldo negativo**"). **Por isso o event sourcing quase sempre vem com CQRS (aula 3): projeções respondem às consultas; o log é a fonte da verdade.** **Medido: reconstruir um modelo de leitura de 115.005 eventos levou ≈ 1,6 s.**

### Vantagens e custos
| Vantagens | Custos e riscos |
|---|---|
| **auditoria completa e imutável** | **complexidade e curva de aprendizado** |
| **consulta temporal e depuração por replay** | **evolução de esquemas por anos** |
| **novas projeções a qualquer momento** | **consultas dependem de projeções (consistência eventual)** |
| **integração natural com eventos e mensageria** | **crescimento do log e tempo de replay (snapshots)** |
| **modelo reflete o domínio (fatos)** | **apagamento de dados pessoais** (**LGPD, art. 18 e 16**) |
**LGPD e apagamento:** **um log imutável conflita com o direito de eliminação.** **Soluções:** **não guardar dados pessoais nos eventos (guardar referência e manter os dados em armazenamento apagável), ou cifrar os dados pessoais por titular e destruir a chave (*crypto shredding*, C7.3).** **Planeje isso antes de gravar o primeiro evento.** **Não executado no laboratório.**

### Quando usar
**Bom** **para domínios em que a história importa** (**finanças, logística, auditoria, jogos, colaboração**), **onde se quer reconstruir e reanalisar.** **Evite** **como padrão geral para CRUD.** **Uma alternativa mais leve: tabela de auditoria ou *change data capture* sem tornar o log a fonte da verdade.**

### Erros comuns
- **Eventos como "dados mudaram" (§ContaAtualizada§) em vez de fatos do negócio.**
- **Ler do log para consultas em vez de projeções.**
- **Editar ou apagar eventos "para corrigir"** (**publique um evento de correção**).
- **Agregados enormes e sem snapshots.**
- **Esquema de evento sem versão e sem testes de upcasting.**
- **Dados pessoais imutáveis nos eventos.**

### Executado e não executado
**Executado:** **event store SQLite, replay, consulta temporal, concorrência otimista (1.000 conflitos), snapshots (1.000 a 100.000 eventos), upcasting.** **Não executado:** **EventStoreDB ou Kafka como log, snapshot em produção, crypto shredding, evolução em larga escala, projeções em processos separados.**`,
  concepts: [
    { term: 'Event Sourcing', def: 'Padrão em que o estado é derivado de uma sequência imutável de eventos que é a fonte da verdade.' },
    { term: 'Event store', def: 'Armazenamento de eventos de acréscimo, organizado por fluxos e versões.' },
    { term: 'Replay', def: 'Reconstrução do estado aplicando os eventos de um fluxo em ordem.' },
    { term: 'Snapshot', def: 'Cópia do estado em uma versão, usada para evitar reaplicar todo o histórico.' },
    { term: 'Concorrência otimista', def: 'Controle em que o escritor informa a versão esperada e a escrita falha se o fluxo já avançou.' },
    { term: 'Upcasting', def: 'Conversão, na leitura, de eventos de esquemas antigos para a versão atual.' },
    { term: 'Consulta temporal', def: 'Obtenção do estado do sistema em um instante ou versão passados.' },
    { term: 'Crypto shredding', def: 'Tornar dados ilegíveis destruindo a chave que os cifra, usado para atender a eliminação em logs imutáveis.' }
  ],
  examples: R`**Analogia:** **o livro-caixa**: **o saldo da conta não é escrito em lugar nenhum; é a soma dos lançamentos.** **Um erro é corrigido com um lançamento de estorno, nunca com borracha** (**evento de correção**). **Para saber o saldo de março, soma-se até março** (**consulta temporal**); **para não somar 10 anos a cada consulta, o contador anota o saldo de cada fechamento** (**snapshot**). **Se o formato da planilha mudar, ele converte os lançamentos antigos ao ler, sem reescrevê-los** (**upcasting**).

**Exemplo concreto (medido):** **replay de 100.000 eventos levou 243,6 ms e com snapshot 0,19 ms; 1.000 pares de escritores concorrentes geraram 1.000 conflitos detectados; o estado na versão 3 foi 300 e o atual 400; o evento v1 sem moeda foi lido com "BRL".**`,
  code: [
    { title: 'Replay com snapshot (es.mjs, trecho)', lang: 'javascript', code: R`const reduzir = (est, e) =>
  e.tipo === 'Aberta' ? { saldo: 0, aberta: true }
  : e.tipo === 'Depositado' ? { ...est, saldo: est.saldo + e.dados.valor }
  : e.tipo === 'Sacado' ? { ...est, saldo: est.saldo - e.dados.valor } : est;

export function carregar(stream, ate = Infinity, usarSnapshot = false) {
  let est = { saldo: 0, aberta: false }, v = 0;
  if (usarSnapshot) { const s = db.prepare('select versao, estado from snapshots where stream=?').get(stream); if (s && s.versao <= ate) { est = JSON.parse(s.estado); v = s.versao; } }
  for (const e of ler(stream, v, ate)) { est = reduzir(est, e); v = e.versao; }
  return { estado: est, versao: v };
}`, notes: [{ l: 1, t: 'O estado é uma redução pura dos eventos.' }, { l: 8, t: 'Com snapshot, parte do estado salvo e aplica só o restante.' }] },
    { title: 'Anexar com versão esperada e upcasting na leitura', lang: 'javascript', code: R`export function anexar(stream, esperada, eventos) {
  if (versaoAtual(stream) !== esperada) throw new Error('conflito de versão');
  let v = esperada;
  for (const e of eventos) ins.run(stream, ++v, e.tipo, JSON.stringify(e.dados), e.ts ?? v);   // UNIQUE(stream, versao)
  return v;
}
const upcast = (e) => (e.tipo === 'Depositado' && e.dados.moeda === undefined ? { ...e, dados: { ...e.dados, moeda: 'BRL' } } : e);`, notes: [{ l: 2, t: 'Versão esperada: detecta escritores desatualizados.' }, { l: 7, t: 'O evento armazenado não muda; a leitura o adapta.' }] }
  ],
  bestPractices: ['Modele eventos como fatos do negócio e nunca edite ou apague eventos: corrija com novos eventos.', 'Use concorrência otimista com versão esperada e uma restrição de unicidade (fluxo, versão).', 'Crie snapshots como otimização e mantenha fluxos de tamanho razoável.', 'Versione os eventos e escreva upcasters testados com eventos reais antigos.', 'Use projeções (CQRS) para consultas; o log para reconstruir agregados e auditar.', 'Planeje o apagamento de dados pessoais (referências ou cifragem por titular) antes do primeiro evento.', 'Adote event sourcing onde a história tem valor, não como padrão para CRUD.'],
  mistakes: ['Eventos genéricos que apenas dizem que "os dados mudaram".', 'Consultar o log para relatórios.', 'Editar eventos antigos.', 'Agregados sem limite e sem snapshots.', 'Eventos sem versão de esquema.', 'Dados pessoais imutáveis nos eventos.', 'Escolher event sourcing por moda.'],
  market: R`**Event sourcing** **é tema de entrevistas de arquitetura em finanças, logística e plataformas de eventos**; **explicar replay, snapshot, versionamento e o problema do apagamento de dados** **mostra maturidade.**`,
  summary: R`No event sourcing o estado é derivado de uma sequência imutável de eventos. No laboratório (SQLite), o estado foi reconstruído por replay (saldo atual 400; versão 3: 300; versão 2: 500), a concorrência otimista detectou 1.000 conflitos em 1.000 pares de escritores, e o replay de 100.000 eventos levou 243,6 ms contra 0,19 ms com snapshot (1.000 eventos: 2,1 ms contra 0,21 ms), com o mesmo estado. O upcasting leu um evento antigo sem moeda como BRL sem alterar o armazenado. As consultas cruzadas pedem projeções (CQRS), e o apagamento de dados pessoais exige referências ou cifragem por titular. EventStoreDB, Kafka como log, crypto shredding e evolução em larga escala não foram executados.`,
  refs: [REF.fowlerEventSourcing, REF.msEventSourcing, REF.nodeSqlite, REF.sqliteTx],
  cards: [
    { q: 'O que é guardado no event sourcing?', a: 'A sequência imutável de eventos; o estado é derivado por replay (no laboratório, saldo 400 na versão 4 e 300 na versão 3).' },
    { q: 'Para que serve a versão esperada ao anexar?', a: 'Para detectar escritores desatualizados (concorrência otimista); 1.000 pares geraram 1.000 conflitos, sem perda de atualização.' },
    { q: 'Qual o ganho do snapshot?', a: 'Custo de carga constante: 100.000 eventos passaram de 243,6 ms para 0,19 ms, com o mesmo estado.' },
    { q: 'Como conciliar event sourcing e LGPD?', a: 'Não guardar dados pessoais nos eventos (usar referências) ou cifrá-los por titular e destruir a chave (crypto shredding).' }
  ]
}
];
