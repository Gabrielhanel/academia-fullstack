// Curso C11.6 da C11: Carreira e comunicação (disciplina: growth, área: career).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c116-a.mjs';
import { exsets, assessment, project } from './c116-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Portfólio profissional', 'Comunicação técnica', 'Inglês técnico para desenvolvedores'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['gr-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Currículo', def: 'Resumo da trajetória profissional adaptado à vaga.' },
  { term: 'LinkedIn', def: 'Rede profissional usada para perfil e contatos.' },
  { term: 'Open source', def: 'Software cujo código-fonte é aberto e reutilizável conforme a licença.' },
  { term: 'Mentoria', def: 'Apoio de uma pessoa mais experiente ao desenvolvimento de outra.' },
  { term: 'Soft skills', def: 'Competências de comunicação, colaboração e organização.' },
  { term: 'Stand-up', def: 'Reunião curta de alinhamento diário.' },
  { term: 'Retrospectiva', def: 'Reunião para refletir e melhorar o processo.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'growth', disciplineId: 'growth', areaId: 'career', requires: [],
  title: 'Carreira e comunicação: portfólio verificável, escrita técnica e inglês para o trabalho',
  description: 'Como transformar competência técnica em evidência e em comunicação: portfólio com poucos projetos bem contados (README, ADR, estudo de caso, histórico de commits), escrita técnica (PRs, design docs, ADRs, postmortems sem culpados, changelogs, feedback, comunicação assíncrona) e inglês técnico (leitura, escrita por padrões, falsos amigos, falas de reunião, plano de estudo). Inclui verificadores simples executados no laboratório (README: 0 x 5 seções ausentes; commits 4/7 válidos; legibilidade 28 x 5,3 palavras por frase; falsos amigos). Sem dados de mercado inventados.',
  objectives: ['Montar um portfólio enxuto e verificável', 'Escrever documentos técnicos claros e sem culpados', 'Comunicar-se em inglês no trabalho com padrões e prática', 'Planejar a evolução profissional com metas mensuráveis'],
  level: 'I', prereqs: ['Git e GitHub básicos', 'Pelo menos um projeto próprio'], hours: 4.5,
  syllabus: 'Portfólio profissional; comunicação técnica; inglês técnico para desenvolvedores; projeto de portfólio.',
  versions: 'Laboratório seed/c11/labs/carreira (Node 26.13.1, 2026-11-30): lint.mjs sobre amostras SINTÉTICAS: README completo x fraco (0 x 5 seções ausentes), 7 mensagens de commit (4 válidas), legibilidade por palavras por frase (média 28 x 5,3; maior 52 x 7) e falsos amigos em uma frase. São heurísticas de apoio à revisão. Não executado: portfólios reais, medição de efeito sobre contratações, avaliação de proficiência em inglês, ferramentas de IA para idioma. Nenhum dado de mercado é afirmado. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Portfólio', 'Escrita técnica', 'Documentação', 'Feedback', 'Inglês técnico'],
  modules: [{ id: 'm1', title: 'Portfólio e comunicação', lessons: ['gr-01', 'gr-02'] }, { id: 'm2', title: 'Inglês para o trabalho', lessons: ['gr-03'] }],
  materials: [REF.readmes, REF.googleStyle, REF.conventional, REF.diataxis].map((r) => ({ ...r })),
  projectIds: ['portfolio-profissional'],
  supplement: {
    glossary,
    cheatsheet: R`### Medido no laboratório (amostras sintéticas, heurísticas)
README completo: 0 seções ausentes · README fraco: 5 ausentes (demo, como rodar, decisões, testes, limitações)
Commits convencionais: 4/7 válidos ("ajustes", "Update README.md" e assunto de 80 caracteres falham)
Legibilidade: texto confuso média 28 / maior 52 palavras · texto claro média 5,3 / maior 7
Falsos amigos detectados: actually, eventually, library, parents, realize

### Portfólio
3–4 projetos · README: demo, como rodar (testado), decisões (ADR), testes, limitações · estudo de caso · commits claros · dados sintéticos · créditos

### Escrita
conclusão primeiro · frases curtas · termos consistentes · PR: contexto, mudança, teste, risco · postmortem sem culpados · feedback específico

### Inglês
imperativo em títulos (Add, Fix) · MUST/SHOULD/MAY · falsos amigos · glossário com revisão espaçada · metas por tarefa`,
    mistakes: ['Dezenas de repositórios sem curadoria.', 'README sem instruções que funcionem.', 'Dados reais ou segredos no portfólio.', 'Textos longos sem conclusão.', 'Postmortem com culpados.', 'Feedback vago.', 'Confundir actually com atualmente.', 'Metas de inglês vagas.'],
    prereqMap: R`**Antes deste curso:** Git/GitHub básico e algum projeto próprio.

| Este curso complementa | Por quê |
|---|---|
| Entrevistas e System Design (C11.5) | histórias STAR, currículo e inglês de entrevista |
| Fluxo profissional (C1) | PRs, code review e documentação |

Ordem interna: portfólio → comunicação técnica → inglês.`,
    officialRefs: [REF.readmes, REF.profileReadme, REF.pages, REF.conventional, REF.keepChangelog, REF.diataxis, REF.writeTheDocs, REF.googleStyle, REF.msStyle, REF.adr, REF.sreBlameless, REF.wcag, REF.cefr],
    practice: ['Rode o lint.mjs nos seus READMEs e commits.', 'Reescreva um parágrafo seu em frases curtas e meça.', 'Escreva um postmortem sem culpados de um incidente fictício.', 'Abra um PR com descrição completa em inglês.', 'Monte o glossário pessoal com revisão espaçada.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
