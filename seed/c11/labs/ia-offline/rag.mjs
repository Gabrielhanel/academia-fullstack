// Recuperação: chunking, TF-IDF + cosseno, BM25, busca exata e recall@k sobre um corpus sintético em português (sem modelo de embeddings real).
const docs = [
 ['pagamentos', 'O estorno de um pagamento no cartão leva até dez dias úteis para aparecer na fatura. Para estornar, o cliente abre um chamado e informa o número do pedido.'],
 ['entrega', 'O prazo de entrega padrão é de cinco dias úteis. Pedidos com frete expresso chegam em dois dias úteis nas capitais.'],
 ['troca', 'A troca de produtos pode ser solicitada em até trinta dias após o recebimento, desde que a embalagem esteja intacta.'],
 ['conta', 'Para redefinir a senha, use o link esqueci minha senha na tela de login. O link expira em quinze minutos.'],
 ['seguranca', 'Ative a verificação em duas etapas nas configurações da conta para proteger o acesso com um código enviado ao celular.'],
 ['nota', 'A nota fiscal eletrônica é enviada por e-mail após a confirmação do pagamento e também fica disponível no painel do pedido.'],
 ['assinatura', 'O cancelamento da assinatura pode ser feito a qualquer momento no painel; o acesso continua até o fim do período já pago.'],
 ['api', 'A API aceita até cem requisições por minuto por chave. Acima disso responde com o código 429 e o cabeçalho Retry-After.']
];
const qs = [
 ['quanto tempo demora o reembolso no cartão', 'pagamentos'], ['em quantos dias chega o pedido', 'entrega'], ['posso devolver um produto', 'troca'],
 ['esqueci minha senha', 'conta'], ['como ativar autenticação em dois fatores', 'seguranca'], ['onde baixo a nota fiscal', 'nota'],
 ['quero cancelar a assinatura', 'assinatura'], ['qual o limite de requisições por minuto', 'api']
];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ');
const stop = new Set('o a os as de do da dos das um uma em no na para por com que e ou se como quanto qual onde posso quero minha meu ate apos'.split(' '));
const tok = (s) => norm(s).split(/\s+/).filter((t) => t && !stop.has(t)).map((t) => t.replace(/(s|es|ar|mento|cao|coes)$/, ''));
const N = docs.length; const toks = docs.map(([, t]) => tok(t)); const df = new Map(); toks.forEach((ts) => new Set(ts).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
const idf = (t) => Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
const vec = (ts) => { const v = new Map(); ts.forEach((t) => v.set(t, (v.get(t) || 0) + 1)); for (const [t, c] of v) v.set(t, c * idf(t)); return v; };
const cos = (a, b) => { let d = 0, na = 0, nb = 0; for (const [t, x] of a) { na += x * x; if (b.has(t)) d += x * b.get(t); } for (const x of b.values()) nb += x * x; return na && nb ? d / Math.sqrt(na * nb) : 0; };
const dv = toks.map(vec); const avg = toks.reduce((s, t) => s + t.length, 0) / N;
const bm25 = (q, i, k1 = 1.5, b = 0.75) => { const tf = new Map(); toks[i].forEach((t) => tf.set(t, (tf.get(t) || 0) + 1)); return tok(q).reduce((s, t) => s + (tf.has(t) ? idf(t) * tf.get(t) * (k1 + 1) / (tf.get(t) + k1 * (1 - b + b * toks[i].length / avg)) : 0), 0); };
const rank = (f) => qs.map(([q, gold]) => { const sc = docs.map(([id], i) => ({ id, s: f(q, i) })).sort((a, b) => b.s - a.s); return { q, gold, pos: sc.findIndex((x) => x.id === gold) + 1, top: sc[0].id, s0: sc[0].s }; });
const report = (name, res) => console.log(name, 'recall@1', res.filter((r) => r.pos === 1).length + '/' + res.length, 'recall@3', res.filter((r) => r.pos > 0 && r.pos <= 3).length + '/' + res.length, 'MRR', (res.reduce((s, r) => s + 1 / r.pos, 0) / res.length).toFixed(3));
const A = rank((q, i) => cos(vec(tok(q)), dv[i])); const B = rank((q, i) => bm25(q, i));
report('TF-IDF + cosseno', A); report('BM25', B);
for (const r of B) if (r.pos !== 1) console.log('  BM25 errou:', JSON.stringify(r.q), 'esperado', r.gold, 'posição', r.pos);
for (const r of A) if (r.pos !== 1) console.log('  TF-IDF errou:', JSON.stringify(r.q), 'esperado', r.gold, 'posição', r.pos);
// chunking: tamanhos e sobreposição
const texto = docs.map(([, t]) => t).join(' ');
const chunk = (t, size, over) => { const w = t.split(' '); const out = []; for (let i = 0; i < w.length; i += size - over) { out.push(w.slice(i, i + size).join(' ')); if (i + size >= w.length) break; } return out; };
for (const [s, o] of [[20, 0], [20, 5], [40, 10]]) { const c = chunk(texto, s, o); console.log('chunking tamanho', s, 'sobreposição', o, '→', c.length, 'trechos; palavras totais', c.reduce((n, x) => n + x.split(' ').length, 0), 'de', texto.split(' ').length); }
// busca exata: custo linear em N vetores de dimensão d (medição sintética)
for (const n of [1000, 10000, 100000]) { const d = 128; const base = Array.from({ length: n }, () => Float32Array.from({ length: d }, () => Math.random() - 0.5)); const q = Float32Array.from({ length: d }, () => Math.random() - 0.5); const t0 = performance.now(); let best = -2, bi = -1; for (let i = 0; i < n; i++) { let s = 0; const v = base[i]; for (let j = 0; j < d; j++) s += v[j] * q[j]; if (s > best) { best = s; bi = i; } } console.log('busca exata n=' + n, 'd=128:', (performance.now() - t0).toFixed(1), 'ms'); }
