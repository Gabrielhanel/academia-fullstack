// Verificador de regras de dependência (camadas, módulos, clean/hexagonal) por análise estática dos imports. Heurística didática.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const arquivos = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? arquivos(path.join(dir, d.name)) : d.name.endsWith('.mjs') ? [path.join(dir, d.name)] : []));
const importsDe = (f) => [...fs.readFileSync(f, 'utf8').matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map((m) => path.resolve(path.dirname(f), m[1]));
const rel = (f) => path.relative(aqui, f);

// ---- camadas
const CAMADAS = ['apresentacao', 'negocio', 'dados'];
const camadaDe = (f) => { const r = rel(f); const m = /(apresentacao|negocio|dados)/.exec(r); if (m) return m[1]; if (/controllerRuim/.test(r)) return 'apresentacao'; if (/servicoRuim/.test(r)) return 'negocio'; return null; };
export function checarCamadas(dir) {
  const v = [];
  for (const f of arquivos(dir)) for (const i of importsDe(f)) { const a = camadaDe(f), b = camadaDe(i); if (!a || !b || a === b) continue; const d = CAMADAS.indexOf(b) - CAMADAS.indexOf(a); if (d < 0) v.push(`${rel(f)} → ${rel(i)}: dependência para cima (${a} → ${b})`); else if (d > 1) v.push(`${rel(f)} → ${rel(i)}: pula camada (${a} → ${b})`); }
  return v;
}
// ---- módulos: só pela API pública (index.mjs)
const moduloDe = (f) => { const m = /modulos\/([^/]+)\//.exec(f.split(path.sep).join('/')); if (m) return m[1]; if (/pedidosRuim/.test(f)) return 'pedidos'; return null; };
export function checarModulos(dir) {
  const v = [];
  for (const f of arquivos(dir)) for (const i of importsDe(f)) { const a = moduloDe(f), b = moduloDe(i); if (!a || !b || a === b) continue; if (path.basename(i) !== 'index.mjs' || i.includes(`${path.sep}interno${path.sep}`)) v.push(`${rel(f)} → ${rel(i)}: acessa o interno do módulo ${b}`); }
  return v;
}
// ---- clean/hexagonal
const anelDe = (f) => { const r = rel(f).split(path.sep).join('/'); if (/dominio/.test(r)) return 'dominio'; if (/aplicacao/.test(r)) return 'aplicacao'; if (/adaptadores/.test(r)) return 'adaptadores'; if (/raiz/.test(r)) return 'raiz'; return null; };
const PERMITIDO = { dominio: ['dominio'], aplicacao: ['dominio', 'aplicacao'], adaptadores: ['dominio', 'aplicacao', 'adaptadores'], raiz: ['dominio', 'aplicacao', 'adaptadores', 'raiz'] };
export function checarHexagonal(dir) {
  const v = [];
  for (const f of arquivos(dir)) for (const i of importsDe(f)) { const a = anelDe(f), b = anelDe(i); if (!a || !b) continue; if (!PERMITIDO[a].includes(b)) v.push(`${rel(f)} → ${rel(i)}: ${a} não pode depender de ${b}`); }
  return v;
}
export const contar = (dir) => { const fs_ = arquivos(dir); return { arquivos: fs_.length, linhas: fs_.reduce((a, f) => a + fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).length, 0) }; };

if (process.argv[1].endsWith('dependencias.mjs')) {
  const j = (...p) => path.join(aqui, ...p);
  const rel_ = (nome, v) => { console.log(`${nome}: ${v.length} violação(ões)`); v.forEach((x) => console.log('   -', x)); };
  console.log('== tamanho das variantes (arquivos .mjs; linhas não vazias)');
  for (const d of ['camadas', 'modular', 'hexagonal']) console.log(`  ${d.padEnd(10)}`, JSON.stringify(contar(j(d))));
  console.log('\n== código real');
  rel_('camadas', checarCamadas(j('camadas'))); rel_('modular', checarModulos(j('modular'))); rel_('hexagonal', checarHexagonal(j('hexagonal')));
  console.log('\n== amostras com violações deliberadas');
  rel_('camadas + violacoes/camadas', checarCamadas(j('violacoes', 'camadas')));
  rel_('modular + violacoes/modular', checarModulos(j('violacoes', 'modular')));
  rel_('hexagonal + violacoes/hexagonal', checarHexagonal(j('violacoes', 'hexagonal')));
}
