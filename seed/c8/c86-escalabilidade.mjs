// Curso C8.6 da C8: Escalabilidade (disciplina: scale).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c86-a.mjs';
import { REF as REFB, lessonsB } from './c86-b.mjs';
import { exsets, assessment, project } from './c86-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);
void REF;

export const TOPICS = ['Gargalos e escala', 'Cache', 'Pool de conexões', 'Rate limiting', 'Balanceamento de carga', 'Escala horizontal e vertical', 'Alta disponibilidade'];
export const COVER = { 'Gargalos e escala': ['scal-01'], 'Cache': ['scal-02'], 'Pool de conexões': ['scal-03'], 'Rate limiting': ['scal-04'], 'Balanceamento de carga': ['scal-05'], 'Escala horizontal e vertical': ['scal-06'], 'Alta disponibilidade': ['scal-07'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Vazão', def: 'Quantidade de requisições concluídas por unidade de tempo.' },
  { term: 'Latência de cauda', def: 'Latência dos percentis mais altos, como o p99.' },
  { term: 'Sticky session', def: 'Afinidade que envia o mesmo cliente sempre ao mesmo servidor.' },
  { term: 'Warm-up de cache', def: 'Preenchimento prévio do cache para evitar faltas e debandadas na partida.' },
  { term: 'Backpressure', def: 'Sinal para reduzir o ritmo de quem produz quando o sistema não acompanha.' },
  { term: 'Autoscaling', def: 'Ajuste automático do número de instâncias conforme a carga.' },
  { term: 'Orçamento de erro', def: 'Fração de falhas tolerada pelo SLO.' },
  { term: 'Raio de impacto', def: 'Extensão do sistema ou dos usuários afetados por uma falha.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'scale', disciplineId: 'scale', areaId: 'perf', requires: [],
  title: 'Escalabilidade: gargalos, cache, pool de conexões, rate limiting, balanceamento, escala de dados e alta disponibilidade',
  description: 'Escalar sistemas medindo o que cada alavanca entrega (Node 26.13.1, Redis 8.12.0 e PostgreSQL 17.12 reais em Docker, um nó, loopback; simulações com semente fixa; processos reais): gargalos (E/S escala até 12.131 req/s; CPU satura em ≈ 197 req/s; cluster 7,2x com 8 processos, 90% de eficiência), cache (2.484 → 37.491 req/s, 94,3% das chamadas ao banco evitadas; debandada 200 → 1 chamada; só TTL deixa 999 de 1.000 leituras velhas), pool de conexões (139 → 6.596 consultas/s; platô de CPU em 8 a 16 conexões; max_connections esgotado), rate limiting (janela fixa admite 200 de 200 na virada; leitura-e-escrita admite 600 de 100, INCR e Lua 100), balanceamento (rodízio simples x menos conexões em servidores desiguais; módulo move 90,8% das chaves x anel 8,9%), escala de dados (réplicas e particionamento) e alta disponibilidade (12,8% de erros sem proteção, 0 com retry e saúde). Projeto: plano de escala.',
  objectives: ['Localizar gargalos e dimensionar capacidade com Little, folga e N+1', 'Projetar cache com proteção contra debandada e política de invalidação', 'Dimensionar pools de conexões e o limite do banco', 'Implementar rate limiting distribuído atômico e escolher o algoritmo', 'Escolher algoritmos de balanceamento e usar hash consistente', 'Planejar escala de dados e alta disponibilidade com verificações de saúde e failover'],
  level: 'A', prereqs: ['Resiliência e capacidade (C8.3)', 'Message brokers (C8.4)', 'PostgreSQL e SQL (C3)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 10,
  syllabus: 'Gargalos e escala; cache; pool de conexões; rate limiting; balanceamento de carga; escala horizontal, réplicas e particionamento; alta disponibilidade; projeto de plano de escala.',
  versions: 'Node.js 26.13.1, Redis 8.12.0 e PostgreSQL 17.12 em Docker, cliente pg 8.23.1 (instalado fora do repositório), executados entre 2026-11-26 e 2026-11-30 (laboratório em seed/c8/labs/escalabilidade/). Máquina de 8 núcleos com carga variável, gerador de carga na mesma máquina, um nó de cada serviço, loopback; dados sintéticos. A máquina foi reiniciada no meio da produção; os contêineres lab-* foram religados. Achados: a primeira medição contava respostas fora da janela (323 req/s para capacidade 200; corrigida); a primeira consulta de CPU era pesada demais (reduzida). Não executados: autoscaling, CDN, PgBouncer, réplicas de leitura e failover do PostgreSQL, sharding, balanceadores reais (NGINX/Envoy/HAProxy), Kubernetes, testes de carga prolongados. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Diagnóstico de gargalos', 'Cache e debandada', 'Pool de conexões', 'Rate limiting', 'Balanceamento e hash consistente', 'Alta disponibilidade'],
  modules: [
    { id: 'm1', title: 'Gargalos, cache e conexões', lessons: ['scal-01', 'scal-02', 'scal-03'] },
    { id: 'm2', title: 'Limites e balanceamento', lessons: ['scal-04', 'scal-05'] },
    { id: 'm3', title: 'Dados e disponibilidade', lessons: ['scal-06', 'scal-07'] }
  ],
  materials: [REFB.gregg, REFB.awsCaching, REFB.pgWiki, REFB.envoyLb, REFB.awsStatic].map((r) => ({ ...r })),
  projectIds: ['plano-de-escala'],
  supplement: {
    glossary,
    cheatsheet: R`### Gargalos
USE (utilização, saturação, erros) · E/S escala com concorrência; CPU de um processo satura em 1 ÷ tempo · Little: L = λ × W · cluster ≈ linear até os núcleos · Amdahl: 1 ÷ (s + (1 − s) ÷ N) · capacidade: pico ÷ (cap × 0,7) + N+1 · sem estado

### Cache
cache-aside · hit ratio por Zipf (5% das chaves → 45%) · debandada: single-flight, trava, jitter, refresh · TTL + invalidar depois do commit · chave com versão e usuário · ETag/304 · CDN · cache frio

### Pool
conexão por consulta ≈ 47x mais lenta · espera: vazão = pool ÷ tempo · CPU: platô ≈ núcleos × 2 a 4 · instâncias × pool < max_connections · PgBouncer · tempo limite de espera · finally release

### Rate limiting
janela fixa (2x na virada), deslizante (exata), token bucket (rajada + taxa) · distribuído: INCR ou Lua atômico · 429 + Retry-After · chave por cliente · fail-open ou fail-closed

### Balanceamento
rodízio (iguais), ponderado, menos conexões, p2c · camada 4 x 7 · hash consistente com nós virtuais (módulo move 90,8%, anel 8,9%) · drenagem, slow start, ejeção

### Dados e HA
vertical → réplicas (atraso, read-your-writes) → particionamento (chave, hot shard, partições lógicas) · série x paralelo · liveness x readiness · retry idempotente · N+1 e zonas · RPO/RTO · testar falhas

### Medidos (laboratório)
12.131 req/s E/S x 197 CPU · 7,2x com 8 processos · 2.484 → 37.491 req/s · 200 → 1 chamada · 139 → 6.596 consultas/s · 600 x 100 admitidas · 90,8% x 8,9% · 12,8% x 0 erros`,
    mistakes: ['Escalar o componente errado.', 'Cache sem proteção contra debandada e só com TTL.', 'Pool grande demais ou instâncias × pool acima do max_connections.', 'Limitador não atômico ou janela fixa em limite rígido.', 'Rodízio simples com servidores desiguais.', 'Hash módulo para dados e caches.', 'Balanceador sem verificação de saúde.', 'Particionar cedo demais.'],
    prereqMap: R`**Antes deste curso:** Resiliência e capacidade (C8.3), Message brokers (C8.4), SQL e PostgreSQL (C3).

| Este curso prepara para | Por quê |
|---|---|
| Profiling e planejamento de capacidade (C8.7) | medir e dimensionar com testes de carga |
| Fundamentos de System Design (C8.8) | estimativas, cache, particionamento e réplicas |
| Casos de System Design (C8.9) | rate limiter, encurtador, feed e chat |

Ordem interna: gargalos → cache → pool → limites → balanceamento → dados → disponibilidade.`,
    officialRefs: [REFB.gregg, REFB.nodeCluster, REFB.awsCaching, REFB.mdnCache, REFB.rfc9111, REFB.redisEviction, REFB.pgConnections, REFB.nodePg, REFB.pgWiki, REFB.redisEval, REFB.rfc6585, REFB.envoyLb, REFB.nginxLb, REFB.p2c, REFB.karger, REFB.pgPartition, REFB.pgReplication, REFB.awsStatic, REFB.k8sProbes],
    practice: ['Meça a saturação de um servidor de CPU e escale com cluster.', 'Implemente cache-aside e meça o hit ratio e a debandada.', 'Meça a vazão por tamanho de pool para consultas de espera e de CPU.', 'Reproduza a corrida do limitador e corrija com INCR.', 'Simule algoritmos de balanceamento e o anel de hash consistente.', 'Mate uma instância sob carga e compare retry e verificação de saúde.', 'Faça o projeto integrador: plano de escala.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
