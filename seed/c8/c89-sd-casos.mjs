// Curso C8.9 da C8: Estudos de caso de System Design (disciplina: sd-cases).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c89-a.mjs';
import { lessonsB } from './c89-b.mjs';
import { exsets, assessment, project } from './c89-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Encurtador de URLs', 'Rate limiter distribuído', 'Sistema de notificações', 'Feed de notícias', 'Chat em tempo real', 'Sistema de pagamentos'];
export const COVER = { 'Encurtador de URLs': ['cas-01'], 'Rate limiter distribuído': ['cas-02'], 'Sistema de notificações': ['cas-03'], 'Feed de notícias': ['cas-04'], 'Chat em tempo real': ['cas-05'], 'Sistema de pagamentos': ['cas-06'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Ponto crítico', def: 'Parte do design cujo comportamento decide se o sistema atende aos requisitos e que merece protótipo e medição.' },
  { term: 'Fonte da verdade', def: 'Armazenamento que contém o dado autoritativo, do qual caches, filas e visões derivadas podem ser reconstruídas.' },
  { term: 'Idempotência', def: 'Propriedade de repetir uma operação sem alterar o resultado além da primeira execução.' },
  { term: 'Consistência eventual', def: 'Garantia de que, sem novas atualizações, as cópias acabam iguais.' },
  { term: 'Hot key', def: 'Chave com acessos desproporcionais que sobrecarrega uma partição ou nó.' },
  { term: 'Backoff com jitter', def: 'Espera crescente e aleatória entre tentativas para evitar sincronização de clientes.' },
  { term: 'Medido, simulado, calculado', def: 'Rótulos que distinguem números obtidos em execução real, em modelo ou por fórmula com premissas.' },
  { term: 'Gatilho de revisão', def: 'Condição mensurável que indica que uma decisão de arquitetura deve ser revista.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'sd-cases', disciplineId: 'sd-cases', areaId: 'sysdesign', requires: [],
  title: 'Estudos de caso de System Design: encurtador, rate limiter, notificações, feed, chat e pagamentos, com um experimento real em cada caso',
  description: 'Seis casos clássicos conduzidos do requisito aos números, cada um com um experimento REAL (Node 26.13.1, Redis 8.12.0, PostgreSQL 17.12, ws 8.23.1; um nó, loopback): encurtador (colisões de códigos aleatórios medidas contra n²/2N; serviço HTTP real em que o cache só adicionou 9% porque a consulta local custa ≈ 4 µs), rate limiter (token bucket em Lua: 519 de ≈ 520 admitidas contra 328 do limite local com tráfego 70/10/10/10; decisão de ≈ 1,5 ms contra 0,08 ms), notificações (críticas p50 de 2.148 ms em FIFO contra 5 ms com prioridade; 1.827 duplicatas sem deduplicação), feed (postar celebridade 107,1 ms com fan-out na escrita contra 1,29 ms no híbrido), chat (1.000 conexões WebSocket, 100% entregues em ordem, p50 de 39 ms a 10.000 entregas/s, ≈ 29 KB por conexão, 2 servidores com Pub/Sub) e pagamentos (200 saques aprovados e saldo 740 sem atomicidade; 394 deadlocks em 89 s contra 0 com ordem de bloqueio; idempotência; reconciliação). Projeto: design de ponta a ponta.',
  objectives: ['Conduzir um design do requisito às estimativas, à arquitetura e aos ADRs', 'Prototipar e medir o ponto crítico de cada caso contra serviços reais', 'Diagnosticar e corrigir falhas de concorrência, ordem, duplicação e saturação', 'Apresentar um design com números, trade-offs e limites das evidências'],
  level: 'E', prereqs: ['Fundamentos de System Design (C8.8)', 'Escalabilidade (C8.6)', 'Resiliência em mensageria (C8.5)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 10,
  syllabus: 'Encurtador de URLs; rate limiter distribuído; sistema de notificações; feed de notícias; chat em tempo real; sistema de pagamentos; projeto de design de ponta a ponta.',
  versions: 'Node.js 26.13.1, Redis 8.12.0, PostgreSQL 17.12 (Docker, um nó cada), ws 8.23.1 e pg 8.23.1 (instalados fora do repositório), executados em 2026-11-30 (laboratório em seed/c8/labs/sd-casos/). Loopback, máquina de 8 núcleos com carga variável, gerador de carga na mesma máquina; dados sintéticos. Achados e correções: bug de serialização entre servidores do chat (50% de entregas); rótulos de unidade de latência; cache irrelevante com banco local. Não executados: provedores reais de notificação e de pagamento, múltiplas regiões, CDN, sharding e réplicas reais, TLS, milhões de conexões ou de seguidores, antifraude, conformidade. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Condução de design', 'Estimativas', 'Prototipagem e medição', 'Concorrência e idempotência', 'Documentação de decisões'],
  modules: [
    { id: 'm1', title: 'Encurtador e rate limiter', lessons: ['cas-01', 'cas-02'] },
    { id: 'm2', title: 'Notificações e feed', lessons: ['cas-03', 'cas-04'] },
    { id: 'm3', title: 'Chat e pagamentos', lessons: ['cas-05', 'cas-06'] }
  ],
  materials: [REF.ddia, REF.rfc6455, REF.redisSortedSets, REF.pgLocking, REF.stripeIdem].map((r) => ({ ...r })),
  projectIds: ['design-de-ponta-a-ponta'],
  supplement: {
    glossary,
    cheatsheet: R`### Método (todos os casos)
requisitos (RF/RNF, fora do escopo) → estimativas (média, pico, dados, banda) → API e dados → arquitetura → ponto crítico (protótipo e medição) → falhas e privacidade → ADRs com gatilhos

### Encurtador
base62 (62⁶ = 5,7×10¹⁰; 7 caracteres 3,5×10¹²) · contador com faixas e embaralhamento x aleatório com unicidade (colisões ≈ n²/2N) · 301 x 302 · cache só se o que evita custa mais que o resto · abuso, expiração, privacidade

### Rate limiter
token bucket em Lua (atômico) · central: preciso, ≈ 1,5 ms · local ÷ N: rápido, impreciso com tráfego desigual (63%) · fail-open (proteção) / fail-closed (custo) · breaker e timeout curto · 429 + Retry-After · hot keys

### Notificações
filas por prioridade e canal (críticas 5 ms x 2.148 ms) · dedup por SET NX EX · retentativas com backoff e DLQ · limites e breaker por provedor · preferências e LGPD · anti-starvation

### Feed
escrita (leitura 0,79 ms; celebridade 107 ms), leitura (2,50 ms), híbrido (1,29 ms e 1,12 ms) · só ids · hidratação por cache · cursor · backfill · ranking separado

### Chat
WebSocket · ≈ 29 KB por conexão · Pub/Sub entre servidores (no máximo uma vez) · ids de sequência por conversa, buracos e sincronização por cursor · presença eventual · saturação a 50 mil entregas/s

### Pagamentos
ledger imutável, soma zero, inteiros · decisão atômica (UPDATE condicional, FOR UPDATE) · ordem de bloqueio · 40P01/40001 com retentativa · idempotência na mesma transação · estado desconhecido → consultar e reconciliar · fail-closed

### Medidos (laboratório)
15 colisões (6 car., 1 milhão) · 519 x 328 admitidas · 5 ms x 2.148 ms · 1.827 duplicatas · 107,1 x 1,29 ms · 100% em ordem, p50 39 ms · 200 aprovados, saldo 740 · 394 deadlocks, 89,4 s x 3,9 s`,
    mistakes: ['Desenhar sem requisitos e sem números.', 'Cache, fila ou CDN sem motivo e sem medição.', 'Contadores e saldos não atômicos.', 'Fan-out puro com celebridades.', 'Tratar Pub/Sub como armazenamento.', 'Bloqueios em ordem arbitrária.', 'Esquecer idempotência, privacidade e falhas.', 'Apresentar números sem dizer se foram medidos, simulados ou calculados.'],
    prereqMap: R`**Antes deste curso:** Fundamentos de System Design (C8.8), Escalabilidade (C8.6), Resiliência em mensageria (C8.5).

| Este curso prepara para | Por quê |
|---|---|
| Entrevistas e design docs reais | método, números e ADRs |
| Arquitetura de plataformas | trade-offs e operação |

Ordem interna: sistemas de leitura (encurtador, limiter) → mensageria e feeds → tempo real e dinheiro.`,
    officialRefs: [REF.ddia, REF.rfc9110Redir, REF.redisEval, REF.tokenBucket, REF.fcm, REF.redisSortedSets, REF.rfc6455, REF.wsLib, REF.pgLocking, REF.pgInsert, REF.pgMvcc, REF.stripeIdem, REF.adr, REF.nygardAdr],
    practice: ['Meça colisões de códigos aleatórios e compare com n²/2N.', 'Reproduza o limite local impreciso e o token bucket em Lua.', 'Meça a latência de críticas com fila única e com prioridade.', 'Meça o custo de postar uma celebridade nas três estratégias de feed.', 'Abra 1.000 conexões WebSocket e meça latência e ordem.', 'Reproduza a corrida de saques e o deadlock e corrija.', 'Faça o projeto integrador: design de ponta a ponta.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
