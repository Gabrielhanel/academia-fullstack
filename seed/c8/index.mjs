// Registro dos cursos da C8 (produção em lotes). Cada curso é carregado só se o arquivo existir.
import { existsSync } from 'node:fs';
export const C8_FILES = ['c81-estilos', 'c82-eda', 'c83-resiliencia', 'c84-brokers', 'c85-msg-resiliencia', 'c86-escalabilidade', 'c87-profiling', 'c88-sd-fundamentos', 'c89-sd-casos'];
export async function loadC8() {
  const out = [];
  for (const f of C8_FILES) {
    if (!existsSync(new URL('./' + f + '.mjs', import.meta.url))) continue;
    const m = await import('./' + f + '.mjs');
    out.push({ file: f, W: m.COURSE, cover: m.COVER, topics: m.TOPICS });
  }
  return out;
}
