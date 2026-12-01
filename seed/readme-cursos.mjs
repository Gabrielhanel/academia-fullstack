// Gera a seção "Cursos" do README.md (entre os marcadores) a partir do seed e das ondas C1–C11. Uso: node seed/readme-cursos.mjs  (reescreve só a seção marcada)
import { readFileSync, writeFileSync } from 'node:fs';
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url)));
// só a Onda 1 e o piloto: as ondas C1–C11 são carregadas abaixo a partir de seed/cN
const ONDA1 = ['js-async', 'logica-algoritmos', 'git-github', 'html-css-a11y', 'javascript-fundamentos', 'typescript-fundamentos'];
seed.courses = seed.courses.filter((c) => ONDA1.includes(c.id)); seed.lessons = seed.lessons.filter((l) => ONDA1.includes(l.courseId)); seed.projects = seed.projects.filter((p) => !p.courseId || ONDA1.includes(p.courseId));
const areas = new Map(seed.catalog.areas.map((a) => [a.id, a.name]));
const linhas = []; const L = { I: 'Iniciante', M: 'Intermediário', A: 'Avançado', E: 'Especialista' };
const reg = (estado, w, c, aulas, min) => linhas.push({ estado, onda: w, area: areas.get(c.areaId) || c.areaId, titulo: c.title, aulas, horas: Math.round(min / 6) / 10, nivel: L[c.level] || c.level || '' });
for (const c of seed.courses) { const ls = seed.lessons.filter((l) => l.courseId === c.id); reg('Disponível localmente', 'Onda 1', c, ls.length, ls.reduce((s, l) => s + l.minutes, 0)); }
for (let n = 1; n <= 11; n++) { const m = await import('./c' + n + '/index.mjs'); for (const { W } of await m['loadC' + n]()) reg('Disponível localmente', 'C' + n, W.course, W.lessons.length, W.lessons.reduce((s, l) => s + l.minutes, 0)); }
const porArea = new Map(); for (const l of linhas) { if (!porArea.has(l.area)) porArea.set(l.area, []); porArea.get(l.area).push(l); }
const tot = (k) => linhas.reduce((s, l) => s + l[k], 0);
let md = '<!-- CURSOS:INICIO (gerado por `node seed/readme-cursos.mjs`; não edite à mão) -->\n';
md += `**${linhas.length} cursos, ${tot('aulas')} aulas, ≈ ${Math.round(tot('horas'))} h de aula** (${seed.courses.length} da Onda 1 e do piloto + ${linhas.length - seed.courses.length} das ondas C1–C11).\n\n`;

md += '> Todos os cursos abrem localmente com `node preview/refresh.mjs && node preview/serve.mjs 8081` (a Onda 1 e o piloto vêm da base; as ondas C1–C11 entram pelo portão de validação do preview). O `seed/build.mjs` também gera os 82 cursos (`SEED_REV=4`); a plataforma publicada é um passo separado e não é necessária para uso local. Detalhes: `docs/RELATORIO-FINAL-C2-C11.md`.\n\n';
for (const [area, list] of [...porArea].sort((a, b) => a[0].localeCompare(b[0], 'pt'))) {
  md += `### ${area}\n| Curso | Onda | Aulas | Horas | Nível |\n|---|---|---|---|---|\n`;
  for (const l of list) md += `| ${l.titulo.replace(/\|/g, '/')} | ${l.onda} | ${l.aulas} | ${l.horas} | ${l.nivel} |\n`;
  md += '\n';
}
md += '<!-- CURSOS:FIM -->';
const p = new URL('../README.md', import.meta.url); let r = readFileSync(p, 'utf8');
if (r.includes('<!-- CURSOS:INICIO')) r = r.replace(/<!-- CURSOS:INICIO[\s\S]*<!-- CURSOS:FIM -->/, () => md); else console.error('marcadores ausentes no README');
writeFileSync(p, r); console.log('README atualizado:', linhas.length, 'cursos em', porArea.size, 'áreas');
