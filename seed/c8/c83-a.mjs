// C8.3 — Escalabilidade e resiliência (arquitetura). Aulas 1 a 4.
const R = String.raw;

export const REF = {
  awsRetries: { title: 'AWS Builders’ Library — Timeouts, retries, and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/', kind: 'artigo' },
  awsShedding: { title: 'AWS Builders’ Library — Using load shedding to avoid overload', url: 'https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/', kind: 'artigo' },
  fowlerCircuitBreaker: { title: 'Martin Fowler — CircuitBreaker', url: 'https://martinfowler.com/bliki/CircuitBreaker.html', kind: 'artigo' },
  msCircuitBreaker: { title: 'Microsoft Learn — Circuit Breaker pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker', kind: 'guia' },
  msBulkhead: { title: 'Microsoft Learn — Bulkhead pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead', kind: 'guia' },
  msRetry: { title: 'Microsoft Learn — Retry pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/retry', kind: 'guia' },
  sreCascading: { title: 'Google SRE Book — Addressing Cascading Failures', url: 'https://sre.google/sre-book/addressing-cascading-failures/', kind: 'livro' },
  sreOverload: { title: 'Google SRE Book — Handling Overload', url: 'https://sre.google/sre-book/handling-overload/', kind: 'livro' },
  rfc9110: { title: 'RFC 9110 — HTTP Semantics (métodos idempotentes)', url: 'https://datatracker.ietf.org/doc/html/rfc9110#name-idempotent-methods', kind: 'rfc' },
  idempotencyKey: { title: 'IETF — The Idempotency-Key HTTP Header Field (rascunho)', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/', kind: 'rfc' },
  stripeIdem: { title: 'Stripe — Idempotent requests', url: 'https://docs.stripe.com/api/idempotent_requests', kind: 'doc' },
  cellBased: { title: 'AWS Well-Architected — What is a cell-based architecture?', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/what-is-a-cell-based-architecture.html', kind: 'guia' },
  tailAtScale: { title: 'Google Research — The Tail at Scale', url: 'https://research.google/pubs/the-tail-at-scale/', kind: 'artigo' },
  sreSlo: { title: 'Google SRE Book — Service Level Objectives', url: 'https://sre.google/sre-book/service-level-objectives/', kind: 'livro' },
  nodeHttp: { title: 'Node.js — HTTP', url: 'https://nodejs.org/api/http.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'res-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['resiliência', 'circuit breaker', 'timeout', 'retry', 'backoff', 'jitter', 'bulkhead', 'falhas em cascata'],
  title: 'Resiliência: timeouts, retentativas com jitter, circuit breaker e bulkhead, medidos contra um serviço que trava',
  objectives: ['Explicar falhas em cascata e por que timeouts e limites são a base da resiliência', 'Implementar e medir um circuit breaker (fechado, aberto, semiaberto) contra um serviço que trava', 'Escolher retentativas com backoff exponencial e jitter e evitar tempestades de retentativas', 'Aplicar bulkheads para isolar dependências'],
  intro: R`**Em sistemas distribuídos, a pergunta não é "se" algo vai falhar, mas "o que acontece com o resto quando falhar".** **O pior tipo de falha não é a dependência que cai (rápido), e sim a que fica lenta: ela segura threads, conexões e filas até derrubar quem chama, e depois quem chama quem chama.** **Aqui você mede, contra um serviço que trava de verdade, o que fazem os mecanismos clássicos de resiliência.**`,
  theory: R`### Falha em cascata
**Um serviço lento é pior que um serviço fora do ar**: **quem o chama fica esperando e acumula requisições em voo, consumindo memória, conexões e *workers*; passa a ficar lento também, e o problema sobe a cadeia.** **Fatores que agravam:** **timeouts ausentes ou longos, retentativas agressivas** (**amplificam a carga sobre quem já sofre**), **pools compartilhados** e **filas sem limite.** **Os mecanismos desta aula atacam cada um desses fatores.**

### 1. Timeouts (a base)
**Toda chamada de rede precisa de timeout: de conexão e de resposta.** **Sem ele, uma dependência que "trava" prende o chamador para sempre.** **Escolha por percentis da dependência saudável** (**por exemplo, um pouco acima do p99**), **não por palpite; e respeite o prazo total da requisição original** (**propagação de *deadline*: o timeout de uma chamada interna não pode exceder o que resta do prazo do usuário**).
**O timeout também define quão rápido você descobre a falha.** **Medido (abaixo): com timeout de 1 s, o pico de requisições em voo foi 10; com 200 ms, 3.**

### 2. Retentativas (retry) com backoff e jitter
**Retentar ajuda em falhas transitórias, e prejudica em falhas por sobrecarga.** **Regras:**
- **Retente só o que é seguro:** **operações idempotentes ou com chave de idempotência (aula 2)** **e falhas transitórias** (**timeout, erro de conexão, 429, 502, 503, 504**); **nunca erros de validação (4xx).**
- **Limite o número de tentativas e o tempo total.**
- **Use *backoff* exponencial: o atraso cresce a cada tentativa** (**100 ms, 200, 400...**) **com teto.**
- **Use *jitter* (aleatoriedade) para desincronizar os clientes.** **Sem jitter, todos os clientes que falharam juntos retentam juntos: a "tempestade de retentativas".**
**Medido (1.000 clientes falharam ao mesmo tempo; o servidor atende 100 por janela de 100 ms):**
| Política | Tempo até todos concluírem | Pico de retentativas numa janela | Total de tentativas |
|---|---|---|---|
| **A) atraso fixo de 100 ms** | **1,9 s** | **900** | **5.500** |
| **B) backoff exponencial sem jitter** | **27,2 s** | **900** | **5.500** |
| **C) backoff exponencial com jitter total** | **2,1 s** | **527** | **3.013** |
**Leituras:** **sem jitter, as retentativas continuam sincronizadas** (**pico de 900** nas duas primeiras políticas) **e o backoff exponencial puro até demora muito mais (27 s: clientes esperam intervalos longos desnecessariamente)**; **com jitter, o pico cai 41% e o total de tentativas cai 45%**, **terminando praticamente no mesmo tempo da melhor alternativa.** **Em produção, soma-se um *orçamento de retentativas* (por exemplo, retentar no máximo 10% das chamadas) para que a retentativa não duplique a carga numa degradação.**

### 3. Circuit breaker
**Imita o disjuntor elétrico:** **após falhas repetidas, "abre" e rejeita imediatamente as chamadas (*fail fast*), dando tempo ao serviço doente para se recuperar e liberando recursos do chamador.** **Estados:**
- **Fechado:** **chamadas passam; falhas consecutivas são contadas.**
- **Aberto:** **após N falhas, rejeita sem chamar por um tempo (*abertura*).**
- **Semiaberto:** **passado o tempo, deixa passar uma sonda; sucesso fecha, falha reabre.**
**Medido (serviço que responde em 5 s; 60 requisições, uma a cada 100 ms; limite de 5 falhas; abertura de 1 s):**
| Variante | Latência p50 | Chamadas que chegaram ao serviço | Resultado |
|---|---|---|---|
| **A) sem breaker, timeout 1 s** | **1.001 ms** | **60** | **60 timeouts** |
| **B) com breaker, timeout 1 s** | **0 ms** (p95 1.002 ms) | **16** | **16 timeouts, 44 rejeitadas sem chamar** |
| **A2) sem breaker, timeout 200 ms** | **201 ms** | **60** | **60 timeouts** |
| **B2) com breaker, timeout 200 ms** | **0 ms** (p95 201 ms) | **10** | **10 timeouts, 50 rejeitadas** |
**Achado importante:** **em carga aberta o breaker só abre quando as falhas TERMINAM** (**no timeout**), **então as primeiras requisições (10 com timeout de 1 s) já estavam em voo e todas chegaram ao serviço**; **um timeout curto reduz esse custo** (**10 chamadas, pico de 3 em voo**). **Timeout curto + breaker funcionam juntos.**
**Recuperação (medido):** **com o serviço de volta, o breaker voltou a fechar após 1.009 ms** (**tempo de abertura de 1.000 ms, mais uma sonda bem-sucedida**). **Parâmetros:** **limite de falhas ou taxa de erros em janela, tempo de abertura, o que conta como falha (timeouts e 5xx; não 4xx), uma sonda por vez no semiaberto, métricas e alertas de mudança de estado** (**C6.6**).
**Cuidado:** **o breaker devolve um erro rápido; o chamador precisa ter um *fallback* ou uma resposta degradada** (**aula 3**).

### 4. Bulkhead (anteparo)
**Como as divisórias de um navio: uma avaria não inunda tudo.** **Em software: pools separados (de conexões, de threads, de concorrência) por dependência ou por tipo de carga**, **para que uma lenta não esgote os recursos das outras.**
**Medido (dependência A lenta, 300 ms; B rápida, 5 ms; 40 requisições a A e depois 20 a B):**
| Configuração | Latência de B (p50) |
|---|---|
| **pool compartilhado de 10** | **1.157 ms** |
| **bulkhead: 5 para A e 5 para B** | **10 ms** (p95 21 ms) |
**A dependência lenta devorou o pool compartilhado e fez a rápida esperar mais de um segundo; com bulkhead, B ficou praticamente intocada.** **Custo: capacidade total fragmentada (A fica limitada a 5 e pode ficar com fila).** **Dimensione os pools por criticidade e por demanda** (**lei de Little, aula 4**).

### Como combinar
**Cadeia típica em uma chamada:** **limite de concorrência (bulkhead) → circuit breaker → timeout → retentativa (com backoff, jitter e orçamento) → fallback.** **A ordem importa: o breaker deve ver o resultado final das retentativas ou cada tentativa?** **Decida e documente.** **Bibliotecas:** **resilience4j (Java), Polly (.NET), cockatiel/opossum (Node)**; **malhas de serviço (Envoy/Istio) e gateways oferecem timeouts, retries e breakers por configuração** (**não executados**).

### Testar a resiliência
**Teste as falhas, não só o caminho feliz:** **injeção de falhas** (**latência, erros, quedas**) **em ambiente de teste, *game days* e *chaos engineering*** (**com controle de raio de impacto**). **O laboratório usou um serviço com modos §ok§, §erro§ e §hang§.**

### Executado e não executado
**Executado:** **circuit breaker contra um serviço real que trava (4 variantes + recuperação), bulkhead (temporizadores reais), simulação de retentativas.** **Não executado:** **bibliotecas de resiliência, service mesh, chaos em infraestrutura real, shedding adaptativo, propagação de deadlines entre serviços.**`,
  concepts: [
    { term: 'Falha em cascata', def: 'Falha que se propaga de uma dependência lenta ou indisponível para quem a chama e adiante, esgotando recursos.' },
    { term: 'Timeout', def: 'Tempo máximo de espera por uma operação antes de abandoná-la.' },
    { term: 'Backoff exponencial', def: 'Aumento progressivo do intervalo entre retentativas, com teto.' },
    { term: 'Jitter', def: 'Aleatoriedade adicionada ao atraso das retentativas para desincronizar clientes.' },
    { term: 'Circuit breaker', def: 'Mecanismo que interrompe chamadas a uma dependência após falhas repetidas, permitindo sondas de recuperação.' },
    { term: 'Fail fast', def: 'Falhar imediatamente em vez de esperar por uma operação que provavelmente não terá sucesso.' },
    { term: 'Bulkhead', def: 'Isolamento de recursos por dependência ou carga para que uma falha não esgote os recursos das outras.' },
    { term: 'Orçamento de retentativas', def: 'Limite à fração de chamadas que podem ser retentadas, para evitar amplificar a carga.' }
  ],
  examples: R`**Analogia:** **o quadro de luz da casa**: **o disjuntor desarma quando há sobrecarga e protege a fiação** (**circuit breaker**); **cada cômodo tem seu circuito, e um curto no banheiro não apaga a cozinha** (**bulkhead**); **e quando a luz volta, todos ligam o chuveiro ao mesmo tempo e o disjuntor cai de novo** (**tempestade de retentativas**): **por isso cada um liga em um momento ligeiramente diferente** (**jitter**).

**Exemplo concreto (medido):** **com o serviço travado por 6 s e timeout de 200 ms, sem breaker as 60 chamadas chegaram ao serviço (p50 201 ms); com breaker só 10 chegaram e 50 foram rejeitadas na hora (p50 0 ms); o pool compartilhado deixou a dependência rápida com p50 de 1.157 ms contra 10 ms com bulkhead.**`,
  code: [
    { title: 'Circuit breaker (breaker.mjs)', lang: 'javascript', code: R`export class CircuitBreaker {
  constructor({ limiteFalhas = 5, aberturaMs = 1000, agora = () => Date.now() } = {}) { Object.assign(this, { limiteFalhas, aberturaMs, agora, estado: 'fechado', falhas: 0, abertoEm: 0, sondaEmCurso: false }); }
  async executar(fn) {
    if (this.estado === 'aberto') {
      if (this.agora() - this.abertoEm >= this.aberturaMs && !this.sondaEmCurso) { this.estado = 'semiaberto'; this.sondaEmCurso = true; }
      else throw new Error('circuito aberto');                       // fail fast
    } else if (this.estado === 'semiaberto') throw new Error('circuito aberto');   // só uma sonda
    try { const r = await fn(); this.sucesso(); return r; } catch (e) { this.falha(); throw e; }
  }
  sucesso() { this.falhas = 0; this.sondaEmCurso = false; this.estado = 'fechado'; }
  falha() { this.falhas++; this.sondaEmCurso = false; if (this.estado === 'semiaberto' || this.falhas >= this.limiteFalhas) { this.estado = 'aberto'; this.abertoEm = this.agora(); } }
}`, notes: [{ l: 6, t: 'Aberto: rejeita sem chamar o serviço.' }, { l: 12, t: 'Falha na sonda reabre; N falhas seguidas abrem.' }] },
    { title: 'Backoff exponencial com jitter total', lang: 'javascript', code: R`const atraso = (n, base = 100, teto = 5000, rnd = Math.random) => rnd() * Math.min(teto, base * 2 ** n);
// n = 0 → até 100 ms; n = 3 → até 800 ms; n = 10 → até 5.000 ms (teto)`, notes: [{ l: 1, t: 'Jitter total: sorteia entre 0 e o atraso exponencial.' }] }
  ],
  bestPractices: ['Defina timeouts em todas as chamadas, baseados nos percentis da dependência, e respeite o prazo total.', 'Retente só operações idempotentes e falhas transitórias, com limite, backoff exponencial, jitter e orçamento.', 'Use circuit breaker com fallback e alerte nas mudanças de estado.', 'Combine timeout curto com breaker para abrir mais cedo.', 'Isole dependências com bulkheads dimensionados por criticidade.', 'Teste falhas e lentidão com injeção de falhas e game days.', 'Documente a ordem de bulkhead, breaker, timeout e retry.'],
  mistakes: ['Chamadas de rede sem timeout.', 'Retentar sem backoff e jitter e sem limite.', 'Retentar operações não idempotentes ou erros 4xx.', 'Circuit breaker sem fallback ou sem monitoramento.', 'Pool compartilhado entre dependências de criticidades diferentes.', 'Timeouts mais longos que o prazo do usuário.', 'Testar só o caminho feliz.'],
  market: R`**Resiliência** **é tema central de entrevistas de SRE e arquitetura**; **explicar a tempestade de retentativas, o jitter e o breaker (com números)** **mostra experiência com incidentes reais.**`,
  summary: R`Falhas em cascata nascem de dependências lentas, timeouts ausentes, retentativas agressivas e pools compartilhados. Medido: contra um serviço que trava, sem circuit breaker as 60 chamadas chegaram ao serviço (p50 de 1.001 ms com timeout de 1 s); com breaker só 16 chegaram (44 rejeitadas na hora, p50 0 ms) e, com timeout de 200 ms, só 10 (pico de 3 em voo); o breaker voltou a fechar 1.009 ms após a recuperação. Em 1.000 clientes retentando, o jitter reduziu o pico de retentativas de 900 para 527 e o total de 5.500 para 3.013 tentativas, enquanto o backoff sem jitter demorou 27,2 s; um bulkhead manteve a latência da dependência rápida em 10 ms contra 1.157 ms no pool compartilhado. Bibliotecas de resiliência, service mesh e chaos em infraestrutura real não foram executados.`,
  refs: [REF.awsRetries, REF.fowlerCircuitBreaker, REF.msCircuitBreaker, REF.msBulkhead, REF.msRetry, REF.sreCascading, REF.nodeHttp],
  cards: [
    { q: 'Por que um serviço lento é pior que um serviço fora do ar?', a: 'Quem o chama fica esperando e acumula requisições em voo, esgotando recursos e propagando a lentidão em cascata.' },
    { q: 'Para que serve o jitter?', a: 'Desincroniza as retentativas dos clientes; no laboratório reduziu o pico de 900 para 527 e o total de tentativas de 5.500 para 3.013.' },
    { q: 'O que o circuit breaker faz nos três estados?', a: 'Fechado: deixa passar e conta falhas; aberto: rejeita sem chamar; semiaberto: deixa passar uma sonda que fecha ou reabre o circuito.' },
    { q: 'Que problema o bulkhead resolve?', a: 'Uma dependência lenta esgotar um pool compartilhado: a rápida passou de p50 1.157 ms para 10 ms com pools separados.' }
  ]
},
{
  id: 'res-02', moduleId: 'm1', order: 2, minutes: 85, tags: ['idempotência', 'Idempotency-Key', 'POST', 'duplicatas', 'retentativas seguras', 'concorrência', '409', '422'],
  title: 'Idempotência: tornar operações seguras para repetir, com chaves de idempotência e duplicatas concorrentes',
  objectives: ['Distinguir métodos HTTP idempotentes e seguros e explicar por que POST precisa de ajuda', 'Implementar o padrão Idempotency-Key com estados (em andamento, concluído) e hash do corpo', 'Tratar duplicatas concorrentes e reutilização indevida de chave (409 e 422)', 'Relacionar idempotência a retentativas, outbox e consumidores'],
  intro: R`**A retentativa só é segura se repetir uma operação não repetir seu efeito.** **Isso é idempotência.** **Em pagamentos, pedidos e e-mails, uma requisição duplicada (por timeout do cliente, duplo clique, reentrega de mensagem) vira cobrança em dobro.** **Aqui você MEDE a diferença: 500 pagamentos lógicos com 728 requisições reais, com e sem chave de idempotência, sobre HTTP e SQLite.**`,
  theory: R`### Definição e semântica HTTP
**Idempotente:** **executar a operação uma vez ou N vezes deixa o sistema no mesmo estado** (**a resposta pode variar**). **RFC 9110:**
| Método | Seguro (não altera) | Idempotente |
|---|---|---|
| **GET, HEAD, OPTIONS** | **sim** | **sim** |
| **PUT, DELETE** | não | **sim** (**PUT define o estado; DELETE de novo continua apagado**) |
| **POST** | não | **não** (**cria algo novo a cada chamada**) |
| **PATCH** | não | **depende** (**"somar 10" não é; "definir X=10" é**) |
**POST é o problema**: **é o método de criar pedidos e cobrar. A solução é dar a uma requisição POST uma chave que identifique a intenção.**

### O problema (medido)
**500 pagamentos lógicos; cerca de 30% delas com 2 ou 3 requisições idênticas simultâneas (o cliente estourou o timeout e reenviou) = 728 requisições. O servidor leva 20 ms para "cobrar".**
**A) Sem chave: 728 cobranças** (**228 duplicadas**). **Cada requisição foi tratada como uma intenção nova.**
**O pior caso são as duplicatas CONCORRENTES:** **uma verificação "já cobrei?" seguida de uma cobrança tem uma janela de corrida; duas requisições passam na verificação ao mesmo tempo.** **A solução precisa ser atômica.**

### O padrão Idempotency-Key (medido)
**O cliente gera uma chave única por intenção** (**UUID**) **e a envia no cabeçalho §Idempotency-Key§ (**rascunho do IETF; usado por Stripe e outros**).** **O servidor:**
1. **Tenta inserir atomicamente a chave com o hash do corpo e o estado §em_andamento§** (**chave primária única**).
2. **Se inseriu: executa a operação, grava o resultado e marca §concluido§.**
3. **Se a chave já existe:**
   - **corpo diferente (hash ≠) → §422§ "chave reutilizada com outro corpo"** (**evita misturar intenções**);
   - **estado §em_andamento§ → §409§ "em andamento, tente novamente"** (**o cliente reenvia depois**);
   - **estado §concluido§ → devolve a MESMA resposta gravada** (***replay***), **sem executar de novo.**
§§§
INSERT INTO idem(chave, hash, estado) VALUES (?, ?, 'em_andamento');   -- falha se a chave existe (atômico)
-- ... executa a cobrança ...
UPDATE idem SET estado = 'concluido', status = 200, corpo = ? WHERE chave = ?;
§§§
**B) Com chave (medido): 728 requisições → 500 cobranças e 0 duplicadas; 228 respostas repetidas servidas do registro; 228 respostas §409§ para duplicatas concorrentes, que o cliente reenviou e recebeu §200§ (§"reenvio 200": 228§).** **Mesma chave com corpo diferente: §422§ e a cobrança original ficou intacta (1000).**

### Detalhes de projeto
- **Chave por intenção, gerada no cliente** (**antes da primeira tentativa, reutilizada nas retentativas**); **não derive de dados que podem repetir legitimamente** (**duas compras iguais seguidas**).
- **Hash do corpo (e do caminho/método)** **para detectar reutilização incorreta.**
- **Atomicidade:** **a inserção da chave e o efeito devem formar uma unidade lógica.** **Na prática, o efeito e a gravação da chave concluída devem estar na MESMA transação do banco quando o efeito é local** (**o laboratório faz um efeito local e grava o resultado em seguida; uma queda entre os dois deixaria a chave §em_andamento§ para sempre, então é preciso um tempo limite e uma recuperação**).
- **Efeitos externos** (**gateway de pagamento, e-mail**): **passe a chave ao provedor, que também oferece idempotência** (**Stripe, etc.**), **para que uma retentativa interna não duplique no externo.**
- **Expiração:** **guarde chaves por um período compatível com as retentativas** (**horas a dias**), **e limpe depois.**
- **Escopo:** **a chave vale por cliente/conta** (**evita colisão entre clientes**).
- **Resposta:** **replay devolve o mesmo status e corpo** (**inclusive erros definitivos**; **erros transitórios podem permitir nova tentativa**).

### Idempotência natural
**Prefira operações naturalmente idempotentes quando possível:** **"definir o status como pago" em vez de "somar"; "inserir se não existir" (§INSERT ... ON CONFLICT DO NOTHING§); "criar com identificador gerado pelo cliente" (§PUT /pedidos/{id}§).** **Elas dispensam o registro de chaves e continuam seguras sob reexecução.**

### Idempotência em mensageria
**Entrega pelo menos uma vez (aula de EDA) exige consumidor idempotente:** **a chave é o id da mensagem; o registro é a *inbox*; o resultado do laboratório anterior: 212 efeitos duplicados → 0.** **O padrão é o mesmo em HTTP e em filas.** **O *outbox* resolve o lado do produtor; a idempotência, o do consumidor.**

### Erros comuns
- **Verificar e inserir em dois passos não atômicos** (**corrida**).
- **Gerar a chave no servidor a cada requisição** (**não protege nada**).
- **Chave por usuário e dia** (**bloqueia compras legítimas**).
- **Não comparar o corpo** (**reutilização silenciosa com dados diferentes**).
- **Reexecutar o efeito quando a chave está "em andamento".**
- **Guardar chaves para sempre ou por pouco tempo demais.**
- **Retentar POST sem chave.**

### Executado e não executado
**Executado:** **HTTP real em loopback, SQLite, 500 pagamentos e 728 requisições com e sem chave, 409 e 422.** **Não executado:** **gateway de pagamento real, recuperação de chaves órfãs (§em_andamento§ por queda), transação única efeito+chave, replicação do registro de chaves entre instâncias, expiração.**`,
  concepts: [
    { term: 'Idempotência', def: 'Propriedade de uma operação que pode ser repetida sem alterar o resultado além da primeira execução.' },
    { term: 'Idempotency-Key', def: 'Cabeçalho com uma chave de intenção que permite ao servidor reconhecer e deduplicar requisições repetidas.' },
    { term: 'Método seguro', def: 'Método HTTP que não altera o estado do servidor, como GET.' },
    { term: 'Replay de resposta', def: 'Devolução da resposta gravada de uma execução anterior para uma requisição repetida.' },
    { term: 'Hash do corpo', def: 'Resumo do conteúdo da requisição usado para detectar reutilização de uma chave com dados diferentes.' },
    { term: 'Duplicata concorrente', def: 'Requisição idêntica que chega enquanto a original ainda está sendo processada.' },
    { term: 'Idempotência natural', def: 'Operação cujo efeito é o mesmo quando repetida, como definir um valor.' },
    { term: 'Janela de corrida', def: 'Intervalo entre verificar e agir em que outra operação pode interferir.' }
  ],
  examples: R`**Analogia:** **o recibo numerado no caixa**: **você entrega o comprovante nº 4812 e, se o atendente já processou o 4812, em vez de cobrar de novo ele devolve o mesmo recibo.** **Se alguém chega com o nº 4812 mas o carrinho diferente, o atendente recusa** (§422§). **Se o 4812 está sendo processado agora, ele pede para esperar** (§409§).

**Exemplo concreto (medido):** **728 requisições para 500 pagamentos: sem chave, 728 cobranças (228 duplicadas); com chave, 500 cobranças e 0 duplicadas, 228 replays e 228 respostas 409 reenviadas com sucesso; mesma chave com corpo diferente deu 422 sem alterar a cobrança.**`,
  code: [
    { title: 'Servidor com Idempotency-Key (idempotencia.mjs, trecho)', lang: 'javascript', code: R`try { db.prepare("insert into idem(chave,hash,estado) values (?,?,'em_andamento')").run(chave, hashCorpo(b)); }
catch {   // a chave já existe: duplicata
  const r = db.prepare('select * from idem where chave=?').get(chave);
  if (r.hash !== hashCorpo(b)) return responder(422, { erro: 'chave reutilizada com outro corpo' });
  if (r.estado === 'em_andamento') return responder(409, { erro: 'em andamento, tente novamente' });
  return responder(r.status, JSON.parse(r.corpo));                          // replay
}
const resp = await cobrar();
db.prepare("update idem set estado='concluido', status=200, corpo=? where chave=?").run(JSON.stringify(resp), chave);
responder(200, resp);`, notes: [{ l: 1, t: 'Inserção atômica: só uma requisição "ganha" a chave.' }, { l: 4, t: 'Comparar o corpo evita reutilização indevida.' }] },
    { title: 'Cliente que reenvia com a mesma chave', lang: 'javascript', code: R`const chave = crypto.randomUUID();                  // uma por intenção, antes da 1ª tentativa
let r;
do { r = await post('/pagar', corpo, { 'Idempotency-Key': chave }); if (r.status === 409) await esperar(15); }
while (r.status === 409);                            // em andamento: tentar de novo com a MESMA chave`, notes: [{ l: 1, t: 'A mesma chave em todas as tentativas.' }, { l: 4, t: '409 significa "aguarde"; não gere outra chave.' }] }
  ],
  bestPractices: ['Gere a chave no cliente, por intenção, e reutilize-a nas retentativas.', 'Insira a chave de forma atômica e compare o hash do corpo.', 'Devolva o replay da resposta e use 409 para em andamento e 422 para reutilização incorreta.', 'Prefira operações naturalmente idempotentes quando possível.', 'Propague chaves aos provedores externos e guarde as chaves por um período adequado, por cliente.', 'Planeje a recuperação de chaves órfãs e grave efeito e chave na mesma transação sempre que o efeito for local.', 'Trate consumidores de mensagens com a mesma ideia (inbox).'],
  mistakes: ['Verificar e depois inserir sem atomicidade.', 'Chave gerada no servidor ou derivada de dados repetíveis.', 'Não comparar o corpo.', 'Reexecutar quando a chave está em andamento.', 'Retentar POST sem chave de idempotência.', 'Não limpar chaves antigas ou limpar cedo demais.', 'Esquecer que o provedor externo também precisa da chave.'],
  market: R`**Idempotência** **é conhecimento obrigatório em pagamentos e e-commerce**; **explicar a corrida das duplicatas concorrentes e o padrão Idempotency-Key** **é pergunta clássica de entrevistas de backend sênior.**`,
  summary: R`Idempotência permite repetir uma operação sem repetir o efeito; GET, PUT e DELETE são idempotentes e POST não é. O padrão Idempotency-Key insere a chave de forma atômica com o hash do corpo e o estado, responde 409 para duplicatas em andamento, 422 para reutilização com outro corpo e faz replay da resposta gravada. Medido em HTTP real com SQLite: 500 pagamentos lógicos geraram 728 requisições; sem chave houve 728 cobranças (228 duplicadas); com chave, 500 cobranças e 0 duplicadas, 228 replays e 228 respostas 409 reenviadas com sucesso. Operações naturalmente idempotentes e consumidores com inbox seguem a mesma lógica. Recuperação de chaves órfãs e gateways reais não foram executados.`,
  refs: [REF.rfc9110, REF.idempotencyKey, REF.stripeIdem, REF.nodeHttp],
  cards: [
    { q: 'Por que POST precisa de uma chave de idempotência?', a: 'POST não é idempotente: cada repetição cria algo novo; a chave permite ao servidor reconhecer a mesma intenção.' },
    { q: 'O que significam 409 e 422 no padrão Idempotency-Key?', a: '409: a mesma chave ainda está em andamento (tente depois); 422: a chave foi reutilizada com outro corpo.' },
    { q: 'Por que a inserção da chave deve ser atômica?', a: 'Para evitar a janela de corrida em que duas requisições idênticas concorrentes passam na verificação e executam duas vezes.' },
    { q: 'Qual o resultado medido?', a: '728 requisições para 500 pagamentos: 228 cobranças duplicadas sem chave e 0 com chave.' }
  ]
},
{
  id: 'res-03', moduleId: 'm2', order: 3, minutes: 85, tags: ['modularidade', 'isolamento de falhas', 'células', 'raio de impacto', 'degradação graciosa', 'fallback', 'feature flags', 'load shedding'],
  title: 'Modularidade para resiliência: isolar falhas, reduzir o raio de impacto e degradar com graça',
  objectives: ['Relacionar modularidade, acoplamento e raio de impacto de uma falha', 'Aplicar fronteiras de falha: bulkheads, células e isolamento de tenants, e medir o efeito', 'Projetar degradação graciosa, fallbacks, feature flags e load shedding', 'Classificar dependências por criticidade e decidir o comportamento em falha'],
  intro: R`**Um sistema modular não é só mais fácil de entender: ele limita o estrago.** **Quando uma parte falha, a pergunta de arquitetura é: **quanto do resto cai junto?** **Isso é o *raio de impacto* (*blast radius*).** **Esta aula mostra como fronteiras (de módulos, de recursos, de células) reduzem esse raio, mede o efeito de dividir um sistema em células e discute degradar com graça em vez de falhar por inteiro.**`,
  theory: R`### Modularidade e falha
**Acoplamento forte transforma falhas locais em falhas globais.** **Módulos com fronteiras claras** (**C8.1**) **fazem duas coisas pela resiliência:** (**1**) **tornam explícitas as dependências, e portanto os pontos de falha;** (**2**) **permitem aplicar proteção por fronteira** (**timeouts, breakers, bulkheads, filas**). **Resiliência é uma propriedade das fronteiras**: **onde há chamada entre módulos, há um ponto onde falhar rápido, degradar ou isolar.**
**Tipos de fronteira de falha:**
| Fronteira | Isola | Exemplo |
|---|---|---|
| **Processo/contêiner** | **falha de memória e travamentos** | **worker separado para PDFs** |
| **Pool de recursos (bulkhead)** | **esgotamento de threads, conexões, concorrência** | **pool por dependência (medido na aula 1: 1.157 ms → 10 ms)** |
| **Fila** | **picos e lentidão do consumidor** | **fila entre pedido e e-mail** |
| **Zona de disponibilidade** | **falha de datacenter** | **instâncias em 2 AZs (C6.4)** |
| **Célula** | **falha de qualquer natureza dentro de uma partição de clientes** | **5 células de 2 clientes cada** |
| **Região** | **falha regional** | **replicação multirregião** |

### Células e o raio de impacto (medido)
**Uma arquitetura em células replica uma pilha completa e independente (instâncias, banco, filas) e distribui os clientes entre as células; cada célula tem capacidade limitada e uma falha ou sobrecarga fica contida nela.**
**Simulação: 10 clientes, capacidade total de 100 requisições/s; 1 cliente barulhento com demanda de 200/s e os outros 9 com 8/s.**
| Arquitetura | Clientes degradados | Observação |
|---|---|---|
| **A) pool compartilhado** | **10 de 10** | **todos recebem 37% do que pedem** |
| **B) 5 células de 20/s (2 clientes por célula)** | **2 de 10** | **a célula do barulhento atende 9,6%; as outras 4 atendem 100%** |
**Leitura:** **dividir em 5 células reduziu o raio de impacto de 100% para 20% dos clientes.** **Custos:** **capacidade ociosa por célula (menos compartilhamento estatístico), mais operação** (**N pilhas**), **roteamento de clientes a células e dificuldades para operações entre células.** **Boa prática: células pequenas o bastante para limitar o impacto e grandes o bastante para serem econômicas; cliente barulhento pode ser movido para uma célula própria.** **Não executado: infraestrutura de células real; o cálculo é uma simulação do modelo de capacidade proporcional.**

### Degradação graciosa e fallbacks
**Quando uma dependência falha, o objetivo é continuar entregando o essencial.**
- **Fallback com cache:** **mostrar o último valor conhecido** (**preços de ontem em vez de erro**).
- **Valor padrão:** **recomendações genéricas se o serviço de personalização cair.**
- **Funcionalidade reduzida:** **desligar partes não essenciais** (**avaliações, sugestões**).
- **Modo somente leitura.**
- **Fila e confirmação posterior:** **aceitar o pedido e processar o pagamento depois.**
- **Fail-open x fail-closed:** **em segurança, negar quando a verificação falha** (**fail-closed**); **em recomendações, mostrar algo** (**fail-open**). **Decida por dependência.**
**Classifique as dependências:** **críticas** (**sem elas não há serviço: banco de pedidos**), **importantes** (**degradam a experiência**) **e opcionais** (**enfeites**); **cada classe tem timeout, breaker e fallback próprios.** **Teste os fallbacks: um fallback nunca exercitado não funciona quando precisa.**

### Feature flags e kill switches
**Interruptores em tempo de execução permitem desligar funcionalidades problemáticas ou caras sem novo deploy** (***kill switch***) **e liberar gradualmente** (**C6.2**). **Garanta que o sistema de flags tenha valor padrão seguro quando indisponível** (**e que ele próprio não vire ponto único de falha**).

### Load shedding e backpressure
**Sob sobrecarga, tentar atender todo mundo derruba todos.** **Descartar parte da carga mantém o resto saudável:**
- **Limites de concorrência e de fila** (**filas limitadas; rejeitar com §503§/§429§ ao encher**).
- **Prioridade:** **proteger as requisições críticas** (**pagamento antes de relatório**).
- **Rejeitar cedo e barato** (**antes de gastar recursos**).
- **Backpressure:** **o consumidor sinaliza ao produtor para desacelerar** (**filas, streams, §429§ com §Retry-After§**).
**A curva da fila (aula 4) mostra por quê: acima de ~90% de utilização o tempo de resposta explode; rejeitar cedo mantém a utilização no joelho da curva.** **Combine com retentativas com orçamento** (**aula 1**) **para não alimentar a sobrecarga.**

### Modularidade no código e na operação
- **Dependências explícitas e testáveis** (**injeção; portas**).
- **Contratos versionados** (**mudanças em um módulo não derrubam consumidores**).
- **Implantação independente quando houver ganho** (**C8.1: o custo da rede também é um risco de falha**).
- **Configuração e segredos por módulo/célula.**
- **Observabilidade por fronteira** (**métricas de cada chamada entre módulos: taxa, erros, latência, saturação**).

### Armadilhas
- **Modularidade só no código e dependência compartilhada em tudo** (**banco, cache, fila únicos**): **o raio continua o mesmo.**
- **Muitos serviços pequenos com cadeias síncronas** (**disponibilidade em série cai, C8.1**).
- **Fallback que depende da mesma dependência que falhou.**
- **Células sem isolamento de dados.**
- **Feature flags sem limpeza.**
- **Shedding sem prioridades** (**descarta o que importa**).

### Executado e não executado
**Executado:** **simulação de células x pool compartilhado (10 de 10 contra 2 de 10), bulkhead real (aula 1).** **Não executado:** **células em infraestrutura real, roteamento por célula, fallbacks, feature flags e shedding implementados.**`,
  concepts: [
    { term: 'Raio de impacto', def: 'Extensão do sistema ou dos usuários afetados por uma falha.' },
    { term: 'Arquitetura em células', def: 'Replicação de uma pilha completa e independente, com clientes distribuídos entre as réplicas, para conter falhas.' },
    { term: 'Degradação graciosa', def: 'Continuar entregando o essencial com funcionalidade reduzida quando partes falham.' },
    { term: 'Fallback', def: 'Alternativa usada quando a operação principal falha, como cache ou valor padrão.' },
    { term: 'Kill switch', def: 'Interruptor que desliga uma funcionalidade em tempo de execução sem novo deploy.' },
    { term: 'Load shedding', def: 'Descarte deliberado de parte da carga para manter o sistema saudável sob sobrecarga.' },
    { term: 'Backpressure', def: 'Sinal do consumidor ao produtor para reduzir o ritmo.' },
    { term: 'Fail-closed', def: 'Comportamento de negar o acesso ou a operação quando a verificação falha.' }
  ],
  examples: R`**Analogia:** **um navio com compartimentos estanques**: **uma avaria inunda um compartimento e o resto flutua** (**bulkhead/célula**). **Se faltar água quente, o hotel continua funcionando e oferece chuveiro frio** (**degradação graciosa**); **se o salão enche demais, o porteiro segura a fila na porta em vez de deixar todos entrarem e travarem as saídas** (**load shedding**).

**Exemplo concreto (medido, simulação):** **com um cliente barulhento num pool compartilhado, 10 de 10 clientes foram degradados (37% atendido); com 5 células de 2 clientes, só 2 de 10 foram afetados e as outras 4 células atenderam 100%.**`,
  code: [
    { title: 'Capacidade proporcional: quanto cada cliente é atendido (simulacoes.mjs, trecho)', lang: 'javascript', code: R`const servido = (demandas, cap) => {
  const soma = demandas.reduce((a, b) => a + b, 0);
  return soma <= cap ? demandas.map(() => 1) : demandas.map(() => cap / soma);   // fração atendida
};
const demanda = [200, ...Array(9).fill(8)];
servido(demanda, 100);                                    // pool compartilhado: todos ~0,37
// 5 células de capacidade 20, 2 clientes cada: só a célula do barulhento degrada
for (const c of [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]) servido(c.map((i) => demanda[i]), 20);`, notes: [{ l: 3, t: 'Acima da capacidade, todos recebem a mesma fração.' }, { l: 7, t: 'A contenção por célula limita o raio de impacto.' }] },
    { title: 'Fallback com cache e valor padrão', lang: 'javascript', code: R`async function recomendacoes(usuario) {
  try { const r = await breaker.executar(() => servico.buscar(usuario)); cache.set(usuario, r); return r; }
  catch { return cache.get(usuario) ?? PADRAO; }   // último valor conhecido, senão um padrão genérico
}`, notes: [{ l: 3, t: 'Degradação graciosa: nunca devolver erro para algo opcional.' }] }
  ],
  bestPractices: ['Trate cada fronteira entre módulos como ponto de proteção (timeout, breaker, bulkhead).', 'Classifique dependências por criticidade e defina fallback, timeout e breaker por classe.', 'Reduza o raio de impacto com bulkheads, filas e células, isolando também os dados.', 'Teste os fallbacks regularmente e evite que dependam do que falhou.', 'Tenha kill switches com valor padrão seguro e limpe as flags antigas.', 'Faça load shedding com prioridades, filas limitadas e rejeição antecipada.', 'Observe cada fronteira com métricas de taxa, erros, latência e saturação.'],
  mistakes: ['Dividir o código mas compartilhar banco, cache e fila entre tudo.', 'Cadeias síncronas longas entre serviços pequenos.', 'Fallback nunca testado ou dependente da mesma falha.', 'Filas ilimitadas.', 'Load shedding sem prioridade.', 'Células sem isolamento de dados.', 'Sistema de feature flags que vira ponto único de falha.'],
  market: R`**Raio de impacto e degradação graciosa** **são o vocabulário de SRE e arquitetura de plataformas de alta disponibilidade**; **explicar células e shedding com exemplo** **diferencia perfis sênior.**`,
  summary: R`Modularidade aumenta a resiliência quando cada fronteira vira ponto de proteção e isolamento, reduzindo o raio de impacto. Em uma simulação com 10 clientes e um barulhento, o pool compartilhado degradou 10 de 10 (37% atendido) enquanto 5 células de 2 clientes degradaram 2 de 10, com as outras 4 atendendo 100%; um bulkhead real mantinha a dependência rápida em 10 ms contra 1.157 ms. Degradação graciosa usa fallbacks (cache, padrão, funcionalidade reduzida), kill switches e feature flags; load shedding e backpressure mantêm a utilização longe do joelho da curva. Dependências devem ser classificadas por criticidade. Células e fallbacks em infraestrutura real não foram executados.`,
  refs: [REF.cellBased, REF.msBulkhead, REF.awsShedding, REF.sreOverload, REF.sreCascading],
  cards: [
    { q: 'O que é raio de impacto?', a: 'A extensão do sistema ou dos usuários afetados por uma falha; células e bulkheads o reduzem.' },
    { q: 'O que a simulação de células mostrou?', a: 'Com um cliente barulhento, o pool compartilhado degradou 10 de 10 clientes e 5 células degradaram 2 de 10.' },
    { q: 'O que é degradação graciosa?', a: 'Continuar entregando o essencial, com cache, valores padrão ou funcionalidade reduzida, quando partes falham.' },
    { q: 'Por que fazer load shedding?', a: 'Sob sobrecarga, atender todos derruba todos; descartar parte, com prioridades e rejeição antecipada, mantém o restante saudável.' }
  ]
},
{
  id: 'res-04', moduleId: 'm2', order: 4, minutes: 100, tags: ['alta escala', 'teoria das filas', 'Little', 'latência de cauda', 'capacidade', 'folga', 'stateless', 'SLO'],
  title: 'Arquitetura para alta escala: filas, utilização, latência de cauda e capacidade, com a curva do taco de hóquei medida',
  objectives: ['Aplicar a teoria das filas básica (lei de Little, M/M/1) ao dimensionamento', 'Interpretar a curva em que a latência explode com a utilização e definir folga de capacidade', 'Explicar a amplificação da latência de cauda em chamadas em fan-out', 'Listar princípios de arquitetura para escalar (sem estado, particionamento, assíncrono, cache) e como medir com SLOs'],
  intro: R`**Escalar não é "comprar mais servidores": é entender onde a latência explode, quanto de folga se precisa e quais componentes seguram o crescimento.** **A teoria das filas dá uma lente simples e poderosa.** **Aqui você simula uma fila M/M/1 (200.000 requisições por ponto) e vê a "curva do taco de hóquei": 20 ms a 50% de utilização, mais de 200 ms a 95% e quase um segundo a 99%.** **Depois, as consequências para arquitetura.**`,
  theory: R`### Lei de Little
**Em um sistema estável: **L = λ × W**, **em que L é o número médio de itens no sistema, λ a taxa de chegada e W o tempo médio que cada item passa nele.** **Vale para filas, servidores, pools e sistemas inteiros, sem hipóteses sobre distribuições.**
**Usos práticos:**
- **Concorrência necessária:** **200 requisições/s × 0,25 s = 50 requisições simultâneas em execução** (**dimensione threads, conexões e pools** (**C8.6**)).
- **Tamanho da fila de mensagens:** **λ × tempo de espera.**
- **Funções serverless** (**C6.4**): **concorrência = taxa × duração.**
**Se o pool de conexões do banco tem 20 e sua demanda é 50 simultâneas, requisições vão esperar: a lei de Little mostra por quê.**

### A fila M/M/1 (medida)
**Modelo simples: chegadas aleatórias (Poisson, taxa λ), serviço exponencial com taxa μ, um servidor.** **Utilização ρ = λ/μ.** **Tempo médio de resposta teórico: W = 1/(μ − λ).** **Simulação do laboratório** (**μ = 100 req/s, 200.000 requisições por ponto, sementes fixas**):
| Utilização | Resposta média simulada | Teoria 1/(μ−λ) | p99 simulado |
|---|---|---|---|
| **50%** | **19,9 ms** | **20,0 ms** | **92 ms** |
| **70%** | **33,3 ms** | **33,3 ms** | **152 ms** |
| **80%** | **50,9 ms** | **50,0 ms** | **231 ms** |
| **90%** | **98,7 ms** | **100,0 ms** | **444 ms** |
| **95%** | **206,7 ms** | **200,0 ms** | **875 ms** |
| **99%** | **965,7 ms** | **1.000,0 ms** | **2.845 ms** |
**A simulação confere com a teoria.** **O tempo de serviço puro é de 10 ms (1/μ): a 50% de utilização a resposta média é o dobro disso, a 90% é 10 vezes e a 99% é 100 vezes.** **O p99 é cerca de 4,6 vezes a média em todas as utilizações.** **É a curva do taco de hóquei: a latência cresce devagar e depois dispara perto de 100%.**
**Consequências de arquitetura:**
1. **Nunca dimensione para 100% de utilização**: **a latência tende ao infinito e qualquer pico enfileira.** **Metas típicas: 50–70% de utilização média em recursos com latência crítica** (**o "joelho" da curva está em torno de 70–80%**).
2. **A folga (*headroom*) paga a variabilidade**: **picos, falhas de instâncias** (**N+1/N+2**), **degradações e deploys.**
3. **Reduzir a variabilidade ajuda tanto quanto reduzir a média** (**tempos de serviço constantes, sem requisições gigantes no mesmo pool**).
4. **Filas limitadas e rejeição antecipada** (**aula 3**) **mantêm a utilização no trecho plano da curva.**
5. **Várias instâncias com fila compartilhada** (**M/M/c**) **têm esperas bem menores que filas separadas para a mesma capacidade total**: **balanceie por menor fila, não por rodízio cego** (**C6.3: least_conn**).
**Limite do modelo:** **sistemas reais têm cauda pesada, correlação, retentativas e múltiplos estágios; o M/M/1 é uma lente, não uma previsão.**

### Latência de cauda e fan-out
**Quando uma requisição chama N serviços em paralelo e espera todos, a chance de pelo menos um estar lento cresce depressa:** **P(pelo menos um acima do p99) = 1 − 0,99^N.**
| Chamadas em paralelo (N) | Chance de a requisição sofrer uma resposta acima do p99 |
|---|---|
| **1** | **1,0%** |
| **10** | **9,6%** |
| **100** | **63,4%** |
**Por isso o "p99 de cada serviço" não é o p99 do usuário.** **Estratégias (*The Tail at Scale*):** **requisições duplicadas para réplicas com cancelamento (*hedged requests*), timeouts curtos e retentativa em outra réplica, microparticionamento e balanceamento, redução de variabilidade, degradar resultados parciais** (**mostrar o que chegou**).

### Princípios de arquitetura para escalar
1. **Serviços sem estado (*stateless*):** **qualquer instância atende qualquer requisição; sessão em armazenamento compartilhado ou em tokens; escala horizontal trivial** (**C8.6**).
2. **Particionamento (*sharding*) dos dados:** **por chave, para além do limite de um nó; cuidado com *hot keys* e rebalanceamento** (**C8.8**).
3. **Assíncrono:** **filas absorvem picos e desacoplam ritmos** (**C8.4**).
4. **Cache em várias camadas:** **CDN, cache de aplicação, cache de banco** (**C8.6**).
5. **Replicação de leitura e CQRS** (**C8.2**).
6. **Evitar pontos únicos de contenção** (**um contador global, um lock distribuído**).
7. **Limitar e priorizar** (**rate limit, quotas, shedding**).
8. **Projetar para falha** (**aulas 1 e 3**).
9. **Medir** (**métricas, SLOs, testes de carga, C8.7**).

### SLOs e orçamento de erro
**Defina o objetivo em termos do usuário** (**ex.: 99,9% das requisições < 300 ms**) **e use o orçamento de erro** (**0,1%**) **para decidir entre velocidade de mudança e confiabilidade** (**C6.6**). **Latência por percentis (p50/p95/p99), não médias.** **Dimensione a capacidade a partir do SLO: qual utilização mantém o p99 dentro do objetivo?** **(No modelo medido: p99 de 444 ms a 90%; de 152 ms a 70%.)**

### Planejamento de capacidade (introdução)
**Passos:** **estimar a demanda (crescimento, sazonalidade) → medir a capacidade por instância sob carga (teste de carga, C8.7) → calcular instâncias para a utilização-alvo + N+1 → revisar com métricas reais.** **Exemplo conceitual: pico previsto de 3.000 req/s; uma instância sustenta 400 req/s a 70% de utilização (medido em teste); são necessárias 3.000 / 400 ≈ 8 instâncias + 1 de reserva = 9.** **(Números ilustrativos, não do laboratório.)**

### Erros comuns
- **Dimensionar pela média em vez do pico e pelos 100% de utilização.**
- **Ignorar a variabilidade e as caudas.**
- **Escalar o que não é o gargalo.**
- **Filas ilimitadas.**
- **Estado em memória das instâncias (impede escalar horizontalmente).**
- **Confiar em "autoscaling" sem entender o tempo de aquecimento e os limites a jusante** (**o banco**).

### Executado e não executado
**Executado:** **simulação M/M/1 com 6 níveis de utilização (200.000 requisições cada), cálculo de fan-out.** **Não executado:** **testes de carga reais (C8.7), autoscaling, M/M/c, hedged requests, particionamento.**`,
  concepts: [
    { term: 'Lei de Little', def: 'Relação L = λ × W entre o número médio de itens no sistema, a taxa de chegada e o tempo médio no sistema.' },
    { term: 'Utilização', def: 'Fração do tempo ou da capacidade de um recurso que está ocupada.' },
    { term: 'Fila M/M/1', def: 'Modelo de fila com chegadas de Poisson, serviço exponencial e um servidor.' },
    { term: 'Headroom', def: 'Folga de capacidade mantida para absorver picos, falhas e variabilidade.' },
    { term: 'Latência de cauda', def: 'Latência dos percentis mais altos (p99, p99.9), que afeta mais usuários em chamadas em fan-out.' },
    { term: 'Hedged request', def: 'Envio de uma requisição duplicada a outra réplica após um atraso, usando a primeira resposta.' },
    { term: 'Stateless', def: 'Serviço sem estado de sessão local, em que qualquer instância atende qualquer requisição.' },
    { term: 'SLO', def: 'Objetivo de nível de serviço, como uma porcentagem de requisições dentro de um limite de latência.' }
  ],
  examples: R`**Analogia:** **o caixa do supermercado**: **com o caixa ocupado metade do tempo, quase ninguém espera; com 95% de ocupação, uma pequena variação forma uma fila enorme que demora a esvaziar.** **Dimensionar para "caixa sempre ocupado" parece eficiente e é a receita da fila na porta.** **E quando sua compra exige passar por 100 caixas ao mesmo tempo e esperar todos, quase certamente um deles terá um cliente lento** (**latência de cauda**).

**Exemplo concreto (medido):** **numa fila com serviço de 10 ms, a resposta média foi 19,9 ms a 50% de utilização, 98,7 ms a 90% e 965,7 ms a 99%; o p99 chegou a 2.845 ms; e 100 chamadas em paralelo dão 63,4% de chance de pelo menos uma exceder o p99.**`,
  code: [
    { title: 'Simulação de fila M/M/1 (simulacoes.mjs, trecho)', lang: 'javascript', code: R`const mm1 = (rho, semente) => {
  const r = prng(semente), mu = 100, lam = rho * mu, exp = (taxa) => -Math.log(1 - r()) / taxa;
  let chegada = 0, livre = 0; const resp = [];
  for (let i = 0; i < 200000; i++) {
    chegada += exp(lam);                                   // próxima chegada
    const inicio = Math.max(chegada, livre);               // espera se o servidor estiver ocupado
    livre = inicio + exp(mu);                              // fim do atendimento
    resp.push((livre - chegada) * 1000);                   // tempo de resposta em ms
  }
  return { media: resp.reduce((a, b) => a + b, 0) / resp.length, p99: pct(resp, 0.99), teoria: 1000 / (mu - lam) };
};`, notes: [{ l: 5, t: 'Intervalos entre chegadas exponenciais.' }, { l: 7, t: 'Tempos de serviço exponenciais.' }] },
    { title: 'Concorrência (Little) e cauda em fan-out', lang: 'javascript', code: R`const concorrencia = (taxaPorSegundo, duracaoSegundos) => Math.ceil(taxaPorSegundo * duracaoSegundos);   // 200 * 0,25 = 50
const caudaFanout = (p, n) => 1 - (1 - p) ** n;          // p = 0,01 (acima do p99); n = 100 → ≈ 0,634`, notes: [{ l: 1, t: 'Dimensiona pools e funções.' }, { l: 2, t: 'Probabilidade de pelo menos uma chamada lenta.' }] }
  ],
  bestPractices: ['Dimensione para uma utilização-alvo (por exemplo, 50 a 70%) e some N+1 de redundância, não para 100%.', 'Use a lei de Little para dimensionar pools, filas e concorrência.', 'Mantenha filas limitadas e rejeite cedo sob sobrecarga.', 'Meça percentis e projete para a cauda, especialmente em fan-out.', 'Mantenha os serviços sem estado e escale horizontalmente o que for o gargalo.', 'Particione dados e use assíncrono e cache onde fizer sentido.', 'Defina SLOs e planeje a capacidade a partir de testes de carga.'],
  mistakes: ['Dimensionar pela média e por 100% de utilização.', 'Ignorar a variabilidade e a cauda.', 'Escalar um componente que não é o gargalo.', 'Filas e pools ilimitados.', 'Estado de sessão em memória da instância.', 'Confiar em autoscaling sem considerar limites a jusante.', 'Usar o modelo M/M/1 como previsão em vez de lente.'],
  market: R`**Dimensionamento e latência de cauda** **são tópicos de System Design e SRE**; **explicar por que 90% de utilização é perigosa e o efeito do fan-out** **demonstra raciocínio quantitativo.**`,
  summary: R`A lei de Little (L = λ × W) dimensiona concorrência, pools e filas. Na simulação de uma fila M/M/1 com serviço de 10 ms (200.000 requisições por ponto), a resposta média foi 19,9 ms a 50% de utilização, 33,3 ms a 70%, 50,9 ms a 80%, 98,7 ms a 90%, 206,7 ms a 95% e 965,7 ms a 99%, em linha com 1/(μ−λ), e o p99 foi cerca de 4,6 vezes a média (2.845 ms a 99%). Por isso se dimensiona com folga (50 a 70%) e N+1. Em fan-out, 100 chamadas dão 63,4% de chance de pelo menos uma exceder o p99. Princípios: serviços sem estado, particionamento, assíncrono, cache, limites, SLOs e testes de carga. Testes de carga reais, autoscaling e M/M/c não foram executados.`,
  refs: [REF.tailAtScale, REF.sreSlo, REF.sreOverload, REF.awsShedding],
  cards: [
    { q: 'O que diz a lei de Little?', a: 'L = λ × W: o número médio no sistema é a taxa de chegada vezes o tempo médio de permanência (200 req/s × 0,25 s = 50 simultâneas).' },
    { q: 'Por que não dimensionar para 100% de utilização?', a: 'A latência explode perto de 100% (medido: 19,9 ms a 50%, 206,7 ms a 95%, 965,7 ms a 99%) e qualquer pico forma fila.' },
    { q: 'Por que o p99 de cada serviço não é o p99 do usuário em fan-out?', a: 'Com N chamadas em paralelo, a chance de pelo menos uma lenta é 1 − 0,99^N: 63,4% com 100 chamadas.' },
    { q: 'Que princípios facilitam escalar?', a: 'Serviços sem estado, particionamento, assíncrono, cache, limites e medição por SLOs.' }
  ]
}
];
