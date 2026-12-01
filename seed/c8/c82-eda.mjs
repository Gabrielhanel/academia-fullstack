// Curso C8.2 da C8: Event-Driven, CQRS e Event Sourcing (disciplina: eda).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c82-a.mjs';
import { exsets, assessment, project } from './c82-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Domain Events', 'Event-Driven Architecture', 'CQRS', 'Event Sourcing'];
export const COVER = { 'Domain Events': ['evt-01'], 'Event-Driven Architecture': ['evt-02'], 'CQRS': ['evt-03'], 'Event Sourcing': ['evt-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Agregado', def: 'Grupo de objetos tratado como uma unidade de consistência, acessado por uma raiz.' },
  { term: 'Fluxo de eventos (stream)', def: 'Sequência ordenada de eventos de um mesmo agregado.' },
  { term: 'Idempotência', def: 'Propriedade de repetir uma operação sem efeito adicional.' },
  { term: 'Entrega pelo menos uma vez', def: 'Garantia em que cada mensagem chega uma ou mais vezes.' },
  { term: 'Saga', def: 'Sequência de transações locais com compensações para manter consistência entre serviços.' },
  { term: 'Log de acréscimo', def: 'Estrutura em que só se acrescentam registros, sem alterações ou remoções.' },
  { term: 'Versão esperada', def: 'Versão do fluxo que o escritor assume ao anexar eventos, usada para detectar conflitos.' },
  { term: 'Lag do consumidor', def: 'Quantidade de eventos ou tempo de atraso do consumidor em relação ao fim do log.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'eda', disciplineId: 'eda', areaId: 'arch', requires: [],
  title: 'Event-Driven, CQRS e Event Sourcing: eventos de domínio, outbox, consumidores idempotentes, projeções e log como fonte da verdade',
  description: 'Projetar sistemas orientados a eventos e medir o que cada padrão compra e cobra (Node 26.13.1, node:sqlite em memória, falhas injetadas determinísticas): eventos de domínio e barramento em memória com isolamento de falhas; escrita dupla (219 eventos perdidos e 208 fantasmas em 2.000 pedidos) e outbox transacional (0 inconsistências; relay com 2.027 mensagens para 1.815 eventos; consumidor sem idempotência com 212 efeitos duplicados, com inbox 0); CQRS (modelo de leitura 0,006 ms contra 214 ms por replay; leituras logo após o comando 1.000 de 1.000 desatualizadas; reprojeção de 115.005 eventos em ≈ 1,6 s); e event sourcing (replay de 100.000 eventos em 243,6 ms contra 0,19 ms com snapshot; 1.000 conflitos de versão detectados; upcasting; consulta temporal). Projeto: pedidos por eventos. Brokers reais, CDC, ordenação por partição, orquestrador de saga, EventStoreDB e crypto shredding não foram executados.',
  objectives: ['Distinguir evento, comando e mensagem e projetar eventos de domínio', 'Eliminar a escrita dupla com outbox e consumir com idempotência', 'Implementar projeções CQRS e lidar com a consistência eventual', 'Implementar um event store com concorrência otimista, snapshots e upcasting', 'Avaliar quando usar cada padrão e seus custos, incluindo LGPD'],
  level: 'A', prereqs: ['Estilos arquiteturais e DDD (C8.1)', 'SQL e transações (C3)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 6,
  syllabus: 'Eventos de domínio; arquitetura orientada a eventos (outbox, idempotência); CQRS; Event Sourcing; projeto de pedidos por eventos.',
  versions: 'Node.js 26.13.1 (node:sqlite, node:test), em 2026-11-26 (laboratório em seed/c8/labs/eda/). SQLite em memória, processo único, falhas simuladas por sorteio com semente fixa e dados sintéticos; máquina de 8 núcleos sob carga variável. Achados: sem outbox houve 219 eventos perdidos e 208 fantasmas em 2.000 pedidos; a entrega com outbox é pelo menos uma vez (196 eventos duplicados). Os desafios de código são em JavaScript e modelam a lógica. Não executados: Kafka, RabbitMQ, CDC (Debezium), entrega entre processos, ordenação por partição, orquestrador de saga, EventStoreDB, registro de esquemas, crypto shredding.',
  skills: ['Eventos de domínio', 'Outbox e idempotência', 'CQRS e projeções', 'Event sourcing', 'Consistência eventual'],
  modules: [
    { id: 'm1', title: 'Eventos e arquitetura orientada a eventos', lessons: ['evt-01', 'evt-02'] },
    { id: 'm2', title: 'CQRS e Event Sourcing', lessons: ['evt-03', 'evt-04'] }
  ],
  materials: [REF.fowlerDomainEvent, REF.fowlerEventDriven, REF.fowlerCqrs, REF.fowlerEventSourcing, REF.outbox].map((r) => ({ ...r })),
  projectIds: ['pedidos-por-eventos'],
  supplement: {
    glossary,
    cheatsheet: R`### Eventos
Passado, imutável, no vocabulário do negócio · id + tipo + versao + ocorridoEm + correlacaoId + dados · fino (id) x com estado · interno x integração (contrato versionado) · comando ≠ evento

### EDA
Escrita dupla falha (commit→publicar perde, publicar→commit cria fantasma) · outbox na mesma transação + relay · entrega pelo menos uma vez → consumidor idempotente (inbox, efeito idempotente) · ordem só por agregado/partição · coreografia (simples, implícita) x orquestração (explícita, central) · medir lag

### CQRS
Escrita protege invariantes; leitura desnormalizada · projetor com posição, idempotente, reconstruível · consistência eventual: UI otimista, versão no retorno, projeção síncrona nos críticos · CQRS no recorte que sofre, não no sistema todo

### Event Sourcing
Estado = reduzir(eventos); log de acréscimo · versão esperada (concorrência otimista) + UNIQUE(fluxo, versão) · snapshots como otimização · upcasting para evoluir esquema · projeções para consultas · LGPD: referências ou crypto shredding · eventos de correção, nunca editar

### Medidos (laboratório)
219 perdidos / 208 fantasmas / 0 com outbox · 2.027 msgs para 1.815 eventos · 212 duplicados → 0 com inbox · leitura 0,006 ms x replay 214 ms · replay 100.000 = 243,6 ms x snapshot 0,19 ms · 1.000 conflitos`,
    mistakes: ['Gravar e publicar sem outbox.', 'Consumidores não idempotentes.', 'Eventos como chamadas disfarçadas ou genéricos.', 'Projetor com regra de negócio e sem posição.', 'Ignorar a consistência eventual na UX.', 'Consultar o log para relatórios.', 'Editar eventos antigos e eventos sem versão.', 'Dados pessoais imutáveis no log.'],
    prereqMap: R`**Antes deste curso:** Estilos arquiteturais e DDD (C8.1), SQL e transações.

| Este curso prepara para | Por quê |
|---|---|
| Message brokers (C8.4) | entrega, ordenação e filas reais |
| Resiliência (C8.3 e C8.5) | retentativas, DLQ e consistência eventual |
| System Design (C8.8 e C8.9) | feed, notificações e pagamentos usam estes padrões |

Ordem interna: eventos de domínio → EDA e outbox → CQRS → event sourcing → projeto.`,
    officialRefs: [REF.fowlerDomainEvent, REF.fowlerEventDriven, REF.fowlerCqrs, REF.fowlerEventSourcing, REF.outbox, REF.idempotentConsumer, REF.msCqrs, REF.msEventSourcing, REF.cloudEvents, REF.nodeSqlite, REF.sqliteTx, REF.fowlerSagas],
    practice: ['Reproduza a escrita dupla e conte perdas e fantasmas.', 'Implemente o outbox e meça as duplicatas do relay.', 'Torne um consumidor idempotente com inbox e meça a diferença.', 'Construa um projetor com posição e reconstrua o modelo do zero.', 'Meça replay com e sem snapshot em fluxos de 1.000 a 100.000 eventos.', 'Escreva um upcaster e teste com eventos antigos.', 'Faça o projeto integrador: pedidos por eventos.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
