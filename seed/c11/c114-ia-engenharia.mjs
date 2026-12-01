// Curso C11.4 da C11: IA na engenharia de software (disciplina: ai-eng, área: ai).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c114-a.mjs';
import { exsets, assessment, project } from './c114-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Assistentes de código', 'Automação de processos com IA'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['ae-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Vibe coding', def: 'Programar delegando quase tudo ao assistente com pouca verificação; arriscado em produção.' },
  { term: 'Contexto do projeto', def: 'Arquivos e convenções que o assistente lê antes de agir.' },
  { term: 'Code review', def: 'Revisão do código por outra pessoa antes de integrar.' },
  { term: 'CI', def: 'Integração contínua: build e testes automáticos a cada mudança.' },
  { term: 'gitleaks', def: 'Ferramenta de detecção de segredos em repositórios.' },
  { term: 'Branch descartável', def: 'Ramo criado para um experimento e removido depois.' },
  { term: 'Runbook', def: 'Roteiro operacional para tratar um alerta ou incidente.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'ai-eng', disciplineId: 'ai-eng', areaId: 'ai', requires: ['ai-fund', 'prompt'],
  title: 'IA na engenharia de software: assistentes de código com critério e automação segura de processos',
  description: 'Como usar IA no dia a dia de engenharia sem perder qualidade nem segurança: modalidades de assistentes (autocompletar, chat, edição, agentes), o ciclo seguro (critério verificável, contexto, mudanças pequenas, testes, revisão do diff), riscos (código plausível errado, pacotes inventados, segredos, licenças) e automação de processos (revisão assistida, triagem, documentação, migrações) com workflows de CI de permissões mínimas. Laboratório sem assistente real: testes contra uma sugestão plausível (7/7 x 4/7), varredura de segredos e um workflow validado pelo actionlint.',
  objectives: ['Usar assistentes de código com um ciclo de verificação e revisão', 'Proteger segredos, dados pessoais e a cadeia de dependências', 'Desenhar automações de engenharia com IA seguras, medidas e reversíveis', 'Definir uma política de uso para a equipe'],
  level: 'M', prereqs: ['Fundamentos de IA e ML (C11.1)', 'Engenharia de prompts (C11.2)', 'Git e testes automatizados'], hours: 3.5,
  syllabus: 'Assistentes de código; automação de processos com IA; projeto de fluxo de trabalho com IA.',
  versions: 'Laboratório seed/c11/labs/ia-engenharia (Node 26.13.1; rhysd/actionlint:latest em Docker), executado em 2026-11-30: testes node:test (7/7 na implementação correta; 4/7 na sugestão plausível, ESCRITA À MÃO), varredura de segredos com padrões sintéticos (5 de 6 amostras bloqueadas) e actionlint sobre o workflow de exemplo (saída vazia, código 0). Não executado: assistentes de código reais, o workflow no GitHub, provedores de IA, gitleaks, medições de produtividade. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Uso crítico de assistentes de IA', 'Verificação e revisão', 'Segurança de pipelines', 'Automação com IA'],
  modules: [{ id: 'm1', title: 'Assistentes de código', lessons: ['ae-01'] }, { id: 'm2', title: 'Automação de processos', lessons: ['ae-02'] }],
  materials: [REF.claudeCode, REF.copilot, REF.actionsSec, REF.owaspLlm].map((r) => ({ ...r })),
  projectIds: ['fluxo-de-trabalho-com-ia'],
  supplement: {
    glossary,
    cheatsheet: R`### Medido no laboratório (sem assistente real)
Testes escritos antes (7): implementação correta 7/7 · sugestão plausível (escrita à mão) 4/7 (vazio, unidade desconhecida, repetida)
Varredura de segredos: 5 de 6 amostras sintéticas bloqueadas; arquivo comum liberado
actionlint no workflow de revisão: saída vazia, código 0 (workflow NÃO executado no GitHub)

### Ciclo seguro
critério verificável → contexto certo → mudança pequena → testes + linter + tipos → ler o diff → bordas → registrar o porquê
Nunca: segredos/dados pessoais ao assistente · pacotes sem verificar · agente com credenciais de produção

### Automação
modo sugestão → portões determinísticos (testes) → permissões mínimas → dado = não confiável → limites (tamanho, tempo, custo) → comentário idempotente → métricas → só então mais autonomia
GitHub Actions: pull_request (não pull_request_target com código do PR) · permissions explícitas · timeout · env para valores do evento`,
    mistakes: ['Aceitar sem ler.', 'Testes e código gerados juntos sem revisão.', 'Pacotes não verificados.', 'Segredos enviados ao assistente.', 'pull_request_target com checkout do PR.', 'Interpolar entrada no script.', 'Aprovação automática por IA.', 'Ampliar autonomia sem métricas.'],
    prereqMap: R`**Antes deste curso:** C11.1, C11.2 e prática de Git e testes.

| Este curso prepara para | Por quê |
|---|---|
| Entrevistas e System Design (C11.5) | discutir uso responsável de IA |
| Carreira e comunicação (C11.6) | explicar práticas ao time |

Ordem interna: assistentes de código → automação de processos.`,
    officialRefs: [REF.claudeCode, REF.copilot, REF.actionsSec, REF.actionlint, REF.nodeTest, REF.owaspLlm, REF.mcpSecurity, REF.nistAi, REF.lgpd, REF.anthropicAgents],
    practice: ['Escreva 7 testes antes de pedir uma função a um assistente.', 'Rode a varredura de segredos no seu repositório.', 'Audite um workflow seu com o actionlint.', 'Defina a política da sua equipe em 10 itens.', 'Meça o tempo de revisão antes e depois.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
