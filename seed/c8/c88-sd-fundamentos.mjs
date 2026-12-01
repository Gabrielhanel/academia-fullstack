// Curso C8.8 da C8: Fundamentos de System Design (disciplina: sd-fund).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c88-a.mjs';
import { lessonsB } from './c88-b.mjs';
import { exsets, assessment, project } from './c88-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Requisitos e estimativas de capacidade', 'Latência, throughput e disponibilidade', 'Replicação e particionamento', 'Consistência, CAP e PACELC', 'Filas, cache e CDN em arquitetura', 'Trade-offs e documentação de decisões'];
export const COVER = { 'Requisitos e estimativas de capacidade': ['sdf-01'], 'Latência, throughput e disponibilidade': ['sdf-02'], 'Replicação e particionamento': ['sdf-03'], 'Consistência, CAP e PACELC': ['sdf-04'], 'Filas, cache e CDN em arquitetura': ['sdf-05'], 'Trade-offs e documentação de decisões': ['sdf-06'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Idempotência', def: 'Propriedade de repetir uma operação sem alterar o resultado além da primeira execução.' },
  { term: 'Raio de impacto', def: 'Extensão do sistema ou dos usuários afetados por uma falha.' },
  { term: 'Lei de Little', def: 'L = λ × W: itens no sistema = taxa de chegada × tempo no sistema.' },
  { term: 'Hash consistente', def: 'Mapeamento de chaves a nós que move poucas chaves quando o conjunto de nós muda.' },
  { term: 'Backpressure', def: 'Sinal para reduzir o ritmo de quem produz quando o sistema não acompanha.' },
  { term: 'Latência de cauda', def: 'Latência dos percentis mais altos, como o p99.' },
  { term: 'Medido, simulado, calculado', def: 'Rótulos que distinguem números obtidos em execução real, em modelo com semente fixa ou por fórmula com premissas.' },
  { term: 'Orçamento de tempo (deadline)', def: 'Prazo total da requisição original que limita o tempo das chamadas internas.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'sd-fund', disciplineId: 'sd-fund', areaId: 'sysdesign', requires: [],
  title: 'Fundamentos de System Design: estimativas, latência e disponibilidade, replicação, consistência, filas, cache e decisões',
  description: 'Método e números para projetar sistemas, com o que foi medido separado do que foi simulado (Node 26.13.1, node:sqlite, Redis 8.12.0 e PostgreSQL 17.12 em Docker, loopback; simulações com semente fixa): números de latência medidos (array ≈ 52 ns, JSON 2,1/4,6 µs, SHA-256 22 µs, HTTP 476 µs, Redis 494 µs, PostgreSQL 859 µs, fsync 1,86 ms, commit do SQLite em arquivo 2,12 ms, e o erro de medir em /tmp tmpfs: 5,1 µs), estimativas (encurtador: ≈ 40 escritas/s, ≈ 4.000 leituras/s, ≈ 3 TB em 5 anos), cauda em fan-out (64,0% acima do p99 com N = 100; hedging de 369,8 para 33,8 ms), quórum (66,5% de leituras velhas com W = R = 1; 0% com R + W > N), perda no failover assíncrono (≈ 5, 50 e 499 escritas), CAP e PACELC (modelos), cache, fila e CDN (write-behind 40 escritas ao banco; 30.000 mensagens e 15 s; 16.000 → 160 Mbit/s) e ADRs com matriz ponderada. Projeto: design com números.',
  objectives: ['Levantar requisitos e fazer estimativas com premissas explícitas', 'Raciocinar sobre latência de cauda, vazão, SLOs e disponibilidade', 'Escolher replicação, quórum, particionamento e consistência por operação', 'Compor cache, fila e CDN e dimensioná-los', 'Documentar decisões com ADRs, matrizes e design docs'],
  level: 'A', prereqs: ['Escalabilidade (C8.6)', 'Profiling e capacidade (C8.7)', 'Message brokers (C8.4)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 10,
  syllabus: 'Requisitos e estimativas; latência, vazão e disponibilidade; replicação e particionamento; consistência, CAP e PACELC; filas, cache e CDN; trade-offs e documentação; projeto de design com números.',
  versions: 'Node.js 26.13.1, Redis 8.12.0 e PostgreSQL 17.12 em Docker, em 2026-11-30 (laboratório em seed/c8/labs/sd-fundamentos/). Medido: números de latência (numeros.mjs). Simulação ou cálculo com semente fixa: fan-out e hedging, quórum, failover, CAP/PACELC, políticas de cache, fila e CDN; os RTT de zona e região são valores assumidos. Achados: /tmp é tmpfs (RAM) nesta máquina e falseou o fsync; 1% de requisições lentas instabilizava o p99. Não executados: sistemas distribuídos reais, partições de rede, Raft/Paxos, Jepsen, bancos distribuídos, CDN real. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Estimativas de capacidade', 'Latência de cauda e SLOs', 'Replicação, quórum e particionamento', 'CAP e PACELC', 'Cache, fila e CDN', 'ADRs e trade-offs'],
  modules: [
    { id: 'm1', title: 'Requisitos, estimativas e latência', lessons: ['sdf-01', 'sdf-02'] },
    { id: 'm2', title: 'Dados distribuídos e consistência', lessons: ['sdf-03', 'sdf-04'] },
    { id: 'm3', title: 'Composição e decisões', lessons: ['sdf-05', 'sdf-06'] }
  ],
  materials: [REF.ddia, REF.latencyNumbers, REF.sreSlo, REF.pacelc, REF.nygardAdr].map((r) => ({ ...r })),
  projectIds: ['design-com-numeros'],
  supplement: {
    glossary,
    cheatsheet: R`### Estimativas
RF x RNF · perguntas (usuários, leitura/escrita, picos, regiões, dados, falha, orçamento) · 2,5×10⁶ s/mês · média e pico (2–10x) · QPS, GB, Mbit/s · premissas escritas · crescimento

### Latência e disponibilidade
percentis, nunca só média · Little · SLI/SLO/SLA · orçamento = 1 − SLO (99,9% = 43,2 min/30 d) · cauda em fan-out: 1 − 0,99^N · hedging · série multiplica, paralelo só com falhas independentes

### Replicação e particionamento
líder-seguidor (síncrona, assíncrona, semi), multi-líder, sem líder · R + W > N · perda no failover ≈ taxa × atraso · RPO/RTO · consenso (Raft) · hash, faixa, diretório · hot keys · partições lógicas · scatter-gather

### Consistência
linearizável › sequencial › causal › sessão › eventual · CAP: na partição, C ou A · PACELC: sem partição, L ou C · por operação · CRDT, versões, relógios lógicos

### Cache, fila, CDN
cache-aside, write-through, write-behind (risco), write-around (invalidar) · fila: acúmulo = (chegada − consumo) × pico; drenagem = acúmulo ÷ (consumo − base) · CDN: origem = (1 − acerto)

### Decisões
trade-offs explícitos · ADR: status, contexto, decisão, alternativas, consequências, revisão · matriz ponderada + sensibilidade · design doc · medido x simulado x calculado

### Números (laboratório)
fsync 1,86 ms · commit SQLite 2,12 ms · HTTP 476 µs · Redis 494 µs · PG 859 µs · 64,0% (N=100) · p99 369,8 → 33,8 ms · 66,5% velhas (W=R=1) · 499 perdidas · 70,3 ms síncrona entre regiões · 40 x 2.035 escritas · 30.000 msgs / 15 s / 20 s · 16.000 → 160 Mbit/s`,
    mistakes: ['Desenhar sem requisitos e sem números.', 'Confundir média e pico, ou média e percentis.', 'Ignorar a amplificação de cauda no fan-out.', 'Rotular produtos como CP ou AP.', 'Exigir consistência forte para tudo ou eventual para tudo.', 'Write-behind para dados críticos.', 'Fila sem limite e sem alerta.', 'Decisões sem registro, ADR sem alternativas, matriz tratada como oráculo.'],
    prereqMap: R`**Antes deste curso:** Escalabilidade (C8.6), Profiling e capacidade (C8.7), Message brokers (C8.4).

| Este curso prepara para | Por quê |
|---|---|
| Estudos de caso de System Design (C8.9) | aplica estimativas, replicação, cache, fila e ADRs a casos completos |
| Arquitetura de plataformas | trade-offs e documentação de decisões |

Ordem interna: requisitos → latência → dados distribuídos → consistência → composição → decisões.`,
    officialRefs: [REF.ddia, REF.latencyNumbers, REF.sreSlo, REF.sreWorkbook, REF.tailAtScale, REF.awsWaf, REF.raft, REF.jepsen, REF.kleppmannCap, REF.pacelc, REF.karger, REF.awsCaching, REF.adr, REF.nygardAdr],
    practice: ['Meça os números de latência no seu ambiente (e cuidado com /tmp).', 'Estime QPS, armazenamento e banda de um sistema com premissas.', 'Simule o fan-out e o hedging e compare com 1 − 0,99^N.', 'Simule um quórum e verifique R + W > N.', 'Dimensione uma fila para um pico e calcule a drenagem.', 'Escreva um ADR com alternativas e gatilhos e teste a sensibilidade de uma matriz.', 'Faça o projeto integrador: design com números.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
