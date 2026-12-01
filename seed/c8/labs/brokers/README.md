# Laboratório C8.4 — Message brokers (RabbitMQ, Kafka, Redis)

Executado em 2026-11-26, numa máquina de 8 núcleos sob carga variável, com rede de loopback; brokers reais em contêineres Docker criados só para o laboratório (`lab-rabbit`, `lab-kafka`, `lab-redis`; sem tocar nos contêineres preexistentes). Mensagens e dados sintéticos. Valores absolutos variam com a carga; razões e comportamentos são a lição.

## Ambiente
| Item | Versão |
|---|---|
| Node.js | 26.13.1 |
| RabbitMQ | 4.4.1 (`rabbitmq:4-management`, imagem baixada pela onda) |
| Kafka | Confluent Platform 7.7.7 (`confluentinc/cp-kafka:7.7.7`, imagem preexistente), modo KRaft, 1 nó (broker + controlador) |
| Redis | 8.12.0 (`redis:8`, imagem preexistente), configuração padrão (RDB, sem AOF) |
| Clientes | `amqplib` 2.4.2 e `kafkajs` 2.2.4 (instalados fora do repositório, em pasta apontada por `BRK_DIR`); Redis com cliente RESP próprio (`_resp.mjs`, sem dependências) |

## Reprodução
```bash
docker run -d --name lab-rabbit -p 127.0.0.1:25672:5672 -p 127.0.0.1:25673:15672 --memory 1g rabbitmq:4-management
docker run -d --name lab-redis -p 127.0.0.1:26379:6379 redis:8
docker run -d --name lab-kafka -p 127.0.0.1:29092:29092 --memory 2g -e KAFKA_NODE_ID=1 -e KAFKA_PROCESS_ROLES=broker,controller \
  -e KAFKA_LISTENERS=PLAINTEXT://0.0.0.0:29092,CONTROLLER://0.0.0.0:29093 -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://127.0.0.1:29092 \
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:29093 \
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER -e KAFKA_INTER_BROKER_LISTENER_NAME=PLAINTEXT -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  -e KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 -e KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1 -e KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS=0 \
  -e CLUSTER_ID=MkU3OEVBNTcwNTJENDM2Qk confluentinc/cp-kafka:7.7.7
mkdir -p /tmp/brk && cd /tmp/brk && npm init -y && npm i amqplib@2.4.2 kafkajs@2.2.4
export BRK_DIR=/tmp/brk
node rabbit.mjs && node kafka.mjs && node redis.mjs && node comparacao.mjs
# limpeza (só o que o laboratório criou)
docker rm -f -v lab-rabbit lab-kafka lab-redis
```

## Resultados

### RabbitMQ (`rabbit.mjs` → `saida-rabbit.txt`)
- **Publicação de 20.000 mensagens de 200 B:** transiente sem confirmação ≈ 140 mil msg/s; persistente sem confirmação ≈ 200 mil msg/s; **persistente com confirmação no fim do lote ≈ 33 mil msg/s; com confirmação por mensagem ≈ 2.800 msg/s** (2.000 mensagens). Sem confirmação, o ritmo é o da escrita no soquete (o servidor ainda pode não ter gravado nada).
- **Prefetch (2 consumidores, 5 ms e 25 ms por mensagem, 2.000 mensagens, processamento serial):** prefetch 1, 10 e 100 → 9,3 s, 8,7 s e 10,1 s, com ≈ 1.600 mensagens para o consumidor rápido e ≈ 400 para o lento; **prefetch ilimitado → 21,4 s, com 1.150/850 mensagens (o lento acumulou 850)**.
- **Consumidor que cai antes do ack:** 100 mensagens, prefetch 30, 9 confirmadas; as **30 mensagens em voo voltaram à fila com `redelivered=true`**; fila com 91.
- **Roteamento:** topic (`pedido.#` → 3, `pedido.pago` → 1, `*.*.sp` → 2 de 5 chaves); fanout: 10 mensagens → 10/10/10.
- **DLX:** 5 rejeitadas sem requeue → DLQ 5; 10 sem consumidor com TTL de 400 ms → DLQ 15; motivos em `x-death`: `rejected` 5 e `expired` 10.
- **Durabilidade (`docker restart`):** fila durável com mensagens persistentes **1.000/1.000**; fila durável com mensagens NÃO persistentes **0/1.000**.
- **Achado:** o RabbitMQ 4.x **recusa filas não duráveis e não exclusivas** (`transient_nonexcl_queues` descontinuado): a primeira versão do laboratório falhou com `INTERNAL_ERROR`.

