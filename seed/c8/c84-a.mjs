// C8.4 — Message brokers (RabbitMQ, Kafka, Redis). Aulas 1 a 3.
const R = String.raw;

export const REF = {
  rabbitConcepts: { title: 'RabbitMQ — AMQP 0-9-1 Model Explained', url: 'https://www.rabbitmq.com/tutorials/amqp-concepts', kind: 'doc' },
  rabbitConfirms: { title: 'RabbitMQ — Consumer Acknowledgements and Publisher Confirms', url: 'https://www.rabbitmq.com/docs/confirms', kind: 'doc' },
  rabbitDlx: { title: 'RabbitMQ — Dead Letter Exchanges', url: 'https://www.rabbitmq.com/docs/dlx', kind: 'doc' },
  rabbitQueues: { title: 'RabbitMQ — Queues', url: 'https://www.rabbitmq.com/docs/queues', kind: 'doc' },
  rabbitPrefetch: { title: 'RabbitMQ — Consumer Prefetch', url: 'https://www.rabbitmq.com/docs/consumer-prefetch', kind: 'doc' },
  rabbitTopic: { title: 'RabbitMQ Tutorial — Topics', url: 'https://www.rabbitmq.com/tutorials/tutorial-five-javascript', kind: 'doc' },
  kafkaIntro: { title: 'Apache Kafka — Introduction', url: 'https://kafka.apache.org/intro', kind: 'doc' },
  kafkaDesign: { title: 'Apache Kafka — Design', url: 'https://kafka.apache.org/documentation/#design', kind: 'doc' },
  kafkaProducer: { title: 'Apache Kafka — Producer configs', url: 'https://kafka.apache.org/documentation/#producerconfigs', kind: 'doc' },
  kafkaConsumer: { title: 'Apache Kafka — Consumer configs', url: 'https://kafka.apache.org/documentation/#consumerconfigs', kind: 'doc' },
  kafkaKraft: { title: 'Apache Kafka — KRaft', url: 'https://kafka.apache.org/documentation/#kraft', kind: 'doc' },
  kafkajs: { title: 'KafkaJS — Getting Started', url: 'https://kafka.js.org/docs/getting-started', kind: 'doc' },
  amqplib: { title: 'amqplib — Channel API reference', url: 'https://amqp-node.github.io/amqplib/channel_api.html', kind: 'doc' },
  redisStreams: { title: 'Redis — Streams', url: 'https://redis.io/docs/latest/develop/data-types/streams/', kind: 'doc' },
  redisPubSub: { title: 'Redis — Pub/Sub', url: 'https://redis.io/docs/latest/develop/pubsub/', kind: 'doc' },
  redisPersistence: { title: 'Redis — Persistence', url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/', kind: 'doc' },
  fowlerMessaging: { title: 'Enterprise Integration Patterns — Messaging', url: 'https://www.enterpriseintegrationpatterns.com/patterns/messaging/', kind: 'livro' }
};

export const lessonsA = [
{
  id: 'brk-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['mensageria', 'RabbitMQ', 'AMQP', 'ack', 'publisher confirms', 'prefetch', 'fila de trabalho', 'garantias de entrega'],
  title: 'Mensageria e RabbitMQ: filas, confirmações e prefetch, medidos num broker real',
  objectives: ['Distinguir fila de trabalho, publicação/assinatura e log e as garantias de entrega (no máximo, pelo menos e exatamente uma vez)', 'Explicar exchanges, bindings, filas, ack e publisher confirms no modelo AMQP do RabbitMQ', 'Medir o custo da durabilidade e das confirmações na publicação', 'Dimensionar prefetch e entender a distribuição entre consumidores lentos e rápidos'],
  intro: R`**Uma mensagem entre dois serviços é uma promessa feita sobre uma rede que perde pacotes, processos que caem e consumidores que travam.** **O broker existe para guardar essa promessa: ele recebe, armazena e entrega.** **Aqui você sobe um RabbitMQ real em Docker, publica 20.000 mensagens de quatro jeitos diferentes e vê, em números, o que a durabilidade e a confirmação custam e o que o prefetch muda quando os consumidores têm velocidades diferentes.**`,
  theory: R`### Para que serve um broker
**Sem broker, o produtor chama o consumidor diretamente (HTTP).** **Com broker, ele entrega a mensagem a um intermediário que a guarda até alguém processá-la.** **Ganhos:** **desacoplamento no tempo** (**o consumidor pode estar fora do ar**), **absorção de picos** (**a fila cresce e o consumidor segue no seu ritmo**), **distribuição de trabalho** (**vários consumidores**), **fan-out** (**uma mensagem, vários interessados**) **e reentrega após falhas.** **Custos:** **mais uma peça para operar, consistência eventual, duplicatas e ordenação a tratar** (**C8.2**).

### Três modelos
| Modelo | Ideia | Exemplos |
|---|---|---|
| **Fila de trabalho (*work queue*)** | **cada mensagem é entregue a UM consumidor e some depois do ack** | **RabbitMQ, SQS** |
| **Publicação/assinatura (*pub/sub*)** | **cada mensagem vai a TODOS os assinantes interessados** | **RabbitMQ (fanout/topic), Redis Pub/Sub** |
| **Log distribuído** | **as mensagens são acrescentadas a um log e permanecem; cada consumidor tem seu offset e pode reler** | **Kafka, Redis Streams (aulas 3 a 5)** |
**A escolha muda tudo:** **em uma fila, "consumir" apaga; em um log, "consumir" é apenas avançar um ponteiro.**

### Garantias de entrega
- **No máximo uma vez (*at most once*):** **confirma antes de processar (ou não confirma); se o consumidor cair, a mensagem se perde; sem duplicatas.**
- **Pelo menos uma vez (*at least once*):** **confirma DEPOIS de processar; se cair antes do ack, reentrega; pode duplicar.** **É o padrão prático; exige consumidor idempotente** (**C8.3, aula 2**).
- **Exatamente uma vez (*exactly once*):** **efeito único; na prática é "pelo menos uma vez + idempotência" ou transações dentro de um mesmo sistema** (**Kafka, aula 4**). **Não existe entrega mágica entre dois sistemas independentes.**

### O modelo AMQP 0-9-1 do RabbitMQ
**O produtor NÃO escreve em fila: ele publica em um *exchange*, que roteia para filas por *bindings*:**
§§§
produtor → exchange --(binding: chave/padrão)--> fila → consumidor
§§§
**Tipos de exchange:** **direct** (**chave exata**), **topic** (**padrões com §*§ e §#§**), **fanout** (**todas as filas ligadas**), **headers.** **O exchange padrão ("") entrega direto na fila com o nome da chave** (**é o que §sendToQueue§ usa**). **Uma mensagem publicada sem binding correspondente é DESCARTADA** (**a menos que se use *mandatory*/alternate exchange**).
**Conexão e canais:** **uma conexão TCP por processo e canais (leves) para operações; um canal por tarefa evita interferência entre confirmações e consumo.**

### Confirmações: do lado do consumidor e do produtor
**Ack do consumidor (§ack§/§nack§/§reject§):** **o broker só remove a mensagem da fila após o ack.** **Sem ack (conexão que cai), ela volta à fila e é reentregue com §redelivered=true§.** **Medido (100 mensagens, prefetch 30, 9 confirmadas, consumidor cai):** **as 30 mensagens em voo voltaram; fila com 91 (= 100 − 9).**
**Publisher confirms:** **o broker confirma ao produtor que assumiu a responsabilidade** (**persistiu, se persistente; entregou às filas**). **Sem isso, o produtor não sabe se a mensagem chegou.**
**Medido (20.000 mensagens de 200 B, fila durável, loopback):**
| Modo | Vazão |
|---|---|
| **transiente, sem confirmação** | **≈ 140 mil msg/s** |
| **persistente, sem confirmação** | **≈ 200 mil msg/s** |
| **persistente, confirmação no fim do lote** | **≈ 33 mil msg/s** |
| **persistente, confirmação por mensagem (2.000)** | **≈ 2.800 msg/s** |
**Leituras:** (**1**) **"sem confirmação" mede só a escrita no soquete: o broker pode não ter gravado nada; a vazão alta é ilusória.** (**2**) **Esperar a confirmação de cada mensagem custa uma ida e volta cada uma: 70 vezes mais lento que o lote.** (**3**) **Confirmar em lotes (ou várias em voo) mantém a garantia e boa parte da vazão.** **A regra: se perder a mensagem não é aceitável, use confirms e persistência, e processe os confirms de forma assíncrona e em lote.**

### Durabilidade em três camadas
1. **Exchange e fila *duráveis*** (**sobrevivem ao reinício; o RabbitMQ 4.x aliás RECUSA filas não duráveis e não exclusivas: o laboratório falhou com §INTERNAL_ERROR§ até usar filas duráveis**).
2. **Mensagens *persistentes*** (§persistent: true§, gravadas em disco).
3. **Publisher confirms.**
**Medido (reinício do contêiner com 1.000 mensagens por fila):** **fila durável + mensagens persistentes: 1.000; fila durável + mensagens NÃO persistentes: 0.** **Fila durável não basta.** **Para alta disponibilidade, filas *quorum* replicam por consenso entre nós** (**não executado: o laboratório usa um nó**).

### Prefetch: quantas mensagens em voo por consumidor
**O broker empurra mensagens ao consumidor; o §prefetch§ limita quantas podem estar sem ack.** **Valores:**
- **Pequeno (1):** **distribuição justa, mas uma ida e volta de rede por mensagem (a vazão cai se o processamento for mais rápido que a latência).**
- **Médio (10–100):** **pipeline eficiente, boa justiça.**
- **Ilimitado:** **o broker entrega tudo que puder a cada consumidor, que acumula um lote privado, e a distribuição fica injusta.**
**Medido (2 consumidores, 5 ms e 25 ms por mensagem, 2.000 mensagens, processamento serial):**
| Prefetch | Tempo total | Rápido / lento |
|---|---|---|
| **1** | **9,3 s** | **1.638 / 362** |
| **10** | **8,7 s** | **1.654 / 346** |
| **100** | **10,1 s** | **1.597 / 403** |
| **ilimitado** | **21,4 s** | **1.150 / 850** |
**Com prefetch ilimitado, o consumidor lento recebeu 850 mensagens e levou 21 s para esvaziar o seu lote enquanto o rápido ficava ocioso: o tempo total mais que dobrou.** **Prefetch 1 a 100 deram 9 a 10 s e distribuíram ~80% ao rápido, como deveriam.** **Com 5 ms de trabalho a diferença entre 1 e 10 foi pequena; ela cresce quando o trabalho é menor que a latência de rede.** **Regra: prefetch ≈ (latência de ida e volta ÷ tempo de processamento) + folga, nunca ilimitado.**

### Como pensar o consumidor
**Processamento idempotente** (**inbox, efeito idempotente**), **ack só depois de concluir**, **tratamento de erros: reentregar (§nack§ com requeue) ou enviar a uma DLQ** (**aula 2 e C8.5**), **desligamento gracioso** (**parar de consumir, terminar o que está em voo, confirmar**), **sem acumular trabalho em memória** (**o prefetch é o limite**).

### Executado e não executado
**Executado:** **RabbitMQ 4.4.1 em Docker (um nó), amqplib 2.4.2 em Node 26.13.1: publicação com e sem confirmação, durabilidade, prefetch, redelivery.** **Não executado:** **cluster, filas quorum, TLS, plugins de federação/shovel, alarmes de memória e disco, alta disponibilidade.**`,
  concepts: [
    { term: 'Broker', def: 'Intermediário que recebe, armazena e entrega mensagens entre produtores e consumidores.' },
    { term: 'Exchange', def: 'Componente do RabbitMQ que recebe mensagens do produtor e as roteia a filas por bindings.' },
    { term: 'Binding', def: 'Regra que liga um exchange a uma fila, com uma chave ou padrão de roteamento.' },
    { term: 'Ack', def: 'Confirmação do consumidor de que processou a mensagem, permitindo ao broker removê-la.' },
    { term: 'Publisher confirm', def: 'Confirmação do broker ao produtor de que assumiu a responsabilidade pela mensagem.' },
    { term: 'Prefetch', def: 'Limite de mensagens entregues ao consumidor sem confirmação.' },
    { term: 'Pelo menos uma vez', def: 'Garantia em que a mensagem pode ser entregue mais de uma vez, mas não se perde.' },
    { term: 'Mensagem persistente', def: 'Mensagem gravada em disco pelo broker, que sobrevive a um reinício se a fila também for durável.' }
  ],
  examples: R`**Analogia:** **a agência dos Correios**: **a carta entregue no balcão (exchange) é classificada e vai para a caixa do destinatário (fila); o carteiro (consumidor) só marca como entregue depois que o morador assina (ack); se o carteiro desiste no meio do caminho, a carta volta à agência.** **O recibo do balcão é o publisher confirm.** **Se um carteiro pega a rua inteira de uma vez (prefetch ilimitado), as cartas dos outros esperam parado.**

**Exemplo concreto (medido):** **20.000 mensagens persistentes com confirmação no fim do lote: ≈ 33 mil msg/s; esperando cada confirmação: ≈ 2.800 msg/s; com prefetch ilimitado e um consumidor lento, o tempo total subiu de 9 s para 21,4 s.**`,
  code: [
    { title: 'Publicar com confirmação e consumir com ack e prefetch (amqplib)', lang: 'javascript', code: R`const con = await amqp.connect('amqp://127.0.0.1:25672');
const pub = await con.createConfirmChannel();
await pub.assertQueue('pedidos', { durable: true });
for (let i = 0; i < 20000; i++) pub.sendToQueue('pedidos', Buffer.from(JSON.stringify({ i })), { persistent: true });
await pub.waitForConfirms();                       // confirma o lote inteiro de uma vez

const cons = await con.createChannel();
await cons.prefetch(50);                           // no máximo 50 mensagens sem ack
await cons.consume('pedidos', async (m) => {
  await processar(JSON.parse(m.content.toString())); // efeito idempotente
  cons.ack(m);                                       // só depois de concluir
});`, notes: [{ l: 5, t: 'Garantia do produtor: o broker assumiu as mensagens.' }, { l: 8, t: 'Sem prefetch o broker empurra tudo.' }, { l: 11, t: 'Sem ack, a mensagem volta à fila ao cair a conexão.' }] },
    { title: 'Prefetch aproximado a partir da latência', lang: 'javascript', code: R`const prefetchSugerido = (rttMs, trabalhoMs) => Math.max(1, Math.ceil(rttMs / trabalhoMs) + 1);
prefetchSugerido(2, 5);    // 2  → processamento mais lento que a rede: poucos em voo bastam
prefetchSugerido(2, 0.2);  // 11 → trabalho curto: mais mensagens em voo para esconder a latência`, notes: [{ l: 1, t: 'Regra de bolso; ajuste medindo.' }] }
  ],
  bestPractices: ['Escolha o modelo (fila, pub/sub ou log) antes do produto.', 'Use filas duráveis, mensagens persistentes e publisher confirms quando perder mensagens não é aceitável.', 'Confirme em lotes ou com várias mensagens em voo, nunca uma a uma na mesma thread.', 'Confirme (ack) só depois de processar e torne o consumidor idempotente.', 'Defina o prefetch; nunca deixe ilimitado.', 'Use um canal por tarefa e uma conexão por processo.', 'Planeje desligamento gracioso e tratamento de erros (DLQ).'],
  mistakes: ['Achar que fila durável preserva mensagens não persistentes.', 'Publicar sem confirmação e assumir entrega.', 'Esperar a confirmação de cada mensagem sequencialmente.', 'Prefetch ilimitado com consumidores de velocidades diferentes.', 'Confirmar antes de processar.', 'Consumidor não idempotente com entrega pelo menos uma vez.', 'Publicar em um exchange sem binding e perder a mensagem em silêncio.'],
  market: R`**RabbitMQ e filas de trabalho** **aparecem em processamento assíncrono (e-mails, relatórios, integrações).** **Explicar durabilidade em três camadas, confirms e prefetch** **separa quem já operou um broker de quem só chamou a biblioteca.**`,
  summary: R`Brokers desacoplam no tempo, absorvem picos e distribuem trabalho; os modelos são fila de trabalho, pub/sub e log, com garantias no máximo, pelo menos e (na prática) exatamente uma vez por idempotência. No RabbitMQ, o produtor publica em exchanges que roteiam para filas por bindings; ack e publisher confirms formam o contrato. Medido num RabbitMQ 4.4.1 real: 20.000 mensagens persistentes com confirmação no fim do lote ≈ 33 mil msg/s e esperando cada confirmação ≈ 2.800 msg/s; no reinício, a fila durável preservou 1.000 mensagens persistentes e 0 não persistentes; com prefetch ilimitado e consumidores de 5 e 25 ms o tempo foi de 21,4 s contra 8,7 a 10,1 s com prefetch de 1 a 100; 30 mensagens em voo voltaram com redelivered após a queda. Cluster e filas quorum não foram executados.`,
  refs: [REF.rabbitConcepts, REF.rabbitConfirms, REF.rabbitQueues, REF.rabbitPrefetch, REF.amqplib, REF.fowlerMessaging],
  cards: [
    { q: 'Qual a diferença entre fila de trabalho e log?', a: 'Na fila, consumir apaga a mensagem após o ack; no log, a mensagem permanece e cada consumidor avança seu próprio offset.' },
    { q: 'Por que fila durável não basta?', a: 'Mensagens não persistentes são perdidas no reinício (medido: 0 de 1.000); é preciso fila durável, mensagens persistentes e confirms.' },
    { q: 'O que o prefetch ilimitado causou nas medições?', a: 'O consumidor lento acumulou 850 mensagens e o tempo total subiu para 21,4 s contra 8,7 a 10,1 s com prefetch limitado.' },
    { q: 'Por que confirmar cada mensagem sozinha é lento?', a: 'Cada confirmação custa uma ida e volta: ≈ 2.800 msg/s contra ≈ 33 mil msg/s em lote.' }
  ]
},
{
  id: 'brk-02', moduleId: 'm1', order: 2, minutes: 90, tags: ['RabbitMQ', 'topic exchange', 'fanout', 'dead letter', 'DLX', 'TTL', 'redelivery', 'roteamento'],
  title: 'RabbitMQ em profundidade: roteamento, dead-letter, TTL e redelivery',
  objectives: ['Escolher e configurar exchanges direct, topic e fanout e prever o roteamento de uma chave', 'Configurar dead-letter exchanges, TTL e entender os motivos de x-death', 'Reconhecer o comportamento de redelivery e os riscos do requeue', 'Implementar a correspondência de padrões topic'],
  intro: R`**A força do RabbitMQ está em rotear: o produtor não sabe quem vai receber.** **Você declara regras e o broker as aplica.** **Aqui você mede o roteamento real de cinco chaves em três filas, vê uma dead-letter exchange recolher 5 mensagens rejeitadas e 10 expiradas, e entende como o requeue indevido cria laços infinitos de falha.**`,
  theory: R`### Exchange direct, topic e fanout
- **Direct:** **entrega às filas cuja binding key é IGUAL à routing key** (**roteamento por tipo: "pedido.pago"**).
- **Fanout:** **entrega a todas as filas ligadas, ignorando a chave** (**broadcast**).
- **Topic:** **a binding é um padrão sobre palavras separadas por ponto: §*§ casa UMA palavra; §#§ casa zero ou mais.**
**Medido (3 filas e 5 chaves publicadas):**
| Fila (binding) | Recebeu |
|---|---|
| **todos-pedidos (§pedido.#§)** | **3** (§pedido.criado§, §pedido.pago§, §pedido.pago.sp§) |
| **pagos (§pedido.pago§)** | **1** (§pedido.pago§) |
| **eu-sao-paulo (§*.*.sp§)** | **2** (§pedido.pago.sp§, §pagamento.estornado.sp§) |
**A chave §estoque.baixo§ não casou com nenhuma binding e foi descartada em silêncio.** **Fanout com 3 filas: 10 mensagens viraram 10 + 10 + 10 = 30 cópias** (**cada fila guarda a sua**).
**Desenho de chaves:** **vocabulário hierárquico estável (§contexto.entidade.evento§), com o mais genérico à esquerda;** **evite chaves que mudem de forma.** **Combine com os eventos de domínio** (**C8.2**): **o tipo do evento é a chave de roteamento.**

### Mensagens que não conseguem ser processadas
**Uma mensagem "venenosa" (sempre falha) com §nack§ + requeue volta ao início, falha de novo e entra num laço que consome CPU e bloqueia a fila.** **Princípios:**
- **Distinga falhas transitórias (reentregar com atraso) de permanentes (descartar para análise).**
- **Limite as tentativas** (**contador no cabeçalho, ou *delivery limit* nas filas quorum**).
- **Use uma *dead-letter exchange* (DLX): para onde vão as mensagens que morrem.**

### Dead-letter exchange e TTL
**Uma mensagem é "dead-lettered" quando:** (**1**) **é rejeitada (§reject§/§nack§) com §requeue=false§;** (**2**) **expira por TTL** (**da mensagem ou da fila: §x-message-ttl§**);** (**3**) **a fila excede o tamanho máximo** (**§x-max-length§**);** (**4**) **o limite de entregas é atingido** (**quorum**).
**Configura-se na fila de origem:** §x-dead-letter-exchange§ **(e opcionalmente §x-dead-letter-routing-key§).** **O RabbitMQ acrescenta o cabeçalho §x-death§ com o motivo (§rejected§, §expired§, §maxlen§), a fila de origem e a contagem.**
**Medido:** **5 mensagens rejeitadas sem requeue foram para a DLQ; 10 mensagens com TTL de 400 ms e sem consumidor também; total 15; motivos em §x-death§: §{"rejected": 5, "expired": 10}§.** **Observação do laboratório:** **mensagens já ENTREGUES a um consumidor (sem ack) não expiram por TTL: o TTL vale para mensagens que estão esperando na fila.**
**Usos:**
- **DLQ para inspeção e reprocessamento manual** (**aula C8.5**).
- **Retentativa com atraso** (**padrão "fila de espera"**): **a mensagem rejeitada vai a uma fila com TTL e DLX apontando de volta à fila principal; ao expirar, volta para nova tentativa** (**não executado aqui**).
- **Expiração de reservas** (**a reserva morre se ninguém a processar a tempo**).
**Cuidado:** **monitore o tamanho da DLQ (alerta); uma DLQ que cresce em silêncio é perda de dados disfarçada.**

### Redelivery e requeue
**Se o consumidor cai com mensagens sem ack, o broker as devolve à fila e as reentrega com §redelivered=true§** (**medido: 30 em voo, ao cair, voltaram; a fila ficou com 91**). **O consumidor deve tratar §redelivered§ como "talvez já processada" e ser idempotente.** **Atenção:** **a ordem pode mudar após uma reentrega** (**a mensagem volta à posição original quando possível, mas filas com vários consumidores não garantem ordem**).
**Ordenação no RabbitMQ:** **uma fila com um consumidor preserva a ordem de entrega; com vários consumidores, ou após reentregas, a ordem de PROCESSAMENTO não é garantida.** **Se a ordem importa por entidade, use uma fila (ou *consistent hash exchange*) por partição lógica, ou mude para um log (Kafka, aula 3).**

### Padrões de uso no RabbitMQ
| Padrão | Como |
|---|---|
| **Fila de trabalho** | **uma fila, vários consumidores, prefetch** |
| **Pub/sub** | **fanout ou topic, uma fila por assinante** |
| **Roteamento por tipo** | **direct/topic com binding por evento** |
| **RPC assíncrono** | **fila de resposta + correlation id** (**cuidado: acopla no tempo**) |
| **Retentativa com atraso** | **fila de espera com TTL + DLX** |
| **DLQ** | **mensagens que esgotaram as tentativas** |

### Operação
**Observe:** **tamanho das filas, mensagens em voo (unacked), taxa de publicação e de ack, consumidores conectados, uso de memória e disco** (**o RabbitMQ bloqueia produtores quando os alarmes disparam**).** **Interface de gerenciamento e API HTTP (porta 15672) ajudam; alertas por fila.** **Para nomes de filas e exchanges, use convenção por domínio e crie topologia no código ou em definições versionadas, nunca manualmente.**

### Executado e não executado
**Executado:** **topic, fanout, DLX com rejeição e TTL, redelivery.** **Não executado:** **fila de espera com atraso, quorum queues e delivery limit, alternate exchange, consistent hash exchange, federação, shovel, plugins.**`,
  concepts: [
    { term: 'Routing key', def: 'Chave enviada pelo produtor que o exchange usa para decidir para quais filas rotear.' },
    { term: 'Topic exchange', def: 'Exchange que roteia por padrões sobre a chave, com * para uma palavra e # para zero ou mais.' },
    { term: 'Fanout exchange', def: 'Exchange que entrega a mensagem a todas as filas ligadas.' },
    { term: 'Dead-letter exchange', def: 'Exchange para onde vão mensagens rejeitadas, expiradas ou que excederam limites.' },
    { term: 'TTL', def: 'Tempo de vida de uma mensagem ou fila antes de expirar.' },
    { term: 'x-death', def: 'Cabeçalho que registra o motivo e a origem de uma mensagem dead-lettered.' },
    { term: 'Mensagem venenosa', def: 'Mensagem que sempre falha ao ser processada e pode bloquear uma fila se for reenfileirada sem limite.' },
    { term: 'Requeue', def: 'Devolução de uma mensagem rejeitada à fila para nova entrega.' }
  ],
  examples: R`**Analogia:** **uma central de triagem postal**: **o remetente escreve só o CEP (chave) e a central, pelas regras de cada agência (bindings), decide para onde vão as cópias.** **Cartas sem endereço correspondente vão para o lixo, a menos que a agência tenha a "caixa de devolvidas" (DLX) para o setor de análise.**

**Exemplo concreto (medido):** **de 5 chaves, a binding §pedido.#§ recebeu 3, §pedido.pago§ recebeu 1 e §*.*.sp§ recebeu 2; a DLX recolheu 5 rejeitadas e 10 expiradas com os motivos registrados.**`,
  code: [
    { title: 'Topic exchange e dead-letter (rabbit.mjs, trecho)', lang: 'javascript', code: R`await ch.assertExchange('lab.topic', 'topic', { durable: true });
await ch.assertQueue('pagos', { durable: true });
await ch.bindQueue('pagos', 'lab.topic', 'pedido.pago');

await ch.assertExchange('lab.dlx', 'fanout', { durable: true });
await ch.assertQueue('lab.dlq', { durable: true });  await ch.bindQueue('lab.dlq', 'lab.dlx', '');
await ch.assertQueue('lab.principal', { durable: true,
  arguments: { 'x-dead-letter-exchange': 'lab.dlx', 'x-message-ttl': 400 } });

await ch.consume('lab.principal', (m) => ch.nack(m, false, false));   // rejeita sem requeue → DLQ`, notes: [{ l: 8, t: 'A DLX e o TTL são argumentos da fila de origem.' }, { l: 10, t: 'requeue=false manda a mensagem à DLX.' }] },
    { title: 'Correspondência de padrões topic', lang: 'javascript', code: R`function casa(padrao, chave) {
  const p = padrao.split('.'), c = chave.split('.');
  const rec = (i, j) => i === p.length ? j === c.length
    : p[i] === '#' ? rec(i + 1, j) || (j < c.length && rec(i, j + 1))
    : j < c.length && (p[i] === '*' || p[i] === c[j]) && rec(i + 1, j + 1);
  return rec(0, 0);
}
casa('pedido.#', 'pedido.pago.sp');   // true
casa('*.*.sp', 'pedido.pago');         // false`, notes: [{ l: 4, t: '# casa zero ou mais palavras.' }, { l: 5, t: '* casa exatamente uma.' }] }
  ],
  bestPractices: ['Desenhe chaves hierárquicas e estáveis e use topic para roteamento por evento.', 'Uma fila por assinante em pub/sub; não compartilhe filas entre serviços diferentes.', 'Configure DLX em toda fila de trabalho e alerte sobre o tamanho da DLQ.', 'Limite as tentativas e use atraso crescente nas retentativas.', 'Trate redelivered como "talvez já processada" e seja idempotente.', 'Versione a topologia (definições ou código) e use convenção de nomes.', 'Monitore tamanho, unacked, taxas e alarmes de memória e disco.'],
  mistakes: ['Requeue infinito de mensagem venenosa.', 'Publicar em exchange sem binding e perder mensagens em silêncio.', 'DLQ sem monitoramento nem processo de reprocessamento.', 'Assumir ordem de processamento com vários consumidores.', 'Usar RPC síncrono sobre filas sem timeout.', 'Compartilhar uma fila entre serviços diferentes em pub/sub.', 'Criar topologia manualmente em produção.'],
  market: R`**Roteamento e DLQ no RabbitMQ** **são parte do dia a dia de integrações e processamento assíncrono;** **explicar o laço de requeue e como a DLX o resolve** **é pergunta comum em entrevistas.**`,
  summary: R`O RabbitMQ roteia por exchanges: direct (chave exata), fanout (todas as filas) e topic (padrões com * e #). Medido: de cinco chaves, pedido.# recebeu 3, pedido.pago recebeu 1 e *.*.sp recebeu 2; fanout copiou 10 mensagens para 3 filas. Mensagens rejeitadas sem requeue ou expiradas por TTL vão à dead-letter exchange com x-death: 5 rejected e 10 expired na DLQ. Requeue sem limite cria laços de falha; o redelivery devolveu 30 mensagens em voo com redelivered=true e a ordem de processamento não é garantida com vários consumidores. Fila de espera com atraso, quorum queues e cluster não foram executados.`,
  refs: [REF.rabbitTopic, REF.rabbitDlx, REF.rabbitConcepts, REF.rabbitQueues, REF.amqplib],
  cards: [
    { q: 'O que casam * e # num topic exchange?', a: '* casa exatamente uma palavra; # casa zero ou mais palavras.' },
    { q: 'Quando uma mensagem é dead-lettered?', a: 'Quando é rejeitada sem requeue, expira por TTL, excede o tamanho máximo da fila ou o limite de entregas.' },
    { q: 'Por que o requeue infinito é perigoso?', a: 'Uma mensagem venenosa volta e falha em laço, consumindo recursos e bloqueando a fila; limite tentativas e use DLQ.' },
    { q: 'O que acontece com uma mensagem sem binding correspondente?', a: 'É descartada em silêncio (medido: estoque.baixo não casou com nenhuma fila).' }
  ]
},
{
  id: 'brk-03', moduleId: 'm2', order: 3, minutes: 100, tags: ['Kafka', 'log', 'partições', 'KRaft', 'chave', 'consumer group', 'rebalanceamento', 'ordem'],
  title: 'Kafka: o log distribuído, partições, ordem por chave e grupos de consumidores, em KRaft real',
  objectives: ['Explicar o modelo de log, tópicos, partições, offsets e o papel do KRaft', 'Demonstrar que a ordem existe por partição (e por chave), não globalmente', 'Descrever grupos de consumidores, atribuição de partições e rebalanceamento', 'Escolher o número de partições e a chave de particionamento e implementar o roteamento por chave'],
  intro: R`**O Kafka inverte a lógica da fila: as mensagens não são entregues e apagadas, são acrescentadas a um log que os consumidores leem no seu ritmo.** **A unidade de paralelismo e de ordem é a partição.** **Aqui você sobe um Kafka real em modo KRaft (sem ZooKeeper), publica 30.000 mensagens com 100 chaves em 3 partições e mede o que a ordem garante, o desequilíbrio da distribuição e como um grupo de consumidores se divide e se reequilibra.**`,
  theory: R`### O log como estrutura central
**Um *tópico* é uma categoria de mensagens; cada tópico se divide em *partições*, cada uma um log ordenado, imutável e de acréscimo.** **Cada mensagem recebe um *offset* sequencial dentro da sua partição.** **Mensagens permanecem pelo tempo (ou tamanho) de *retenção*, independentemente de serem lidas.** **Quem consome apenas guarda "até onde li" (o offset).**
**Consequências:**
- **Reler é de graça: basta voltar o offset** (**replay, reprocessamento, novos consumidores com o histórico; aula 4**).
- **Vários consumidores independentes leem o mesmo tópico sem interferir.**
- **O armazenamento é sequencial** (**por isso a vazão é alta**).
- **A ordem é por partição** (**abaixo**).

### KRaft: sem ZooKeeper
**Versões antigas dependiam do ZooKeeper para metadados e eleição.** **Hoje o Kafka usa o protocolo de consenso Raft embutido (*KRaft*), com *controladores* que guardam os metadados em um log interno.** **O laboratório roda um nó com os dois papéis (§broker,controller§), em um contêiner (Confluent Platform 7.7.7).** **Em produção, usam-se vários controladores e brokers com replicação** (**fator de replicação 3 e §min.insync.replicas=2§; não executado**).

### Particionamento e ordem
**O produtor escolhe a partição da mensagem:** **com chave, um hash da chave módulo o número de partições** (**mesma chave → mesma partição, sempre**); **sem chave, distribui** (**rodízio/lotes pegajosos**).
**Garantia:** **a ordem é preservada DENTRO de uma partição.** **Como mensagens da mesma chave vão para a mesma partição, a ordem é preservada POR CHAVE** (**o que normalmente importa: todos os eventos de um pedido, em ordem**). **Entre partições, não há ordem global.**
**Medido (30.000 mensagens, 100 chaves = clientes, 300 por chave, 3 partições):**
| Resultado | Valor |
|---|---|
| **violações da ordem por chave** | **0** |
| **chaves que apareceram em mais de uma partição** | **0 de 100** |
| **mensagens por partição** | **9.300 / 9.600 / 11.100** |
| **inversões na ordem global de publicação** | **2** |
**Leituras:** (**1**) **a ordem por chave foi perfeita;** (**2**) **a distribuição NÃO é uniforme: 100 chaves em 3 partições deram 11.100 contra 9.300 (a maior fica 11% acima da média de 10.000 e 19% acima da menor); com poucas chaves (ou chaves quentes) o desequilíbrio cresce;** (**3**) **a ordem global existe só parcialmente** (**inversões raras aqui por causa do lote, mas nada as impede**). **Se algo exigir ordem GLOBAL, use uma única partição (sem paralelismo) ou repense o requisito.**
**Escolha da chave:** **a entidade cuja ordem importa** (**pedido, conta, usuário**). **Evite chaves de baixa cardinalidade e *hot keys*.** **Mudar o número de partições muda o mapeamento (§hash % n§): a ordem por chave se quebra entre antes e depois, então planeje a quantidade com folga.**

### Número de partições
**Partições = teto de paralelismo dos consumidores de UM grupo** (**mais consumidores que partições ficam ociosos**). **Mais partições aumentam a vazão e o paralelismo, e também o custo** (**arquivos abertos, memória, tempo de eleição e rebalanceamento, latência de ponta a ponta**). **Dimensionamento:** **alvo de vazão ÷ vazão por partição (medida), com folga para crescimento; centenas de partições por tópico são raras.**

### Grupos de consumidores e rebalanceamento
**Consumidores com o mesmo §groupId§ formam um *grupo*: o Kafka atribui cada partição a UM consumidor do grupo** (**o grupo lê o tópico uma vez, em paralelo**); **grupos diferentes leem independentemente** (**cada um com seus offsets**).
**Medido (3 partições):**
| Consumidores no grupo | Atribuição |
|---|---|
| **1 (A)** | **A = [0, 1, 2]** |
| **3 (A, B, C)** | **uma partição para cada** |
| **4** | **três recebem uma partição; o quarto fica ocioso** |
| **um sai** | **reequilíbrio em ≈ 7,8 s (sessionTimeout 6 s) e as partições são reatribuídas** |
**Rebalanceamento:** **ao entrar ou sair um consumidor (ou mudar a assinatura), o coordenador do grupo redistribui as partições.** **Durante o reequilíbrio (versão clássica *eager*), o consumo PARA** (**em protocolos cooperativos, só as partições movidas param**). **Parâmetros:** §session.timeout.ms§ (**quando um consumidor sem heartbeat é considerado morto**), §heartbeat.interval.ms§, §max.poll.interval.ms§ (**um processamento mais longo que isso tira o consumidor do grupo**). **Dimensione o processamento por mensagem para caber nesses limites; processe em lotes pequenos.**
**Efeitos práticos:** **deploys em sequência geram rebalanceamentos; o *lag* sobe e desce** (**aula 4**); **consumidores devem ser idempotentes pois podem reprocessar após um rebalanceamento** (**aula 4: 500 reprocessadas**).

### Kafka x filas
| Aspecto | Fila (RabbitMQ) | Log (Kafka) |
|---|---|---|
| **Consumir** | **remove a mensagem** | **avança o offset; a mensagem permanece** |
| **Replay** | **não (a menos que republique)** | **sim, por offset ou tempo** |
| **Ordem** | **por fila, frágil com vários consumidores** | **por partição, garantida** |
| **Paralelismo** | **vários consumidores por fila** | **limitado pelas partições** |
| **Roteamento** | **rico (exchanges)** | **simples (tópico + chave)** |
| **Prioridade/atraso por mensagem** | **possíveis** | **não nativos** |
| **Vazão** | **alta** | **muito alta (sequencial)** |
| **Mensagem lenta** | **só ela espera** | **bloqueia o restante da partição (head-of-line)** |

### Executado e não executado
**Executado:** **Kafka (Confluent Platform 7.7.7) em KRaft, um nó; kafkajs 2.2.4: partições, ordem por chave, grupos e rebalanceamento.** **Não executado:** **vários brokers e réplicas, líderes e ISR, rebalanceamento cooperativo, partições por tópico em escala, Schema Registry, Kafka Streams, Kafka Connect.**`,
  concepts: [
    { term: 'Tópico', def: 'Categoria nomeada de mensagens do Kafka, dividida em partições.' },
    { term: 'Partição', def: 'Log ordenado, imutável e de acréscimo que é a unidade de paralelismo e de ordem de um tópico.' },
    { term: 'Offset', def: 'Posição sequencial de uma mensagem dentro de uma partição.' },
    { term: 'KRaft', def: 'Modo do Kafka em que os metadados e a eleição usam o protocolo Raft embutido, sem ZooKeeper.' },
    { term: 'Consumer group', def: 'Conjunto de consumidores que dividem as partições de um tópico para ler em paralelo.' },
    { term: 'Rebalanceamento', def: 'Redistribuição das partições entre os consumidores de um grupo após entrada, saída ou falha de um membro.' },
    { term: 'Chave de particionamento', def: 'Valor da mensagem cujo hash determina a partição, preservando a ordem por chave.' },
    { term: 'Hot key', def: 'Chave com volume desproporcional que sobrecarrega uma única partição.' }
  ],
  examples: R`**Analogia:** **um livro-razão de contabilidade**: **os lançamentos são escritos em ordem e nunca apagados; cada contador (consumidor) tem um marcador de página (offset) e pode voltar ao início para auditar.** **Há vários livros (partições), um por região (chave); a ordem vale dentro de cada livro, não entre eles.** **Em cada escritório (grupo), cada livro é lido por um contador de cada vez.**

**Exemplo concreto (medido):** **30.000 mensagens, 100 chaves, 3 partições: 0 violações de ordem por chave; 9.300, 9.600 e 11.100 mensagens por partição; com quatro consumidores em 3 partições, um ficou ocioso; o reequilíbrio após uma saída levou ≈ 7,8 s com sessionTimeout de 6 s.**`,
  code: [
    { title: 'Produzir com chave e consumir em grupo (kafkajs)', lang: 'javascript', code: R`const kafka = new Kafka({ brokers: ['127.0.0.1:29092'] });
await kafka.admin().createTopics({ topics: [{ topic: 'pedidos', numPartitions: 3, replicationFactor: 1 }] });

const produtor = kafka.producer(); await produtor.connect();
await produtor.send({ topic: 'pedidos', messages: [{ key: 'cliente-7', value: JSON.stringify({ seq: 1 }) }] });   // mesma chave → mesma partição

const consumidor = kafka.consumer({ groupId: 'faturamento' }); await consumidor.connect();
await consumidor.subscribe({ topic: 'pedidos', fromBeginning: true });
await consumidor.run({ eachMessage: async ({ partition, message }) => processar(partition, message) });`, notes: [{ l: 5, t: 'A chave define a partição e portanto a ordem.' }, { l: 7, t: 'Consumidores com o mesmo groupId dividem as partições.' }] },
    { title: 'Partição por chave e atribuição round-robin', lang: 'javascript', code: R`function fnv1a(s) { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const particaoDa = (chave, n) => fnv1a(chave) % n;            // mesma chave → mesma partição
const atribuir = (particoes, consumidores) => Object.fromEntries(consumidores.map((c, i) => [c, particoes.filter((_, j) => j % consumidores.length === i)]));
atribuir([0, 1, 2], ['A', 'B', 'C', 'D']);                    // D fica sem partições`, notes: [{ l: 2, t: 'Hash determinístico módulo o número de partições.' }, { l: 3, t: 'Mais consumidores que partições deixa os excedentes ociosos.' }] }
  ],
  bestPractices: ['Use a entidade cuja ordem importa como chave e evite chaves quentes.', 'Planeje o número de partições com folga (mudar quebra o mapeamento por chave).', 'Faça consumidores idempotentes: rebalanceamentos causam reprocessamento.', 'Mantenha o processamento por mensagem dentro de max.poll.interval.ms e use lotes pequenos.', 'Não espere ordem global: use uma partição só se for indispensável.', 'Monitore lag, rebalanceamentos e distribuição por partição.', 'Em produção, replique (fator 3, min.insync.replicas 2) e use vários controladores.'],
  mistakes: ['Assumir ordem global entre partições.', 'Mais consumidores que partições esperando mais vazão.', 'Chave de baixa cardinalidade ou hot key.', 'Aumentar partições sem prever o efeito na ordem por chave.', 'Processamento lento que excede o max.poll e derruba o consumidor do grupo.', 'Deploys simultâneos que disparam rebalanceamentos em cascata.', 'Tratar o Kafka como fila de prioridade ou de atraso.'],
  market: R`**Kafka** **é central em pipelines de eventos e dados em empresas médias e grandes.** **Saber explicar ordem por partição, chave e grupos de consumidores** **é pré-requisito de qualquer vaga que cite streaming.**`,
  summary: R`O Kafka armazena mensagens em logs particionados, imutáveis e retidos independentemente da leitura; cada consumidor guarda um offset. O KRaft substitui o ZooKeeper por consenso Raft embutido. A ordem existe por partição, e portanto por chave (mesma chave, mesma partição), não globalmente. Medido num Kafka real (um nó, KRaft): 30.000 mensagens, 100 chaves, 3 partições, 0 violações de ordem por chave, 0 de 100 chaves em mais de uma partição, distribuição 9.300/9.600/11.100 e 2 inversões na ordem global; consumidores de um grupo dividem as partições, o quarto de quatro fica ocioso e a saída de um membro reequilibrou em ≈ 7,8 s com sessionTimeout de 6 s. Réplicas, ISR e vários brokers não foram executados.`,
  refs: [REF.kafkaIntro, REF.kafkaDesign, REF.kafkaKraft, REF.kafkaConsumer, REF.kafkajs],
  cards: [
    { q: 'Onde a ordem é garantida no Kafka?', a: 'Dentro de uma partição; como a mesma chave vai para a mesma partição, a ordem vale por chave, não globalmente.' },
    { q: 'O que acontece com um quarto consumidor num tópico de 3 partições?', a: 'Fica ocioso: dentro de um grupo, cada partição é atribuída a um único consumidor.' },
    { q: 'O que é o KRaft?', a: 'O modo em que o Kafka usa consenso Raft embutido para metadados e eleição, sem ZooKeeper.' },
    { q: 'Por que a distribuição por chave não é uniforme?', a: 'O hash de poucas chaves não equilibra as partições (medido: 9.300, 9.600 e 11.100) e hot keys agravam o desequilíbrio.' }
  ]
}
];
