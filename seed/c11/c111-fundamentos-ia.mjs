// Curso C11.1 da C11: Fundamentos de IA e ML (disciplina: ai-fund, área: ai).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c111-a.mjs';
import { exsets, assessment, project } from './c111-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['IA, Machine Learning e Deep Learning', 'Como LLMs funcionam', 'Avaliação de modelos'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['af-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Classificação', def: 'Tarefa de prever uma categoria.' },
  { term: 'Regressão', def: 'Tarefa de prever um valor numérico.' },
  { term: 'Clusterização', def: 'Agrupamento de exemplos sem rótulos.' },
  { term: 'Hiperparâmetro', def: 'Configuração definida antes do treino (ex.: k do k-NN).' },
  { term: 'Regularização', def: 'Técnica que penaliza a complexidade para reduzir overfitting.' },
  { term: 'Transformer', def: 'Arquitetura de rede baseada em atenção, base dos LLMs.' },
  { term: 'Top-p', def: 'Amostragem que mantém os tokens mais prováveis até somar p.' },
  { term: 'Streaming', def: 'Entrega da resposta por partes, à medida que é gerada.' },
  { term: 'Multimodal', def: 'Modelo que trata mais de um tipo de dado (texto, imagem, áudio).' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'ai-fund', disciplineId: 'ai-fund', areaId: 'ai', requires: [],
  title: 'Fundamentos de IA e ML: aprendizado de máquina, como os LLMs funcionam e como avaliar modelos',
  description: 'Os conceitos que sustentam qualquer projeto de IA aplicada: a relação entre IA, ML, deep learning e IA generativa; treino, teste e overfitting medidos em um laboratório sem bibliotecas (k-NN e regressão logística); tokens, atenção, contexto, temperatura e alucinação nos LLMs; e métricas e conjuntos de avaliação (precisão, revocação, F1, desbalanceamento, verificadores determinísticos e LLM-as-judge). Nenhuma chamada a modelos reais: tudo é verificável offline.',
  objectives: ['Distinguir IA, ML, deep learning e IA generativa e reconhecer overfitting', 'Explicar como um LLM gera texto e o que são tokens, contexto e temperatura', 'Calcular e escolher métricas de avaliação conforme o custo do erro', 'Montar um conjunto de avaliação para tarefas com LLM'],
  level: 'I', prereqs: ['Lógica de programação e JavaScript básico'], hours: 4,
  syllabus: 'IA, Machine Learning e Deep Learning; como LLMs funcionam; avaliação de modelos; projeto de avaliação de classificador.',
  versions: 'Laboratório seed/c11/labs/ia-offline (Node 26, dados sintéticos com semente fixa) executado em 2026-11-30: ml.mjs (k-NN, regressão logística, matriz de confusão) e prompts-eval.mjs (modelo simulado). Não executado: LLMs reais, tokenizadores reais, GPUs, bibliotecas de ML, dados reais, LLM-as-judge. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Machine learning básico', 'Métricas de avaliação', 'Funcionamento de LLMs', 'Avaliação de sistemas com IA'],
  modules: [{ id: 'm1', title: 'IA, ML e LLMs', lessons: ['af-01', 'af-02'] }, { id: 'm2', title: 'Avaliação', lessons: ['af-03'] }],
  materials: [REF.mlCrash, REF.attention, REF.sklearnMetrics, REF.nistAi].map((r) => ({ ...r })),
  projectIds: ['avaliacao-de-classificador'],
  supplement: {
    glossary,
    cheatsheet: R`### Conjuntos
IA ⊃ ML ⊃ deep learning · IA generativa produz conteúdo · LLM = prever o próximo token

### Medido no laboratório (dados sintéticos, 400 amostras, semente fixa)
k-NN k=1: treino 1,000 / teste 0,742 (overfitting) · k=25: teste 0,850 · regressão logística: teste 0,850
Matriz VP 51, FP 9, FN 9, VN 51 → precisão = revocação = F1 = acurácia = 0,850
Classe rara 2%: "sempre 0" → acurácia 0,98, revocação 0

### Fórmulas
precisão = VP/(VP+FP) · revocação = VP/(VP+FN) · F1 = 2PR/(P+R)
softmax(z/T): T baixa → determinístico · custo = tokens/1e6 × preço (entrada e saída separados)

### Avaliar LLM
conjunto versionado → verificador determinístico → rubrica (judge calibrado) → humano em amostra → monitorar`,
    mistakes: ['Avaliar no treino.', 'Usar só acurácia.', 'Vazar dados do teste.', 'Esperar memória entre chamadas.', 'Confiar em fatos sem fonte.', 'Ajustar prompts no conjunto da medição final.', 'Escolher o maior modelo por padrão.', 'Não registrar a versão do modelo.'],
    prereqMap: R`**Antes deste curso:** lógica e JavaScript básico.

| Este curso prepara para | Por quê |
|---|---|
| Engenharia de prompts (C11.2) | entender tokens, contexto e avaliação |
| IA em aplicações (C11.3) | APIs, RAG, agentes e avaliação |
| IA na engenharia de software (C11.4) | usar assistentes com critério |

Ordem interna: IA/ML → LLMs → avaliação.`,
    officialRefs: [REF.mlCrash, REF.sklearnMetrics, REF.attention, REF.anthropicDocs, REF.openaiDocs, REF.nistAi, REF.hfCourse],
    practice: ['Rode ml.mjs e mude k e a semente.', 'Calcule à mão as métricas de uma matriz sua.', 'Faça o softmax com várias temperaturas.', 'Monte 20 casos de avaliação para uma tarefa sua.', 'Compare uma linha de base com o modelo.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