### Kafka (`kafka.mjs` → `saida-kafka.txt`)
- **Partições e ordem:** 30.000 mensagens, 100 chaves, 3 partições: **9.300 / 9.600 / 11.100 mensagens por partição** (a chave define a partição, e a maior partição ficou 11% acima da média (10.000) e 19% acima da menor); **0 violações da ordem por chave; 0 de 100 chaves em mais de uma partição**; inversões na ordem global de publicação: 2 (não há ordem global entre partições).
- **Grupo de consumidores:** 1 consumidor recebe as 3 partições; 3 consumidores, uma cada; com um quarto, um fica **ocioso** (só há 3 partições); quando um sai, o grupo se reequilibra em ≈ 7,8 s com `sessionTimeout` de 6 s e `rebalanceTimeout` de 6 s (valores do laboratório).
- **Offsets e replay:** com offsets confirmados em 3.000 por partição, lag total 21.000 (6.300/6.600/8.100); o grupo retomou e leu os 21.000 em ≈ 100 ms; **um grupo novo releu as 30.000 mensagens em ≈ 110 ms: o log não apaga ao ser consumido**.
- **Entrega pelo menos uma vez:** 10.000 mensagens, confirmação a cada 1.000, queda após 4.500: **500 mensagens processadas duas vezes**, 10.000 distintas, 10.500 efeitos.
- **Produtor (100.000 mensagens de 150 B, lotes de 5.000):** acks=0 ≈ 121 mil msg/s; acks=1 ≈ 110 mil; acks=-1 ≈ 123 mil; gzip ≈ 104 mil; idempotente ≈ 111 mil. **As diferenças ficam dentro do ruído**: o cliente (kafkajs) e o broker único em loopback dominam; com 1 réplica, `acks=-1` equivale a `acks=1`.
- **Durabilidade (`docker restart`):** o fim do log (9.300/9.600/11.100) e os offsets confirmados do grupo foram preservados.

### Redis (`redis.mjs` → `saida-redis.txt`)
- **Pub/Sub:** com o assinante ouvindo, **1.000 de 1.000**; com o assinante desconectado durante a publicação, `PUBLISH` informou **0 receptores** e ao reconectar ele recebeu **0 de 1.000**.
- **Streams:** XADD em pipeline de 5.000 ≈ 185–209 mil msg/s; **um por vez ≈ 14,5–14,8 mil msg/s** (ida e volta por comando). Grupo: A leu 50, confirmou 20 e "caiu" → **30 pendentes**; `XAUTOCLAIM` (ociosas ≥ 200 ms) entregou as 30 a B (contador de entregas 2); após o ack, 0 pendentes; total entregue ao grupo 100.000. Memória: ≈ 21 MB para 100.000 entradas (≈ 211 B por entrada). `XTRIM MAXLEN ~ 10000` numa chamada deixou 90.023 (o corte aproximado remove um número limitado de nós por chamada); com `LIMIT 0`, 10.020.
- **Durabilidade (configuração padrão: `save 3600 1 300 100 60 10000`, sem AOF):** `docker restart` (desligamento limpo grava RDB) preservou 1.000/1.000; **+500 mensagens e `docker kill`: perdeu as 500** (1.500 → 1.000).

### Comparação (`comparacao.mjs` → `saida-comparacao.txt`)
Mesma carga (500 msg/s, 3.000 mensagens para a latência; 50.000 para a vazão): RabbitMQ (persistente, confirmação) p50 0,3 ms · p99 41,8 ms · ≈ 20 mil msg/s; Kafka (acks=-1) p50 1,0 ms · p99 6,3 ms · ≈ 64 mil msg/s (lotes de 1.000); Redis Streams p50 0,2 ms · p99 0,4 ms · ≈ 55 mil msg/s. **Clientes e configurações diferentes: é ordem de grandeza, não ranking.** A versão do RabbitMQ publicou sem esperar a confirmação na vazão e consumiu com ack por mensagem.

## Não executado
Cluster (vários nós, quórum de réplicas, `min.insync.replicas`, filas quorum do RabbitMQ, Redis Cluster/Sentinel), falhas de rede e de disco, transações e semântica exatamente uma vez do Kafka, Schema Registry, Kafka Connect, TLS e autenticação, retenção e compactação de logs, MQTT/STOMP, NATS, Pulsar e serviços gerenciados (SQS/SNS, Pub/Sub, Kinesis).

## Limitações
Um nó de cada broker, loopback, dados sintéticos, clientes de Node com desempenho próprio; medições de vazão e latência variam com a carga da máquina; o RabbitMQ rodou com 1 GiB e o Kafka com 2 GiB de limite de memória.
