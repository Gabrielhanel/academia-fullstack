// Gera a seção "Cursos" do README.md (entre os marcadores) a partir do seed e das ondas C1–C11. Uso: node seed/readme-cursos.mjs  (reescreve só a seção marcada)
import { readFileSync, writeFileSync } from 'node:fs';
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url)));
const areas = new Map(seed.catalog.areas.map((a) => [a.id, a.name]));
const linhas = []; const L = { I: 'Iniciante', M: 'Intermediário', A: 'Avançado', E: 'Especialista' };
const reg = (estado, w, c, aulas, min) => linhas.push({ estado, onda: w, area: areas.get(c.areaId) || c.areaId, titulo: c.title, aulas, horas: Math.round(min / 6) / 10, nivel: L[c.level] || c.level || '' });
for (const c of seed.courses) { const ls = seed.lessons.filter((l) => l.courseId === c.id); reg('Instalado no seed', 'Onda 1', c, ls.length, ls.reduce((s, l) => s + l.minutes, 0)); }
for (let n = 1; n <= 11; n++) { const m = await import('./c' + n + '/index.mjs'); for (const { W } of await m['loadC' + n]()) reg(n === 1 ? 'Produzido e validado (fora do preview)' : 'Produzido, validado e no preview local', 'C' + n, W.course, W.lessons.length, W.lessons.reduce((s, l) => s + l.minutes, 0)); }
const porArea = new Map(); for (const l of linhas) { if (!porArea.has(l.area)) porArea.set(l.area, []); porArea.get(l.area).push(l); }
const tot = (k) => linhas.reduce((s, l) => s + l[k], 0);
let md = '<!-- CURSOS:INICIO (gerado por `node seed/readme-cursos.mjs`; não edite à mão) -->\n';
md += `**${linhas.length} cursos, ${tot('aulas')} aulas, ≈ ${Math.round(tot('horas'))} h de aula** (${seed.courses.length} instalados no seed + ${linhas.length - seed.courses.length} produzidos nas ondas C1–C11).\n\n`;
md += '| Estado | Quantidade |\n|---|---|\n' + [...new Set(linhas.map((l) => l.estado))].map((e) => `| ${e} | ${linhas.filter((l) => l.estado === e).length} |`).join('\n') + '\n\n';
md += '> **Instalado no seed**: entra em `seed/seed.json` e na plataforma publicada (`npm run seed`). **No preview local**: conteúdo de `seed/c2`–`c11`, aprovado pelos validadores, disponível com `node preview/refresh.mjs` e `node preview/serve.mjs 8081` (a C10 já consta no pacote; a C11 entra ao rodar `refresh`). **Fora do preview**: a C1 está validada em `seed/c1`, mas o gerador do preview começa na C2. Nada de `seed/cN` está integrado ao `seed/build.mjs` (exige aprovação do dono e subida de `SEED_REV`). Detalhes: `docs/RELATORIO-FINAL-C2-C11.md`.\n\n';
for (const [area, list] of [...porArea].sort((a, b) => a[0].localeCompare(b[0], 'pt'))) {
  md += `### ${area}\n| Curso | Onda | Aulas | Horas | Nível | Estado |\n|---|---|---|---|---|---|\n`;
  for (const l of list) md += `| ${l.titulo.replace(/\|/g, '/')} | ${l.onda} | ${l.aulas} | ${l.horas} | ${l.nivel} | ${l.estado} |\n`;
  md += '\n';
}
md += '<!-- CURSOS:FIM -->';
const p = new URL('../README.md', import.meta.url); let r = readFileSync(p, 'utf8');
if (r.includes('<!-- CURSOS:INICIO')) r = r.replace(/<!-- CURSOS:INICIO[\s\S]*<!-- CURSOS:FIM -->/, () => md); else console.error('marcadores ausentes no README');
writeFileSync(p, r); console.log('README atualizado:', linhas.length, 'cursos em', porArea.size, 'áreas');
