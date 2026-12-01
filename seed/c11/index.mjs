// Registro dos cursos da C11 (produção em lotes). Cada curso é carregado só se o arquivo existir.
import { existsSync } from 'node:fs';
export const C11_FILES = ['c111-fundamentos-ia', 'c112-prompts', 'c113-ia-aplicacoes', 'c114-ia-engenharia', 'c115-entrevistas', 'c116-carreira'];
export async function loadC11() {
  const out = [];
  for (const f of C11_FILES) {
    if (!existsSync(new URL('./' + f + '.mjs', import.meta.url))) continue;
    const m = await import('./' + f + '.mjs');
    out.push({ file: f, W: m.COURSE, cover: m.COVER, topics: m.TOPICS });
  }
  return out;
}
