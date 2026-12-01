// C10.2 — React Native e Expo: exercícios, prova e projeto. Medições: Expo SDK 58, RN 0.88.1 (Jest, expo export); sem dispositivo. Desafios "code" em JavaScript.
const R = String.raw;
const P = 'rn-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';
const mc = (id, d, prompt, options, answer, explanation) => ({ id, type: 'mc', difficulty: d, points: 10, prompt, options, answer, explanation });
const tf = (id, d, prompt, answer, explanation) => ({ id, type: 'tf', difficulty: d, points: 10, prompt, answer, explanation });
const open = (id, prompt, model, rubric) => ({ id, type: 'open', difficulty: 3, points: 10, prompt, model, explanation: EXPL, rubric });
const code = (id, prompt, starter, hints, tests, solution, explanation, points = 25) => ({ id, type: 'code', difficulty: 3, points, prompt, lang: 'javascript', starter, hints, tests, solution, explanation });
export const exsets = {
'rn-01': [
  mc('rn-01-e1', 2, 'Quantas vezes a FlatList (padrão) chamou renderItem com 10.000 itens?', ['10.000', '10', '1', '2.000'], 1, 'initialNumToRender=10; o ScrollView renderizou 2.000 de 2.000.'),
  tf('rn-01-e2', 3, 'Em um array de estilos [a, b, c], vence o estilo mais à esquerda.', false, 'Mesclam da esquerda para a direita: o último vence.'),
  code('rn-01-e3', 'Implemente §achatar(estilos)§ (modelo do §StyleSheet.flatten§): recebe um objeto, um array (possivelmente aninhado) de objetos/§null§/§false§ e devolve um único objeto com os estilos mesclados da esquerda para a direita (o último vence). Valores falsy não objeto são ignorados.', 'function achatar(estilos) {\n  // seu código aqui\n}\n', ['Trate arrays recursivamente.', 'Ignore null, undefined e false.'], [{ name: 'laboratório', code: R`assert.equal(JSON.stringify(achatar([{ padding: 8, color: 'red' }, { color: 'blue' }, { margin: 4 }])), '{"padding":8,"color":"blue","margin":4}');` }, { name: 'aninhado e falsy', code: R`assert.equal(JSON.stringify(achatar([[{ a: 1 }, null], false, [{ a: 2 }, [{ b: 3 }]]])), '{"a":2,"b":3}'); assert.equal(JSON.stringify(achatar(null)), '{}'); assert.equal(JSON.stringify(achatar({ x: 1 })), '{"x":1}');` }], R`function achatar(estilos) {
  if (!estilos) return {};
  if (!Array.isArray(estilos)) return { ...estilos };
  return estilos.reduce((acc, e) => ({ ...acc, ...achatar(e) }), {});
}`, 'Mesmo resultado medido: {"padding":8,"color":"blue","margin":4}.'),
  code('rn-01-e4', 'Implemente §rendersDaLista({ total, inicial, rolagens, lote })§: a FlatList renderiza §inicial§ itens (no máximo §total§) e, a cada rolagem, mais §lote§ itens (limitados ao total). Devolva o total de itens renderizados depois das §rolagens§ rolagens.', 'function rendersDaLista({ total, inicial, rolagens, lote }) {\n  // seu código aqui\n}\n', ['Min com o total.', 'Cada rolagem adiciona um lote.'], [{ name: 'casos', code: R`assert.equal(rendersDaLista({ total: 10000, inicial: 10, rolagens: 0, lote: 10 }), 10); assert.equal(rendersDaLista({ total: 10000, inicial: 50, rolagens: 2, lote: 10 }), 70);` }, { name: 'limite', code: R`assert.equal(rendersDaLista({ total: 25, inicial: 10, rolagens: 5, lote: 10 }), 25); assert.equal(rendersDaLista({ total: 5, inicial: 10, rolagens: 0, lote: 10 }), 5);` }], R`function rendersDaLista({ total, inicial, rolagens, lote }) {
  return Math.min(total, inicial + rolagens * lote);
}`, 'Modelo da virtualização medida (10 e 50 itens).', 15),
  open('rn-01-e5', 'Uma tela de feed com 3.000 itens em um ScrollView trava ao abrir. Diagnostique e corrija, e diga como testar.', 'O ScrollView renderiza todos os filhos (no laboratório, 2.000 de 2.000): custo de memória e de renders na abertura. Trocar por FlatList com keyExtractor estável, getItemLayout se as alturas forem fixas, initialNumToRender e windowSize ajustados, itens em React.memo (1 render contra 11) e callbacks estáveis; imagens redimensionadas. Teste: Testing Library contando renderItem (10 de 10.000) e profiler/Perf Monitor em release no dispositivo (não executado).', ['ScrollView renderiza tudo', 'FlatList e chaves', 'memo e callbacks', 'Teste por contagem', 'Medição em dispositivo'])
],
'rn-02': [
  mc('rn-02-e1', 2, 'Qual comando instala dependências em versões compatíveis com o SDK do Expo?', ['npm install', 'npx expo install', 'npx expo start', 'npm audit'], 1, 'Escolhe a versão certa do pacote.'),
  tf('rn-02-e2', 3, 'Variáveis EXPO_PUBLIC_ podem guardar segredos porque ficam só no servidor.', false, 'Entram no bundle: são públicas.'),
  code('rn-02-e3', 'Implemente §compararVersoes(esperado, encontrado)§ para dependências (modelo do expo-doctor): recebe objetos §{ pacote: "x.y.z" }§ e devolve a lista ORDENADA de §{ pacote, esperado, encontrado, tipo }§ onde as versões diferem; §tipo\' é §"major"§, §"minor"§ ou §"patch"§ (o primeiro componente diferente). Pacote ausente em §encontrado§: §tipo "ausente"§ com §encontrado: null§.', 'function compararVersoes(esperado, encontrado) {\n  // seu código aqui\n}\n', ['Compare componente a componente.', 'Ordene por nome do pacote.'], [{ name: 'laboratório', code: R`const r = compararVersoes({ react: '19.3.0', 'react-native': '0.88.1' }, { react: '19.3.1', 'react-native': '0.88.1' });
assert.equal(JSON.stringify(r), '[{"pacote":"react","esperado":"19.3.0","encontrado":"19.3.1","tipo":"patch"}]');` }, { name: 'tipos e ausente', code: R`const r = compararVersoes({ b: '1.2.0', a: '2.0.0', c: '1.0.0' }, { b: '1.3.0', a: '3.0.0' });
assert.equal(JSON.stringify(r.map((x) => [x.pacote, x.tipo])), '[["a","major"],["b","minor"],["c","ausente"]]'); assert.equal(r[2].encontrado, null);` }], R`function compararVersoes(esperado, encontrado) {
  const r = [];
  for (const pacote of Object.keys(esperado).sort()) {
    const e = esperado[pacote]; const f = encontrado[pacote];
    if (f === undefined) { r.push({ pacote, esperado: e, encontrado: null, tipo: 'ausente' }); continue; }
    if (e === f) continue;
    const a = e.split('.').map(Number), b = f.split('.').map(Number);
    const i = a.findIndex((x, k) => x !== b[k]);
    r.push({ pacote, esperado: e, encontrado: f, tipo: ['major', 'minor', 'patch'][i] });
  }
  return r;
}`, 'Reproduz o aviso do expo-doctor: react esperado 19.3.0, encontrado 19.3.1.'),
  open('rn-02-e4', 'Explique o que o expo export mediu no laboratório e como usar essas medidas em um pipeline de qualidade.', 'O expo export gerou o bundle Hermes de Android (591 módulos, 1.491.911 bytes, 14,9 s de bundling e 17,5 s no total) e o de iOS (593 módulos, 1.486.947 bytes). No pipeline: rodar expo-doctor, testes e export; registrar o tamanho do bundle por versão e falhar acima de um orçamento acordado; investigar crescimento com expo-atlas/source-map-explorer; lembrar que tamanho do APK/IPA exige build nativo e não foi medido.', ['Dados medidos', 'Orçamento no CI', 'Investigação do crescimento', 'doctor e testes', 'Limite do que foi medido'])
],
'rn-03': [
  mc('rn-03-e1', 2, 'O que passar como parâmetro de rota?', ['Objetos grandes e funções', 'Dados pequenos e serializáveis, como ids', 'O estado inteiro do app', 'Nada'], 1, 'Busque o objeto na tela destino.'),
  tf('rn-03-e2', 3, 'Medido: depois de goBack, a pilha tinha 1 rota.', true, 'Home permaneceu.'),
  code('rn-03-e3', 'Implemente §rotaDoArquivo(caminho)§ (modelo do Expo Router): converte §"app/index.js"§ → §"/"§; §"app/produto/[id].js"§ → §"/produto/:id"§; §"app/(tabs)/home.js"§ → §"/home"§ (grupos entre parênteses somem); §"app/produto/index.js"§ → §"/produto"§; §"app/[...resto].js"§ → §"/*resto"§. Arquivos que começam com §_§ (como §_layout.js§) devolvem §null§. Caminho fora de §app/§ lança §Error(\'fora de app/\')§.', 'function rotaDoArquivo(caminho) {\n  // seu código aqui\n}\n', ['Remova app/ e a extensão.', 'Trate [x], [...x], (grupo) e index.'], [{ name: 'rotas', code: R`assert.equal(rotaDoArquivo('app/index.js'), '/'); assert.equal(rotaDoArquivo('app/produto/[id].js'), '/produto/:id'); assert.equal(rotaDoArquivo('app/(tabs)/home.js'), '/home');
assert.equal(rotaDoArquivo('app/produto/index.js'), '/produto'); assert.equal(rotaDoArquivo('app/[...resto].js'), '/*resto');` }, { name: 'layout e erro', code: R`assert.equal(rotaDoArquivo('app/_layout.js'), null); assert.equal(rotaDoArquivo('app/(tabs)/_layout.js'), null); assert.throws(() => rotaDoArquivo('src/x.js'), 'fora de app/');` }], R`function rotaDoArquivo(caminho) {
  if (!caminho.startsWith('app/')) throw new Error('fora de app/');
  const partes = caminho.slice(4).replace(/\.(js|jsx|ts|tsx)$/, '').split('/');
  if (partes[partes.length - 1].startsWith('_')) return null;
  const seg = partes.filter((p) => !/^\(.*\)$/.test(p)).filter((p, i, a) => !(p === 'index' && i === a.length - 1))
    .map((p) => (p.startsWith('[...') ? '*' + p.slice(4, -1) : p.startsWith('[') ? ':' + p.slice(1, -1) : p));
  return '/' + seg.join('/');
}`, 'Rotas por arquivos: o caminho no disco define a URL.'),
  open('rn-03-e4', 'Projete a navegação de um app com login, abas (início, pedidos, perfil) e detalhe de pedido aberto por notificação.', 'Expo Router: grupos (auth) e (app) com layout de abas; /pedido/[id] para o detalhe; redirect condicional pelo estado de autenticação; parâmetro apenas o id, buscando o objeto na tela; validar o id do deep link/notificação e aceitar só rotas internas; useFocusEffect para recarregar; botão voltar e beforeRemove; testes de navegação com a Testing Library (pilha, parâmetros, goBack); autorização no servidor.', ['Grupos e layouts', 'Parâmetro só com id', 'Validação de deep link', 'Proteção e servidor', 'Testes de navegação'])
],
'rn-04': [
  mc('rn-04-e1', 2, 'Por que o consumidor de a re-renderizou 11 vezes quando só b mudava?', ['Bug do React', 'O Context notifica todos os consumidores quando o valor muda', 'useReducer renderiza sempre', 'Falta de memo'], 1, 'Divida Contexts ou use seletores.'),
  tf('rn-04-e2', 3, 'Estado de servidor (cache de dados da API) deve ser copiado para uma store global para ser exibido.', false, 'Duplica a verdade; use uma biblioteca de estado de servidor.'),
  code('rn-04-e3', 'Implemente §criarStore(inicial)§ com seletores: devolve §{ obter(), definir(parcial), assinar(seletor, ouvinte) }§. §definir§ mescla um objeto parcial (imutável: nova referência). §assinar§ registra um §ouvinte(valor)§ que só é chamado quando o valor §seletor(estado)§ MUDA (comparação §!==§); devolve uma função de cancelamento.', 'function criarStore(inicial) {\n  // seu código aqui\n}\n', ['Guarde o último valor selecionado por assinatura.', 'Chame o ouvinte só se mudou.'], [{ name: 'seletores', code: R`const s = criarStore({ a: 0, b: 0 }); const ca = []; const cb = [];
s.assinar((e) => e.a, (v) => ca.push(v)); s.assinar((e) => e.b, (v) => cb.push(v));
for (let i = 0; i < 10; i++) s.definir({ b: s.obter().b + 1 }); s.definir({ a: 1 });
assert.equal(ca.length, 1); assert.equal(cb.length, 10); assert.equal(s.obter().a, 1);` }, { name: 'cancelar e imutável', code: R`const s = criarStore({ a: 0 }); const antes = s.obter(); const v = []; const cancelar = s.assinar((e) => e.a, (x) => v.push(x));
s.definir({ a: 1 }); cancelar(); s.definir({ a: 2 }); assert.equal(JSON.stringify(v), '[1]'); assert.ok(s.obter() !== antes); assert.equal(antes.a, 0);` }], R`function criarStore(inicial) {
  let estado = inicial; const assinaturas = new Set();
  return {
    obter: () => estado,
    definir(parcial) { estado = { ...estado, ...parcial }; for (const a of assinaturas) { const v = a.seletor(estado); if (v !== a.ultimo) { a.ultimo = v; a.ouvinte(v); } } },
    assinar(seletor, ouvinte) { const a = { seletor, ouvinte, ultimo: seletor(estado) }; assinaturas.add(a); return () => assinaturas.delete(a); }
  };
}`, 'Modelo do que Zustand/Redux fazem com seletores: o consumidor de a não é notificado por mudanças de b (1 contra 11).'),
  open('rn-04-e4', 'Defina a estratégia de estado de um app de pedidos (usuário, carrinho, filtros de tela, lista vinda da API) e justifique cada escolha.', 'Filtros de tela: useState/useReducer locais; usuário e tema: Context (pouca mudança); carrinho: store com seletores (Zustand/Redux) persistida e versionada; lista da API: TanStack Query (cache, revalidação, tentativas), sem copiar para a store; reducers puros testados sem UI; seletores ou Contexts divididos para evitar os 11 re-renders; dados derivados calculados, não duplicados.', ['Estado local x global', 'Estado de servidor separado', 'Seletores/divisão de Context', 'Reducers puros e testes', 'Persistência versionada'])
],
'rn-05': [
  mc('rn-05-e1', 2, 'O fetch rejeita a Promise em uma resposta 404?', ['Sim', 'Não: devolve a Response; verifique r.ok', 'Só em 500', 'Depende do navegador'], 1, 'Rejeita só em falha de rede ou abort.'),
  tf('rn-05-e2', 3, 'Retentar 404 com backoff é uma boa prática.', false, '4xx não se retentam; 5xx e timeout sim.'),
  code('rn-05-e3', 'Implemente §classificar(resposta)§: recebe §{ tipo: "ok"|"http"|"rede"|"abort"|"json", status? }§ e devolve §{ acao, retentar }§: §ok§ → §"usar"§/false; §http§ 5xx (500–599) ou 408/429 → §"esperar"§/true; §http§ 4xx → §"erro-do-cliente"§/false; §rede§ → §"offline"§/true; §abort§ → §"timeout"§/true; §json§ → §"formato"§/false. Tipo desconhecido lança §Error(\'tipo inválido: x\')§.', 'function classificar(resposta) {\n  // seu código aqui\n}\n', ['Trate o http por faixas de status.', 'Mapeie os demais tipos diretamente.'], [{ name: 'http', code: R`assert.equal(JSON.stringify(classificar({ tipo: 'http', status: 503 })), '{"acao":"esperar","retentar":true}'); assert.equal(JSON.stringify(classificar({ tipo: 'http', status: 404 })), '{"acao":"erro-do-cliente","retentar":false}'); assert.equal(classificar({ tipo: 'http', status: 429 }).retentar, true);` }, { name: 'demais e erro', code: R`assert.equal(JSON.stringify(classificar({ tipo: 'abort' })), '{"acao":"timeout","retentar":true}'); assert.equal(classificar({ tipo: 'json' }).retentar, false); assert.equal(classificar({ tipo: 'ok' }).acao, 'usar'); assert.equal(classificar({ tipo: 'rede' }).acao, 'offline');
assert.throws(() => classificar({ tipo: 'x' }), 'tipo inválido: x');` }], R`function classificar(r) {
  switch (r.tipo) {
    case 'ok': return { acao: 'usar', retentar: false };
    case 'http': if ((r.status >= 500 && r.status <= 599) || r.status === 408 || r.status === 429) return { acao: 'esperar', retentar: true }; return { acao: 'erro-do-cliente', retentar: false };
    case 'rede': return { acao: 'offline', retentar: true };
    case 'abort': return { acao: 'timeout', retentar: true };
    case 'json': return { acao: 'formato', retentar: false };
    default: throw new Error('tipo inválido: ' + r.tipo);
  }
}`, 'Resume a política medida: 503 retentado, 404 não.'),
  code('rn-05-e4', 'Implemente §comRetentativa(respostas, max)§ (síncrono, modelo): §respostas\' é a lista de status (ou §"abort"§) das chamadas consecutivas (repete o último se acabar). Devolva §{ ok, chamadas }§: sucesso no primeiro §200§; retente §"abort"§ e 5xx até §max§; qualquer outro status para (ok false).', 'function comRetentativa(respostas, max) {\n  // seu código aqui\n}\n', ['Itere até max.', 'Defina o que é retentável.'], [{ name: 'laboratório', code: R`assert.equal(JSON.stringify(comRetentativa([503, 503, 200], 3)), '{"ok":true,"chamadas":3}'); assert.equal(JSON.stringify(comRetentativa([404], 3)), '{"ok":false,"chamadas":1}');` }, { name: 'esgotar', code: R`assert.equal(JSON.stringify(comRetentativa(['abort', 500], 3)), '{"ok":false,"chamadas":3}'); assert.equal(JSON.stringify(comRetentativa([200], 3)), '{"ok":true,"chamadas":1}');` }], R`function comRetentativa(respostas, max) {
  for (let i = 1; i <= max; i++) {
    const s = respostas[Math.min(i - 1, respostas.length - 1)];
    if (s === 200) return { ok: true, chamadas: i };
    const retentavel = s === 'abort' || (typeof s === 'number' && s >= 500 && s <= 599);
    if (!retentavel) return { ok: false, chamadas: i };
  }
  return { ok: false, chamadas: max };
}`, 'Mesmo resultado medido: 3 chamadas para 503, 503, 200.', 15),
  open('rn-05-e5', 'Desenhe o acesso à API de um app de pedidos (cliente, prazos, tokens, erros, cache) e como testá-lo sem dispositivo.', 'Cliente central (URL base, cabeçalho de token, prazo por AbortController, mapeamento r.ok/status/JSON inválido em resultados tipados, retentativa para 5xx/timeout com backoff e idempotência); hooks com TanStack Query (cache, revalidação); validação por schemas; renovação de token em 401 uma vez; offline-first quando fizer sentido. Testes: servidor HTTP local (undici/Node), cenários 200, 404, JSON inválido, timeout e 503→200, e mocks nos componentes; JSON grande fora do caminho de renderização.', ['Cliente com prazo e erros tipados', 'Retentativa e idempotência', 'Cache de servidor e schemas', 'Token e 401', 'Testes com servidor local'])
],
'rn-06': [
  mc('rn-06-e1', 2, 'Onde guardar um token de acesso?', ['AsyncStorage', 'SecureStore (Keychain/Keystore)', 'Variável EXPO_PUBLIC_', 'Em uma constante no código'], 1, 'AsyncStorage não é criptografado.'),
  tf('rn-06-e2', 3, 'Medido: getItem de um número serializado devolve number.', false, 'Devolve string; é preciso fazer JSON.parse.'),
  code('rn-06-e3', 'Implemente §migrarArmazenamento(dados, alvo, migracoes)§: §dados\' é um objeto chave→string simulando o AsyncStorage (inclui §v\' como string). Aplique, em ordem, as migrações da versão atual+1 até §alvo§: cada §migracoes[n](dados)\' recebe e DEVOLVE um novo objeto (imutável); ao fim, §v\' vira §String(alvo)§. Devolva §{ dados, aplicadas }§ (lista dos números aplicados). Migração ausente lança §Error(\'migração ausente: n\')§. Sem §v§ comece em 0.', 'function migrarArmazenamento(dados, alvo, migracoes) {\n  // seu código aqui\n}\n', ['Leia v como número.', 'Atualize v ao final de cada migração.'], [{ name: 'laboratório', code: R`const m = { 2: (d) => ({ ...d, usuario: JSON.stringify({ ...JSON.parse(d.usuario), tema: 'claro' }) }) };
const r = migrarArmazenamento({ v: '1', usuario: '{"nome":"Ana"}' }, 2, m);
assert.equal(r.dados.usuario, '{"nome":"Ana","tema":"claro"}'); assert.equal(r.dados.v, '2'); assert.equal(JSON.stringify(r.aplicadas), '[2]');` }, { name: 'erros e vazio', code: R`assert.throws(() => migrarArmazenamento({ v: '1' }, 3, { 3: (d) => d }), 'migração ausente: 2');
const r = migrarArmazenamento({ v: '2' }, 2, {}); assert.equal(JSON.stringify(r.aplicadas), '[]'); assert.equal(migrarArmazenamento({}, 1, { 1: (d) => ({ ...d, a: '1' }) }).dados.v, '1');` }], R`function migrarArmazenamento(dados, alvo, migracoes) {
  let atual = { ...dados }; let v = Number(atual.v || 0); const aplicadas = [];
  while (v < alvo) {
    v++;
    if (!migracoes[v]) throw new Error('migração ausente: ' + v);
    atual = { ...migracoes[v](atual), v: String(v) }; aplicadas.push(v);
  }
  return { dados: atual, aplicadas };
}`, 'Reproduz a migração 1→2 do laboratório.'),
  open('rn-06-e4', 'Escolha o armazenamento para: tema, token de acesso, lista de 5.000 pedidos consultáveis e fotos. Justifique e descreva migração.', 'Tema: AsyncStorage/MMKV (pequeno, não sensível); token: SecureStore (Keychain/Keystore); pedidos: SQLite com índices, transações e consultas parametrizadas, com migrações por versão (user_version); fotos: arquivos com o caminho no banco; versionar e migrar formatos, tratar JSON corrompido, testes com mocks e migração de cada versão anterior.', ['Armazenamento por dado', 'Segredos no seguro', 'SQLite com transações e parâmetros', 'Migrações testadas', 'Arquivos e caminhos'])
],
'rn-07': [
  mc('rn-07-e1', 2, 'O que o app deve fazer com a rota recebida em um payload de push?', ['Navegar para qualquer URL', 'Validar e aceitar só rotas internas', 'Ignorar sempre', 'Executar como código'], 1, 'O payload é entrada externa.'),
  tf('rn-07-e2', 3, 'O simulador iOS recebe push remoto como um dispositivo físico.', false, 'Exige dispositivo físico.'),
  code('rn-07-e3', 'Implemente §processarPush(mensagens, rotasPermitidas)§: §mensagens\' é uma lista de §{ id, rota }§. Descarte duplicatas por §id§ (mantém a primeira) e devolva §{ processadas, rotas, rejeitadas }§: §processadas§ = quantas únicas; §rotas§ = rotas aceitas (iniciam com §/§ e cujo primeiro segmento está em §rotasPermitidas§); §rejeitadas§ = ids únicos com rota inválida ou ausente.', 'function processarPush(mensagens, rotasPermitidas) {\n  // seu código aqui\n}\n', ['Use um Set de ids vistos.', 'O primeiro segmento é o que vem logo após a /.'], [{ name: 'laboratório', code: R`const m = [{ id: 'm1', rota: '/pedido/42' }, { id: 'm2', rota: 'https://malicioso.exemplo' }, { id: 'm1', rota: '/pedido/42' }, { id: 'm1', rota: '/pedido/42' }];
assert.equal(JSON.stringify(processarPush(m, ['pedido', 'perfil'])), '{"processadas":2,"rotas":["/pedido/42"],"rejeitadas":["m2"]}');` }, { name: 'sem rota e não permitida', code: R`assert.equal(JSON.stringify(processarPush([{ id: 'a' }, { id: 'b', rota: '/admin/x' }], ['pedido'])), '{"processadas":2,"rotas":[],"rejeitadas":["a","b"]}');` }], R`function processarPush(mensagens, rotasPermitidas) {
  const vistos = new Set(); const rotas = []; const rejeitadas = [];
  for (const m of mensagens) {
    if (vistos.has(m.id)) continue; vistos.add(m.id);
    const ok = typeof m.rota === 'string' && m.rota.startsWith('/') && rotasPermitidas.includes(m.rota.split('/')[1]);
    if (ok) rotas.push(m.rota); else rejeitadas.push(m.id);
  }
  return { processadas: vistos.size, rotas, rejeitadas };
}`, 'Deduplicação (4 entregas → 2) e rotas internas.'),
  open('rn-07-e4', 'Descreva a implementação de notificações de pedido (permissão, token, canal, tratamento do toque) com segurança.', 'Pedir a permissão no contexto (POST_NOTIFICATIONS e iOS), criar o canal Android antes do token, registrar o token no servidor e tratar renovações; handler em primeiro plano; listener de resposta navega por rota validada e permitida; deduplicar por id; sem dados sensíveis no corpo (buscar autenticado); credenciais FCM/APNs só no servidor; testes da função de payload/roteamento sem dispositivo; entrega só em dispositivo físico (não executado).', ['Permissão, canal e token', 'Handler e listener', 'Validação de rota e deduplicação', 'Dados sensíveis e credenciais', 'Testes possíveis sem dispositivo'])
],
'rn-08': [
  mc('rn-08-e1', 2, 'Qual o fluxo OAuth recomendado para apps móveis?', ['Implícito', 'Authorization Code com PKCE no navegador do sistema', 'Senha direta em WebView', 'Basic auth'], 1, 'PKCE protege clientes públicos.'),
  tf('rn-08-e2', 3, 'O cliente pode confiar no payload de um JWT decodificado para decidir autorizações.', false, 'Só o servidor verifica a assinatura e autoriza.'),
  code('rn-08-e3', 'Implemente §decisaoDeToken(token, agora, margem)§: §token\' é §{ exp }§ (segundos) ou §null§. Devolva §"login"§ se não há token ou ele já expirou (§exp <= agora§); §"renovar"§ se vai expirar dentro da margem (§exp - margem <= agora§); senão §"usar"§.', 'function decisaoDeToken(token, agora, margem) {\n  // seu código aqui\n}\n', ['Verifique primeiro a expiração real.', 'Depois a margem.'], [{ name: 'laboratório', code: R`const t = { exp: 1000 + 60 };
assert.equal(decisaoDeToken(t, 1000, 30), 'usar'); assert.equal(decisaoDeToken(t, 1040, 30), 'renovar'); assert.equal(decisaoDeToken(t, 1060, 30), 'login');` }, { name: 'sem token', code: R`assert.equal(decisaoDeToken(null, 1, 30), 'login'); assert.equal(decisaoDeToken({ exp: 100 }, 99, 0), 'usar');` }], R`function decisaoDeToken(token, agora, margem) {
  if (!token || token.exp <= agora) return 'login';
  if (token.exp - margem <= agora) return 'renovar';
  return 'usar';
}`, 'A margem de 30 s tornou o token "expirado" aos 40 s no laboratório.', 20),
  code('rn-08-e4', 'Implemente §renovadorUnico(renovar)§: devolve uma função §obter()§ que chama §renovar()§ (que devolve uma Promise) NO MÁXIMO uma vez enquanto uma renovação estiver em andamento: chamadas simultâneas recebem a MESMA Promise; depois que ela termina, uma nova chamada dispara outra renovação. Também conte as renovações em §obter.chamadas§ (propriedade numérica).', 'function renovadorUnico(renovar) {\n  // seu código aqui\n}\n', ['Guarde a promessa em andamento.', 'Limpe-a ao terminar (finally).'], [{ name: 'simultâneas', code: R`let n = 0; const r = renovadorUnico(() => new Promise((res) => setTimeout(() => res('tok' + (++n)), 10)));
const [a, b, c] = await Promise.all([r(), r(), r()]);
assert.equal(a, 'tok1'); assert.equal(b, 'tok1'); assert.equal(c, 'tok1'); assert.equal(r.chamadas, 1);
assert.equal(await r(), 'tok2'); assert.equal(r.chamadas, 2);` }, { name: 'falha libera', code: R`let falhar = true; const r = renovadorUnico(() => (falhar ? Promise.reject(new Error('x')) : Promise.resolve('ok')));
await assert.rejects ? null : null;
let erro = null; try { await r(); } catch (e) { erro = e.message; } assert.equal(erro, 'x'); falhar = false; assert.equal(await r(), 'ok'); assert.equal(r.chamadas, 2);` }], R`function renovadorUnico(renovar) {
  let andamento = null;
  const obter = () => {
    if (!andamento) { obter.chamadas++; andamento = Promise.resolve().then(renovar).finally(() => { andamento = null; }); }
    return andamento;
  };
  obter.chamadas = 0;
  return obter;
}`, 'Evita vários refreshes simultâneos em 401.', 20),
  open('rn-08-e5', 'Projete o login de um app Expo com OAuth (PKCE), renovação e logout, listando os cuidados de segurança.', 'Authorization Code + PKCE com expo-auth-session no navegador do sistema (nunca WebView), state e nonce, redirect URI registrada; tokens em SecureStore; renovação proativa com margem ou reativa em 401 com uma única renovação concorrente; refresh rotativo; logout limpa tokens, caches e escopo de sessão e revoga o refresh; servidor verifica assinatura e autoriza cada requisição; Sign in with Apple se houver login social; testes da lógica de token com relógio injetado; fluxo real em dispositivo (não executado).', ['PKCE no navegador do sistema', 'Tokens seguros e renovação única', 'Logout completo', 'Servidor verifica', 'Testes de lógica'])
],
'rn-09': [
  mc('rn-09-e1', 2, 'O que o JSI permite?', ['Estilizar com CSS', 'O JS chamar código nativo diretamente, sem a ponte serializada', 'Compilar para web', 'Gerar APKs'], 1, 'Base da nova arquitetura.'),
  tf('rn-09-e2', 3, 'Um config plugin altera a configuração nativa durante o prebuild, evitando editar android/ios.', true, 'Ex.: plugin do expo-sqlite adicionado ao app.json.'),
  code('rn-09-e3', 'Implemente §escolherCaminhoNativo(necessidade)§: §necessidade\' é §{ temBiblioteca, mantida, suportaNovaArquitetura, precisaViewNativa, precisaDesempenhoExtremo }§. Devolva §"usar-biblioteca"§ se há biblioteca mantida e compatível; senão §"expo-modules"§ se não precisar de desempenho extremo; senão §"turbomodule"§. Se a biblioteca existe mas não é mantida ou não suporta a nova arquitetura, avalie o mesmo critério (não use).', 'function escolherCaminhoNativo(necessidade) {\n  // seu código aqui\n}\n', ['Primeiro a biblioteca viável.', 'Depois o critério de desempenho.'], [{ name: 'casos', code: R`assert.equal(escolherCaminhoNativo({ temBiblioteca: true, mantida: true, suportaNovaArquitetura: true, precisaDesempenhoExtremo: false }), 'usar-biblioteca');
assert.equal(escolherCaminhoNativo({ temBiblioteca: false, precisaDesempenhoExtremo: false }), 'expo-modules'); assert.equal(escolherCaminhoNativo({ temBiblioteca: true, mantida: false, suportaNovaArquitetura: true, precisaDesempenhoExtremo: true }), 'turbomodule');` }, { name: 'sem suporte', code: R`assert.equal(escolherCaminhoNativo({ temBiblioteca: true, mantida: true, suportaNovaArquitetura: false, precisaDesempenhoExtremo: false }), 'expo-modules');` }], R`function escolherCaminhoNativo(n) {
  if (n.temBiblioteca && n.mantida && n.suportaNovaArquitetura) return 'usar-biblioteca';
  return n.precisaDesempenhoExtremo ? 'turbomodule' : 'expo-modules';
}`, 'Ordem de preferência: biblioteca, Expo Modules e só então TurboModule.', 15),
  open('rn-09-e4', 'Seu app precisa de um SDK nativo proprietário de leitura de cartões (Kotlin e Swift). Descreva as opções, a integração e os testes.', 'Primeiro procurar biblioteca mantida; senão Expo Modules API com módulo em Kotlin e Swift expondo funções e eventos, config plugin para permissões/entitlements e development build; TurboModule com Codegen se precisar de chamadas síncronas/desempenho. Tipos serializáveis, erros mapeados, trabalho em threads nativas, mocks do módulo nos testes de JS (jest.mock), JUnit/XCTest para a lógica nativa, testes em dispositivo; compatibilidade com a nova arquitetura e atualizações de SDK com expo-doctor.', ['Ordem de preferência', 'Expo Modules e config plugin', 'Threads e erros', 'Testes JS e nativos', 'Compatibilidade e atualização'])
],
'rn-10': [
  mc('rn-10-e1', 2, 'Onde medir o desempenho de um app RN?', ['Em modo de desenvolvimento', 'Em build de release em dispositivo modesto', 'No Jest', 'No navegador'], 1, 'O dev é muito mais lento; o Jest conta renders, não fluidez.'),
  tf('rn-10-e2', 3, 'Animações com o driver nativo / Reanimated continuam fluidas mesmo com a thread de JS ocupada.', true, 'Rodam na thread de UI.'),
  code('rn-10-e3', 'Implemente §orcamentoDeQuadro(hz)§ e §quadrosPerdidos(duracoesMs, hz)§: o orçamento é §1000/hz§ ms (arredondado a 1 casa); §quadrosPerdidos§ conta quantas durações excedem o orçamento (cada uma conta 1 quadro perdido por orçamento inteiro excedido: §floor(duracao/orcamento)§ — duração dentro do orçamento conta 0).', 'function orcamentoDeQuadro(hz) {\n  // seu código aqui\n}\nfunction quadrosPerdidos(duracoesMs, hz) {\n  // seu código aqui\n}\n', ['Use o orçamento sem arredondar para contar.', 'floor(duracao / orcamento).'], [{ name: 'orçamento', code: R`assert.equal(orcamentoDeQuadro(60), 16.7); assert.equal(orcamentoDeQuadro(120), 8.3);` }, { name: 'perdidos', code: R`assert.equal(quadrosPerdidos([10, 20, 40, 5], 60), 3); assert.equal(quadrosPerdidos([8, 8], 60), 0); assert.equal(quadrosPerdidos([], 120), 0);` }], R`function orcamentoDeQuadro(hz) { return Math.round(10000 / hz) / 10; }
function quadrosPerdidos(duracoesMs, hz) {
  const o = 1000 / hz;
  return duracoesMs.reduce((s, d) => s + Math.floor(d / o), 0);
}`, 'Mesmo orçamento de ≈ 16 ms do Flutter.'),
  code('rn-10-e4', 'Implemente §memoizarRaso(fn)§ (modelo do React.memo): devolve uma função que chama §fn(props)§ só quando alguma propriedade (comparação rasa por §Object.is§, mesmas chaves) mudou em relação à última chamada; caso contrário devolve o resultado anterior. Exponha §memoizada.chamadas§ (quantas vezes §fn§ rodou).', 'function memoizarRaso(fn) {\n  // seu código aqui\n}\n', ['Guarde as últimas props e o último resultado.', 'Compare as chaves e os valores.'], [{ name: 'laboratório', code: R`const f = memoizarRaso((p) => 'v' + p.v); for (let i = 0; i < 11; i++) f({ v: 'x' }); assert.equal(f.chamadas, 1); f({ v: 'y' }); assert.equal(f.chamadas, 2); assert.equal(f({ v: 'y' }), 'vy');` }, { name: 'chaves diferentes e referência', code: R`const f = memoizarRaso((p) => Object.keys(p).length); f({ a: 1 }); f({ a: 1, b: 2 }); assert.equal(f.chamadas, 2);
const o = {}; const g = memoizarRaso(() => 1); g({ o }); g({ o }); assert.equal(g.chamadas, 1); g({ o: {} }); assert.equal(g.chamadas, 2);` }], R`function memoizarRaso(fn) {
  let ultimas = null; let resultado;
  const m = (props) => {
    const igual = ultimas && Object.keys(props).length === Object.keys(ultimas).length && Object.keys(props).every((k) => Object.is(props[k], ultimas[k]));
    if (!igual) { resultado = fn(props); ultimas = props; m.chamadas++; }
    return resultado;
  };
  m.chamadas = 0;
  return m;
}`, '1 render contra 11 com props iguais; um objeto/função novo quebra o memo.', 20),
  open('rn-10-e5', 'Um app RN tem rolagem engasgando e partida lenta. Descreva o diagnóstico e as correções, com as medições possíveis sem dispositivo.', 'Reproduzir em release em aparelho modesto; Perf Monitor e Hermes/React Profiler para ver se é a thread de JS ou a de UI. Correções: FlatList com chaves e getItemLayout (10 itens renderizados de 10.000), memo e seletores (1 contra 11 renders), animações com Reanimated/driver nativo, JSON grande paginado/fora da thread de JS (5 MB: 41–43 ms no V8), imagens redimensionadas; partida: bundle Hermes (1,49 MB), lazy loading de telas, evitar imports pesados. Sem dispositivo: contar renders em Jest, medir o bundle; FPS e partida exigem dispositivo.', ['Release e profilers', 'Listas e renders', 'Animações na thread de UI', 'Bundle e partida', 'O que é mensurável sem dispositivo'])
],
'rn-11': [
  mc('rn-11-e1', 2, 'Qual perfil do eas.json é usado para as lojas?', ['development', 'preview', 'production', 'internal'], 2, 'Com autoIncrement do número de build.'),
  tf('rn-11-e2', 3, 'O laboratório executou eas build e eas submit.', false, 'Não havia conta nem credenciais; só a configuração local e o bundle JS foram verificados.'),
  code('rn-11-e3', 'Implemente §proximoBuild(atual, tipo)§ para versões §"X.Y.Z+B"§: §tipo\' é §"major"§, §"minor"§, §"patch"§ ou §"build"§. §major§ → X+1.0.0+B+1; §minor§ → X.Y+1.0+B+1; §patch§ → X.Y.Z+1+B+1; §build§ mantém o nome e faz B+1. O número de build SEMPRE cresce. Formato inválido lança §Error(\'versão inválida: texto\')§.', 'function proximoBuild(atual, tipo) {\n  // seu código aqui\n}\n', ['Use uma expressão regular para separar.', 'Incremente o build em todos os casos.'], [{ name: 'incrementos', code: R`assert.equal(proximoBuild('1.2.3+45', 'patch'), '1.2.4+46'); assert.equal(proximoBuild('1.2.3+45', 'minor'), '1.3.0+46'); assert.equal(proximoBuild('1.2.3+45', 'major'), '2.0.0+46'); assert.equal(proximoBuild('1.2.3+45', 'build'), '1.2.3+46');` }, { name: 'inválida', code: R`assert.throws(() => proximoBuild('1.2+3', 'patch'), 'versão inválida: 1.2+3'); assert.throws(() => proximoBuild('abc', 'build'), 'versão inválida: abc');` }], R`function proximoBuild(atual, tipo) {
  const m = /^(\d+)\.(\d+)\.(\d+)\+(\d+)$/.exec(atual);
  if (!m) throw new Error('versão inválida: ' + atual);
  let [, x, y, z, b] = m.map(Number); b++;
  if (tipo === 'major') { x++; y = 0; z = 0; } else if (tipo === 'minor') { y++; z = 0; } else if (tipo === 'patch') { z++; }
  return x + '.' + y + '.' + z + '+' + b;
}`, 'Modelo do autoIncrement: o build nunca repete.'),
  open('rn-11-e4', 'Monte o plano de publicação nas duas lojas de um app Expo (perfis, credenciais, versões, políticas, etapas).', 'eas.json com development (dev client), preview (APK/IPA internos) e production (autoIncrement); identificadores permanentes; credenciais gerenciadas com backup (keystore de upload e Play App Signing; certificado/perfil e chave de API da Apple); conferir a assinatura final; Data safety/privacy labels coerentes; Sign in with Apple se houver login social; trilhas internas e TestFlight, liberação em etapas, source maps no monitor de erros; segredos no EAS e não em EXPO_PUBLIC_. O laboratório validou só a configuração e o bundle.', ['Perfis e versionamento', 'Credenciais e assinatura', 'Políticas e privacidade', 'Testes e etapas', 'Segredos'])
],
'rn-12': [
  mc('rn-12-e1', 2, 'O que decide se um update OTA pode ser entregue a um binário?', ['A data', 'O runtimeVersion (compatibilidade com o código nativo) e o canal', 'O tamanho', 'A loja'], 1, 'Fingerprint calcula essa compatibilidade.'),
  tf('rn-12-e2', 3, 'Uma nova permissão nativa pode ser entregue por OTA.', false, 'Mudanças nativas exigem novo build e as lojas.'),
  code('rn-12-e3', 'Implemente §escolherUpdate(updates, binario)§: §updates\' é uma lista de §{ id, canal, runtimeVersion, criadoEm }§ e §binario\' §{ canal, runtimeVersion }§. Devolva o §id\' do update mais recente (maior §criadoEm§) com o MESMO canal e runtimeVersion, ou §null§ se não houver.', 'function escolherUpdate(updates, binario) {\n  // seu código aqui\n}\n', ['Filtre por canal e runtimeVersion.', 'Pegue o de maior criadoEm.'], [{ name: 'compatíveis', code: R`const u = [{ id: 'a', canal: 'production', runtimeVersion: '1', criadoEm: 10 }, { id: 'b', canal: 'production', runtimeVersion: '1', criadoEm: 20 }, { id: 'c', canal: 'staging', runtimeVersion: '1', criadoEm: 30 }, { id: 'd', canal: 'production', runtimeVersion: '2', criadoEm: 40 }];
assert.equal(escolherUpdate(u, { canal: 'production', runtimeVersion: '1' }), 'b'); assert.equal(escolherUpdate(u, { canal: 'production', runtimeVersion: '2' }), 'd');` }, { name: 'nenhum', code: R`assert.equal(escolherUpdate([], { canal: 'production', runtimeVersion: '1' }), null); assert.equal(escolherUpdate([{ id: 'x', canal: 'staging', runtimeVersion: '1', criadoEm: 1 }], { canal: 'production', runtimeVersion: '1' }), null);` }], R`function escolherUpdate(updates, binario) {
  const ok = updates.filter((u) => u.canal === binario.canal && u.runtimeVersion === binario.runtimeVersion);
  if (!ok.length) return null;
  return ok.reduce((a, b) => (b.criadoEm > a.criadoEm ? b : a)).id;
}`, 'O que o servidor de updates faz ao receber a consulta do app.', 20),
  code('rn-12-e4', 'Implemente §ordemDoPipeline(passos)§: §passos\' é {nome: {needs: [nomes]}}. Devolva a ordem de execução (dependências antes; entre prontos, a ordem de declaração). Dependência inexistente lança §Error(\'passo inexistente: x\')§ e ciclo lança §Error(\'ciclo no pipeline\')§.', 'function ordemDoPipeline(passos) {\n  // seu código aqui\n}\n', ['Valide as dependências.', 'Escolha sempre o primeiro passo cujos needs já terminaram.'], [{ name: 'pipeline', code: R`const p = { instalar: { needs: [] }, doctor: { needs: ['instalar'] }, testes: { needs: ['instalar'] }, export: { needs: ['doctor', 'testes'] }, update: { needs: ['export'] } };
assert.equal(JSON.stringify(ordemDoPipeline(p)), '["instalar","doctor","testes","export","update"]');` }, { name: 'erros', code: R`assert.throws(() => ordemDoPipeline({ a: { needs: ['x'] } }), 'passo inexistente: x'); assert.throws(() => ordemDoPipeline({ a: { needs: ['b'] }, b: { needs: ['a'] } }), 'ciclo no pipeline');` }], R`function ordemDoPipeline(passos) {
  const nomes = Object.keys(passos);
  for (const n of nomes) for (const d of passos[n].needs) if (!passos[d]) throw new Error('passo inexistente: ' + d);
  const feitos = []; const resto = [...nomes];
  while (resto.length) {
    const i = resto.findIndex((n) => passos[n].needs.every((d) => feitos.includes(d)));
    if (i < 0) throw new Error('ciclo no pipeline');
    feitos.push(resto.splice(i, 1)[0]);
  }
  return feitos;
}`, 'O mesmo desenho do needs do GitHub Actions.', 20),
  open('rn-12-e5', 'Defina o pipeline de CI e a estratégia de OTA para um app Expo com equipe de 5 pessoas, incluindo rollback.', 'CI em PR: npm ci com cache, expo-doctor, lint, tsc, jest (13 testes em ≈ 3 s), expo export Android e iOS (≈ 17 s, bundles de 1,49 MB) e orçamento de bundle. Main: eas update em staging com fingerprint como runtimeVersion, validação e promoção para production em etapas; mudança nativa (fingerprint novo) dispara eas build e submit. Segredos (EXPO_TOKEN) no cofre, sem PRs de forks; monitorar crashes por update; rollback republicando o update anterior; feature flags; respeitar as políticas das lojas.', ['CI com doctor, testes e export', 'Fingerprint e canais', 'Rollout e rollback', 'Segredos', 'Políticas e monitoramento'])
]
};
export const assessment = {
  id: 'rn', title: 'Avaliação final — React Native e Expo', passPct: 70, minutes: 50,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Quantas vezes a FlatList (padrão) chamou renderItem com 10.000 itens no teste?', options: ['10.000', '10', '1.000', '2.000'], answer: 1, explanation: 'O ScrollView com 2.000 filhos renderizou os 2.000.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'O fetch rejeita a Promise em uma resposta 404.', answer: false, explanation: 'Rejeita só em falha de rede ou abort; verifique r.ok.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições do laboratório (Expo SDK 58, RN 0.88.1).', code: 'filho comum: 11 renders; React.memo: 1 render\nbundle Hermes Android: 1.491.911 bytes, 591 módulos, 17,5 s\nbundle iOS: 1.486.947 bytes, 593 módulos', lang: 'text', steps: [{ q: 'Quantos renders o memo evitou?', answers: ['10'] }, { q: 'Quantos módulos a mais o bundle de iOS tem que o de Android?', answers: ['2'] }], explanation: '11 − 1 = 10; 593 − 591 = 2.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'O que o expo-doctor apontou no laboratório?', options: ['Nada', 'Uma diferença de versão de patch do react (19.3.1 contra 19.3.0)', 'Falta do Hermes', 'Erro no app.json'], answer: 1, explanation: '1 verificação falhou.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Tokens ficam no [[0]]; o fluxo OAuth para apps móveis é Authorization Code com [[1]]', answers: [['SecureStore', 'armazenamento seguro', 'Keychain'], ['PKCE']], explanation: 'Nunca no AsyncStorage.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que falha ao tratar erros HTTP.', code: "const r = await fetch(url);\nconst dados = await r.json();\nreturn dados;", answer: 2, explanation: 'Falta checar r.ok antes de usar o corpo.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o conceito ao uso.', pairs: [['runtimeVersion', 'Compatibilidade entre update OTA e código nativo'], ['config plugin', 'Altera a configuração nativa no prebuild'], ['autoIncrement', 'Incrementa o número de build a cada build'], ['JSI', 'JS chama código nativo diretamente']], explanation: 'Conceitos das aulas 9, 11 e 12.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'O que NÃO pode ir por OTA?', options: ['Textos', 'Regras de negócio em JS', 'Um módulo nativo novo', 'Imagens'], answer: 2, explanation: 'Mudanças nativas exigem novo build.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório mediu o FPS e a partida do app em dispositivos Android e iOS.', answer: false, explanation: 'Sem dispositivos: só renders em Jest, bundle e lógica.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a melhor forma de reduzir os 11 re-renders causados por Context?', options: ['Aumentar o Context', 'Dividir Contexts, estabilizar dispatch e usar seletores de store', 'Remover o React', 'Usar ScrollView'], answer: 1, explanation: 'Seletores notificam só quem usa a parte alterada.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Descreva a arquitetura, a estratégia de testes e o pipeline de entrega de um app Expo de pedidos com login, lista, offline e push, usando o que mediu.', model: 'Expo Router com grupos (auth)/(app); estado local, Context para tema/usuário, store com seletores para carrinho e TanStack Query para a API (cliente com prazo, r.ok, retentativa só 5xx, schemas); persistência: SecureStore para tokens, SQLite para pedidos com migrações, AsyncStorage para preferências versionadas; login OAuth PKCE; push como gatilho com payload validado, rotas internas e deduplicação; listas FlatList com memo (10 de 10.000; 1 contra 11 renders). Testes: Jest/Testing Library, servidor local, reducers e lógica de token; poucos em dispositivo. Pipeline: doctor, lint, tipos, jest, expo export (bundle 1,49 MB), EAS Build/Submit por perfis, OTA com fingerprint em staging e rollback.', explanation: EXPL, rubric: ['Navegação, estado e dados', 'Segurança (tokens, PKCE, push)', 'Desempenho com números', 'Testes', 'Entrega e OTA'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que o fetch no Jest foi substituído por undici nos testes?', options: ['Por velocidade', 'O fetch do RN é um mock no Jest; undici implementa o mesmo padrão WHATWG', 'Por segurança', 'Porque RN não tem fetch'], answer: 1, explanation: 'O primeiro rascunho devolveu r.ok indefinido.' }
  ]
};
export const project = {
  id: 'app-expo-completo', name: 'App Expo completo e testável: navegação, estado, API, armazenamento, push, performance e pipeline medidos', lv: 'A', stack: 'Expo SDK 58, React Native 0.88, Jest (jest-expo), Testing Library, Node', ds: ['rn'],
  desc: 'Construa um **app Expo de pedidos (dados sintéticos)** com **Expo Router (grupos e rotas dinâmicas), estado com reducer e store de seletores, cliente de API com prazo, retentativa e schemas, persistência versionada com migração, tratamento seguro de payloads de push, lógica de tokens e listas virtualizadas.** **Sem dispositivo: teste com jest-expo e a Testing Library, um servidor HTTP local, MEÇA (renders com e sem memo/seletores, itens renderizados por FlatList e ScrollView, bundle Hermes de Android e iOS, tempos de testes e de export) e rode o expo-doctor.** **Escreva eas.json, a estratégia de OTA (runtimeVersion/canais) e o pipeline de CI, e entregue um relatório com a arquitetura, os números e o que NÃO foi executado (dispositivos, EAS, lojas, push real).**',
  rf: ['Rotas por arquivos com grupos, parâmetro dinâmico e proteção por redirecionamento', 'Reducer/store com seletores e medição de re-renders', 'Cliente de API com r.ok, prazo, retentativa só em 5xx/timeout e validação de formato', 'Armazenamento versionado com migração testada e segredos no SecureStore (documentado)', 'Tratamento de push com rotas internas e deduplicação', 'Lógica de token (decodificar, margem, renovação única)', 'FlatList com chaves, memo e medição de itens renderizados', 'Bundle Hermes medido, expo-doctor, eas.json e pipeline de CI'],
  rnf: ['Sem contas, dispositivos ou lojas', 'Dados sintéticos', 'Medições com condições declaradas', 'Versões fixadas do SDK'],
  ac: ['Os testes passam e as medições são reproduzíveis por comando', 'Nenhum segredo em EXPO_PUBLIC_ ou no repositório', 'O relatório separa executado de documentado', 'O bundle e o doctor estão registrados por versão'],
  ch: ['Executar o app em um emulador e medir FPS e partida', 'Rodar EAS Build e Update com uma conta', 'Implementar um Expo Module em Kotlin e Swift', 'Comparar com o app Flutter da C10.7']
};
