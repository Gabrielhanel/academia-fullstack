// Registro dos cursos da C9 (produção em lotes). Cada curso é carregado só se o arquivo existir.
import { existsSync } from 'node:fs';
export const C9_FILES = ['c91-java', 'c92-spring', 'c93-kotlin-backend', 'c94-testes-jvm'];
export async function loadC9() {
  const out = [];
  for (const f of C9_FILES) {
    if (!existsSync(new URL('./' + f + '.mjs', import.meta.url))) continue;
    const m = await import('./' + f + '.mjs');
    out.push({ file: f, W: m.COURSE, cover: m.COVER, topics: m.TOPICS });
  }
  return out;
}
