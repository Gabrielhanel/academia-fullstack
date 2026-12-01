// Curso C8.7 da C8: Profiling, memória e capacidade (disciplina: profiling).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c87-a.mjs';
import { exsets, assessment, project } from './c87-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Perfil de CPU', 'Memória e GC', 'Testes de carga e capacidade'];
export const COVER = { 'Perfil de CPU': ['prof-01'], 'Memória e GC': ['prof-02'], 'Testes de carga e capacidade': ['prof-03'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Benchmark', def: 'Medição controlada do desempenho de um trecho de código ou sistema.' },
  { term: 'Aquecimento (warm-up)', def: 'Execuções iniciais descartadas para que JIT, caches e pools se estabilizem.' },
  { term: 'Event loop delay', def: 'Atraso do laço de eventos do Node em processar tarefas, indicador de bloqueios.' },
  { term: 'Heap', def: 'Região de memória onde o V8 aloca objetos gerenciados pelo coletor de lixo.' },
  { term: 'Percentil', def: 'Valor abaixo do qual cai uma dada fração das medições (p50, p99).' },
  { term: 'Regressão de desempenho', def: 'Piora do desempenho causada por uma mudança no código ou na configuração.' },
  { term: 'Soak test', def: 'Teste de longa duração com carga estável para revelar vazamentos e degradação.' },
  { term: 'HdrHistogram', def: 'Estrutura para registrar latências com alta precisão e corrigir a omissão coordenada.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'profiling', disciplineId: 'profiling', areaId: 'perf', requires: [],
  title: 'Profiling, memória e capacidade: perfil de CPU, vazamentos e GC, testes de carga em laço aberto e planejamento',
  description: 'Diagnosticar e dimensionar aplicações Node medindo (Node 26.13.1, node --cpu-prof, perf_hooks e geradores de carga próprios; loopback): perfil de CPU real (96,2% do tempo numa função; trocar includes em laço por Map: 10x a 52x com saídas idênticas e crescimento quadrático da ingênua), memória (Map sem limite +153,2 MB em 400.000 requisições x LRU de 1.000 entradas +0,5 MB; escape analysis eliminou a alocação: 0 coletas; objetos retidos 15 coletas e 24,3 ms de pausa x pool 2 coletas e 3,0 ms) e testes de carga (omissão coordenada: laço fechado p99 8,1 ms x laço aberto 938 ms com o servidor travado por 1 s; joelho da curva: p99 7,6 ms a 180 req/s, 250 ms a 195 e 2,9 s a 210; capacidade com SLO ≈ 180 req/s). Projeto: diagnóstico de performance.',
  objectives: ['Perfilar a CPU, ler o self time e corrigir o ponto quente com medição', 'Diagnosticar vazamentos, limitar caches e medir GC e atraso do laço de eventos', 'Construir testes de carga em laço aberto e evitar a omissão coordenada', 'Achar o joelho da curva e dimensionar capacidade com SLO, folga e N+1'],
  level: 'A', prereqs: ['Escalabilidade (C8.6)', 'Resiliência e capacidade (C8.3)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 5,
  syllabus: 'Perfil de CPU; memória e GC; testes de carga e planejamento de capacidade; projeto de diagnóstico de performance.',
  versions: 'Node.js 26.13.1 (node --cpu-prof, perf_hooks, v8, node:test), em 2026-11-30 (laboratório em seed/c8/labs/profiling/). Máquina de 8 núcleos com carga variável, gerador de carga na mesma máquina, loopback; dados sintéticos. Achados: o V8 eliminou a alocação de objetos que não escapam (benchmark de laço isolado enganaria). Não executados: flame graphs no DevTools, clinic/0x, heap snapshots e --heap-prof, k6/wrk2/autocannon, testes de soak e de estresse, perfis em produção. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Perfil de CPU', 'Diagnóstico de memória', 'GC e laço de eventos', 'Testes de carga', 'Planejamento de capacidade'],
  modules: [
    { id: 'm1', title: 'CPU e memória', lessons: ['prof-01', 'prof-02'] },
    { id: 'm2', title: 'Carga e capacidade', lessons: ['prof-03'] }
  ],
  materials: [REF.nodeProfiling, REF.nodeMemory, REF.k6Models, REF.v8Gc, REF.devtoolsCpu].map((r) => ({ ...r })),
  projectIds: ['diagnostico-de-performance'],
  supplement: {
    glossary,
    cheatsheet: R`### CPU
Medir → perfilar → corrigir o maior item → medir de novo · node --cpu-prof (--cpu-prof-dir, --cpu-prof-interval) · .cpuprofile: nodes, samples, timeDeltas · self time x total time · flame graph (largura = tempo) · trocar algoritmo/estrutura > micro-otimizar · mesma saída · vários tamanhos, mediana

### Memória
heap jovem/velho · vazamento = heap após GC sobe · coleções e caches sem limite, ouvintes, timers, closures, buffers sem backpressure · LRU/TTL · snapshots e retentores, --heap-prof · perf_hooks: PerformanceObserver('gc'), monitorEventLoopDelay · V8 elimina alocações que não escapam · pool só com pausas visíveis · --max-old-space-size ≈ 75% do contêiner

### Testes de carga
laço fechado x aberto · omissão coordenada · latência desde o instante previsto · degraus até o joelho · aquecimento descartado · gerador não pode ser o gargalo · dados realistas · percentis, vazão obtida, erros · capacidade com SLO · folga ≈ 70% + N+1 · limites a jusante

### Medidos (laboratório)
96,2% numa função · 10x → 52x · +153,2 MB x +0,5 MB · 0 coletas (não escapa) / 15 / 2 · p99 8,1 ms x 938 ms · 7,6 ms (180) / 250 ms (195) / 2,9 s (210)`,
    mistakes: ['Otimizar sem perfil.', 'Medir só com entradas pequenas.', 'Cache e coleções sem limite.', 'Benchmark de laço isolado sem desconfiar do JIT.', 'Teste de carga em laço fechado para cargas públicas.', 'Dimensionar pela capacidade máxima e não pela com SLO.', 'Gerador de carga saturado.', 'Reiniciar processos como solução do vazamento.'],
    prereqMap: R`**Antes deste curso:** Escalabilidade (C8.6), Resiliência e capacidade (C8.3).

| Este curso prepara para | Por quê |
|---|---|
| Fundamentos de System Design (C8.8) | estimativas de capacidade e números de latência |
| Casos de System Design (C8.9) | dimensionamento com números reais |
| Observabilidade (C6.6) | métricas de heap, GC e latência como alertas |

Ordem interna: CPU → memória → carga e capacidade.`,
    officialRefs: [REF.nodeProfiling, REF.nodeCli, REF.nodeMemory, REF.nodePerf, REF.nodeV8, REF.v8Gc, REF.devtoolsCpu, REF.devtoolsMemory, REF.k6Models, REF.autocannon, REF.sreSlo],
    practice: ['Gere um .cpuprofile e liste as funções por self time.', 'Corrija o ponto quente e meça em 4 tamanhos.', 'Reproduza um vazamento e corrija com LRU, medindo o heap após GC.', 'Meça pausas de GC e atraso do laço em três estratégias de alocação.', 'Compare laço fechado e aberto contra um servidor que trava.', 'Ache o joelho da curva por degraus e calcule a capacidade com SLO.', 'Faça o projeto integrador: diagnóstico de performance.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
