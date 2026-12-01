// Curso C8.4 da C8: Message brokers — RabbitMQ, Kafka e Redis (disciplina: brokers).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c84-a.mjs';
import { lessonsB } from './c84-b.mjs';
import { exsets, assessment, project } from './c84-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Mensageria e RabbitMQ', 'Roteamento e dead-letter no RabbitMQ', 'Kafka: log, partições e grupos', 'Kafka: offsets, replay e produtor', 'Redis Pub/Sub e Streams', 'Escolha de broker e pipeline'];
export const COVER = { 'Mensageria e RabbitMQ': ['brk-01'], 'Roteamento e dead-letter no RabbitMQ': ['brk-02'], 'Kafka: log, partições e grupos': ['brk-03'], 'Kafka: offsets, replay e produtor': ['brk-04'], 'Redis Pub/Sub e Streams': ['brk-05'], 'Escolha de broker e pipeline': ['brk-06'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Fila de trabalho', def: 'Fila em que cada mensagem é entregue a um único consumidor e removida após o ack.' },
  { term: 'Log distribuído', def: 'Estrutura de acréscimo e leitura por offset em que as mensagens permanecem após serem lidas.' },
  { term: 'Entrega pelo menos uma vez', def: 'Garantia em que cada mensagem chega uma ou mais vezes.' },
  { term: 'Entrega no máximo uma vez', def: 'Garantia em que a mensagem chega no máximo uma vez e pode se perder.' },
  { term: 'DLQ', def: 'Fila para onde vão as mensagens que não puderam ser processadas após as tentativas.' },
  { term: 'Head-of-line blocking', def: 'Bloqueio das mensagens seguintes de uma partição ou fila por uma mensagem lenta ou problemática à frente.' },
  { term: 'Idempotência do consumidor', def: 'Propriedade de aplicar uma mensagem repetida sem alterar o resultado.' },
  { term: 'Fator de replicação', def: 'Número de cópias de cada partição mantidas em brokers diferentes.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'brokers', disciplineId: 'brokers', areaId: 'msg', requires: [],
  title: 'Message brokers: RabbitMQ, Kafka e Redis na prática — filas, logs, garantias de entrega e escolha',
  description: 'Operar e escolher brokers de mensagens medindo contra instâncias reais em Docker (RabbitMQ 4.4.1, Kafka em KRaft com Confluent Platform 7.7.7 e Redis 8.12.0; um nó cada, loopback, Node 26.13.1): RabbitMQ (confirmações em lote ≈ 33 mil msg/s x ≈ 2.800 por mensagem; fila durável com mensagens não persistentes: 0 de 1.000 após reinício; prefetch ilimitado 21,4 s x 8,7 s; topic, fanout, DLX com 5 rejeitadas e 10 expiradas); Kafka (30.000 mensagens em 3 partições: 0 violações de ordem por chave, 9.300/9.600/11.100 por partição, grupo com consumidor ocioso, rebalanceamento ≈ 7,8 s, lag 21.000 consumido em ≈ 100 ms, replay em ≈ 107 ms, 500 reprocessadas após queda antes do commit, produtor sem diferença significativa num nó); Redis (Pub/Sub 0 de 1.000 com o assinante offline; Streams com grupos, 30 pendentes reivindicadas; 500 entradas perdidas após docker kill sem AOF) e a comparação com a mesma carga. Projeto: pipeline de mensagens.',
  objectives: ['Distinguir fila, pub/sub e log e as garantias de entrega', 'Configurar confirmações, durabilidade, prefetch, roteamento e DLQ no RabbitMQ', 'Projetar tópicos, chaves e grupos de consumidores no Kafka e gerenciar offsets, lag e replay', 'Usar Redis Pub/Sub e Streams conhecendo seus limites de durabilidade', 'Escolher o broker e desenhar um pipeline com contratos, idempotência e observabilidade'],
  level: 'A', prereqs: ['Eventos de domínio e outbox (C8.2)', 'Resiliência e idempotência (C8.3)', 'Docker (C6.1)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 9,
  syllabus: 'Mensageria e RabbitMQ; roteamento e DLQ; Kafka (log, partições, grupos, offsets, produtor); Redis Pub/Sub e Streams; escolha de broker e pipeline; projeto.',
  versions: 'Node.js 26.13.1, amqplib 2.4.2 e kafkajs 2.2.4 (instalados fora do repositório), cliente RESP próprio; RabbitMQ 4.4.1 (rabbitmq:4-management), Kafka com Confluent Platform 7.7.7 em KRaft e Redis 8.12.0, em Docker, um nó cada, loopback, em 2026-11-26 (laboratório em seed/c8/labs/brokers/). Máquina de 8 núcleos sob carga variável; dados sintéticos. Achado: o RabbitMQ 4.x recusa filas não duráveis não exclusivas. Não executados: clusters, réplicas e ISR, filas quorum, TLS e autenticação, Kafka Transactions, Schema Registry, AOF, Redis Cluster e Sentinel, serviços gerenciados. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['RabbitMQ', 'Kafka', 'Redis Streams', 'Garantias de entrega', 'Escolha de broker'],
  modules: [
    { id: 'm1', title: 'Mensageria e RabbitMQ', lessons: ['brk-01', 'brk-02'] },
    { id: 'm2', title: 'Kafka', lessons: ['brk-03', 'brk-04'] },
    { id: 'm3', title: 'Redis e a escolha do broker', lessons: ['brk-05', 'brk-06'] }
  ],
  materials: [REF.rabbitConcepts, REF.kafkaIntro, REF.redisStreams, REF.fowlerMessaging].map((r) => ({ ...r })),
  projectIds: ['pipeline-de-mensagens'],
  supplement: {
    glossary,
    cheatsheet: R`### Modelos e garantias
Fila (consumir apaga) · pub/sub (todos os assinantes) · log (offset, replay) · no máximo uma vez (ack antes) · pelo menos uma vez (ack depois + idempotência) · exatamente uma vez = pelo menos uma + idempotência

### RabbitMQ
produtor → exchange → binding → fila · direct / topic (* uma palavra, # zero ou mais) / fanout · fila durável + mensagem persistente + publisher confirms (em lote) · prefetch limitado · DLX + TTL + x-death · nunca requeue infinito · RabbitMQ 4: filas não duráveis recusadas

### Kafka
tópico → partições (ordem por partição) · chave → partição · grupo: 1 partição → 1 consumidor · rebalanceamento pausa · offset confirmado depois do efeito, em lotes · lag = fim − confirmado · replay por novo grupo · acks=all + idempotência + replicação 3 / min.insync.replicas 2 · retenção e compactação

### Redis
Pub/Sub efêmero (0 de 1.000 offline) · Streams: XADD, XREADGROUP, XACK, XPENDING, XAUTOCLAIM, MAXLEN ~ · pipeline · RDB x AOF · replicação assíncrona · tudo na RAM

### Pipeline
Contrato versionado (id, tipo, versão, correlação) · outbox · chave por entidade · consumidor idempotente + DLQ · backpressure · lag e DLQ monitorados · testar falhas

### Medidos (laboratório)
confirmação 33 mil x 2.800 msg/s · 0/1.000 não persistentes · prefetch 21,4 s x 8,7 s · DLX 5 rejected + 10 expired · Kafka 0 violações por chave, 9.300/9.600/11.100 · lag 21.000 em ≈ 100 ms · replay 30.000 em ≈ 107 ms · 500 reprocessadas · Redis 0/1.000 Pub/Sub, 500 perdidas sem AOF`,
    mistakes: ['Achar que fila durável preserva mensagens não persistentes.', 'Publicar sem confirms e assumir entrega.', 'Prefetch ilimitado.', 'Requeue infinito de mensagem venenosa.', 'Assumir ordem global no Kafka.', 'Autocommit e consumidores não idempotentes.', 'Usar Pub/Sub do Redis como fila ou Redis sem AOF como fonte da verdade.', 'Escolher o broker por benchmark alheio.'],
    prereqMap: R`**Antes deste curso:** Eventos de domínio e outbox (C8.2), Resiliência e idempotência (C8.3), Docker (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Resiliência em mensageria (C8.5) | DLQ, retentativas, circuit breaker e consistência eventual em brokers reais |
| System Design (C8.8 e C8.9) | notificações, feed, chat e pagamentos dependem de filas e logs |
| Escalabilidade (C8.6) | brokers como amortecedores de carga |

Ordem interna: RabbitMQ → Kafka → Redis → escolha e pipeline.`,
    officialRefs: [REF.rabbitConcepts, REF.rabbitConfirms, REF.rabbitDlx, REF.rabbitQueues, REF.rabbitPrefetch, REF.rabbitTopic, REF.kafkaIntro, REF.kafkaDesign, REF.kafkaProducer, REF.kafkaConsumer, REF.kafkaKraft, REF.kafkajs, REF.amqplib, REF.redisStreams, REF.redisPubSub, REF.redisPersistence, REF.fowlerMessaging],
    practice: ['Suba um RabbitMQ em Docker e meça a publicação com e sem confirmação.', 'Reproduza o efeito do prefetch com consumidores de velocidades diferentes.', 'Configure uma DLX e inspecione o x-death.', 'Crie um tópico Kafka com 3 partições e verifique a ordem por chave.', 'Derrube um consumidor antes do commit e conte as duplicatas.', 'Compare Pub/Sub e Streams com um assinante offline.', 'Reinicie e derrube o Redis e compare o que sobrevive.', 'Faça o projeto integrador: pipeline de mensagens.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
