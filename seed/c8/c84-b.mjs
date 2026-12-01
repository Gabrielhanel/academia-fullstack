// C8.4 — Message brokers (RabbitMQ, Kafka, Redis). Aulas 4 a 6.
import { REF } from './c84-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'brk-04', moduleId: 'm2', order: 4, minutes: 95, tags: ['Kafka', 'offset', 'lag', 'replay', 'acks', 'produtor idempotente', 'at-least-once', 'retenção', 'durabilidade'],
  title: 'Kafka em prática: offsets, lag, replay, entrega pelo menos uma vez e o produtor (acks, idempotência, compressão)',
  objectives: ['Confirmar offsets e interpretar o lag de um grupo', 'Reprocessar mensagens (replay) com um novo grupo ou voltando offsets', 'Medir a duplicação em consumidores que confirmam depois de processar e tornar o efeito idempotente', 'Configurar o produtor (acks, idempotência, compressão) e entender o que a replicação muda'],
  intro: R`**O log do Kafka muda a pergunta de "a mensagem foi entregue?" para "até onde cada consumidor leu?".** **Quem controla o ponteiro (o offset) controla as garantias.** **Aqui você mede: o lag de um grupo, o replay de 30.000 mensagens em ≈ 110 ms, as 500 mensagens duplicadas quando um consumidor cai antes de confirmar e o efeito (quase nulo, num broker único) de acks, idempotência e compressão.**`,
  theory: R`### Offsets, commit e lag
**Cada grupo guarda, por partição, o offset da próxima mensagem a ler (o *committed offset*), em um tópico interno do Kafka.** **O *lag* é a distância entre o fim do log e o offset confirmado: o trabalho pendente do grupo.**
**Medido (grupo com offsets confirmados em 3.000 por partição, tópico com 30.000):** **lag de 6.300 / 6.600 / 8.100 por partição, total 21.000.** **Ao retomar, o grupo leu os 21.000 restantes em ≈ 100 ms.** **O lag é a métrica operacional mais importante do consumidor:** **crescente = o consumo não acompanha a produção** (**escale consumidores até o número de partições, otimize o processamento ou aumente as partições**); **constante e baixo = saudável.**
**Alerte pelo tempo de atraso** (**lag ÷ taxa de consumo**), **não só pelo número.**

### Quando confirmar o offset: as semânticas
- **Confirmar ANTES de processar:** **no máximo uma vez** (**uma queda perde o trabalho**).
- **Confirmar DEPOIS de processar:** **pelo menos uma vez** (**uma queda reprocessa**). **É a escolha padrão.**
- **Efeito e offset na mesma transação** (**banco**): **grave o offset junto com o resultado no mesmo banco; ao reiniciar, leia o offset do banco e use §seek§** (**exatamente uma vez no efeito**). **Ou: o Kafka Transactions para fluxos Kafka → Kafka** (**não executado**).
**Autocommit** (**confirma periodicamente, em segundo plano**) **é prático e perigoso: pode confirmar mensagens ainda não processadas.** **Prefira confirmação manual depois do efeito, com lotes (a cada N mensagens ou a cada T ms) para não pagar uma ida e volta por mensagem.**
**Medido (10.000 mensagens, confirmação a cada 1.000, queda após 4.500 processadas):** **o último offset confirmado era 4.000, e a segunda execução recomeçou dali: 500 mensagens foram processadas DUAS vezes; 10.000 mensagens distintas; 10.500 efeitos.** **Esse é o preço da confirmação em lotes: o tamanho do lote é o tamanho máximo da duplicação.** **Solução: efeitos idempotentes** (**inbox por id da mensagem, ou chave natural do offset: partição + offset**) **como em C8.2 e C8.3.**

### Replay
**Como o log é retido, é possível reler:**
- **Novo grupo com §fromBeginning§:** **medido: 30.000 mensagens relidas em ≈ 107 ms.** **Serve para reconstruir projeções, popular novos serviços e depurar.**
- **Reposicionar o offset** (§seek§ **ou ferramenta de administração: reset de offsets por tempo ou posição**) **para reprocessar a partir de um ponto.**
**Cuidados:** **o reprocessamento reexecuta efeitos** (**idempotência**) **e disparam notificações duplicadas se não houver proteção;** **a retenção limita até onde se pode voltar** (**padrão de 7 dias; por tamanho também; tópicos *compactados* mantêm a última mensagem por chave**).

### O produtor
**Parâmetros que definem as garantias:**
| Parâmetro | Efeito |
|---|---|
| **acks=0** | **não espera ninguém** (**pode perder em silêncio**) |
| **acks=1** | **espera o líder gravar** (**perde se o líder cair antes de replicar**) |
| **acks=all (-1)** | **espera as réplicas em sincronia (ISR)**; **com §min.insync.replicas=2§ e fator 3, tolera a queda de um nó sem perder** |
| **retries / timeouts** | **retentativa em falhas transitórias** (**pode duplicar e reordenar sem idempotência**) |
| **enable.idempotence** | **o broker descarta duplicatas por produtor/partição e preserva a ordem nas retentativas** |
| **compression** | **gzip, snappy, lz4, zstd: menos bytes, mais CPU** |
| **batch.size / linger.ms** | **agrupa mensagens por requisição (vazão x latência)** |
**Medido (100.000 mensagens de 150 B, lotes de 5.000, broker único):**
| Configuração | Vazão |
|---|---|
| **acks=0** | **≈ 121 mil msg/s** |
| **acks=1** | **≈ 110 mil msg/s** |
| **acks=-1** | **≈ 123 mil msg/s** |
| **acks=-1 + gzip** | **≈ 104 mil msg/s** |
| **acks=-1 + idempotente** | **≈ 111 mil msg/s** |
**As diferenças estão DENTRO DO RUÍDO.** **Com um único broker, §acks=-1§ equivale a §acks=1§ (só há um nó em sincronia), a rede é o loopback e o cliente em Node limita o ritmo; os custos que os parâmetros impõem (esperar réplicas, compressão em dados pequenos e repetidos) só aparecem em um cluster real.** **Não tire conclusões de desempenho sobre acks desta medição.** **A lição é de garantias: acks=all e idempotência dão segurança que a medição aqui não consegue custear.**

### Durabilidade e retenção
**O Kafka grava no *page cache* do sistema operacional e faz fsync em intervalos; a durabilidade vem da replicação (cada partição tem um líder e seguidores), não do fsync por mensagem.** **Medido: reinício do contêiner preservou o fim do log (9.300/9.600/11.100) e os offsets confirmados do grupo.** **Retenção:** §retention.ms§ **e** §retention.bytes§ **removem segmentos antigos; a compactação (§cleanup.policy=compact§) mantém a última versão de cada chave** (**tabelas de estado**).

### Padrão: pipeline com Kafka
**Produtor(es) → tópico (chave = entidade) → grupo de consumidores (efeito idempotente + offset confirmado em lotes) → outro tópico ou banco.** **Observabilidade: lag por grupo e partição, taxa de produção e consumo, rebalanceamentos, erros por mensagem, latência de ponta a ponta.** **Mensagens de erro vão a um tópico de dead letter (C8.5).**

### Executado e não executado
**Executado:** **lag, replay por novo grupo, duplicação por falha antes do commit, produtor com acks/compressão/idempotência, reinício do broker.** **Não executado:** **réplicas e ISR, §min.insync.replicas§, transações do Kafka, compactação, retenção por tempo, reset de offsets por ferramenta, Kafka Streams.**`,
  concepts: [
    { term: 'Committed offset', def: 'Posição que o grupo confirmou como processada, de onde retoma após uma reinicialização.' },
    { term: 'Lag', def: 'Diferença entre o fim do log e o offset confirmado de um grupo.' },
    { term: 'Replay', def: 'Releitura de mensagens retidas no log, com novo grupo ou reposicionamento de offset.' },
    { term: 'acks', def: 'Parâmetro do produtor que define quantas confirmações do broker são esperadas por envio.' },
    { term: 'Produtor idempotente', def: 'Produtor cujas retentativas não geram duplicatas nem reordenação na partição.' },
    { term: 'Retenção', def: 'Política que define por quanto tempo ou tamanho o log mantém as mensagens.' },
    { term: 'Compactação de log', def: 'Política que mantém apenas a última mensagem de cada chave.' },
    { term: 'ISR', def: 'Conjunto de réplicas em sincronia com o líder de uma partição.' }
  ],
  examples: R`**Analogia:** **a fita de vídeo e o marcador**: **o vídeo (log) fica inteiro na fita; cada pessoa tem seu marcador (offset).** **Se você anota "vi até 4.000" só a cada 1.000 cenas e a luz cai na cena 4.500, ao voltar você revê 500 cenas (reprocessamento).** **Quem chega novo começa do início sem atrapalhar ninguém (replay).**

**Exemplo concreto (medido):** **lag total de 21.000 consumido em ≈ 100 ms; um grupo novo releu 30.000 mensagens em ≈ 107 ms; a queda antes do commit processou 500 mensagens duas vezes (10.500 efeitos para 10.000); e a vazão do produtor não variou de forma significativa entre acks, gzip e idempotência num único broker.**`,
  code: [
    { title: 'Confirmar o offset em lotes, depois de processar (kafka.mjs, trecho)', lang: 'javascript', code: R`await consumidor.run({
  autoCommit: false,                                            // nada de confirmação automática
  eachMessage: async ({ topic, partition, message }) => {
    await aplicarEfeito(message);                               // efeito idempotente (chave: partição + offset)
    if ((Number(message.offset) + 1) % 1000 === 0)              // confirma a cada 1.000
      await consumidor.commitOffsets([{ topic, partition, offset: String(Number(message.offset) + 1) }]);
  }
});`, notes: [{ l: 2, t: 'Autocommit pode confirmar o que ainda não foi processado.' }, { l: 5, t: 'O offset confirmado é o da PRÓXIMA mensagem a ler.' }] },
    { title: 'Produtor idempotente com acks=all', lang: 'javascript', code: R`const produtor = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });
await produtor.connect();
await produtor.send({ topic: 'pedidos', acks: -1, compression: CompressionTypes.GZIP,
  messages: lote.map((p) => ({ key: p.clienteId, value: JSON.stringify(p) })) });`, notes: [{ l: 1, t: 'Descarta duplicatas de retentativas e preserva a ordem.' }, { l: 3, t: 'acks=-1 espera as réplicas em sincronia.' }] }
  ],
  bestPractices: ['Confirme offsets manualmente, depois do efeito, em lotes.', 'Torne o efeito idempotente (chave partição+offset ou id da mensagem).', 'Monitore o lag por grupo e partição e alerte pelo tempo de atraso.', 'Em produção, use acks=all, idempotência, fator de replicação 3 e min.insync.replicas 2.', 'Use replay para reconstruir projeções e novos serviços e defina a retenção conscientemente.', 'Evite autocommit.', 'Meça a vazão em um cluster realista antes de decidir sobre compressão e lotes.'],
  mistakes: ['Autocommit com processamento assíncrono.', 'Confirmar antes de concluir o efeito.', 'Tirar conclusões de desempenho de acks num broker único.', 'Não monitorar o lag.', 'Reprocessar sem idempotência.', 'Retenção curta demais para o replay necessário.', 'Produtor sem idempotência nem acks=all em dados importantes.'],
  market: R`**Lag, replay e semântica de commit** **são o que se discute em incidentes reais com Kafka;** **explicar de onde vêm as duplicatas e como contê-las** **mostra experiência operacional.**`,
  summary: R`Offsets confirmados por grupo definem de onde o consumo retoma; o lag é a distância até o fim do log (medido: 21.000, consumido em cerca de 100 ms). Como o log é retido, um grupo novo relê tudo (30.000 mensagens em cerca de 107 ms). Confirmar depois de processar dá entrega pelo menos uma vez: com commit a cada 1.000 e queda após 4.500, 500 mensagens foram processadas duas vezes (10.500 efeitos para 10.000), então o efeito deve ser idempotente. No produtor, acks=all, idempotência e compressão não mostraram diferença de vazão significativa num único broker em loopback (104 a 123 mil msg/s), o que não permite concluir sobre desempenho; o reinício do broker preservou o log e os offsets. Réplicas, ISR e transações não foram executados.`,
  refs: [REF.kafkaConsumer, REF.kafkaProducer, REF.kafkaDesign, REF.kafkajs],
  cards: [
    { q: 'O que é lag?', a: 'A distância entre o fim do log e o offset confirmado do grupo; medido: 21.000 mensagens pendentes, consumidas em ≈ 100 ms.' },
    { q: 'Por que 500 mensagens foram processadas duas vezes?', a: 'O consumidor confirmou a cada 1.000 e caiu após 4.500; o último offset confirmado era 4.000, então de 4.000 a 4.499 foram reprocessadas.' },
    { q: 'O que o acks=all garante?', a: 'Que as réplicas em sincronia gravaram a mensagem antes da confirmação; com um broker só equivale a acks=1.' },
    { q: 'Como fazer replay no Kafka?', a: 'Usando um novo grupo com fromBeginning ou reposicionando o offset, dentro do período de retenção.' }
  ]
},
{
  id: 'brk-05', moduleId: 'm3', order: 5, minutes: 90, tags: ['Redis', 'Pub/Sub', 'Streams', 'XREADGROUP', 'XAUTOCLAIM', 'persistência', 'RDB', 'AOF'],
  title: 'Redis como broker: Pub/Sub x Streams, grupos de consumidores, mensagens pendentes e durabilidade',
  objectives: ['Distinguir Pub/Sub (efêmero) de Streams (log durável) no Redis', 'Usar grupos de consumidores com XREADGROUP, XACK, XPENDING e XAUTOCLAIM', 'Medir a perda de mensagens do Pub/Sub e a de um Redis sem AOF após uma queda', 'Decidir quando o Redis basta como broker'],
  intro: R`**O Redis já está em quase toda stack, e é tentador usá-lo como fila.** **Ele oferece dois mecanismos muito diferentes: Pub/Sub, que entrega para quem está ouvindo naquele instante, e Streams, um log com grupos de consumidores parecido com o do Kafka.** **Aqui você mede a perda total do Pub/Sub com o assinante desligado (0 de 1.000), o ciclo completo de pendentes e reivindicação em Streams e o que acontece com 500 mensagens quando o Redis cai de forma abrupta sem AOF.**`,
  theory: R`### Pub/Sub: entrega efêmera
**Assinantes inscritos em um canal recebem as mensagens publicadas; nada é guardado.** **Medido (1.000 mensagens):**
| Cenário | Resultado |
|---|---|
| **assinante ouvindo durante a publicação** | **recebeu 1.000 de 1.000** (**PUBLISH informou 1.000 receptores**) |
| **assinante desconectado durante a publicação** | **PUBLISH informou 0 receptores; ao reconectar recebeu 0 de 1.000** |
**É entrega "no máximo uma vez, só para quem está online".** **Serve para sinais efêmeros:** **invalidação de cache, notificações em tempo real a clientes conectados, coordenação leve.** **NUNCA para trabalho que não pode ser perdido** (**pedidos, pagamentos**).

### Streams: um log com grupos
**Um *stream* é um log de acréscimo de entradas com id (§timestamp-sequência§) e campos.** **Comandos:**
- §XADD§ **acrescenta;** §XLEN§, §XRANGE§ **e** §XREAD§ **(com §BLOCK§) leem.**
- §XGROUP CREATE§ **cria um grupo; §XREADGROUP GROUP g consumidor ... STREAMS stream >§ lê entradas novas para aquele consumidor** (**cada entrada vai a um só consumidor do grupo**).
- §XACK§ **confirma; entradas entregues e não confirmadas ficam na lista de *pendentes* (PEL)** (§XPENDING§).
- §XAUTOCLAIM§ (**ou §XCLAIM§**) **transfere a outro consumidor entradas pendentes ociosas há mais de um tempo** (**recuperação após a queda de um consumidor**).
- §XTRIM§ **e** §MAXLEN§ **limitam o tamanho** (**retenção por tamanho; não por tempo nativamente**).

### Medições com Streams
**Vazão de XADD (100.000 entradas, ≈ 110 B cada):**
| Modo | Vazão |
|---|---|
| **pipeline de 5.000 comandos** | **≈ 185 a 209 mil msg/s** |
| **um comando por vez (ida e volta cada)** | **≈ 14,5 a 14,8 mil msg/s** |
**O *pipeline* (enviar vários comandos sem esperar cada resposta) rende 13 a 14 vezes mais, pelo mesmo motivo dos publisher confirms em lote do RabbitMQ.**
**Ciclo de falha de um consumidor (grupo §g1§):** **o consumidor A leu 50 entradas, confirmou 20 e "caiu": §XPENDING§ mostrou 30 pendentes (todas de A).** **Após 200 ms de ociosidade, §XAUTOCLAIM§ entregou as 30 a B (contador de entregas da primeira: 2); B confirmou e §XPENDING§ voltou a 0; B leu o restante e o total entregue ao grupo foi 100.000.** **Esse é o mesmo modelo de pelo menos uma vez, com contagem de entregas visível** (**útil para limitar tentativas e mover mensagens venenosas a uma DLQ: se a contagem passa de N, mova e confirme**).
**Memória:** **≈ 21 MB para 100.000 entradas de ≈ 110 B (≈ 211 B por entrada)**: **o Redis guarda tudo na RAM.** **§XTRIM MAXLEN ~ 10000§ numa chamada deixou 90.023 entradas** (**o corte aproximado remove no máximo um número limitado de nós por chamada**); **com §LIMIT 0§ chegou a 10.020.** **Programe o corte contínuo (§XADD ... MAXLEN ~ N§) e monitore a memória.**

### Durabilidade: o ponto fraco
**O Redis é um banco em memória; a persistência é opcional:**
- **RDB (snapshots):** **periódico (no contêiner padrão: §save 3600 1 300 100 60 10000§, ou seja, depois de 1 hora se houve 1 mudança, 5 minutos se 100, 1 minuto se 10.000) e ao desligar limpo.**
- **AOF (*append-only file*):** **registra cada escrita (§appendfsync always§ ou §everysec§).** **Era desligado (§appendonly no§) no laboratório.**
**Medido:** **1.000 entradas; §docker restart§ (desligamento limpo grava um RDB): 1.000 preservadas.** **Depois +500 entradas e §docker kill§ (queda abrupta): ao reiniciar, apenas 1.000: as 500 se perderam.** **Para usar Streams como fila durável, ligue o AOF (§everysec§ perde até ~1 s; §always§ perde menos e custa desempenho) e/ou use réplicas; mesmo assim a replicação do Redis é assíncrona e pode perder as últimas escritas num failover.**

### Redis x RabbitMQ x Kafka (visão rápida)
| | Redis Streams | RabbitMQ | Kafka |
|---|---|---|---|
| **Modelo** | **log com grupos** | **filas com roteamento** | **log particionado** |
| **Armazenamento** | **RAM (+ RDB/AOF)** | **disco (filas duráveis)** | **disco (sequencial)** |
| **Volume retido** | **limitado pela memória** | **filas pequenas/médias** | **terabytes** |
| **Roteamento** | **nenhum (um stream por tópico)** | **rico** | **tópico + chave** |
| **Particionamento nativo** | **não (cada stream em um nó; usa-se chaves/cluster)** | **não** | **sim** |
| **Operação** | **simples (já existe)** | **média** | **mais complexa** |
**O Redis basta quando:** **o volume cabe na memória, a perda de uma janela curta é tolerável ou o AOF cobre, a simplicidade importa e os consumidores já usam o Redis.** **Não basta para:** **grandes volumes retidos, replay histórico longo, garantias fortes em failover, roteamento complexo.**

### Executado e não executado
**Executado:** **Redis 8.12.0 em Docker (um nó), cliente RESP próprio: Pub/Sub, Streams, grupos, pendentes, reivindicação, corte, reinício limpo e queda abrupta.** **Não executado:** **AOF, Redis Cluster, Sentinel, replicação, listas como fila (§BRPOPLPUSH§/§BLMOVE§), módulos.**`,
  concepts: [
    { term: 'Pub/Sub (Redis)', def: 'Mecanismo de publicação e assinatura que entrega apenas a quem está inscrito no momento e não guarda mensagens.' },
    { term: 'Stream (Redis)', def: 'Estrutura de log de acréscimo com ids ordenados e grupos de consumidores.' },
    { term: 'XREADGROUP', def: 'Comando que lê entradas de um stream para um consumidor de um grupo, registrando-as como pendentes.' },
    { term: 'PEL (lista de pendentes)', def: 'Conjunto de entradas entregues a consumidores de um grupo e ainda não confirmadas.' },
    { term: 'XAUTOCLAIM', def: 'Comando que transfere a outro consumidor as entradas pendentes ociosas por mais de um tempo.' },
    { term: 'Pipeline', def: 'Envio de vários comandos sem esperar cada resposta, reduzindo as idas e voltas.' },
    { term: 'RDB', def: 'Persistência por snapshots periódicos do conjunto de dados.' },
    { term: 'AOF', def: 'Persistência por registro de cada escrita em um arquivo de acréscimo.' }
  ],
  examples: R`**Analogia:** **Pub/Sub é o alto-falante da praça: quem estiver ali ouve, quem chegou depois perdeu.** **Streams é o quadro de avisos numerado com a lista de quem já leu cada aviso e uma lista de "avisos entregues a alguém que ainda não confirmou".** **Se o funcionário que pegou 30 avisos some, outro os reivindica depois de um tempo.** **E o quadro, por padrão, fica na sala sem trancar: se a energia cair de repente, os últimos avisos se perdem.**

**Exemplo concreto (medido):** **Pub/Sub com o assinante desligado: 0 de 1.000; Streams: 30 pendentes recuperadas com XAUTOCLAIM e 100.000 entregues ao grupo; sem AOF, 500 entradas perdidas após docker kill (1.500 → 1.000).**`,
  code: [
    { title: 'Stream com grupo: ler, confirmar e reivindicar (comandos Redis)', lang: 'bash', code: R`XGROUP CREATE pedidos g1 0 MKSTREAM
XADD pedidos MAXLEN ~ 100000 * pedido 42 valor 100
XREADGROUP GROUP g1 consumidor-A COUNT 50 BLOCK 2000 STREAMS pedidos >
XACK pedidos g1 1732600000000-0
XPENDING pedidos g1                                    # resumo dos pendentes
XAUTOCLAIM pedidos g1 consumidor-B 60000 0 COUNT 100   # pendentes ociosas há 60 s passam a B`, notes: [{ l: 2, t: 'MAXLEN ~ mantém o tamanho limitado.' }, { l: 6, t: 'Reivindicação após a queda de um consumidor.' }] },
    { title: 'Reivindicar pendentes ociosas e decidir DLQ', lang: 'javascript', code: R`function reivindicar(pendentes, agora, minOciosoMs, maxEntregas) {
  const reivindicar = [], dlq = [];
  for (const p of pendentes) {                     // p = { id, ultimaEntrega, entregas }
    if (agora - p.ultimaEntrega < minOciosoMs) continue;
    (p.entregas >= maxEntregas ? dlq : reivindicar).push(p.id);
  }
  return { reivindicar, dlq };
}`, notes: [{ l: 5, t: 'Muitas entregas indicam mensagem venenosa: vai para a DLQ.' }] }
  ],
  bestPractices: ['Use Pub/Sub só para sinais efêmeros e Streams para trabalho que não pode ser perdido.', 'Combine grupos, XACK e XAUTOCLAIM e use a contagem de entregas para detectar mensagens venenosas.', 'Use pipelines para ganhar vazão.', 'Limite o tamanho com MAXLEN ~ e monitore a memória.', 'Ligue o AOF (everysec ou always) quando o Streams for fila durável e conheça os limites da replicação assíncrona.', 'Torne os consumidores idempotentes.', 'Para grandes volumes e replay longo, prefira um log em disco (Kafka).'],
  mistakes: ['Usar Pub/Sub como fila.', 'Assumir durabilidade com a configuração padrão.', 'Stream sem limite de tamanho (a memória acaba).', 'Esquecer o XACK e deixar a lista de pendentes crescer.', 'Um comando por vez em cargas altas.', 'Considerar a replicação do Redis como síncrona.', 'Usar o Redis como única fonte da verdade de dados críticos.'],
  market: R`**Redis Streams** **é uma alternativa leve em times que já operam Redis;** **saber seus limites de durabilidade** **evita incidentes de perda de dados.**`,
  summary: R`O Redis oferece Pub/Sub, efêmero (medido: 1.000 de 1.000 com o assinante ouvindo e 0 de 1.000 com ele desconectado), e Streams, um log com grupos de consumidores com XREADGROUP, XACK, lista de pendentes e XAUTOCLAIM. Medido num Redis 8.12.0 real: XADD em pipeline de 5.000 ≈ 185 a 209 mil msg/s contra ≈ 14,5 a 14,8 mil sem pipeline; 30 pendentes de um consumidor caído foram reivindicadas por outro e o grupo recebeu as 100.000 entradas; ≈ 211 B de memória por entrada. Com a configuração padrão (RDB, sem AOF), um desligamento limpo preservou 1.000 entradas e uma queda abrupta perdeu 500. AOF, Cluster, Sentinel e replicação não foram executados.`,
  refs: [REF.redisStreams, REF.redisPubSub, REF.redisPersistence, REF.fowlerMessaging],
  cards: [
    { q: 'Por que o Pub/Sub do Redis não serve como fila?', a: 'Não guarda mensagens: com o assinante desconectado, 0 de 1.000 mensagens foram recebidas.' },
    { q: 'Para que serve o XAUTOCLAIM?', a: 'Transferir a outro consumidor as entradas pendentes ociosas de um consumidor que caiu, com contagem de entregas.' },
    { q: 'O que o Redis padrão perde numa queda abrupta?', a: 'As escritas posteriores ao último snapshot RDB: 500 entradas perdidas no laboratório, sem AOF.' },
    { q: 'Por que usar pipeline?', a: 'Evita uma ida e volta por comando: ≈ 185 a 209 mil msg/s contra ≈ 14,5 a 14,8 mil.' }
  ]
},
{
  id: 'brk-06', moduleId: 'm3', order: 6, minutes: 100, tags: ['escolha de broker', 'comparação', 'pipeline', 'backpressure', 'ordenação', 'contratos de mensagem', 'decisão'],
  title: 'Escolhendo o broker e desenhando o pipeline de mensagens: comparação medida e critérios de decisão',
  objectives: ['Comparar RabbitMQ, Kafka e Redis Streams pelos modelos e pelas medições, sem transformar números em ranking', 'Escolher o broker a partir de requisitos (ordem, retenção, roteamento, volume, operação)', 'Desenhar um pipeline com contratos de mensagem, backpressure, ordenação e observabilidade', 'Planejar migração e coexistência de brokers'],
  intro: R`**A pergunta "qual é o melhor broker?" está mal formulada.** **A boa pergunta é: o que este fluxo exige em ordem, retenção, roteamento, volume e operação?** **Aqui você vê a MESMA carga nos três (latência a 500 msg/s e vazão de 50.000 mensagens), aprende a ler essa tabela com cuidado e monta uma matriz de decisão e o desenho de um pipeline de ponta a ponta.**`,
  theory: R`### Comparação medida (e seus limites)
**Mesma carga, mesma máquina (loopback; 1 produtor e 1 consumidor; 150 B):**
| Broker | Latência p50 / p99 (500 msg/s) | Vazão de ponta a ponta (50.000 msgs) |
|---|---|---|
| **RabbitMQ 4.4.1 (persistente, confirmação)** | **0,3 ms / 41,8 ms** | **≈ 20 mil msg/s** |
| **Kafka 7.7.7 (acks=-1)** | **1,0 ms / 6,3 ms** | **≈ 64 mil msg/s (lotes de 1.000)** |
| **Redis 8.12.0 Streams** | **0,2 ms / 0,4 ms** | **≈ 55 mil msg/s (pipeline de 5.000)** |
**COMO LER:** **os clientes diferem** (**amqplib, kafkajs, um cliente RESP próprio**), **as configurações são as padrão, os lotes diferem e é um único nó em loopback; o RabbitMQ publicou sem esperar confirmação na vazão e consumiu com ack por mensagem.** **A tabela mostra ORDENS DE GRANDEZA (dezenas de milhares de mensagens por segundo em todos, latências de milissegundos) e o formato das caudas (o p99 do RabbitMQ foi 140 vezes o p50, provavelmente por coleta e gravação em disco; o do Redis ficou colado no p50), NÃO um ranking.** **Para decidir, meça com a sua carga, o seu cliente e o seu cluster.**

### Matriz de decisão
| Requisito | Inclina para |
|---|---|
| **Roteamento flexível por tipo/padrão, prioridade, atraso por mensagem, RPC** | **RabbitMQ** |
| **Fila de trabalho clássica com ack individual e retentativas/DLQ** | **RabbitMQ (ou SQS na nuvem)** |
| **Alto volume, retenção longa, replay, vários consumidores independentes, ordem por chave** | **Kafka** |
| **Event sourcing, CDC, pipelines de dados, integração com stream processing** | **Kafka** |
| **Infraestrutura já existente, volume moderado cabendo na memória, simplicidade** | **Redis Streams** |
| **Sinais efêmeros e em tempo real a clientes conectados** | **Redis Pub/Sub** |
| **Operar o mínimo (sem servidores)** | **serviço gerenciado (SQS/SNS, Pub/Sub, EventBridge)** |
| **Garantia forte de durabilidade e replicação** | **Kafka (replicação) ou RabbitMQ quorum queues** |
**Pergunte antes:** **(1) a mensagem pode ser perdida?** **(2) a ordem importa e por quê (por entidade?)?** **(3) é preciso reler o passado?** **(4) quantos consumidores independentes?** **(5) volume, tamanho e retenção?** **(6) qual o time de operação?** **(7) o que já existe?** **Muitas arquiteturas usam dois: Kafka para o fluxo de eventos e RabbitMQ para tarefas.** **Evite a "plataforma única" por moda.**

### Desenhando o pipeline
**Etapas:**
1. **Contrato da mensagem:** **evento (fato) ou comando (ação)** (**C8.2**), **esquema versionado** (**JSON Schema, Avro, Protobuf**), **id único, tipo, versão, momento, correlação, sem dados pessoais desnecessários.** **Compatibilidade: adicionar campos opcionais; nunca remover/renomear sem versão.**
2. **Produção confiável:** **outbox transacional** (**C8.2**) **para não perder nem inventar eventos; confirmações do broker; chave = entidade.**
3. **Transporte:** **tópicos/filas por contexto (não um tópico "tudo"); partições dimensionadas; retenção definida.**
4. **Consumo:** **grupo por serviço; efeito idempotente; confirmação depois do efeito; prefetch/lote limitados; DLQ.**
5. **Backpressure:** **filas e streams limitados; lag monitorado; se o consumidor não acompanha, escale (até o número de partições), otimize ou degrade;** **limites no produtor (§429§, bloqueio por alarmes do RabbitMQ).**
6. **Ordenação:** **por chave onde importa; sem exigir ordem global; consumidores com estado por entidade tratam mensagens fora de ordem** (**versão/sequência**).
7. **Observabilidade:** **lag/tamanho por fila e grupo, taxa de produção e consumo, tempo de ponta a ponta (carimbo no corpo), erros e DLQ, rebalanceamentos, correlação de traços** (**C6.6**).
8. **Operação:** **topologia como código, capacidade e retenção revisadas, testes de falha** (**derrubar um consumidor, reiniciar o broker, pausar um consumidor e ver o lag**), **segurança** (**TLS, autenticação, ACLs; não executado**).

### Coexistência e migração
**Troca de broker sem parada:** **dual-write NÃO** (**volta à escrita dupla de C8.2**); **use *outbox* publicando nos dois, ou um *bridge* que lê de um e escreve no outro, migrando consumidores primeiro e produtores depois,** **com idempotência para aguentar duplicatas durante a transição.** **Documente em um ADR o motivo da escolha e o que mudaria a decisão** (**volume, retenção, equipe, custo**).

### Segurança e conformidade
**Autenticação e TLS entre clientes e brokers, autorização por tópico/fila, isolamento entre ambientes, retenção e minimização de dados pessoais nas mensagens (LGPD: logs imutáveis exigem estratégia de eliminação: referências ou criptografia por titular, C8.2).** **Segredos fora do código e rotação** (**C7**). **(Este é conteúdo técnico, não aconselhamento jurídico.)**

### Armadilhas
- **Escolher pelo benchmark de outra empresa.**
- **Uma fila/tópico "genérico" com todos os tipos.**
- **Consumidor que mistura regra de negócio e plumbing, sem idempotência.**
- **Ignorar o tamanho das mensagens** (**mensagens de megabytes degradam o broker; envie referências a objetos em armazenamento**).
- **Esquemas sem versão.**
- **Sem monitoramento de lag/DLQ.**
- **Sem teste de falha do broker.**

### Executado e não executado
**Executado:** **comparação de latência e vazão nos três brokers com a mesma carga; matriz e desenho são análise.** **Não executado:** **cluster, TLS, esquema com registro (Schema Registry), serviços gerenciados, migração entre brokers, bridge, testes de carga realistas.**`,
  concepts: [
    { term: 'Contrato de mensagem', def: 'Definição do formato, dos campos e da semântica das mensagens trocadas, com versionamento.' },
    { term: 'Backpressure', def: 'Mecanismo pelo qual o consumidor ou o sistema sinaliza para reduzir o ritmo do produtor.' },
    { term: 'Compatibilidade de esquema', def: 'Propriedade que permite que versões diferentes de produtores e consumidores se entendam.' },
    { term: 'Bridge', def: 'Componente que lê de um broker e escreve em outro para migração ou integração.' },
    { term: 'Matriz de decisão', def: 'Tabela que relaciona requisitos às opções para justificar uma escolha.' },
    { term: 'Latência de cauda', def: 'Latência dos percentis mais altos, como o p99.' },
    { term: 'Mensagem por referência', def: 'Mensagem que leva um identificador de um objeto armazenado em outro lugar em vez do objeto grande.' },
    { term: 'ADR', def: 'Registro de decisão arquitetural com contexto, opções e consequências.' }
  ],
  examples: R`**Analogia:** **meios de transporte**: **ônibus (Kafka) levam muita gente por rotas fixas e deixam o itinerário registrado; táxis (RabbitMQ) levam cada um ao endereço pedido, com regras de roteamento e sob demanda; o elevador (Redis) é rapidíssimo para o prédio onde está, mas não é para viajar longe e para quando falta energia.** **Quem pergunta "qual é melhor?" sem dizer a viagem recebe a pergunta errada de volta.**

**Exemplo concreto (medido):** **com a mesma carga, os três ficaram em dezenas de milhares de mensagens por segundo e em milissegundos de latência; o p99 do RabbitMQ foi 41,8 ms, o do Kafka 6,3 ms e o do Redis 0,4 ms, mas as diferenças de clientes e configurações impedem tratá-las como ranking.**`,
  code: [
    { title: 'Envelope de mensagem versionado', lang: 'javascript', code: R`const envelope = (tipo, versao, dados, correlacaoId) => ({
  id: crypto.randomUUID(),            // deduplicação no consumidor
  tipo, versao,                       // "PedidoPago", 2
  ocorridoEm: new Date().toISOString(),
  correlacaoId,                       // rastreia o fluxo entre serviços
  dados                               // sem dados pessoais além do necessário
});`, notes: [{ l: 2, t: 'O id permite a inbox.' }, { l: 3, t: 'A versão permite a evolução do contrato.' }] },
    { title: 'Tempo de atraso estimado a partir do lag', lang: 'javascript', code: R`const atrasoSegundos = (lag, taxaConsumoPorSegundo) => taxaConsumoPorSegundo > 0 ? lag / taxaConsumoPorSegundo : Infinity;
atrasoSegundos(21000, 5000);   // 4,2 s → alerte por tempo, não só pelo número`, notes: [{ l: 1, t: 'Lag sem taxa de consumo diz pouco.' }] }
  ],
  bestPractices: ['Decida a partir de requisitos (perda, ordem, replay, volume, operação), não de preferência.', 'Meça com a sua carga e o seu cluster; não use benchmarks alheios.', 'Versione os contratos e preserve a compatibilidade.', 'Defina backpressure, ordenação por chave e observabilidade desde o início.', 'Não envie mensagens enormes; use referências.', 'Teste falhas do broker e dos consumidores.', 'Registre a decisão em um ADR e planeje a migração com idempotência.'],
  mistakes: ['Escolher o broker pela moda ou por um benchmark isolado.', 'Um tópico genérico para tudo.', 'Mensagens sem versão nem id.', 'Mensagens grandes no broker.', 'Sem monitoramento de lag e DLQ.', 'Migrar com escrita dupla.', 'Ignorar a operação (segurança, retenção, capacidade).'],
  market: R`**Escolher e justificar tecnologias de mensageria** **é a conversa típica de arquitetura e System Design.** **Responder com requisitos, matriz e medições (e seus limites)** **é muito mais forte do que citar o produto favorito.**`,
  summary: R`Comparados com a mesma carga num único nó em loopback, RabbitMQ (p50 0,3 ms, p99 41,8 ms, ≈ 20 mil msg/s), Kafka (1,0 e 6,3 ms, ≈ 64 mil msg/s em lotes) e Redis Streams (0,2 e 0,4 ms, ≈ 55 mil msg/s) ficaram em ordens de grandeza próximas; clientes e configurações diferentes impedem um ranking. A escolha vem dos requisitos: roteamento rico e filas de trabalho (RabbitMQ), alto volume, retenção, replay e ordem por chave (Kafka), simplicidade e volume na memória (Redis). O pipeline exige contrato versionado, outbox, chave por entidade, consumidores idempotentes com DLQ, backpressure, observabilidade e testes de falha, e a migração entre brokers evita escrita dupla. Cluster, TLS, Schema Registry e serviços gerenciados não foram executados.`,
  refs: [REF.kafkaIntro, REF.rabbitConcepts, REF.redisStreams, REF.fowlerMessaging],
  cards: [
    { q: 'Por que a tabela de latência e vazão não é um ranking?', a: 'Os clientes, lotes e configurações diferem e é um único nó em loopback; ela mostra ordens de grandeza e a forma das caudas.' },
    { q: 'Quando o Kafka é mais indicado que o RabbitMQ?', a: 'Para alto volume, retenção longa, replay, vários consumidores independentes e ordem por chave.' },
    { q: 'Quando o RabbitMQ é mais indicado?', a: 'Para roteamento flexível, filas de trabalho com ack individual, prioridade, atraso e RPC.' },
    { q: 'Como migrar de broker sem escrita dupla?', a: 'Com outbox publicando nos dois ou um bridge, migrando consumidores primeiro e usando idempotência durante a transição.' }
  ]
}
];
