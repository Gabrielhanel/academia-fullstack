// Registro dos cursos da C10 (produção em lotes). Cada curso é carregado só se o arquivo existir.
import { existsSync } from 'node:fs';
export const C10_FILES = ['c101-fundamentos-mobile', 'c102-react-native', 'c103-kotlin-android', 'c104-swift-ios', 'c105-escolha-mobile', 'c106-dart', 'c107-flutter', 'c108-arquitetura-flutter'];
export async function loadC10() {
  const out = [];
  for (const f of C10_FILES) {
    if (!existsSync(new URL('./' + f + '.mjs', import.meta.url))) continue;
    const m = await import('./' + f + '.mjs');
    out.push({ file: f, W: m.COURSE, cover: m.COVER, topics: m.TOPICS });
  }
  return out;
}
