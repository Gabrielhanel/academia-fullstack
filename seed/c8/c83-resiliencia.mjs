// Curso C8.3 da C8: Escalabilidade e resiliência (disciplina: resil).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c83-a.mjs';
import { exsets, assessment, project } from './c83-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Resiliência e circuit breaker', 'Idempotência', 'Modularidade e isolamento de falhas', 'Arquitetura para alta escala'];
export const COVER = { 'Resiliência e circuit breaker': ['res-01'], 'Idempotência': ['res-02'], 'Modularidade e isolamento de falhas': ['res-03'], 'Arquitetura para alta escala': ['res-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Disponibilidade em série', def: 'Disponibilidade de uma cadeia de dependências, igual ao produto das disponibilidades de cada elo.' },
  { term: 'Disponibilidade em paralelo', def: 'Disponibilidade de componentes redundantes, que falham só se todos falharem.' },
  { term: 'Tempestade de retentativas', def: 'Surto de requisições repetidas e sincronizadas que agrava a degradação de um serviço.' },
  { term: 'Idempotency-Key', def: 'Cabeçalho com a chave da intenção de uma requisição, usada para deduplicar repetições.' },
  { term: 'Sonda (semiaberto)', def: 'Chamada de teste que o circuit breaker deixa passar para decidir se fecha ou reabre o circuito.' },
  { term: 'Deadline', def: 'Prazo absoluto da requisição original, que limita o tempo de todas as chamadas internas.' },
  { term: 'N+1', def: 'Redundância de uma unidade além da necessária para suportar a falha de uma instância.' },
  { term: 'Orçamento de erro', def: 'Fração de falhas tolerada pelo SLO, usada para equilibrar mudança e confiabilidade.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'resil', disciplineId: 'resil', areaId: 'arch', requires: [],
  title: 'Escalabilidade e resiliência: circuit breaker, retentativas com jitter, bulkhead, idempotência, células e a curva de capacidade',
  description: 'Projetar sistemas que continuam úteis quando partes falham e medir o que cada mecanismo compra (Node 26.13.1, loopback, serviço instável real): circuit breaker contra um serviço que trava (60 requisições: 60 chamadas ao serviço sem breaker, 16 com breaker e timeout de 1 s, 10 com timeout de 200 ms; fecha 1.009 ms após a recuperação), tempestade de retentativas (pico de 900 sem jitter, 527 com jitter; 27,2 s no backoff sem jitter), bulkhead (latência da dependência rápida 1.157 ms no pool compartilhado, 10 ms com bulkhead), idempotência (728 requisições para 500 pagamentos: 228 cobranças duplicadas sem chave, 0 com Idempotency-Key, 409 e 422), células (10 de 10 clientes degradados no pool compartilhado, 2 de 10 em 5 células) e a curva M/M/1 (19,9 ms a 50% de utilização, 206,7 ms a 95%, 965,7 ms a 99%). Projeto: serviço resiliente.',
  objectives: ['Aplicar timeouts, retentativas com backoff e jitter, circuit breaker e bulkhead e medir seus efeitos', 'Tornar operações seguras para repetir com chaves de idempotência', 'Reduzir o raio de impacto com isolamento, células e degradação graciosa', 'Dimensionar capacidade com a lei de Little e a curva de filas', 'Avaliar a latência de cauda e definir SLOs'],
  level: 'A', prereqs: ['Estilos arquiteturais (C8.1)', 'Eventos e idempotência (C8.2)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 6,
  syllabus: 'Resiliência (timeout, retry, breaker, bulkhead); idempotência; modularidade e raio de impacto; alta escala (filas, cauda, capacidade); projeto de serviço resiliente.',
  versions: 'Node.js 26.13.1 (node:http, node:sqlite), em 2026-11-26 (laboratório em seed/c8/labs/resiliencia/). Loopback numa máquina de 8 núcleos sob carga variável; serviço instável em processo filho (modos ok, erro e hang); simulações com semente fixa; dados sintéticos. Não executados: resilience4j, Polly, service mesh, chaos em infraestrutura real, células reais, testes de carga reais, hedged requests, recuperação de chaves órfãs. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Circuit breaker e timeouts', 'Retentativas com jitter', 'Bulkhead e células', 'Idempotência', 'Dimensionamento de capacidade'],
  modules: [
    { id: 'm1', title: 'Mecanismos de resiliência', lessons: ['res-01', 'res-02'] },
    { id: 'm2', title: 'Isolamento e escala', lessons: ['res-03', 'res-04'] }
  ],
  materials: [REF.fowlerCircuitBreaker, REF.awsRetries, REF.msBulkhead, REF.stripeIdem, REF.tailAtScale].map((r) => ({ ...r })),
  projectIds: ['servico-resiliente'],
  supplement: {
    glossary,
    cheatsheet: R`### Resiliência
Todo timeout (percentil da dependência, respeita o deadline) · retry só idempotente e transitório, com limite, backoff exponencial, jitter e orçamento · breaker: fechado → aberto (N falhas) → semiaberto (sonda) · timeout curto + breaker · bulkhead: pool por dependência · fallback testado

### Idempotência
GET/PUT/DELETE idempotentes, POST não · chave por intenção no cliente · inserção atômica (chave + hash do corpo + estado) · 409 em andamento, 422 corpo diferente, replay da resposta · expiração · propagar ao provedor

### Raio de impacto
Células, bulkheads, filas · degradação graciosa (cache, padrão, funcionalidade reduzida) · kill switch · shedding com prioridade e fila limitada · fail-closed na segurança

### Escala
Little: L = λ × W · M/M/1: W = 1/(μ−λ), 50–70% de utilização · cauda em fan-out: 1 − 0,99^N · stateless, particionar, assíncrono, cache · SLO e orçamento de erro

### Medidos (laboratório)
60 → 16 → 10 chamadas ao serviço travado · fecha 1.009 ms após recuperação · pico 900 → 527 com jitter · 1.157 ms → 10 ms com bulkhead · 228 duplicadas → 0 com chave · 10/10 → 2/10 com células · 19,9 / 98,7 / 965,7 ms a 50 / 90 / 99%`,
    mistakes: ['Chamadas sem timeout.', 'Retentar sem backoff, jitter, limite e idempotência.', 'Breaker sem fallback ou monitoramento.', 'Pool compartilhado entre criticidades diferentes.', 'Verificar e depois inserir a chave de idempotência.', 'Dimensionar por 100% de utilização.', 'Dividir o código mas compartilhar o banco entre tudo.', 'Fallback nunca testado.'],
    prereqMap: R`**Antes deste curso:** Estilos arquiteturais (C8.1), Eventos e idempotência (C8.2).

| Este curso prepara para | Por quê |
|---|---|
| Message brokers (C8.4) | retentativas, DLQ e backpressure em filas reais |
| Mensageria resiliente (C8.5) | consumidores idempotentes e breakers |
| Escalabilidade (C8.6) | pool de conexões, balanceamento e HA |
| System Design (C8.8 e C8.9) | números de capacidade e falhas |

Ordem interna: resiliência → idempotência → isolamento → escala → projeto.`,
    officialRefs: [REF.fowlerCircuitBreaker, REF.msCircuitBreaker, REF.msBulkhead, REF.msRetry, REF.awsRetries, REF.awsShedding, REF.sreCascading, REF.sreOverload, REF.rfc9110, REF.idempotencyKey, REF.stripeIdem, REF.cellBased, REF.tailAtScale, REF.sreSlo],
    practice: ['Reproduza o serviço travado e compare com e sem breaker.', 'Meça o pico de retentativas com e sem jitter.', 'Implemente um bulkhead e meça a dependência rápida.', 'Implemente Idempotency-Key e conte as duplicatas.', 'Simule células com um cliente barulhento.', 'Simule uma fila M/M/1 e trace a curva de latência.', 'Faça o projeto integrador: serviço resiliente.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
