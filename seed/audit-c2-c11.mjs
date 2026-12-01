// Auditoria geral: carrega todas as ondas (Onda 1 + C1–C11), confere unicidade de ids, pré-requisitos, cobertura do catálogo e totais por onda.
// Uso: node seed/audit-c2-c11.mjs [--json]   (somente leitura)
import { readFileSync } from 'node:fs';
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url)));
// só a Onda 1 e o piloto: as ondas C1–C11 são carregadas abaixo a partir de seed/cN
const ONDA1 = ['js-async', 'logica-algoritmos', 'git-github', 'html-css-a11y', 'javascript-fundamentos', 'typescript-fundamentos'];
seed.courses = seed.courses.filter((c) => ONDA1.includes(c.id)); seed.lessons = seed.lessons.filter((l) => ONDA1.includes(l.courseId)); seed.projects = seed.projects.filter((p) => !p.courseId || ONDA1.includes(p.courseId));
const waves = {};
for (let n = 1; n <= 11; n++) { const m = await import('./c' + n + '/index.mjs'); waves['C' + n] = await m['loadC' + n](); }
const problems = []; const err = (m) => problems.push(m);
const disciplines = seed.catalog.areas.flatMap((a) => a.disciplines.map((d) => ({ ...d, areaId: a.id })));
const discById = new Map(disciplines.map((d) => [d.id, d]));
const rows = []; const courseIds = new Map(); const lessonIds = new Map(); const projectIds = new Map(); const exIds = new Map();
const add = (map, id, where, what) => { if (map.has(id)) err(what + ' duplicado: ' + id + ' (' + map.get(id) + ' e ' + where + ')'); else map.set(id, where); };
for (const c of seed.courses) add(courseIds, c.id, 'Onda 1/piloto', 'curso');
for (const l of seed.lessons) add(lessonIds, l.id, 'Onda 1/piloto', 'aula');
for (const p of seed.projects) add(projectIds, p.id, 'Onda 1/piloto', 'projeto');
for (const [w, list] of Object.entries(waves)) {
  const t = { onda: w, cursos: list.length, aulas: 0, exercicios: 0, code: 0, provas: 0, projetos: 0, minutos: 0 };
  for (const { file, W } of list) {
    const c = W.course; add(courseIds, c.id, w + '/' + file, 'curso'); add(projectIds, W.project.id, w + '/' + file, 'projeto');
    t.provas++; t.projetos++;
    if (W.assessment.id !== c.id) err('prova com id diferente do curso: ' + c.id);
    if (W.assessment.items.length !== 12 || W.assessment.passPct !== 70 || W.assessment.items.some((i) => i.type === 'code')) err('prova fora do padrão: ' + c.id);
    if (!discById.has(c.disciplineId)) err('disciplina inexistente no catálogo: ' + c.id + ' → ' + c.disciplineId);
    for (const l of W.lessons) { add(lessonIds, l.id, w + '/' + file, 'aula'); t.aulas++; t.minutos += l.minutes; if (l.courseId !== c.id) err('courseId da aula ' + l.id); }
    for (const [lid, s] of Object.entries(W.exsets)) for (const x of s.items) { add(exIds, x.id, w + '/' + file, 'exercício'); t.exercicios++; if (x.type === 'code') t.code++; if (!s.items.length) err('sem itens ' + lid); }
  }
  rows.push(t);
}
// pré-requisitos
for (const [w, list] of Object.entries(waves)) for (const { W } of list) for (const r of W.course.requires || []) if (!courseIds.has(r)) err('requires inexistente: ' + W.course.id + ' → ' + r);
// cobertura do catálogo: toda disciplina precisa de um curso com o seu id OU de uma justificativa de curso agrupado (conferida nos relatórios das ondas).
// Os tópicos de cada curso são conferidos pelos validadores de cada onda (TOPICS/COVER); os títulos dos tópicos podem ser refinados em relação ao catálogo,
// por isso não se compara texto de tópico aqui.
const agrupadas = {
  css: 'html-css-a11y (Onda 1: seletores, cascata, box model, Flexbox, Grid no ementário)', a11y: 'html-css-a11y (Onda 1: acessibilidade no ementário)',
  ds: 'logica-algoritmos (Onda 1: pilhas, filas, listas no ementário) e C5 (estruturas internas)', bigo: 'logica-algoritmos (Onda 1) e C11.5 (complexidade medida)',
  os: 'C1.1 Linux, terminal e sistemas operacionais (docs/RELATORIO-ONDA1-E-PLANO-C1.md)', regex: 'C1.3 Ferramentas do desenvolvedor (c13-ferramentas, tópicos de regex)',
  agile: 'C1.6 Fluxo profissional e agilidade (c16-fluxo) e C1.7 Requisitos (c17-requisitos)'
};
const cursoDaDisc = new Set(seed.courses.map((c) => c.disciplineId));
for (const list of Object.values(waves)) for (const { W } of list) cursoDaDisc.add(W.course.disciplineId);
const semCurso = disciplines.filter((d) => !cursoDaDisc.has(d.id));
const justificadas = semCurso.filter((d) => agrupadas[d.id]);
semCurso.filter((d) => !agrupadas[d.id]).forEach((d) => err('disciplina sem curso e sem justificativa: ' + d.id));
for (const list of Object.values(waves)) for (const { topics, cover, file } of list) for (const t of topics || []) if (!(cover && cover[t] && cover[t].length)) err(file + ': sem aula para "' + t + '"');
const avisos = justificadas.map((d) => d.id + ' → ' + agrupadas[d.id]);
const tot = rows.reduce((a, r) => { for (const k of Object.keys(r)) if (k !== 'onda') a[k] = (a[k] || 0) + r[k]; return a; }, {});
if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, tot, semCurso: semCurso.map((d) => d.id), avisos, problems }, null, 1));
else {
  console.log('Catálogo:', seed.catalog.areas.length, 'áreas,', disciplines.length, 'disciplinas | Onda 1/piloto:', seed.courses.length, 'cursos,', seed.lessons.length, 'aulas');
  console.table(rows); console.log('TOTAL C1–C11:', JSON.stringify(tot));
  console.log('Disciplinas atendidas por cursos agrupados (' + avisos.length + '):\n- ' + avisos.join('\n- '));
  console.log('Disciplinas com curso próprio:', disciplines.length - semCurso.length, 'de', disciplines.length);
  console.log(problems.length ? 'PROBLEMAS (' + problems.length + '):\n- ' + problems.join('\n- ') : 'OK: sem problemas');
}
process.exit(problems.length ? 1 : 0);
