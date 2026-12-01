// Curso C8.5 da C8: Resiliência em mensageria (disciplina: msg-res).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c85-a.mjs';
import { exsets, assessment, project } from './c85-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Retentativas em consumidores', 'Dead-letter queues', 'Circuit breaker e backpressure em consumidores', 'Consistência eventual'];
export const COVER = { 'Retentativas em consumidores': ['mres-01'], 'Dead-letter queues': ['mres-02'], 'Circuit breaker e backpressure em consumidores': ['mres-03'], 'Consistência eventual': ['mres-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Idempotent consumer', def: 'Consumidor que processa uma mensagem repetida sem repetir o efeito.' },
  { term: 'Competing consumers', def: 'Vários consumidores que disputam as mensagens de uma mesma fila para processá-las em paralelo.' },
  { term: 'Poison pill', def: 'Outro nome para a mensagem venenosa que impede o consumo normal.' },
  { term: 'Compensação', def: 'Ação que desfaz o efeito de um passo anterior de uma saga.' },
  { term: 'Event-carried state transfer', def: 'Evento que leva o estado completo da entidade, permitindo que o último evento vença sem consultas adicionais.' },
  { term: 'Delivery limit', def: 'Limite de entregas de uma mensagem em filas quorum do RabbitMQ antes de ser dead-lettered.' },
  { term: 'Tempo de atraso estimado', def: 'Lag dividido pela taxa de consumo, usado para alertar sobre o atraso de um consumidor.' },
  { term: 'Teste de reordenação', def: 'Teste com eventos próximos no tempo e atrasos diferentes entre partições, capaz de expor falhas de ordem.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'msg-res', disciplineId: 'msg-res', areaId: 'msg', requires: [],
  title: 'Resiliência em mensageria: retentativas, dead-letter queues, circuit breaker no consumidor e consistência eventual',
  description: 'Fazer consumidores de mensagens sobreviverem a falhas, medido em RabbitMQ 4.4.1 e Kafka (Confluent 7.7.7, KRaft) reais em Docker, Node 26.13.1, um nó, loopback: retentativas (requeue imediato: 35.193 entregas em 3 s contra 609 com filas de espera TTL + DLX e 3 mensagens na DLQ; no Kafka, repetir no lugar 0 chaves fora de ordem em 4.030 ms, tópico de retentativa 40 de 200 fora de ordem em 161 ms, chave estacionada 0 em 198 ms), dead letter (partição bloqueada com 500 de 999 processadas contra 999 em 43 ms), circuit breaker com seek e pausa (6 chamadas durante uma queda de 3 s contra 209, 0 mensagens na DLQ contra 70; o long-poll padrão de 5 s atrasou a retomada em cerca de 3 s) e consistência eventual (500 entidades × 5 versões duplicadas: 153 estados finais errados sem chave e sem guarda, 0 com guarda de versão, 4 com chave e envios concorrentes, 0 com envio ordenado). Projeto: consumidor resiliente.',
  objectives: ['Projetar retentativas com atraso, limite e política de ordem', 'Operar dead-letter queues com metadados, alertas, redrive e privacidade', 'Proteger consumidores de dependências indisponíveis com breaker, pausa e retomada', 'Projetar consumidores convergentes com idempotência, guarda de versão e produtor ordenado', 'Planejar reconciliação e a experiência do usuário na consistência eventual'],
  level: 'A', prereqs: ['Message brokers (C8.4)', 'Resiliência e idempotência (C8.3)', 'Eventos e outbox (C8.2)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 6,
  syllabus: 'Retentativas; dead-letter queues; circuit breaker e backpressure em consumidores; consistência eventual; projeto de consumidor resiliente.',
  versions: 'Node.js 26.13.1, amqplib 2.4.2 e kafkajs 2.2.4 (instalados fora do repositório), RabbitMQ 4.4.1 e Kafka (Confluent Platform 7.7.7, KRaft) em Docker, um nó cada, loopback, em 2026-11-26 (laboratório em seed/c8/labs/msg-resiliencia/). Máquina de 8 núcleos sob carga variável; dados sintéticos; dependência simulada por um servidor HTTP local. Achados: o long-poll padrão do kafkajs (5 s) atrasou a retomada após a pausa; a ordem por chave também depende do produtor; a primeira rodada do teste de consistência, com eventos espaçados, deu 0 erros em tudo. Não executados: plugin de mensagens atrasadas, quorum queues, estado persistente de chaves estacionadas, sagas sobre brokers reais, retomada gradual, clusters, falhas de rede. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Retentativas e DLQ', 'Pausa e breaker em consumidores', 'Ordem por chave', 'Guarda de versão', 'Consistência eventual'],
  modules: [
    { id: 'm1', title: 'Retentativas e dead letter', lessons: ['mres-01', 'mres-02'] },
    { id: 'm2', title: 'Dependências e consistência', lessons: ['mres-03', 'mres-04'] }
  ],
  materials: [REF.rabbitDlx, REF.uberReprocessing, REF.idempotentConsumer, REF.saga, REF.awsRetries].map((r) => ({ ...r })),
  projectIds: ['consumidor-resiliente'],
  supplement: {
    glossary,
    cheatsheet: R`### Retentativas
Transitória (retentar com atraso) · permanente (DLQ) · venenosa (limite + DLQ) · nunca requeue imediato sem limite · RabbitMQ: filas de espera TTL 100·2ⁿ + DLX de volta à principal · Kafka: tópico de retentativa · ordem: bloquear (lento), seguir (quebra ordem), estacionar a chave (ordem + fluxo) · publicar na espera e só então confirmar

### DLQ
Original intacto + motivo, origem (fila/partição/offset), tentativas, horários, versão · uma por origem · alerta na 1ª mensagem · triagem → correção → redrive com limite de taxa, idempotência e guarda de versão · LGPD: acesso, criptografia, retenção · erro de negócio ≠ DLQ

### Dependência indisponível
Pausar, não DLQ · breaker por dependência + seek ao offset + pause + resume · long-poll curto (maxWaitTimeInMs) · heartbeats e sessão · retomada gradual · alerta por tempo de atraso (lag ÷ consumo)

### Consistência eventual
Idempotente + insensível à ordem · guarda de versão · chave por entidade + produtor ordenado (maxInFlight 1 / idempotência) · evento com versão ou estado completo · saga: correlação, estado, compensação idempotente, timeouts · reconciliação · UX honesta · testar eventos próximos no tempo

### Medidos (laboratório)
35.193 x 609 entregas · DLQ 3 · partição 500/999 x 999 em 43 ms · 4.030 / 161 / 198 ms e 0 / 40 / 0 fora de ordem · 6 x 209 chamadas na queda, 0 x 70 na DLQ · 153 / 0 / 4 / 0 entidades erradas`,
    mistakes: ['Requeue imediato sem limite.', 'Retentar erros permanentes.', 'Retentativa não bloqueante que quebra a ordem sem perceber.', 'Confirmar a original antes de publicar na fila de espera.', 'Mandar à DLQ o que falhou por indisponibilidade temporária.', 'Pausar sem seek ou ignorar a latência de retomada do cliente.', 'Aplicar "o último a chegar vence" sem versão.', 'Confiar em testes com eventos espaçados.'],
    prereqMap: R`**Antes deste curso:** Message brokers (C8.4), Resiliência e idempotência (C8.3), Eventos e outbox (C8.2).

| Este curso prepara para | Por quê |
|---|---|
| Escalabilidade (C8.6) | filas como amortecedor e consumidores competindo |
| System Design (C8.8 e C8.9) | notificações, feed, chat e pagamentos dependem de entrega confiável |
| Observabilidade (C6.6) | lag, DLQ e breaker como métricas e alertas |

Ordem interna: retentativas → dead letter → dependência indisponível → consistência.`,
    officialRefs: [REF.rabbitDlx, REF.rabbitConfirms, REF.kafkaDocsConsumer, REF.kafkaConsumer, REF.kafkaProducer, REF.uberReprocessing, REF.awsRetries, REF.fowlerCircuitBreaker, REF.idempotentConsumer, REF.saga, REF.msCompeting, REF.eventualConsistency],
    practice: ['Reproduza o requeue imediato e conte as entregas.', 'Monte filas de espera com TTL e DLX e meça as entregas.', 'Bloqueie uma partição Kafka com uma mensagem venenosa e desbloqueie com o dead letter.', 'Meça a ordem por chave nas três estratégias de retentativa.', 'Derrube uma dependência e compare dead letter com breaker e pausa.', 'Meça a latência de retomada do seu cliente.', 'Publique eventos duplicados e reordenados e conte os estados errados com e sem guarda.', 'Faça o projeto integrador: consumidor resiliente.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
