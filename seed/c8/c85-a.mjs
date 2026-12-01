// C8.5 — Resiliência em mensageria (retentativas, DLQ, circuit breaker, consistência eventual). Aulas 1 a 4.
import { REF as B } from './c84-a.mjs';
import { REF as RS } from './c83-a.mjs';
const R = String.raw;

export const REF = {
  ...B,
  awsRetries: RS.awsRetries,
  fowlerCircuitBreaker: RS.fowlerCircuitBreaker,
  uberReprocessing: { title: 'Uber Engineering — Building Reliable Reprocessing and Dead Letter Queues with Apache Kafka', url: 'https://www.uber.com/blog/reliable-reprocessing/', kind: 'artigo' },
  saga: { title: 'microservices.io — Pattern: Saga', url: 'https://microservices.io/patterns/data/saga.html', kind: 'artigo' },
  idempotentConsumer: { title: 'microservices.io — Pattern: Idempotent Consumer', url: 'https://microservices.io/patterns/communication-style/idempotent-consumer.html', kind: 'artigo' },
  msCompeting: { title: 'Microsoft Learn — Competing Consumers pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers', kind: 'guia' },
  eventualConsistency: { title: 'Microsoft Learn — Data consistency primer', url: 'https://learn.microsoft.com/en-us/previous-versions/msp-n-p/dn589800(v=pandp.10)', kind: 'guia' },
  kafkaDocsConsumer: { title: 'KafkaJS — Consumer (pause, resume e seek)', url: 'https://kafka.js.org/docs/consuming', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'mres-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['retentativas', 'backoff', 'filas de espera', 'requeue', 'RabbitMQ', 'Kafka', 'retry topics', 'ordem por chave'],
  title: 'Retentativas em consumidores: requeue imediato, filas de espera e tópicos de retentativa, com o custo na ordem',
  objectives: ['Explicar por que o requeue imediato é perigoso e medir o seu efeito', 'Implementar retentativas com atraso crescente em RabbitMQ (TTL + DLX) e em Kafka (tópico de retentativa)', 'Entender o dilema entre bloquear e preservar a ordem e a solução de estacionar a chave', 'Decidir entre falhas transitórias e permanentes e definir limites de tentativas'],
  intro: R`**Um consumidor vai falhar: o banco dá timeout, o serviço chamado devolve 503, a mensagem tem um campo que ninguém previu.** **A pergunta é o que o sistema faz com a mensagem que falhou.** **Reenfileirar na hora é o caminho mais curto e o mais perigoso.** **Aqui você mede, em um RabbitMQ e um Kafka reais, o que três estratégias de retentativa fazem com 300 mensagens (3 delas venenosas) e com a ordem de 200 chaves.**`,
  theory: R`### Falhas transitórias, permanentes e venenosas
- **Transitória:** **vai passar sozinha** (**timeout, 503, deadlock, rede**). **Vale retentar, com atraso.**
- **Permanente:** **não vai passar** (**JSON inválido, regra de negócio violada, entidade inexistente**). **Retentar é desperdício: vá direto à dead letter** (**aula 2**).
- **Venenosa (*poison message*):** **uma mensagem que SEMPRE falha e que, mal tratada, bloqueia ou consome tudo.**
**Classificar o erro** (**por tipo de exceção ou código**) **é o primeiro passo.** **Na dúvida, trate como transitória, com número limitado de tentativas.**

### Estratégia A: requeue imediato (a armadilha)
**No RabbitMQ, §nack(m, false, true)§ devolve a mensagem à fila na hora, e ela é entregue de novo imediatamente.** **Medido (300 mensagens; 0, 1 ou 2 falhas transitórias cada = 594 entregas necessárias; 3 venenosas que sempre falham):**
| | Resultado |
|---|---|
| **concluídas** | **297 de 297 possíveis, em 40 ms** |
| **entregas totais em 3 s** | **35.193** (**as boas precisavam de 594**) |
| **entregas das 3 venenosas** | **≈ 11.530 cada, e continuariam** |
**Para as transitórias funcionou bem: retentar logo resolveu em 40 ms.** **Mas as venenosas viraram um laço apertado:** **mais de 35 mil entregas em 3 s, consumindo CPU do consumidor e do broker, ocupando o prefetch e gerando logs, sem chance de sucesso.** **Pior ainda quando a falha é por sobrecarga de uma dependência: o laço vira a tempestade de retentativas da C8.3.** **Requeue imediato só serve com limite de tentativas e para falhas muito curtas.**

### Estratégia B: filas de espera com atraso (RabbitMQ)
**O RabbitMQ não tem "entregar daqui a N segundos" nativo (existe um plugin), mas o TTL de fila + DLX constrói isso:**
§§§
q.main --falha--> q.wait.0 (TTL 100 ms) --expira--> DLX --> q.main
          --falha--> q.wait.1 (TTL 200 ms) ...  q.wait.4 (TTL 1.600 ms)
          --esgotou 5 tentativas--> q.dlq
§§§
**Cada tentativa vai para uma fila de espera com atraso crescente (100·2ⁿ ms); ao expirar, a mensagem volta à fila principal pelo DLX.** **O consumidor guarda o número da tentativa em um cabeçalho (§tentativas§) e, ao exceder o limite, publica na DLQ e confirma a original.**
**Medido (mesmas 300 mensagens):**
| | Resultado |
|---|---|
| **concluídas** | **297 de 297, em 458 ms** (**p50 160 ms, p99 458 ms**) |
| **entregas totais** | **609** (**594 das boas + 5 por venenosa × 3 = 15**) |
| **DLQ** | **3 mensagens (as venenosas)** |
**Custo em latência: as transitórias esperaram (p50 160 ms contra "40 ms para todas" do requeue); benefício: 609 entregas contra 35.193 e as venenosas pararam na DLQ.** **Detalhes:** **uma fila de espera por faixa de atraso (o TTL é por fila, e o TTL por mensagem só é respeitado no início da fila)**, **preservar o corpo e acrescentar metadados** (**tentativas, erro, hora**), **confirmar a original só depois de publicar na fila de espera** (**senão, uma queda no meio perde a mensagem; o inverso, duplica: consumidor idempotente**).

### Estratégia no Kafka: bloquear ou seguir?
**No Kafka não há "devolver a mensagem": o consumidor lê em ordem e o offset só avança.** **Duas opções:**
1. **Bloquear e repetir no lugar:** **o consumidor repete a mesma mensagem até dar certo.** **Preserva a ordem, mas trava a partição (aula 2: uma venenosa travou 500 de 999 mensagens).**
2. **Não bloquear:** **publicar a mensagem em um *tópico de retentativa* (§main.retry§, às vezes um por faixa de atraso) e avançar o offset; um segundo consumidor lê o tópico de retentativa, espera até o horário previsto e tenta de novo.** **Mantém o fluxo, mas QUEBRA A ORDEM:** **os eventos seguintes da mesma chave são processados antes do que falhou.**
**Medido (200 chaves × 3 eventos; em 40 chaves o evento 1 falha na 1ª tentativa; atraso de 100 ms):**
| Estratégia | Tempo | Chaves fora de ordem |
|---|---|---|
| **A) bloquear e repetir no lugar** | **4.030 ms** (**40 esperas de 100 ms em série**) | **0 de 200** |
| **B) tópico de retentativa e seguir** | **161 ms** | **40 de 200** |
| **C) B + estacionar a chave enquanto houver evento dela em retentativa** | **198 ms** | **0 de 200** |
**A estratégia C é a que preserva a ordem por chave sem travar o resto:** **se uma chave tem um evento em retentativa, os eventos posteriores dessa chave também vão ao tópico de retentativa (em ordem), enquanto as outras chaves seguem normalmente.** **Custo: estado (o conjunto de chaves "estacionadas", que precisa sobreviver a reinícios e rebalanceamentos: no laboratório estava em memória, o que seria insuficiente em produção).** **Alternativas que dispensam esse estado:** **consumidores com guarda de versão** (**aula 4**) **ou aceitar a ordem fraca onde ela não importa.**

### Backoff e orçamento
**Atrasos crescentes e com jitter** (**C8.3**): **100 ms, 200, 400, 800, 1.600 ms...,** **limite de tentativas (3 a 10) e de tempo total.** **Para falhas por sobrecarga, o atraso curto aumenta o dano; prefira breaker e pausa do consumo** (**aula 3**) **a retentativas rápidas.** **Atrasos longos** (**minutos, horas**) **servem para dependências com manutenção; use filas/tópicos de espera de faixas longas ou um agendador.**

### Quem retenta: consumidor ou infraestrutura
**Bibliotecas e frameworks oferecem retentativas e tópicos de retentativa prontos** (**Spring Kafka *RetryTopic*, bibliotecas de filas, serviços gerenciados com *redrive*, SQS com *visibility timeout* e DLQ**). **Entenda o que fazem sob o capô: o modelo é o mesmo deste laboratório.** **Em serviços gerenciados, a "retentativa" costuma ser a reentrega automática após o *visibility timeout*, com limite de recebimentos antes da DLQ.**

### Checklist de retentativas
- **Classifique falhas; só retente as transitórias.**
- **Limite tentativas e tempo; atraso crescente com jitter.**
- **Consumidor idempotente (reentrega pode duplicar).**
- **Guarde o contexto na mensagem retentada** (**tentativa, erro, origem**).
- **Decida o que a ordem exige** (**bloquear, estacionar a chave ou guarda de versão**).
- **Esgotou? vá à DLQ com o contexto** (**aula 2**).
- **Meça** (**entregas por mensagem, taxa de retentativa, tempo até o sucesso**).

### Executado e não executado
**Executado:** **requeue imediato e filas de espera com TTL + DLX + DLQ em um RabbitMQ real; retentativa bloqueante, em tópico e com chave estacionada em um Kafka real.** **Não executado:** **plugin de mensagens atrasadas, quorum queues com delivery limit, Spring Kafka RetryTopic, tópicos de retentativa em várias etapas, estado de chaves estacionadas persistente.**`,
  concepts: [
    { term: 'Falha transitória', def: 'Falha que tende a desaparecer sozinha, para a qual vale retentar com atraso.' },
    { term: 'Falha permanente', def: 'Falha que não será resolvida por nova tentativa e deve ir à dead letter.' },
    { term: 'Mensagem venenosa', def: 'Mensagem que sempre falha ao ser processada e pode bloquear ou sobrecarregar o consumo.' },
    { term: 'Requeue', def: 'Devolução de uma mensagem rejeitada à fila para nova entrega.' },
    { term: 'Fila de espera', def: 'Fila com TTL cuja expiração devolve a mensagem à fila principal, implementando atraso nas retentativas.' },
    { term: 'Tópico de retentativa', def: 'Tópico para onde o consumidor envia mensagens que falharam, para nova tentativa posterior, sem bloquear a partição.' },
    { term: 'Estacionar a chave', def: 'Direcionar eventos posteriores de uma chave à retentativa enquanto um anterior dela está pendente, preservando a ordem.' },
    { term: 'Visibility timeout', def: 'Tempo em que uma mensagem recebida fica invisível a outros consumidores até ser confirmada ou reaparecer.' }
  ],
  examples: R`**Analogia:** **o carteiro com uma carta sem destinatário legível.** **Tentar de novo a cada segundo na mesma porta (requeue imediato) cansa o carteiro e incomoda o morador;** **deixar a carta de lado e voltar daqui a pouco, depois mais tarde, depois no dia seguinte (filas de espera) e por fim levá-la ao setor de cartas não entregues (DLQ) é o que o correio faz.** **Se a carta de um cliente atrasa, as seguintes dele esperam junto (chave estacionada), mas as dos outros clientes seguem.**

**Exemplo concreto (medido):** **35.193 entregas em 3 s com requeue imediato contra 609 com filas de espera (3 mensagens na DLQ); no Kafka, a retentativa sem bloquear terminou em 161 ms mas deixou 40 de 200 chaves fora de ordem, e estacionar a chave custou 198 ms e deixou 0.**`,
  code: [
    { title: 'Fila de espera no RabbitMQ (rabbit-retry.mjs, trecho)', lang: 'javascript', code: R`for (let t = 0; t < 5; t++)
  await ch.assertQueue('q.wait.' + t, { durable: true, arguments: {
    'x-message-ttl': 100 * 2 ** t,                  // atraso crescente
    'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': 'q.main' } });   // ao expirar, volta à principal

await ch.consume('q.main', (m) => {
  const n = m.properties.headers?.tentativas || 0;
  try { processar(m); ch.ack(m); }
  catch {
    if (n + 1 >= 5) { ch.sendToQueue('q.dlq', m.content, { persistent: true, headers: { tentativas: n + 1 } }); ch.ack(m); }
    else { ch.sendToQueue('q.wait.' + n, m.content, { persistent: true, headers: { tentativas: n + 1 } }); ch.ack(m); }
  }
});`, notes: [{ l: 3, t: 'TTL por faixa de atraso.' }, { l: 11, t: 'Publica na espera e só então confirma a original.' }] },
    { title: 'Decisão de falha: retentar ou dead letter', lang: 'javascript', code: R`function decidirFalha(msg, maxTentativas) {
  if (msg.erro === 'permanente' || msg.tentativas >= maxTentativas) return { acao: 'dlq' };
  return { acao: 'reentregar', atrasoMs: Math.min(30000, 100 * 2 ** msg.tentativas) };
}`, notes: [{ l: 2, t: 'Permanente ou esgotada: DLQ.' }] }
  ],
  bestPractices: ['Classifique falhas e retente só as transitórias.', 'Nunca use requeue imediato sem limite.', 'Use atraso crescente com jitter e limite de tentativas e de tempo total.', 'Preserve o contexto da mensagem (tentativa, erro, origem) ao retentar.', 'Decida explicitamente a política de ordem: bloquear, estacionar a chave ou guarda de versão.', 'Torne o consumidor idempotente.', 'Meça entregas por mensagem e a taxa de retentativas.'],
  mistakes: ['Requeue imediato infinito de mensagem venenosa.', 'Retentar erros permanentes.', 'Retentativa não bloqueante que quebra a ordem sem perceber.', 'Confirmar a original antes de publicar na fila de espera.', 'Atraso fixo curto contra dependência sobrecarregada.', 'Estado de chaves estacionadas só em memória.', 'Não medir as retentativas.'],
  market: R`**Tratamento de falhas em consumidores** **é onde sistemas de mensageria costumam quebrar em produção;** **explicar requeue, filas de espera e ordem com números** **é diferencial em vagas sênior.**`,
  summary: R`Falhas são transitórias, permanentes ou venenosas; só as transitórias merecem retentativa. Medido em um RabbitMQ real com 300 mensagens (3 venenosas): o requeue imediato resolveu as boas em 40 ms mas gerou 35.193 entregas em 3 s (as venenosas voltaram cerca de 11.530 vezes cada); filas de espera com TTL e DLX, com 5 tentativas e DLQ, concluíram em 458 ms com 609 entregas e 3 mensagens na DLQ. No Kafka, repetir no lugar preserva a ordem (0 chaves fora de ordem) mas levou 4.030 ms; o tópico de retentativa levou 161 ms e deixou 40 de 200 chaves fora de ordem; estacionar a chave levou 198 ms e deixou 0. Plugin de atraso, delivery limit, Spring RetryTopic e estado persistente de chaves não foram executados.`,
  refs: [REF.rabbitDlx, REF.rabbitConfirms, REF.kafkaDocsConsumer, REF.uberReprocessing, REF.awsRetries, REF.idempotentConsumer],
  cards: [
    { q: 'Por que o requeue imediato é perigoso?', a: 'Mensagens venenosas voltam em laço apertado (medido: ≈ 11.530 entregas cada em 3 s, 35.193 no total) sem chance de sucesso.' },
    { q: 'Como se faz atraso de retentativa no RabbitMQ?', a: 'Filas de espera com TTL e dead-letter exchange apontando de volta à fila principal, uma por faixa de atraso.' },
    { q: 'Qual o custo de retentar sem bloquear no Kafka?', a: 'A ordem por chave se quebra: 40 de 200 chaves processadas fora de ordem; estacionar a chave corrige (0).' },
    { q: 'Quando não retentar?', a: 'Em falhas permanentes (dados inválidos, regra violada): vão direto à dead letter.' }
  ]
},
{
  id: 'mres-02', moduleId: 'm1', order: 2, minutes: 85, tags: ['dead letter', 'DLQ', 'DLT', 'redrive', 'mensagem venenosa', 'head-of-line', 'monitoramento', 'LGPD'],
  title: 'Dead-letter queues: isolar mensagens venenosas, desbloquear partições e reprocessar com segurança',
  objectives: ['Explicar o bloqueio de partição por uma mensagem venenosa e medir o ganho do dead letter', 'Projetar o conteúdo, o monitoramento e o processo de redrive de uma DLQ', 'Tratar dados pessoais em DLQs e a retenção', 'Distinguir DLQ de uma fila de erros de negócio'],
  intro: R`**A DLQ é o ponto onde o sistema admite que não sabe processar uma mensagem.** **Bem desenhada, ela protege o fluxo e preserva a evidência para correção; mal desenhada, vira um cemitério que ninguém abre.** **Aqui você mede o que uma única mensagem venenosa faz a uma partição Kafka de 1.000 mensagens (500 processadas em 3 s, o resto preso) e como o dead letter libera as 999 em 43 ms, e depois projeta o resto: contexto, alertas, redrive e privacidade.**`,
  theory: R`### O problema: uma mensagem pode parar o mundo
**Em um log particionado, a ordem de consumo é a ordem de leitura: se o consumidor não consegue avançar além de uma mensagem, tudo atrás dela espera (*head-of-line blocking*).**
**Medido (uma partição com 1.000 mensagens; a 500ª é venenosa):**
| Estratégia | Processadas em 3 s | Tempo para as 999 boas | No DLT |
|---|---|---|---|
| **repetir no lugar, sem limite** | **500 de 999** | **nunca (partição bloqueada)** | **0** |
| **3 tentativas e enviar ao tópico de dead letter (DLT)** | **999 de 999** | **43 ms** | **1** |
**Repetir sem limite não só trava a partição como mantém o lag crescendo para sempre, enquanto o alerta de "consumidor vivo" continua verde.** **Isolar a mensagem em uma DLQ/DLT desbloqueia o fluxo.** **No RabbitMQ, o problema é menos de bloqueio e mais de laço (aula 1: 35 mil entregas); a causa e a cura são as mesmas.**

### O que uma DLQ deve conter
**A mensagem original INTACTA** (**mesmo corpo e chave**) **e metadados:**
- **motivo** (**tipo e mensagem do erro; no RabbitMQ, o §x-death§ com §reason§: §rejected§, §expired§, §maxlen§**),
- **origem** (**fila/tópico, partição e offset originais**),
- **tentativas e horários** (**primeira falha, última**),
- **versão do consumidor** (**para saber qual código falhou**),
- **identificadores de correlação** (**para achar traços e logs**).
**Sem metadados, a DLQ vira um monte de mensagens sem explicação.** **Medido (RabbitMQ):** **5 rejeitadas e 10 expiradas na mesma DLQ, distinguidas pelo §x-death§: §{"rejected": 5, "expired": 10}§.**

### O ciclo de vida de uma DLQ
1. **Entrada:** **a mensagem esgotou as tentativas ou tem erro permanente.**
2. **Alerta:** **qualquer mensagem na DLQ (ou crescimento acima do normal) gera alerta** (**não ficam "esquecidas": uma DLQ com 10.000 mensagens há 3 meses é perda de dados**).
3. **Triagem:** **investigar por causa** (**um bug do consumidor? dado inválido do produtor? dependência fora?**). **Agrupar por motivo.**
4. **Correção:** **do código do consumidor (a maioria), do dado, ou descartar com registro.**
5. ***Redrive* (reprocessamento):** **devolver as mensagens à fila/tópico de origem** (**ou a uma fila de reprocessamento**) **de forma controlada: limite de taxa, idempotência, ordem considerada** (**uma mensagem reprocessada depois pode chegar fora de ordem: guarda de versão, aula 4**).
6. **Encerramento:** **registrar a causa, métricas e prevenção** (**validação no produtor, contrato**).
**Serviços gerenciados (SQS, por exemplo) oferecem *redrive* da DLQ para a fila de origem como recurso nativo; no RabbitMQ e no Kafka é código ou ferramenta própria.**

### Projeto de DLQs
- **Uma DLQ por fila/tópico de origem** (**ou por consumidor**), **não uma global: facilita o redrive e o alerta.**
- **Convenção de nomes** (§pedidos.dlq§ **ou** §pedidos.dlt§).
- **Retenção suficiente para a triagem** (**dias a semanas**) **e limite de tamanho/alerta.**
- **A DLQ também precisa de um consumidor?** **Normalmente não: ela é inspecionada e reprocessada sob controle humano ou por uma ferramenta de redrive.**
- **Erros de negócio não são DLQ:** **"saldo insuficiente" é um resultado válido, que gera um evento de rejeição ao fluxo; a DLQ é para o que o consumidor NÃO consegue processar.**

### Dados pessoais e segurança
**A DLQ guarda cópias das mensagens, que podem conter dados pessoais.** **Trate-a como um armazenamento de dados:** **controle de acesso restrito, criptografia, retenção limitada e eliminação** (**LGPD**; **(isto é conteúdo técnico, não aconselhamento jurídico)**), **cuidado ao anexar o erro (não registre o corpo inteiro em logs/alertas), e atenção a que o redrive pode reintroduzir dados que deveriam ter sido eliminados.** **Para fluxos sensíveis, guarde na DLQ uma referência e o motivo, e mantenha o corpo em um armazenamento controlado.**

### Padrões relacionados
- **Dead letter + reprocessamento em lote** (**Uber: tópicos de retentativa e DLQ, descritos em *Building Reliable Reprocessing and Dead Letter Queues with Apache Kafka***).
- ***Parking lot*:** **fila onde mensagens aguardam intervenção manual (nome comum no RabbitMQ).**
- ***Poison pill* e quarentena:** **uma chave problemática pode ser colocada em quarentena (todos os eventos dela vão para análise) para não violar a ordem.**
- **Tópico de erros de validação no produtor** (**contrato**): **evite aceitar mensagens inválidas na entrada.**

### Métricas e alertas
**Profundidade da DLQ, taxa de entrada, idade da mensagem mais antiga, motivos mais frequentes, taxa de redrive e de reprocessamento bem-sucedido.** **Alerta de "primeira mensagem na DLQ" para fluxos críticos; de crescimento para volumes altos.** **Painel por serviço, com link para traços e logs.**

### Executado e não executado
**Executado:** **bloqueio de partição por mensagem venenosa e dead letter em um Kafka real; DLX com rejeição e TTL em um RabbitMQ real (aula C8.4).** **Não executado:** **ferramenta de redrive, quarentena de chaves, SQS e redrive nativo, criptografia da DLQ, processos de triagem.**`,
  concepts: [
    { term: 'DLQ / DLT', def: 'Fila ou tópico de dead letter, para onde vão mensagens que não puderam ser processadas.' },
    { term: 'Head-of-line blocking', def: 'Bloqueio das mensagens seguintes de uma fila ou partição por uma mensagem que não avança.' },
    { term: 'Redrive', def: 'Devolução controlada de mensagens da DLQ à fila ou tópico de origem para reprocessamento.' },
    { term: 'Parking lot', def: 'Fila onde mensagens aguardam intervenção manual.' },
    { term: 'Quarentena de chave', def: 'Isolamento de todos os eventos de uma chave problemática para análise, preservando a ordem do restante.' },
    { term: 'Metadados de falha', def: 'Motivo, origem, tentativas e horários registrados junto à mensagem enviada à DLQ.' },
    { term: 'x-death', def: 'Cabeçalho do RabbitMQ que registra o motivo e a origem de uma mensagem dead-lettered.' },
    { term: 'Erro de negócio', def: 'Resultado válido do processamento que recusa uma operação (como saldo insuficiente) e não é falha do consumidor.' }
  ],
  examples: R`**Analogia:** **a esteira de bagagens do aeroporto**: **uma mala que não cabe no scanner trava a esteira inteira (head-of-line); o operador tira a mala, registra o motivo na etiqueta e a coloca na sala de bagagens problemáticas (DLQ) para que alguém resolva depois.** **Uma sala que ninguém visita há meses é só um depósito.**

**Exemplo concreto (medido):** **numa partição de 1.000 mensagens com uma venenosa no meio, repetir no lugar processou 500 em 3 s e travou; com 3 tentativas e dead letter, 999 foram processadas em 43 ms e 1 mensagem ficou no DLT para análise.**`,
  code: [
    { title: 'Enviar ao tópico de dead letter com metadados (kafka-dlt.mjs, trecho)', lang: 'javascript', code: R`async function paraDlt(topic, partition, message, erro, tentativas) {
  await produtor.send({ topic: topic + '.dlt', messages: [{
    key: message.key, value: message.value,                       // original intacto
    headers: { motivo: String(erro.message), tentativas: String(tentativas),
               origem: topic + ':' + partition + ':' + message.offset, falhouEm: new Date().toISOString() } }] });
}`, notes: [{ l: 3, t: 'Mesma chave e mesmo corpo.' }, { l: 4, t: 'Origem permite o redrive e a investigação.' }] },
    { title: 'Redrive com limite de taxa', lang: 'javascript', code: R`async function redrive(mensagens, publicar, porSegundo) {
  const intervalo = 1000 / porSegundo;
  for (const m of mensagens) { await publicar(m); await new Promise((r) => setTimeout(r, intervalo)); }   // devolve à origem sem inundar o consumidor
}`, notes: [{ l: 3, t: 'Reprocessar de uma vez pode repetir a sobrecarga que gerou a falha.' }] }
  ],
  bestPractices: ['Limite as tentativas e envie à DLQ/DLT para não bloquear partições.', 'Preserve a mensagem original e registre motivo, origem, tentativas e horários.', 'Use uma DLQ por origem e alerte sobre mensagens nela.', 'Tenha um processo de triagem e redrive com limite de taxa e idempotência.', 'Trate a DLQ como armazenamento de dados pessoais: acesso, criptografia e retenção.', 'Não confunda erros de negócio com falhas de processamento.', 'Meça profundidade, idade e motivos.'],
  mistakes: ['Repetir mensagens venenosas sem limite.', 'DLQ sem metadados e sem alerta.', 'DLQ global compartilhada por todos.', 'Redrive de uma só vez e sem idempotência.', 'Guardar dados pessoais indefinidamente na DLQ.', 'Usar a DLQ para erros de negócio normais.', 'Reprocessar sem considerar a ordem.'],
  market: R`**DLQs e redrive** **são parte da operação de qualquer sistema de mensageria sério;** **saber desenhá-las e operá-las** **mostra maturidade além de "o consumidor funciona".**`,
  summary: R`Uma mensagem venenosa pode travar uma partição inteira. Medido em um Kafka real, numa partição de 1.000 mensagens com a 500ª venenosa, repetir no lugar processou 500 em 3 s e bloqueou o resto; limitar a 3 tentativas e enviar ao tópico de dead letter processou 999 em 43 ms com 1 mensagem no DLT. Uma DLQ útil guarda a mensagem original e metadados (motivo, origem, tentativas, versão), gera alertas e tem processo de triagem e redrive com limite de taxa e idempotência, além de tratamento de dados pessoais; erros de negócio não são DLQ. Ferramenta de redrive, quarentena de chaves e SQS não foram executados.`,
  refs: [REF.rabbitDlx, REF.uberReprocessing, REF.kafkaDocsConsumer, REF.msCompeting],
  cards: [
    { q: 'O que é head-of-line blocking?', a: 'Quando uma mensagem que não avança bloqueia as seguintes da fila ou partição (medido: 500 de 999 processadas e partição travada).' },
    { q: 'O que uma DLQ deve conter além da mensagem?', a: 'Motivo, origem (fila/partição/offset), tentativas, horários e versão do consumidor.' },
    { q: 'O que é redrive?', a: 'Devolver, de forma controlada e idempotente, mensagens da DLQ à origem para reprocessamento.' },
    { q: 'Por que uma DLQ exige cuidado de privacidade?', a: 'Guarda cópias das mensagens, que podem conter dados pessoais: acesso restrito, criptografia, retenção limitada.' }
  ]
},
{
  id: 'mres-03', moduleId: 'm2', order: 3, minutes: 90, tags: ['circuit breaker', 'backpressure', 'pausar consumo', 'lag', 'dependência indisponível', 'kafkajs', 'seek'],
  title: 'Circuit breaker e backpressure em consumidores: pausar, deixar o lag crescer e retomar sem perder nem duplicar',
  objectives: ['Explicar por que a fila é o amortecedor ideal de uma dependência fora do ar', 'Combinar circuit breaker e pausa do consumo e medir o resultado contra uma dependência que cai por 3 s', 'Comparar com retentativas imediatas e dead letter (efeito: mensagens enviadas à DLQ sem necessidade)', 'Configurar corretamente a pausa e a retomada (long-poll, seek, sessão) e planejar o dreno do lag'],
  intro: R`**Quando o serviço de que o consumidor depende cai, o pior caminho é continuar tentando mensagem a mensagem, mandando cada uma para a DLQ.** **A fila existe justamente para isso: segurar o trabalho enquanto a dependência não volta.** **Aqui você derruba uma dependência HTTP por 3 segundos sob um consumidor Kafka processando 3.000 mensagens e compara as duas respostas: 3 tentativas e dead letter (70 mensagens indevidamente "perdidas") contra breaker e pausa (0 enviadas, 3.000 aplicadas).**`,
  theory: R`### O papel da fila quando a dependência cai
**Filas e logs desacoplam o ritmo: se o consumidor não consegue processar, as mensagens esperam.** **O trabalho acumulado é o *lag*; ele é um sintoma, não um erro.** **A resposta correta à indisponibilidade de uma dependência é:** **parar de consumir** (***backpressure***), **deixar o lag crescer, e retomar quando a dependência voltar, dreno incluído.** **Enviar cada mensagem à DLQ transforma uma queda temporária em trabalho manual.**

### O experimento
**3.000 mensagens em um tópico; o consumidor aplica cada uma chamando uma dependência HTTP que responde em ~1 ms e devolve §503§ durante 3 s, a partir de 0,5 s depois da primeira mensagem processada.**
**A) 3 tentativas imediatas (20 ms entre elas) e, se falhar, dead letter:**
| Resultado | Valor |
|---|---|
| **tempo total** | **4.332 ms** |
| **chamadas à dependência** | **3.140** (**209 durante a queda**) |
| **aplicadas com sucesso** | **2.930** |
| **enviadas ao dead letter** | **69 a 70** |
**70 mensagens foram parar na DLQ por uma indisponibilidade de 3 s: perfeitamente processáveis, agora dependem de triagem manual ou redrive.** **O consumidor também martelou a dependência durante a queda** (**209 chamadas, 3 por mensagem**).
**B) circuit breaker (5 falhas, abertura de 500 ms) + §seek§ ao offset da mensagem + pausa do consumo + retomada após 500 ms:**
| Resultado | Valor |
|---|---|
| **tempo total** | **4.126 ms** |
| **chamadas à dependência** | **3.006** (**6 durante a queda**) |
| **aplicadas com sucesso** | **3.000 (0 duplicadas)** |
| **enviadas ao dead letter** | **0** |
| **pausas** | **6** |
**Todas as 3.000 mensagens foram aplicadas, sem DLQ e sem duplicatas, com 6 chamadas à dependência durante a queda (contra 209) e tempo total semelhante (a diferença está nos 70 itens que não precisaram de intervenção).** **O breaker, aqui, nunca rejeitou uma chamada por si só: a pausa de 500 ms já impedia as chamadas durante o período de abertura, e as 6 chamadas foram as 5 que abriram o circuito mais a sonda; o breaker contribuiu pela contagem de falhas consecutivas.** **(Em um consumidor com concorrência interna, o breaker é quem impede que várias chamadas em voo continuem falhando.)**

### O padrão
§§§
mensagem → [breaker.executar(chamada)]
   sucesso  → aplica, confirma o offset, segue
   falha    → seek(offset da mensagem), pause(partição), agenda resume(atraso), não confirma
resume → relê a MESMA mensagem; se o breaker deixa passar (sonda) e der certo, o fluxo drena
§§§
**No RabbitMQ, o equivalente: não confirmar (nack com requeue) e cancelar o consumo (§cancel§) ou reduzir o prefetch durante a pausa, retomando com §consume§; ou deixar as mensagens esperando em filas com TTL (cuidado: elas podem expirar).**
**Pontos de atenção:**
- **A retomada não é instantânea:** **na primeira versão do laboratório, com o §maxWaitTimeInMs§ padrão do kafkajs (5 s), o consumo só retomou 3 s após uma pausa de 500 ms (a retomada espera o fim do *long-poll* em curso), e a medição mostrou apenas 1 chamada durante a queda e 6,1 s no total: parecia uma maravilha e era artefato.** **Com §maxWaitTimeInMs: 100§, a pausa e a retomada responderam como esperado.** **Meça a latência de retomada do seu cliente.**
- **Sessão e *poll*:** **não deixe a pausa exceder o §session.timeout.ms§/§max.poll.interval.ms§ sem heartbeats, ou o consumidor sai do grupo (rebalanceamento).** **A pausa de partições mantém os heartbeats nos clientes modernos; confirme no seu.**
- **Reprocessar a mensagem que falhou exige idempotência** (**a falha pode ter sido depois do efeito**).
- **Dimensione o dreno:** **ao voltar, o lag acumulado é processado de uma vez e pode sobrecarregar a dependência recém-recuperada: retome com limite de taxa ou concorrência crescente** (**retomada gradual; *ramp-up***).
- **Falhas que não são da dependência (venenosas) NÃO devem pausar o consumo: elas vão à DLQ.** **Diferencie os erros** (**indisponibilidade da dependência vs dado inválido**).

### Backpressure no sentido amplo
**Quando o consumo é mais lento que a produção por muito tempo, o lag cresce sem limite.** **Respostas:** (**1**) **escalar consumidores** (**até o número de partições**), (**2**) **otimizar o processamento** (**lotes, caches, paralelismo seguro por chave**), (**3**) **limitar a produção** (**o produtor recebe §429§, ou bloqueia por alarmes do broker**), (**4**) **descartar o que perdeu valor** (***load shedding***: **por exemplo, atualizações antigas de posição**), (**5**) **degradar** (**C8.3**). **Tamanho máximo de fila/retenção definem quanto atraso o sistema suporta antes de perder mensagens por retenção.**
**Alerte pelo tempo de atraso estimado** (§lag ÷ taxa de consumo§), **não só pelo tamanho.**

### Breaker no consumidor: um por dependência
**Um breaker por dependência externa (não por consumidor) e métricas de estado; alertas na abertura.** **O mesmo consumidor que depende de duas APIs pode precisar pausar só o tipo de mensagem afetado: separe tópicos/filas por dependência** (**bulkhead, C8.3**) **para que a queda de uma não pare o que depende da outra.**

### Executado e não executado
**Executado:** **dependência HTTP simulada (503 por 3 s) sob um consumidor Kafka real: retentativas + DLT contra breaker + seek + pausa; a descoberta do efeito do long-poll na retomada.** **Não executado:** **pausa no RabbitMQ, retomada gradual com limite de taxa, breaker em consumidores com concorrência interna, dependência lenta (hang) em vez de 503, múltiplos consumidores e rebalanceamento durante a pausa.**`,
  concepts: [
    { term: 'Backpressure', def: 'Sinal ou mecanismo para reduzir o ritmo de quem produz ou consome quando o sistema não acompanha.' },
    { term: 'Pausar o consumo', def: 'Interromper a leitura de uma partição ou fila sem sair do grupo, mantendo as mensagens guardadas no broker.' },
    { term: 'Seek', def: 'Reposicionamento do offset de leitura de um consumidor.' },
    { term: 'Lag', def: 'Distância entre o fim do log e o offset confirmado, o trabalho pendente do consumidor.' },
    { term: 'Long-poll', def: 'Requisição de leitura que o broker segura aberta até haver dados ou um tempo máximo.' },
    { term: 'Retomada gradual (ramp-up)', def: 'Retomar o processamento aumentando a taxa ou a concorrência aos poucos para não sobrecarregar a dependência.' },
    { term: 'Load shedding', def: 'Descarte deliberado de carga que perdeu valor para manter o sistema saudável.' },
    { term: 'Indisponibilidade da dependência', def: 'Falha de uma dependência externa que afeta todas as mensagens que a usam, ao contrário de uma mensagem venenosa.' }
  ],
  examples: R`**Analogia:** **o lava-louças que para quando falta água.** **Em vez de jogar cada prato sujo na lixeira depois de tentar três vezes (DLQ para tudo), a cozinheira para de passar pratos, deixa a pilha crescer na pia (lag) e, quando a água volta, retoma devagar para não inundar.** **Os pratos continuam todos lá.**

**Exemplo concreto (medido):** **numa queda de 3 s da dependência, 3 tentativas + dead letter mandaram 69 a 70 mensagens à DLQ e fizeram 209 chamadas durante a queda; breaker + pausa fez 6 chamadas na queda, mandou 0 à DLQ e aplicou as 3.000 mensagens sem duplicatas.**`,
  code: [
    { title: 'Breaker + seek + pausa no kafkajs (kafka-breaker.mjs, trecho)', lang: 'javascript', code: R`const consumidor = kafka.consumer({ groupId: 'g', maxWaitTimeInMs: 100 });   // long-poll curto: a retomada responde rápido
await consumidor.run({ eachMessage: async ({ topic, partition, message }) => {
  try { await breaker.executar(() => chamarDependencia(message)); }
  catch (e) {
    consumidor.seek({ topic, partition, offset: message.offset });         // vai reler ESTA mensagem
    consumidor.pause([{ topic, partitions: [partition] }]);
    setTimeout(() => consumidor.resume([{ topic, partitions: [partition] }]), 500);
    return;                                                              // não avança além da mensagem
  }
} });`, notes: [{ l: 1, t: 'O padrão de 5 s atrasa a retomada.' }, { l: 5, t: 'Sem o seek, a mensagem que falhou seria pulada.' }] },
    { title: 'Tempo de dreno após a retomada', lang: 'javascript', code: R`const tempoDrenoSegundos = (lag, consumoPorSegundo, producaoPorSegundo) => consumoPorSegundo > producaoPorSegundo ? lag / (consumoPorSegundo - producaoPorSegundo) : Infinity;
tempoDrenoSegundos(3000, 1000, 200);   // 3,75 s`, notes: [{ l: 1, t: 'Sem folga (consumo > produção), o lag nunca esvazia.' }] }
  ],
  bestPractices: ['Diferencie indisponibilidade da dependência (pausar e retomar) de mensagem venenosa (DLQ).', 'Combine breaker, seek e pausa em vez de queimar tentativas e enviar tudo à DLQ.', 'Configure e meça a latência de retomada do cliente (long-poll).', 'Mantenha heartbeats durante a pausa e a pausa dentro dos limites da sessão.', 'Seja idempotente: a mensagem que falhou será relida.', 'Retome de forma gradual e dimensione o dreno do lag.', 'Alerte pelo tempo de atraso e pela abertura do breaker; um breaker por dependência.'],
  mistakes: ['Enviar à DLQ as mensagens que falharam por uma queda temporária.', 'Martelar a dependência durante a queda.', 'Pausar sem seek e pular a mensagem que falhou.', 'Ignorar a latência de retomada do cliente.', 'Retomar tudo de uma vez e derrubar a dependência de novo.', 'Pausar por tempo maior que o limite da sessão.', 'Um breaker para todas as dependências do consumidor.'],
  market: R`**Backpressure e dependências instáveis** **são temas centrais em engenharia de plataformas de dados e mensageria;** **explicar por que a fila deve amortecer a queda e não a DLQ** **mostra visão de operação.**`,
  summary: R`Quando a dependência cai, a fila deve amortecer: pausar, deixar o lag crescer e retomar. Medido num Kafka real com uma dependência HTTP indisponível por 3 s sob 3.000 mensagens: 3 tentativas imediatas com dead letter fizeram 3.140 chamadas (209 durante a queda), aplicaram 2.930 e enviaram 69 a 70 mensagens à DLQ; circuit breaker com seek e pausa fez 3.006 chamadas (6 durante a queda), aplicou 3.000 sem duplicatas e enviou 0 ao dead letter, em tempo total semelhante (4,1 s contra 4,3 s). Com o long-poll padrão de 5 s do kafkajs a retomada atrasou cerca de 3 s e a primeira medição enganou; com 100 ms respondeu como esperado. Pausa no RabbitMQ, retomada gradual e dependência lenta não foram executadas.`,
  refs: [REF.fowlerCircuitBreaker, REF.kafkaDocsConsumer, REF.kafkaConsumer, REF.awsRetries, REF.msCompeting],
  cards: [
    { q: 'Por que não mandar à DLQ as mensagens que falham numa queda temporária da dependência?', a: 'São processáveis; melhor pausar e deixar o lag crescer (medido: 70 mensagens indevidas na DLQ com tentativas + dead letter contra 0 com breaker e pausa).' },
    { q: 'Por que o seek é necessário ao pausar?', a: 'Sem ele a mensagem que falhou seria considerada lida e pulada ao retomar.' },
    { q: 'O que atrasou a retomada na primeira medição?', a: 'O maxWaitTimeInMs padrão de 5 s: a retomada esperou o long-poll em curso (cerca de 3 s de atraso).' },
    { q: 'Como evitar derrubar a dependência ao retomar?', a: 'Retomada gradual, com limite de taxa ou concorrência crescente, dimensionando o dreno do lag.' }
  ]
},
{
  id: 'mres-04', moduleId: 'm2', order: 4, minutes: 95, tags: ['consistência eventual', 'ordem', 'duplicatas', 'guarda de versão', 'idempotência', 'saga', 'reconciliação', 'produtor ordenado'],
  title: 'Consistência eventual: eventos fora de ordem e duplicados, guarda de versão e o produtor que também importa',
  objectives: ['Explicar por que entrega fora de ordem e duplicada gera estados finais errados', 'Medir o efeito de chave, guarda de versão e produtor ordenado em um Kafka real', 'Projetar consumidores convergentes (idempotentes e comutativos ou com versão)', 'Relacionar sagas, reconciliação e a experiência do usuário com a consistência eventual'],
  intro: R`**Em sistemas com mensageria, o estado converge, mas só se os consumidores forem projetados para isso.** **Entrega pelo menos uma vez duplica; partições, retentativas e redrive embaralham a ordem.** **Aqui você publica 5.000 eventos (500 entidades × 5 versões, todos duplicados) em um Kafka real com 3 consumidores concorrentes e mede o que sobra errado em cada estratégia: de 153 entidades com estado final errado a nenhuma, e a surpresa de que a ordem por chave também depende do produtor.**`,
  theory: R`### O que "eventual" exige do consumidor
**Consistência eventual: se não houver novas atualizações, todas as réplicas e projeções acabam iguais.** **Para convergir apesar de duplicatas e reordenação, o consumidor precisa que aplicar os eventos seja:**
- ***Idempotente:*** **aplicar duas vezes = uma vez.**
- ***Comutativo / insensível à ordem*** (**ou com versão que decida**): **o resultado final não depende da ordem de chegada.**
**Exemplos:** **"somar 10" é comutativo mas NÃO idempotente; "definir saldo = 90" é idempotente mas NÃO comutativo (o último a chegar vence, que pode ser o errado); "definir com versão: só se a versão for maior" é idempotente e convergente.**

### O experimento
**500 entidades × 5 versões (v1 a v5), cada evento publicado DUAS vezes (5.000 mensagens), tópico de 3 partições, 3 consumidores concorrentes com atraso aleatório de 0 a 3 ms por mensagem; o estado correto de cada entidade é a versão 5. O consumidor grava "a versão do evento" no estado.**
| Estratégia | Regressões aplicadas | Estado final ERRADO |
|---|---|---|
| **A) sem chave; aplicar o que chegar** | **1.136** | **153 de 500** |
| **B) sem chave + guarda de versão** | **0** | **0** |
| **C) chave = entidade (envios concorrentes); aplicar o que chegar** | **16** | **4** |
| **D) chave = entidade + guarda de versão** | **0** | **0** |
| **E) chave = entidade + um envio ordenado por entidade; aplicar o que chegar** | **0** | **0** |
**Leituras:**
1. **(A) Sem chave, eventos da mesma entidade vão para partições diferentes, lidas por consumidores diferentes em ritmos diferentes: 30,6% das entidades terminaram erradas** (**1.136 versões "voltaram no tempo"**). **Isso NÃO é um bug do Kafka: a ordem só vale por partição.**
2. **(B) A guarda de versão** (§se evento.v > estado.v então aplica; senão descarta§) **eliminou o problema mesmo sem chave: 0 estados errados, e as duplicatas foram descartadas junto (3.156 descartes).** **É o seguro mais barato: funciona sob reordenação, duplicatas e redrive de DLQ.**
3. **(C) Com chave, quase tudo certo, mas 4 entidades erradas:** **os envios concorrentes** (§Promise.all§) **de eventos da mesma chave puderam chegar invertidos ao broker.** **A garantia do Kafka é a ordem em que o broker RECEBE; envios concorrentes (várias requisições em voo para a mesma partição) podem chegar invertidos, a menos que o produtor limite a uma requisição em voo ou use idempotência; o laboratório mostrou o efeito e o contraste (E), mas não inspecionou o tráfego.** **(E), com um envio ordenado por entidade, deu 0.** **Lição: a ordem por chave exige uma chave no produtor, um envio ordenado** (§maxInFlightRequests=1§ **ou produtor idempotente, que preserva a ordem com até 5 requisições em voo**) **e consumo sequencial por partição.**
4. **(D) Chave + guarda é o desenho robusto:** **a chave reduz a reordenação (e o descarte) e a guarda garante a convergência quando algo ainda a perturba** (**retentativa, redrive, rebalanceamento**).
**Observação honesta do laboratório:** **uma primeira rodada (publicando uma versão por vez para todas as entidades) deu 0 erros em TODAS as variantes: o intervalo entre as versões da mesma entidade era maior que a diferença de atraso entre os consumidores. A reordenação aparece quando as versões de uma entidade ficam próximas no tempo e as partições têm atrasos diferentes. Ausência de erro em teste fácil não prova ausência de problema.**

### Como projetar eventos para convergir
- **Versão (ou sequência) na entidade e nos eventos;** **guarda de versão no consumidor** (**ou *timestamp* lógico/vetor, quando há múltiplos escritores**).
- **Estado completo no evento** (***event-carried state transfer***, C8.2) **quando possível** (**o último vence**), **ou eventos de diferença com versão.**
- **Chave por entidade e produtor ordenado.**
- **Idempotência por id de evento** (**inbox**).
- **Eventos de correção e compensação em vez de edição de histórico.**
- **Operações comutativas** (**contadores CRDT, conjuntos**) **quando a ordem não importa.**

### Sagas e consistência entre serviços
**Transações distribuídas em vários serviços (pedido, pagamento, estoque) usam *sagas*: sequências de transações locais ligadas por eventos, com compensações em caso de falha** (**C8.1 mediu: 0 pedidos órfãos com saga idempotente e 5 tentativas contra 102 sem compensação**). **Com mensageria, cada passo é um evento, e todos os problemas desta aula se aplicam:** **passos duplicados, fora de ordem e atrasados.** **Sagas exigem:** **identificador de correlação, estado persistente da saga, compensações idempotentes, tempos limite (*timeouts* de passos) e visibilidade** (**um painel dos sagas pendentes**).

### Reconciliação
**Mesmo com tudo certo, divergências aparecem** (**bugs, perda de mensagens por retenção, DLQs descartadas**). **Um processo de *reconciliação* compara a fonte da verdade e as projeções (contagens, somas, amostragem de registros, *checksums*) e corrige.** **É a rede de segurança da consistência eventual** (**não substitui as guardas**). **Alerte quando a divergência exceder o esperado.**

### Experiência do usuário
**Dizer ao usuário a verdade sobre o estado:** **"pedido recebido, processando pagamento" em vez de "pedido concluído";** **atualização otimista com reversão;** **leitura do próprio escrito** (***read-your-writes***) **quando o usuário acabou de agir** (**C8.2: 1.000 de 1.000 leituras imediatas desatualizadas sem projeção síncrona**); **mostrar "atualizado há X"; mensagens de erro compreensíveis quando uma compensação ocorrer.**

### Executado e não executado
**Executado:** **5 estratégias com 5.000 eventos em um Kafka real (3 partições, 3 consumidores concorrentes).** **Não executado:** **sagas sobre brokers reais (a saga foi medida em processo único na C8.1), CRDTs, relógios vetoriais, processos de reconciliação, produtor idempotente com várias requisições em voo, redrive combinado com guarda de versão.**`,
  concepts: [
    { term: 'Consistência eventual', def: 'Garantia de que, sem novas atualizações, as cópias acabam iguais, mas podem divergir temporariamente.' },
    { term: 'Guarda de versão', def: 'Regra do consumidor de aplicar um evento apenas se sua versão for maior que a do estado atual.' },
    { term: 'Convergência', def: 'Propriedade de chegar ao mesmo estado final independentemente da ordem e das duplicatas dos eventos.' },
    { term: 'Operação comutativa', def: 'Operação cujo resultado não depende da ordem de aplicação.' },
    { term: 'Saga', def: 'Sequência de transações locais ligadas por eventos, com compensações para falhas.' },
    { term: 'Reconciliação', def: 'Processo que compara a fonte da verdade com as projeções e corrige divergências.' },
    { term: 'Read-your-writes', def: 'Garantia de que quem escreveu lê o próprio resultado em seguida.' },
    { term: 'Produtor ordenado', def: 'Produtor configurado ou usado de modo que mensagens da mesma chave cheguem ao broker na ordem em que foram enviadas.' }
  ],
  examples: R`**Analogia:** **atualizar a posição de uma encomenda por vários carteiros que anotam em cadernos diferentes.** **Se cada um escreve "a encomenda está em X" e o último a chegar à central vence, uma anotação antiga que chega atrasada sobrescreve a nova (A).** **Com um carimbo de número em cada anotação e a regra "só vale se o número for maior" (guarda de versão), a ordem de chegada deixa de importar (B).** **E se os recados da mesma encomenda forem sempre entregues pelo mesmo carteiro (chave), quase não há confusão (C), desde que ele não os deixe cair da bolsa ao correr (envio concorrente).**

**Exemplo concreto (medido):** **sem chave e sem guarda, 153 de 500 entidades terminaram com estado errado (1.136 regressões); com guarda de versão, 0; com chave e envios concorrentes, 4; com chave e envio ordenado, 0.**`,
  code: [
    { title: 'Consumidor convergente: guarda de versão (consistencia.mjs, trecho)', lang: 'javascript', code: R`eachMessage: async ({ message }) => {
  const { e, v } = JSON.parse(message.value);
  const atual = estado.get(e) ?? 0;
  if (v <= atual) return;                 // duplicata ou evento atrasado: descarta
  estado.set(e, v);                       // só avança
}`, notes: [{ l: 4, t: 'Idempotente e insensível à ordem.' }] },
    { title: 'Aplicar eventos com guarda de versão e contar descartes', lang: 'javascript', code: R`function aplicar(eventos) {
  const estado = new Map(); let descartados = 0;
  for (const { e, v } of eventos) {
    if (v <= (estado.get(e) ?? 0)) { descartados++; continue; }
    estado.set(e, v);
  }
  return { estado: Object.fromEntries(estado), descartados };
}`, notes: [{ l: 4, t: 'Mesma regra, testável sem broker.' }] }
  ],
  bestPractices: ['Projete consumidores idempotentes e convergentes (guarda de versão ou operações comutativas).', 'Use chave por entidade e um produtor que preserve a ordem (envios ordenados ou idempotência).', 'Inclua versão ou sequência nos eventos e nas entidades.', 'Use sagas com correlação, estado, compensações idempotentes e tempos limite.', 'Reconcilie periodicamente a fonte da verdade com as projeções.', 'Seja honesto na interface sobre o estado (processando, atualizado há X) e ofereça read-your-writes onde importa.', 'Teste com eventos próximos no tempo e partições com atrasos diferentes.'],
  mistakes: ['Aplicar "o último a chegar" sem versão.', 'Assumir ordem global ou ordem por chave sem checar o produtor.', 'Operações não idempotentes em consumidores com entrega pelo menos uma vez.', 'Redrive de DLQ que reintroduz eventos antigos sem guarda.', 'Sagas sem compensação idempotente ou sem tempo limite.', 'Confiar em testes em que os eventos estão muito espaçados.', 'Esconder a consistência eventual do usuário.'],
  market: R`**Consistência eventual** **é o assunto que separa quem usou mensageria de quem a operou;** **explicar guarda de versão, ordem por chave e o papel do produtor** **é muito valorizado em System Design.**`,
  summary: R`Para convergir apesar de duplicatas e reordenação, o consumidor precisa ser idempotente e insensível à ordem, tipicamente com guarda de versão. Medido em um Kafka real (500 entidades × 5 versões, cada evento duplicado, 3 partições, 3 consumidores): sem chave e sem guarda, 153 de 500 entidades terminaram erradas (1.136 regressões); com guarda de versão, 0; com chave mas envios concorrentes, 4 (o produtor também afeta a ordem); com chave e um envio ordenado por entidade, 0. Uma primeira rodada com eventos espaçados deu 0 erros em tudo, mostrando que testes fáceis escondem o problema. Sagas, reconciliação e honestidade na interface completam o desenho. CRDTs, relógios vetoriais e sagas sobre brokers reais não foram executados.`,
  refs: [REF.idempotentConsumer, REF.saga, REF.eventualConsistency, REF.kafkaProducer, REF.kafkaDesign],
  cards: [
    { q: 'O que uma guarda de versão faz?', a: 'Aplica um evento só se a versão for maior que a do estado atual, tornando o consumidor idempotente e insensível à ordem.' },
    { q: 'Por que a chave por entidade não bastou no experimento?', a: 'Envios concorrentes do produtor puderam chegar invertidos: 4 entidades erradas; com um envio ordenado por entidade, 0.' },
    { q: 'Por que "último a chegar vence" é perigoso?', a: 'Um evento atrasado sobrescreve o mais novo (medido: 153 de 500 entidades com estado final errado sem chave e sem guarda).' },
    { q: 'Para que serve a reconciliação?', a: 'Comparar a fonte da verdade com as projeções para detectar e corrigir divergências residuais.' }
  ]
}
];
