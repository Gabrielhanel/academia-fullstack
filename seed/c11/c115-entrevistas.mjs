// Curso C11.5 da C11: Entrevistas e System Design (disciplina: interview, área: career).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c115-a.mjs';
import { exsets, assessment, project } from './c115-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Resolução de problemas', 'Entrevistas técnicas', 'System Design', 'Preparação para vagas internacionais'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['iv-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Big O', def: 'Notação que descreve o crescimento do custo com o tamanho da entrada.' },
  { term: 'Estrutura de dados', def: 'Forma de organizar dados para operações eficientes.' },
  { term: 'Mock interview', def: 'Simulado de entrevista com feedback.' },
  { term: 'Whiteboard', def: 'Quadro (físico ou virtual) usado para explicar um desenho ou algoritmo.' },
  { term: 'Trade-off', def: 'Escolha que ganha uma qualidade perdendo outra.' },
  { term: 'Latência p99', def: 'Tempo abaixo do qual ficam 99% das requisições.' },
  { term: 'ATS', def: 'Sistema de rastreamento de candidaturas usado por recrutadores.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'interview', disciplineId: 'interview', areaId: 'career', requires: ['sd-fund', 'sd-cases'],
  title: 'Entrevistas e System Design: método de resolução, preparação, desenho de sistemas e vagas internacionais',
  description: 'Como resolver problemas com método e medir a complexidade (timings reais: par com soma 261,3 ms x 8,94 ms com n = 20.000; janela 274,6 x 2,99 ms; busca 11,08 x 0,1335 ms), enfrentar os formatos de entrevista (live coding, take-home, comportamental com STAR), desenhar sistemas com roteiro e estimativas (exemplo calculado de um encurtador de URLs) e preparar vagas internacionais com verificação de ofertas, currículo honesto, inglês técnico e cuidado com golpes. Sem dados de mercado inventados e sem aconselhamento jurídico ou tributário.',
  objectives: ['Resolver problemas com método, padrões e complexidade verificada', 'Preparar e conduzir diferentes formatos de entrevista técnica e comportamental', 'Conduzir um system design com requisitos, estimativas, componentes e trade-offs', 'Preparar e avaliar oportunidades internacionais com verificação e segurança'],
  level: 'M', prereqs: ['Fundamentos de System Design (C8.8)', 'Casos de System Design (C8.9)', 'JavaScript e estruturas de dados básicas'], hours: 6,
  syllabus: 'Resolução de problemas; entrevistas técnicas; System Design; preparação para vagas internacionais; projeto de plano de preparação.',
  versions: 'Laboratório seed/c11/labs/entrevistas (Node 26.13.1, 2026-11-30): algoritmos.mjs com timings reais desta máquina (varia por máquina e versão) e capacidade.mjs (aritmética de um encurtador de URLs HIPOTÉTICO com premissas inventadas e declaradas, não medição de sistema). Não executado: entrevistas reais, plataformas de prática, sistemas distribuídos reais, candidaturas, contratos. Nenhum dado de mercado (salários, taxas de aprovação, vagas) é afirmado; regras de visto e tributação devem ser consultadas em fontes oficiais e profissionais. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Resolução de problemas', 'Complexidade e testes', 'System design', 'Comunicação em entrevistas', 'Avaliação de ofertas'],
  modules: [{ id: 'm1', title: 'Problemas e entrevistas', lessons: ['iv-01', 'iv-02'] }, { id: 'm2', title: 'System design e vagas internacionais', lessons: ['iv-03', 'iv-04'] }],
  materials: [REF.sdPrimer, REF.sreBook, REF.buildersLib, REF.mapMdn].map((r) => ({ ...r })),
  projectIds: ['plano-de-preparacao'],
  supplement: {
    glossary,
    cheatsheet: R`### Medido no laboratório (Node 26.13.1, esta máquina)
two-sum n=20.000: O(n²) 261,3 ms · O(n) Set 8,94 ms · janela n=200.000, k=1.000: 274,6 ms x 2,99 ms · busca n=5.000.000: linear 11,08 ms x binária 0,1335 ms (resultados idênticos)

### Encurtador (premissas inventadas: 100 mi/mês, 100:1, 500 B, 5 anos, pico 3x)
≈ 38,6 escritas/s · ≈ 3.858 leituras/s (pico ≈ 11.574) · 6×10⁹ registros · ≈ 3 TB · ≈ 74 Mbps · id base62 de 6 caracteres

### Método
entender → exemplos → força bruta → otimizar (padrão) → implementar → testar (bordas, diferencial) → analisar
Padrões: hash · dois ponteiros · janela · busca binária · pilha · BFS/DFS · heap · DP
System design: requisitos → estimativas → API/dados → arquitetura → aprofundamento → gargalos/falhas
STAR: Situação, Tarefa, Ação (eu), Resultado (número)
Oferta internacional: modalidade → líquido → riscos → golpes → fontes oficiais`,
    mistakes: ['Codar sem entender.', 'Pular a força bruta.', 'Ignorar bordas.', 'Desenhar sem requisitos.', 'Estimativas sem premissas.', 'Histórias STAR sem número.', 'Pagar taxa a "recrutador".', 'Comparar ofertas pelo bruto.'],
    prereqMap: R`**Antes deste curso:** C8.8 (fundamentos de system design), C8.9 (casos) e JavaScript.

| Este curso prepara para | Por quê |
|---|---|
| Carreira e comunicação (C11.6) | portfólio, escrita técnica e inglês |

Ordem interna: problemas → entrevistas → system design → vagas internacionais.`,
    officialRefs: [REF.mapMdn, REF.setMdn, REF.perfHooks, REF.nodeTest, REF.sdPrimer, REF.sreBook, REF.buildersLib, REF.c4, REF.adr, REF.europass, REF.usEmployment, REF.devDocsStyle],
    practice: ['Resolva 12 problemas por padrão e refaça sem consulta.', 'Meça o tempo de duas soluções em tamanhos crescentes.', 'Desenhe 3 sistemas com estimativas.', 'Escreva 8 histórias STAR.', 'Faça 2 simulados com feedback.', 'Monte o checklist de ofertas e golpes.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
