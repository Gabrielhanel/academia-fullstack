// Curso C11.2 da C11: Engenharia de prompts (disciplina: prompt, área: ai).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c112-a.mjs';
import { exsets, assessment, project } from './c112-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Princípios de prompts claros', 'Exemplos, estrutura e formatos de saída', 'Prompts para produção'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['pr-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'System prompt', def: 'Mensagem de sistema com papel e regras.' },
  { term: 'Chain-of-thought', def: 'Raciocínio em etapas explicitado antes da resposta.' },
  { term: 'Temperatura', def: 'Parâmetro de variedade da amostragem.' },
  { term: 'Máximo de tokens', def: 'Limite de tokens da resposta.' },
  { term: 'Stop sequence', def: 'Texto que interrompe a geração.' },
  { term: 'LLM-as-judge', def: 'Avaliação de saídas por outro modelo com rubrica.' },
  { term: 'Jailbreak', def: 'Tentativa de contornar as regras de segurança do modelo.' },
  { term: 'Conjunto de ajuste', def: 'Casos usados para iterar o prompt.' },
  { term: 'Conjunto de medição final', def: 'Casos intocados para medir a versão escolhida.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'prompt', disciplineId: 'prompt', areaId: 'ai', requires: ['ai-fund'],
  title: 'Engenharia de prompts: de instruções claras a prompts versionados, avaliados e seguros em produção',
  description: 'Como escrever, estruturar, validar e operar prompts: tarefa, contexto, delimitação e critério de sucesso; few-shot, JSON, esquemas e validação de saída; versionamento, avaliação com porta de regressão, injeção de prompt, privacidade (mascaramento), custo e observabilidade. Os exercícios usam modelos simulados e código: nenhuma chamada a provedores reais.',
  objectives: ['Escrever prompts claros com formato de saída e critério de sucesso', 'Usar exemplos, tags e esquemas e validar sempre a saída em código', 'Versionar e avaliar prompts com um conjunto de casos e uma porta de regressão', 'Mitigar injeção de prompt e proteger dados pessoais'],
  level: 'M', prereqs: ['Fundamentos de IA e ML (C11.1)', 'JavaScript básico'], hours: 4,
  syllabus: 'Princípios de prompts claros; exemplos, estrutura e formatos de saída; prompts para produção; projeto de biblioteca de prompts.',
  versions: 'Laboratório seed/c11/labs/ia-offline (Node 26, 2026-11-30): prompts-eval.mjs com modelo SIMULADO e sdk-fake.mjs (SDKs oficiais com fetch substituído, sem rede). Boas práticas conferidas nos guias oficiais abertos pelo refs-check. Não executado: LLMs reais, Structured Outputs, cache de prompt, lotes, ataques reais de injeção. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Engenharia de prompts', 'Validação de saída', 'Avaliação e versionamento', 'Segurança de prompts'],
  modules: [{ id: 'm1', title: 'Escrever e estruturar', lessons: ['pr-01', 'pr-02'] }, { id: 'm2', title: 'Produção', lessons: ['pr-03'] }],
  materials: [REF.anthropicPrompt, REF.openaiPrompt, REF.owaspLlm].map((r) => ({ ...r })),
  projectIds: ['biblioteca-de-prompts'],
  supplement: {
    glossary,
    cheatsheet: R`### Anatomia
tarefa · contexto · entrada delimitada · restrições · formato de saída · critério de sucesso · "não sei"

### Medido no laboratório (modelo SIMULADO, 5 casos)
prompt vago: 0/5 saídas válidas · prompt com formato fechado: 5/5 válidas e 5/5 corretas

### Saída
extrair JSON → parse (try/catch) → validar esquema e regras → tentar de novo (limite) → valor seguro/humano
Nunca executar a saída crua (eval, SQL, shell)

### Produção
versionar · avaliar em todo PR · porta de regressão (válidas, acertos, custo) · menor privilégio · mascarar dados pessoais · recuo exponencial · registrar versão, tokens, latência`,
    mistakes: ['Prompts vagos.', 'Misturar dados e instruções.', 'Confiar no JSON sem validar.', 'Reutilizar exemplos como teste.', 'Trocar de modelo sem reavaliar.', 'Segredos no prompt.', 'Enviar dados pessoais sem necessidade.', 'Confiar só em lista de palavras contra injeção.'],
    prereqMap: R`**Antes deste curso:** C11.1 (tokens, contexto, avaliação) e JavaScript básico.

| Este curso prepara para | Por quê |
|---|---|
| IA em aplicações (C11.3) | chamadas à API, tool calling, RAG e avaliação |
| IA na engenharia de software (C11.4) | instruir assistentes de código |

Ordem interna: princípios → exemplos e formatos → produção.`,
    officialRefs: [REF.anthropicPrompt, REF.openaiPrompt, REF.openaiStructured, REF.jsonSchema, REF.owaspLlm, REF.nistAi, REF.anthropicStructured],
    practice: ['Reescreva três prompts vagos seus com tarefa, contexto e formato.', 'Monte 15 casos e meça duas versões.', 'Implemente o extrator e o validador de JSON.', 'Escreva 5 casos de injeção.', 'Crie a porta de regressão.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
