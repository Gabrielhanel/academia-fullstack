// C10.7 — Flutter: exercícios, avaliação final e projeto. Medições: Flutter 3.44.0 (Dart 3.12) em contêiner, testes headless e builds Android. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'flutter-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';
const mc = (id, d, prompt, options, answer, explanation) => ({ id, type: 'mc', difficulty: d, points: 10, prompt, options, answer, explanation });
const tf = (id, d, prompt, answer, explanation) => ({ id, type: 'tf', difficulty: d, points: 10, prompt, answer, explanation });
const open = (id, prompt, model, rubric) => ({ id, type: 'open', difficulty: 3, points: 10, prompt, model, explanation: EXPL, rubric });
const code = (id, prompt, fn, starter, hints, tests, solution, explanation, points = 25) => ({ id, type: 'code', difficulty: 3, points, prompt, lang: 'javascript', starter: starter || `function ${fn}() {\n  // seu código aqui\n}\n`, hints, tests, solution, explanation });

export const exsets = {
'fl-01': [
  mc('fl-01-e1', 2, 'Qual das três árvores guarda o State de um StatefulWidget?', ['Widget', 'Element', 'RenderObject', 'Nenhuma'], 1, 'O Element é reaproveitado entre reconstruções e guarda o State.'),
  tf('fl-01-e2', 3, 'Medido: um filho não const criado com argumentos iguais a cada build do pai NÃO é reconstruído.', false, 'Foram 11 builds contra 1 do const: a instância nova reconstrói.'),
  code('fl-01-e3', 'Modele a reconciliação. Implemente §reconciliar(antigos, novos)§: ambos são listas de §{ tipo, key }§ (§key\' pode ser §null§) por posição. Devolva, para cada item de §novos§, §\'reaproveita\'§ ou §\'cria\'§: SEM chaves em nenhum dos dois, o elemento da mesma posição é reaproveitado se o §tipo§ for igual; se algum item tiver chave, o casamento é pelo par (tipo, key) em qualquer posição (cada elemento antigo só pode ser reaproveitado uma vez).', 'reconciliar', 'function reconciliar(antigos, novos) {\n  // seu código aqui\n}\n', ['Decida o modo (por posição ou por chave) olhando se há alguma key.', 'Marque os antigos já usados.'], [{ name: 'sem chaves: por posição', code: R`const a = [{ tipo: 'Item', key: null }, { tipo: 'Item', key: null }, { tipo: 'Item', key: null }];
const n = [{ tipo: 'Item', key: null }, { tipo: 'Item', key: null }];
assert.equal(JSON.stringify(reconciliar(a, n)), '["reaproveita","reaproveita"]');
assert.equal(JSON.stringify(reconciliar([{ tipo: 'Text', key: null }], [{ tipo: 'Icon', key: null }])), '["cria"]');` }, { name: 'com chaves', code: R`const a = [{ tipo: 'Item', key: 'A' }, { tipo: 'Item', key: 'B' }, { tipo: 'Item', key: 'C' }];
const n = [{ tipo: 'Item', key: 'B' }, { tipo: 'Item', key: 'C' }, { tipo: 'Item', key: 'D' }];
assert.equal(JSON.stringify(reconciliar(a, n)), '["reaproveita","reaproveita","cria"]');
assert.equal(JSON.stringify(reconciliar([{ tipo: 'X', key: 'k' }], [{ tipo: 'X', key: 'k' }, { tipo: 'X', key: 'k' }])), '["reaproveita","cria"]');` }], R`function reconciliar(antigos, novos) {
  const porChave = antigos.some((x) => x.key !== null) || novos.some((x) => x.key !== null);
  if (!porChave) return novos.map((n, i) => (antigos[i] && antigos[i].tipo === n.tipo ? 'reaproveita' : 'cria'));
  const usados = new Set();
  return novos.map((n) => {
    const i = antigos.findIndex((a, j) => !usados.has(j) && a.tipo === n.tipo && a.key === n.key);
    if (i < 0) return 'cria';
    usados.add(i); return 'reaproveita';
  });
}`, 'Sem chaves o estado do primeiro elemento migra para o novo primeiro item (medido: B:2).'),
  { id: 'fl-01-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição do laboratório ao resultado.', pairs: [['Filho const em 11 construções do pai', '1 build'], ['Filho sem const com argumento fixo', '11 builds'], ['Lista sem chaves após remover o item A (2 toques)', '[B:2, C:0]'], ['Lista com ValueKey após remover A', '[B:0, C:0]']], explanation: 'Resultados do arvore_test.dart.' },
  open('fl-01-e5', 'Uma tela de lista de tarefas com checkboxes (widgets com estado) marca o item errado depois de excluir o primeiro. Diagnostique e corrija, e diga como reduzir as reconstruções da tela.', 'Sem chaves o Flutter casa elementos por posição e tipo: após remover o item 1, o elemento (com o State "marcado") passa a representar o item 2 (medido: B:2). Corrigir com ValueKey(id da tarefa) em cada item (ou ObjectKey), garantindo IDs estáveis. Para reduzir reconstruções: construtores const em partes estáticas (1 build em vez de 11 no experimento), widgets pequenos para limitar o setState, select/buildWhen no gerenciador de estado, ListView.builder; testar com um teste de widget que remove o primeiro item e confere os estados.', ['Casamento por posição e tipo', 'ValueKey/ObjectKey com ID estável', 'const e widgets pequenos', 'select/buildWhen', 'Teste de widget do cenário'])
],
'fl-02': [
  mc('fl-02-e1', 2, 'Por que extrair uma classe de widget em vez de um método _buildX()?', ['É mais curto', 'Permite const, tem identidade na árvore e evita reconstruir junto com o pai', 'O Flutter proíbe métodos', 'Porque classes são mais rápidas na compilação'], 1, 'Métodos auxiliares sempre reconstroem com o pai e não aceitam const.'),
  tf('fl-02-e2', 3, 'MediaQuery.of(context) só reconstrói o widget quando o tamanho da tela muda.', false, 'Reconstrói quando qualquer aspecto muda; use MediaQuery.sizeOf para depender só do tamanho.'),
  code('fl-02-e3', 'Modele a escala de texto. Implemente §larguraTexto(caracteres, tamanhoFonte, escala)§: largura aproximada = §caracteres * tamanhoFonte * 0.5 * escala§ (média de 0,5 em por caractere). Devolva um número arredondado a uma casa; §escala <= 0§ lança §Error(\'escala inválida\')§. E §cabe(larguraDisponivel, ...mesmos args)§ devolve se a largura calculada é ≤ à disponível. Implemente as duas funções.', 'larguraTexto', 'function larguraTexto(caracteres, tamanhoFonte, escala) {\n  // seu código aqui\n}\nfunction cabe(larguraDisponivel, caracteres, tamanhoFonte, escala) {\n  // seu código aqui\n}\n', ['Arredonde com Math.round(x * 10) / 10.', 'cabe usa larguraTexto.'], [{ name: 'escala 1 e 2 (laboratório: 224 e 448 px)', code: R`assert.equal(larguraTexto(32, 14, 1), 224); assert.equal(larguraTexto(32, 14, 2), 448);
assert.equal(larguraTexto(10, 13, 1.5), 97.5);` }, { name: 'cabe e erro', code: R`assert.equal(cabe(300, 32, 14, 1), true); assert.equal(cabe(300, 32, 14, 2), false);
assert.throws(() => larguraTexto(5, 14, 0), 'escala inválida');` }], R`function larguraTexto(caracteres, tamanhoFonte, escala) {
  if (escala <= 0) throw new Error('escala inválida');
  return Math.round(caracteres * tamanhoFonte * 0.5 * escala * 10) / 10;
}
function cabe(larguraDisponivel, caracteres, tamanhoFonte, escala) { return larguraTexto(caracteres, tamanhoFonte, escala) <= larguraDisponivel; }`, 'O texto de 14 px mediu 224 px e 448 px nas escalas 1 e 2 (o modelo aproxima o comportamento).'),
  open('fl-02-e4', 'Revise um widget de cartão que usa cores fixas, tem Text de 14 px sem se preocupar com a escala de fonte e é construído por um método auxiliar. Liste as melhorias.', 'Transformar o método em uma classe StatelessWidget com construtor const e parâmetros final/nomeados; usar o tema (Theme.of(context).colorScheme/textTheme) em vez de cores fixas para modo escuro e dynamic color; verificar contraste (C10.1/03); permitir que o texto escale (Flexible, quebra de linha, ellipsis) e testar com escala 2,0 (o texto mediu 448 px contra 224 px) em tela estreita capturando overflow; usar MediaQuery.sizeOf em vez de MediaQuery.of; dados por parâmetros e eventos por callbacks; teste de widget com variações de tema e escala.', ['Classe const em vez de método', 'Tema e contraste', 'Escala de fonte e overflow', 'MediaQuery.sizeOf', 'Testes de variação'])
],
'fl-03': [
  mc('fl-03-e1', 2, 'Onde criar e liberar um AnimationController?', ['No build', 'initState / late final e dispose do State', 'No construtor do widget', 'Em qualquer lugar sem dispose'], 1, 'Libere em dispose antes do super.dispose().'),
  tf('fl-03-e2', 3, 'Medido: depois do dispose, chamar setState lançou "setState() called after dispose()" e mounted era false.', true, 'Verifique mounted após await e cancele operações em dispose.'),
  code('fl-03-e3', 'Modele o ciclo de vida do State. Implemente §logDoState(acoes)§: §acoes\' é uma lista de §\'montar\'§, §\'atualizar\'§, §\'setState\'§, §\'remover\'§. Devolva o log de callbacks: §montar§ → §construtor, initState, didChangeDependencies, build§; §atualizar§ → §didUpdateWidget, build§; §setState§ → §build§; §remover§ → §deactivate, dispose§. Uma ação inválida para o estado atual (por exemplo §atualizar§ antes de §montar§ ou depois de §remover§) lança §Error(\'estado inválido: acao\')§.', 'logDoState', 'function logDoState(acoes) {\n  // seu código aqui\n}\n', ['Mantenha o estado: nao-criado, montado, removido.', 'Monte o log concatenando os callbacks.'], [{ name: 'sequência do laboratório', code: R`assert.equal(logDoState(['montar', 'atualizar', 'setState', 'remover']).join(','), 'construtor,initState,didChangeDependencies,build,didUpdateWidget,build,build,deactivate,dispose');` }, { name: 'inválidos', code: R`assert.throws(() => logDoState(['atualizar']), 'estado inválido: atualizar');
assert.throws(() => logDoState(['montar', 'remover', 'setState']), 'estado inválido: setState');
assert.throws(() => logDoState(['montar', 'montar']), 'estado inválido: montar');` }], R`function logDoState(acoes) {
  const log = []; let s = 'novo';
  for (const a of acoes) {
    if (a === 'montar' && s === 'novo') { log.push('construtor', 'initState', 'didChangeDependencies', 'build'); s = 'montado'; }
    else if (a === 'atualizar' && s === 'montado') log.push('didUpdateWidget', 'build');
    else if (a === 'setState' && s === 'montado') log.push('build');
    else if (a === 'remover' && s === 'montado') { log.push('deactivate', 'dispose'); s = 'removido'; }
    else throw new Error('estado inválido: ' + a);
  }
  return log;
}`, 'Reproduz a ordem medida no ciclo_test.dart.'),
  { id: 'fl-03-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Depois de um await, verifique [[0]] antes de usar setState ou context; recursos criados em initState devem ser liberados em [[1]]', answers: [['mounted'], ['dispose']], explanation: 'Evita "setState() called after dispose()".' },
  open('fl-03-e5', 'Uma tela carrega dados com await e, quando o usuário volta rapidamente, o app lança "setState() called after dispose()" e às vezes mostra a mensagem de sucesso em outra tela. Diagnostique e corrija.', 'O await termina depois de a tela ser removida: o State está desmontado (mounted false) e setState/context falham ou usam um contexto antigo. Corrigir: if (!mounted) return; depois de cada await antes de setState/Navigator/ScaffoldMessenger; cancelar a operação/assinatura em dispose (ou ignorar resultados obsoletos); mover o carregamento para um gerenciador de estado que não dependa do ciclo da tela (Bloc/Riverpod); usar o lint use_build_context_synchronously; teste de widget que remove a tela durante o await e afirma que não há exceção.', ['Await após dispose', 'mounted e cancelamento', 'Gerenciador de estado', 'Lint', 'Teste do cenário'])
],
'fl-04': [
  mc('fl-04-e1', 2, 'Por que um ListView dentro de uma Column lança "Vertical viewport was given unbounded height"?', ['Falta de memória', 'A Column dá altura ilimitada e o ListView precisa de altura limitada', 'O ListView não funciona em Column', 'O ListView precisa de const'], 1, 'Correção medida: envolver em Expanded.'),
  tf('fl-04-e2', 3, 'Medido: em uma Row de 800 px com um SizedBox de 100 px, Expanded flex 1 e 2 receberam 233,33 e 466,67 px.', true, '700 px restantes divididos 1:2.'),
  code('fl-04-e3', 'Implemente §dividirFlex(larguraTotal, fixos, flexes)§: §fixos§ é a soma das larguras fixas e §flexes§ a lista de pesos. Devolva §{ larguras, overflow }§: §larguras\' são as larguras dos Expanded (espaço restante dividido proporcionalmente aos pesos, arredondado a 2 casas) e §overflow\' é §max(0, fixos - larguraTotal)§ (se os fixos já excedem, o restante é 0 e as larguras são 0).', 'dividirFlex', 'function dividirFlex(larguraTotal, fixos, flexes) {\n  // seu código aqui\n}\n', ['Espaço restante = max(0, total - fixos).', 'Divida pela soma dos pesos.'], [{ name: 'laboratório', code: R`assert.equal(JSON.stringify(dividirFlex(800, 100, [1, 2])), '{"larguras":[233.33,466.67],"overflow":0}');` }, { name: 'overflow', code: R`assert.equal(JSON.stringify(dividirFlex(800, 900, [1, 1])), '{"larguras":[0,0],"overflow":100}');
assert.equal(JSON.stringify(dividirFlex(600, 0, [1])), '{"larguras":[600],"overflow":0}');` }], R`function dividirFlex(larguraTotal, fixos, flexes) {
  const resto = Math.max(0, larguraTotal - fixos);
  const soma = flexes.reduce((a, b) => a + b, 0);
  return { larguras: flexes.map((f) => Math.round(resto * f / soma * 100) / 100), overflow: Math.max(0, fixos - larguraTotal) };
}`, 'O mesmo cálculo do layout_test.dart (233,33 e 466,67 px).'),
  { id: 'fl-04-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a restrição recebida pelo filho (medida) à situação.', pairs: [['BoxConstraints(w=300.0, h=200.0)', 'Dentro de SizedBox(300 x 200)'], ['0<=w<=800, 0<=h<=Infinity', 'Dentro de um Align em uma Column'], ['0<=w<=800, 0<=h<=400', 'Flexible em uma Column'], ['Vertical viewport was given unbounded height', 'ListView direto em Column']], explanation: 'Resultados do layout_test.dart.' },
  open('fl-04-e5', 'Uma tela de checkout quebra em celulares pequenos com fonte grande (faixa amarela e preta). Descreva como diagnosticar, corrigir e prevenir com testes.', 'O erro é "A RenderFlex overflowed by N pixels" (a 320 px com texto em 200% o laboratório mediu 636 px). Diagnóstico pelas restrições: a Row/Column recebe largura limitada e o conteúdo tem tamanho fixo ou sem flexibilidade. Correções: Expanded/Flexible nos textos, quebra de linha ou ellipsis, Wrap, SingleChildScrollView, layout vertical para fonte grande, evitar larguras fixas. Prevenção: testes de widget com tester.view.physicalSize de 320 px e textScaler 2,0, afirmando tester.takeException() == null; incluir em CI.', ['Interpreta o erro e as restrições', 'Flexible/Expanded/Wrap/rolagem', 'Fonte grande e tela estreita', 'Teste com takeException', 'CI'])
],
'fl-05': [
  mc('fl-05-e1', 2, 'Qual a diferença entre go e push no go_router?', ['Nenhuma', 'go substitui a pilha; push empilha a rota e permite voltar', 'push é só para web', 'go abre uma nova janela'], 1, 'Medido: após go, canPop era false; após push, true.'),
  tf('fl-05-e2', 3, 'O redirect do go_router garante a segurança de uma rota protegida.', false, 'Protege só o cliente; a autorização real é do servidor.'),
  code('fl-05-e3', 'Implemente §resolverRota(rotas, caminho)§: §rotas\' é uma lista de padrões como §"/produto/:id"§ ou §"/"§; o §caminho\' pode ter query (§"/produto/42?cor=azul"§). Devolva §{ rota, params, query }§ da primeira rota que casa (mesmo número de segmentos, segmentos fixos iguais, §:nome§ captura) ou §null§ se nenhuma casar. §query\' é um objeto das chaves da consulta.', 'resolverRota', 'function resolverRota(rotas, caminho) {\n  // seu código aqui\n}\n', ['Separe o caminho da consulta pelo ?.', 'Compare segmento a segmento.'], [{ name: 'parâmetros e consulta', code: R`const rotas = ['/', '/produto/:id', '/conta'];
assert.equal(JSON.stringify(resolverRota(rotas, '/produto/42?cor=azul')), '{"rota":"/produto/:id","params":{"id":"42"},"query":{"cor":"azul"}}');
assert.equal(JSON.stringify(resolverRota(rotas, '/')), '{"rota":"/","params":{},"query":{}}');` }, { name: 'sem rota', code: R`const rotas = ['/produto/:id'];
assert.equal(resolverRota(rotas, '/produto'), null); assert.equal(resolverRota(rotas, '/produto/1/extra'), null); assert.equal(resolverRota(rotas, '/outra'), null);` }], R`function resolverRota(rotas, caminho) {
  const [path, qs = ''] = caminho.split('?');
  const query = {}; if (qs) for (const kv of qs.split('&')) { const [k, v = ''] = kv.split('='); query[k] = v; }
  const seg = (s) => s.split('/').filter((x) => x !== '');
  const alvo = seg(path);
  for (const rota of rotas) {
    const pad = seg(rota);
    if (pad.length !== alvo.length) continue;
    const params = {}; let ok = true;
    pad.forEach((p, i) => { if (p.startsWith(':')) params[p.slice(1)] = alvo[i]; else if (p !== alvo[i]) ok = false; });
    if (ok) return { rota, params, query };
  }
  return null;
}`, 'Núcleo do casamento de rotas com parâmetros de caminho e de consulta.'),
  { id: 'fl-05-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Para dados que precisam sobreviver a deep links, use parâmetros de [[0]] ou de consulta, e não [[1]]', answers: [['caminho', 'path'], ['extra']], explanation: 'extra não sobrevive a deep links nem a recarga.' },
  open('fl-05-e5', 'Implemente no papel a proteção das telas /conta/* em um app com login e deep links de notificações. Descreva rotas, redirect, retorno ao destino e o que o servidor deve fazer.', 'go_router com redirect: se não logado e a localização começa com /conta, redirecionar para /login?volta=<url codificada> (o laboratório mostrou "login volta=/conta"); após o login, go(volta). refreshListenable ligado ao estado de autenticação para reavaliar ao logar/deslogar. Deep links de notificações passam pelo mesmo redirect. O cliente não é fronteira de segurança: o servidor valida o token e a posse a cada requisição (401/403), tokens renovados e logout em 401. Testes de widget cobrindo deslogado, logado e deep link inicial.', ['Redirect com destino preservado', 'refreshListenable', 'Deep links passam pelo redirect', 'Servidor é a fronteira real', 'Testes'])
],
'fl-06': [
  mc('fl-06-e1', 2, 'Qual API do Provider NÃO reconstrói o widget?', ['context.watch', 'context.select', 'context.read', 'Consumer'], 2, 'read é leitura única, para callbacks.'),
  tf('fl-06-e2', 3, 'Medido: com 10 mudanças em b e 1 em a, context.watch<Modelo>() reconstruiu 12 vezes e select(a), 2 vezes.', true, 'Resultado do estado_test.dart.'),
  { id: 'fl-06-e3', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a API ao uso.', pairs: [['context.watch', 'Exibir dados no build e reconstruir a cada mudança'], ['context.select', 'Reconstruir só quando uma parte do estado muda'], ['context.read', 'Chamar um método em um onPressed'], ['ChangeNotifier.notifyListeners', 'Avisar os ouvintes de uma mudança']], explanation: 'Papéis das APIs do Provider.' },
  open('fl-06-e4', 'Um app com um ChangeNotifier gigante (usuário, carrinho, tema, notificações) reconstrói telas inteiras a cada mudança. Proponha a refatoração e a verificação.', 'Dividir em notifiers coesos (UsuarioModelo, CarrinhoModelo, TemaModelo...), expor estado imutável quando possível, notificar só quando o valor muda, usar context.select/Selector (12 contra 2 builds no experimento) e Consumer com child para partes estáticas, read em callbacks, providers no menor escopo e os globais acima do MaterialApp; lógica de negócio fora dos widgets; testes dos notifiers sem UI e testes de widget que contam builds; avaliar Riverpod/Bloc se estado assíncrono e escopos crescerem.', ['Divisão em notifiers coesos', 'select/Selector e read', 'Notificar só se mudou', 'Escopo dos providers', 'Testes e alternativas'])
],
'fl-07': [
  mc('fl-07-e1', 2, 'Qual a vantagem do ref.watch(provider.select((s) => s.a))?', ['Dispensa o ProviderScope', 'Só reconstrói quando a parte selecionada muda (2 builds contra 12 no laboratório)', 'Torna o estado mutável', 'Cria um novo provider'], 1, 'Medido no estado_test.dart.'),
  tf('fl-07-e2', 3, 'Medido: atribuir ao state um objeto novo mas igual (==) ao anterior notificou os consumidores.', false, 'O Riverpod só notifica quando o novo estado é diferente do atual.'),
  code('fl-07-e3', 'Modele o filtro de notificações do Riverpod/Bloc. Implemente §contarRebuilds(estados, seletor)§: §estados\' é a sequência de estados (objetos) emitidos (o primeiro é o inicial); devolva o número de reconstruções de um consumidor que SELECIONA §seletor(estado)§ comparando valores com §JSON.stringify§: conta 1 para o estado inicial e +1 sempre que o valor selecionado muda em relação ao último reconstruído. Estados iguais ao anterior (por JSON) nunca contam.', 'contarRebuilds', 'function contarRebuilds(estados, seletor) {\n  // seu código aqui\n}\n', ['Guarde o último estado e o último valor selecionado.', 'Ignore estados iguais ao estado anterior.'], [{ name: 'a e b do laboratório', code: R`const est = [{ a: 0, b: 0 }];
for (let i = 1; i <= 10; i++) est.push({ a: 0, b: i });
est.push({ a: 1, b: 10 }); est.push({ a: 1, b: 10 });
assert.equal(contarRebuilds(est, (s) => s), 12); assert.equal(contarRebuilds(est, (s) => s.a), 2);` }, { name: 'vazio e um estado', code: R`assert.equal(contarRebuilds([], (s) => s), 0); assert.equal(contarRebuilds([{ x: 1 }], (s) => s.x), 1);` }], R`function contarRebuilds(estados, seletor) {
  let n = 0; let ultimo; let ultimoEstado;
  estados.forEach((e, i) => {
    const bruto = JSON.stringify(e);
    if (i > 0 && bruto === ultimoEstado) return;
    ultimoEstado = bruto;
    const v = JSON.stringify(seletor(e));
    if (i === 0 || v !== ultimo) { n++; ultimo = v; }
  });
  return n;
}`, 'Reproduz 12 builds sem seletor e 2 com select(a), e o descarte do estado igual.'),
  open('fl-07-e4', 'Compare Provider e Riverpod para um app com autenticação, carrinho e catálogo carregado da rede, incluindo testes. Justifique a escolha para uma equipe nova.', 'Provider: simples, baseado em InheritedWidget e BuildContext, ótimo para estado local/pequeno, mas sem estado assíncrono embutido, dependente do escopo da árvore e com erros de provider não encontrado em execução. Riverpod: providers globais verificados em compilação, sem BuildContext, AsyncValue/AsyncNotifier para o catálogo (carregando/dado/erro), autoDispose e family, overrides para testes (substituir repositório e relógio), select para reconstruções mínimas (2 contra 12). Para a equipe nova: Riverpod se houver tempo para aprender os conceitos (ref, escopo) e as mudanças entre versões; Provider se o app for pequeno. Em ambos, estado imutável, lógica fora dos widgets e testes dos notifiers/containers.', ['Características de cada um', 'Estado assíncrono e AsyncValue', 'Testes e overrides', 'Reconstruções com select', 'Critério pela equipe e escala'])
],
'fl-08': [
  mc('fl-08-e1', 2, 'Qual a diferença entre Cubit e Bloc?', ['Nenhuma', 'Cubit emite estados por métodos; Bloc recebe eventos tratados em handlers', 'Bloc não usa streams', 'Cubit só funciona na web'], 1, 'Ambos expõem um Stream de estados.'),
  tf('fl-08-e2', 3, 'Medido: BlocBuilder sem filtro reconstruiu 12 vezes e com buildWhen (a mudou), 2 vezes.', true, 'Mesmo experimento dos aulas 6 e 7.'),
  code('fl-08-e3', 'Modele um Cubit. Implemente §criarCubit(inicial, reducers)§: devolve §{ estado(), chamar(nome, ...args), historico }§; §reducers\' é um objeto de funções §(estado, ...args) => novoEstado§. §chamar§ aplica o reducer e SÓ registra no §historico\' (lista de estados emitidos) se o novo estado for diferente do atual (comparação por §JSON.stringify§); reducer inexistente lança §Error(\'reducer inexistente: x\')§. §historico§ NÃO inclui o estado inicial.', 'criarCubit', 'function criarCubit(inicial, reducers) {\n  // seu código aqui\n}\n', ['Guarde o estado atual e uma lista de emitidos.', 'Compare com JSON.stringify antes de emitir.'], [{ name: 'sequência do blocTest', code: R`const c = criarCubit({ a: 0, b: 0 }, { incA: (s) => ({ ...s, a: s.a + 1 }), incB: (s) => ({ ...s, b: s.b + 1 }), igual: (s) => ({ ...s }) });
c.chamar('incA'); c.chamar('incB'); c.chamar('igual'); c.chamar('incA');
assert.equal(JSON.stringify(c.historico), '[{"a":1,"b":0},{"a":1,"b":1},{"a":2,"b":1}]'); assert.equal(JSON.stringify(c.estado()), '{"a":2,"b":1}');` }, { name: 'argumentos e erro', code: R`const c = criarCubit(0, { somar: (s, n) => s + n });
c.chamar('somar', 2); c.chamar('somar', 3); assert.equal(JSON.stringify(c.historico), '[2,5]');
assert.throws(() => c.chamar('x'), 'reducer inexistente: x');` }], R`function criarCubit(inicial, reducers) {
  let atual = inicial; const historico = [];
  return {
    historico,
    estado: () => atual,
    chamar(nome, ...args) {
      if (!reducers[nome]) throw new Error('reducer inexistente: ' + nome);
      const novo = reducers[nome](atual, ...args);
      if (JSON.stringify(novo) !== JSON.stringify(atual)) { atual = novo; historico.push(novo); }
    }
  };
}`, 'Reproduz a sequência esperada do blocTest (o estado igual não é emitido).'),
  { id: 'fl-08-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Para uma busca digitada, o transformer do bloc_concurrency indicado é [[0]]; para um botão de enviar que não deve duplicar, [[1]]', answers: [['restartable'], ['droppable']], explanation: 'restartable cancela a busca anterior; droppable ignora toques repetidos.' },
  open('fl-08-e5', 'Desenhe os estados e eventos de uma tela de busca com debounce, carregamento, resultados, vazio e erro, usando Bloc, e liste os testes.', 'Estados selados: Inicial, Carregando, Resultados(itens), Vazio, Falha(mensagem), com igualdade por valor. Eventos: TextoAlterado(texto), Repetir. Handler de TextoAlterado com transformer restartable (e debounce), chama o caso de uso de busca (repositório injetado) e emite Carregando e depois Resultados/Vazio/Falha. UI com BlocBuilder + switch exaustivo, BlocListener para SnackBar de erro. Testes com blocTest: sequência [Carregando, Resultados], vazio, falha do repositório, descarte da busca anterior quando um novo texto chega, emissão sem duplicatas.', ['Estados selados e eventos', 'restartable e debounce', 'Repositório injetado', 'BlocBuilder e BlocListener', 'blocTest dos cenários'])
],
'fl-09': [
  mc('fl-09-e1', 2, 'Em GraphQL, uma consulta a um item inexistente voltou com HTTP 200. Como detectar a falha?', ['Pelo status HTTP', 'Verificando o campo errors da resposta', 'Impossível detectar', 'Pelo tamanho do corpo'], 1, 'Medido: data={produto: null} e errors=1.'),
  tf('fl-09-e2', 3, 'Uma resposta HTTP 404 deve ser retentada com backoff, assim como um 503.', false, '4xx (exceto 408/429) não se retentam; 5xx e timeout sim.'),
  code('fl-09-e3', 'Modele a retentativa. Implemente §tentar(respostas, max)§: §respostas\' é a lista de status HTTP (ou §"timeout"§) que o servidor devolveria em chamadas consecutivas e §max§ o número máximo de tentativas. Devolva §{ ok, tentativas, status }§: pare no primeiro §200§ (ok=true); retente se o status for §"timeout"§ ou 5xx (500–599); pare imediatamente (ok=false) em qualquer outro status; se esgotar as tentativas, ok=false com o último status. Se §respostas§ acabar antes, repita o último.', 'tentar', 'function tentar(respostas, max) {\n  // seu código aqui\n}\n', ['Use o índice mínimo entre i e o último.', 'Defina quais status são retentáveis.'], [{ name: 'laboratório', code: R`assert.equal(JSON.stringify(tentar([503, 503, 200], 3)), '{"ok":true,"tentativas":3,"status":200}');
assert.equal(JSON.stringify(tentar([404], 3)), '{"ok":false,"tentativas":1,"status":404}');` }, { name: 'esgotar e timeout', code: R`assert.equal(JSON.stringify(tentar(['timeout', 500], 3)), '{"ok":false,"tentativas":3,"status":500}');
assert.equal(JSON.stringify(tentar([200], 3)), '{"ok":true,"tentativas":1,"status":200}');` }], R`function tentar(respostas, max) {
  let status;
  for (let i = 1; i <= max; i++) {
    status = respostas[Math.min(i - 1, respostas.length - 1)];
    if (status === 200) return { ok: true, tentativas: i, status };
    const retentavel = status === 'timeout' || (typeof status === 'number' && status >= 500 && status <= 599);
    if (!retentavel) return { ok: false, tentativas: i, status };
  }
  return { ok: false, tentativas: max, status };
}`, 'Mesma regra do laboratório: 503, 503, 200 → ok em 3 chamadas; 404 → 1 chamada.'),
  code('fl-09-e4', 'Implemente §validarProduto(j)§: devolve §{ ok: true, produto }§ se §j§ for um objeto com §id§ inteiro, §nome§ string não vazia e §preco§ inteiro não negativo (centavos); senão §{ ok: false, motivo }§ com o PRIMEIRO problema encontrado, na ordem id, nome, preco: §\'id inválido\'§, §\'nome inválido\'§, §\'preco inválido\'§; §j\' não objeto → §\'formato inesperado\'§.', 'validarProduto', 'function validarProduto(j) {\n  // seu código aqui\n}\n', ['Cheque Number.isInteger e typeof.', 'Respeite a ordem das verificações.'], [{ name: 'válido e inválidos', code: R`assert.equal(JSON.stringify(validarProduto({ id: 1, nome: 'a', preco: 100 })), '{"ok":true,"produto":{"id":1,"nome":"a","preco":100}}');
assert.equal(validarProduto({ id: 'x', nome: 'a', preco: 1 }).motivo, 'id inválido'); assert.equal(validarProduto({ id: 1, nome: '', preco: 1 }).motivo, 'nome inválido'); assert.equal(validarProduto({ id: 1, nome: 'a', preco: -5 }).motivo, 'preco inválido');` }, { name: 'formato', code: R`assert.equal(validarProduto(null).motivo, 'formato inesperado'); assert.equal(validarProduto([1]).motivo, 'formato inesperado'); assert.equal(validarProduto(5).motivo, 'formato inesperado');` }], R`function validarProduto(j) {
  if (j === null || typeof j !== 'object' || Array.isArray(j)) return { ok: false, motivo: 'formato inesperado' };
  if (!Number.isInteger(j.id)) return { ok: false, motivo: 'id inválido' };
  if (typeof j.nome !== 'string' || j.nome === '') return { ok: false, motivo: 'nome inválido' };
  if (!Number.isInteger(j.preco) || j.preco < 0) return { ok: false, motivo: 'preco inválido' };
  return { ok: true, produto: { id: j.id, nome: j.nome, preco: j.preco } };
}`, 'Equivale ao pattern de mapa Produto.tente do Dart.', 20),
  open('fl-09-e5', 'O app trava ao abrir uma lista que baixa um JSON de 8 MB e faz 40 requisições em sequência. Diagnostique e proponha a nova arquitetura de acesso à rede.', 'O parsing de 8 MB no isolate principal bloqueia a UI (5 MB com 100.000 itens levaram 151 ms no principal contra 112 ms em Isolate.run, ambos acima de um quadro): mover o jsonDecode para Isolate.run/compute e paginar; as 40 requisições com await em laço serializam (10×100 ms = 1.012 ms contra 111 ms em Future.wait): iniciar em lotes com concorrência limitada. Repositório que devolve Resultado selado (Ok/Falha), prazos e retentativas só para 5xx/timeout com backoff, validação de formato com patterns, cache (ETag/banco local), injeção do cliente e testes com servidor local/MockClient cobrindo 404, 503, timeout e formato inválido.', ['Parsing em isolate e paginação', 'Future.wait com limite', 'Resultado selado e validação', 'Retentativas e cache', 'Testes dos caminhos de falha'])
],
'fl-10': [
  mc('fl-10-e1', 2, 'Qual a forma mais rápida de gravar 1.000 linhas em SQLite (medido)?', ['Uma chamada insert por linha', 'transaction com insert por linha', 'batch com commit', 'Gravar em shared_preferences'], 2, 'Medido: 5.826 ms, 245 ms e 32 ms.'),
  tf('fl-10-e2', 3, 'Medido: a consulta com a entrada concatenada devolveu 2 linhas e com o parâmetro ? devolveu 0.', true, 'Sempre use consultas parametrizadas.'),
  code('fl-10-e3', 'Implemente §migrar(versaoAtual, alvo, migracoes)§: §migracoes\' é um objeto {versao: funcao}: a função da versão N leva o esquema de N-1 para N e devolve uma string descrevendo (ex.: §"alter table..."§). Devolva a lista (em ordem) das strings das migrações aplicadas de §versaoAtual+1§ até §alvo§. Se faltar uma migração intermediária, lance §Error(\'migração ausente: N\')§; §alvo < versaoAtual§ lança §Error(\'downgrade não suportado\')§; iguais devolvem lista vazia.', 'migrar', 'function migrar(versaoAtual, alvo, migracoes) {\n  // seu código aqui\n}\n', ['Percorra as versões em ordem.', 'Valide o downgrade antes.'], [{ name: 'aplicar em ordem', code: R`const m = { 2: () => 'add favorita', 3: () => 'create index', 4: () => 'drop legado' };
assert.equal(JSON.stringify(migrar(1, 3, m)), '["add favorita","create index"]'); assert.equal(JSON.stringify(migrar(3, 3, m)), '[]');` }, { name: 'erros', code: R`assert.throws(() => migrar(1, 3, { 3: () => 'x' }), 'migração ausente: 2');
assert.throws(() => migrar(4, 2, {}), 'downgrade não suportado');` }], R`function migrar(versaoAtual, alvo, migracoes) {
  if (alvo < versaoAtual) throw new Error('downgrade não suportado');
  const aplicadas = [];
  for (let v = versaoAtual + 1; v <= alvo; v++) {
    if (!migracoes[v]) throw new Error('migração ausente: ' + v);
    aplicadas.push(migracoes[v]());
  }
  return aplicadas;
}`, 'O onUpgrade do laboratório aplicou 1→2.'),
  { id: 'fl-10-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o dado ao armazenamento adequado.', pairs: [['Tema escuro/claro', 'shared_preferences'], ['Pedidos com consultas e relacionamentos', 'SQLite (sqflite/drift)'], ['Token de acesso', 'Armazenamento seguro (Keychain/Keystore)'], ['Foto de perfil', 'Arquivo, com o caminho no banco']], explanation: 'Escolha pelo tipo e sensibilidade.' },
  open('fl-10-e5', 'Projete a persistência local de um app offline-first de anotações (preferências, notas, anexos, token) e a migração da v1 para a v2 que adiciona "favorita".', 'Preferências em shared_preferences; notas em SQLite com tabela e índices, acessadas por um repositório (drift se quiser consultas reativas); anexos como arquivos com caminho no banco; token em armazenamento seguro. Gravações em transaction/batch (32 ms contra 5.826 ms), consultas parametrizadas, migração com onUpgrade: alter table nota add column favorita integer not null default 0 (linha antiga ficou com favorita=0), testada migrando de cada versão; outbox para sincronização (C10.1/05); testes com banco em memória.', ['Escolha do armazenamento por dado', 'Transações e consultas parametrizadas', 'Migração testada', 'Repositório e outbox', 'Testes'])
],
'fl-11': [
  mc('fl-11-e1', 2, 'Onde está a segurança real dos dados do Firestore?', ['No app Flutter', 'Nas Security Rules do servidor', 'No fake_cloud_firestore', 'Na chave do google-services.json'], 1, 'Regras só no app podem ser contornadas.'),
  tf('fl-11-e2', 3, 'Um teste verde com fake_cloud_firestore prova que as Security Rules estão corretas.', false, 'Os fakes não aplicam regras, índices, custos nem latência.'),
  code('fl-11-e3', 'Modele uma regra de acesso. Implemente §permitido(regra, requisicao, documento)§: §regra\' é {operacao: \'read\'|\'create\', exigeAuth: boolean, donoCampo: string|null}; §requisicao\' é {auth: {uid}|null, dados}; §documento\' é o documento existente (para read) ou §null§. Para §read§: se §exigeAuth§ e sem auth → §false§; se §donoCampo§, exige §documento[donoCampo] === auth.uid§. Para §create§: se §exigeAuth§ e sem auth → §false§; se §donoCampo§, exige §requisicao.dados[donoCampo] === auth.uid§. Caso contrário §true§.', 'permitido', 'function permitido(regra, requisicao, documento) {\n  // seu código aqui\n}\n', ['Trate auth nula primeiro.', 'Diferencie read (documento) e create (dados).'], [{ name: 'read', code: R`const r = { operacao: 'read', exigeAuth: true, donoCampo: 'donoId' };
assert.equal(permitido(r, { auth: { uid: 'u1' } }, { donoId: 'u1' }), true); assert.equal(permitido(r, { auth: { uid: 'u2' } }, { donoId: 'u1' }), false); assert.equal(permitido(r, { auth: null }, { donoId: 'u1' }), false);` }, { name: 'create e aberto', code: R`const c = { operacao: 'create', exigeAuth: true, donoCampo: 'donoId' };
assert.equal(permitido(c, { auth: { uid: 'u1' }, dados: { donoId: 'u1' } }, null), true); assert.equal(permitido(c, { auth: { uid: 'u1' }, dados: { donoId: 'x' } }, null), false);
assert.equal(permitido({ operacao: 'read', exigeAuth: false, donoCampo: null }, { auth: null }, {}), true);` }], R`function permitido(regra, requisicao, documento) {
  if (regra.exigeAuth && !requisicao.auth) return false;
  if (regra.donoCampo) {
    const fonte = regra.operacao === 'read' ? documento : requisicao.dados;
    if (!fonte || fonte[regra.donoCampo] !== (requisicao.auth && requisicao.auth.uid)) return false;
  }
  return true;
}`, 'Equivale às regras request.auth != null && resource.data.donoId == request.auth.uid.'),
  open('fl-11-e4', 'Uma equipe quer usar Firebase em um app de pedidos. Descreva a modelagem no Firestore, as regras de segurança, os testes e os riscos de custo.', 'Coleção pedidos com documentos {donoId, status, total, itens}; consultas por donoId e status com índices compostos, paginação por cursor e limites; tempo real com snapshots apenas onde necessário (cancelar assinaturas). Security Rules: leitura/criação só autenticado e com donoId igual ao uid, validação de campos e totais; testar com o Emulator Suite. Fakes para a lógica do app (where+orderBy, snapshots, transações) mas não para segurança. Custo por leituras de documentos: evitar listas sem limite, usar agregações e cache; App Check; repositório isolando o Firebase (Clean Architecture); ADR sobre lock-in.', ['Modelagem e índices', 'Security Rules e emulador', 'Fakes x segurança', 'Custo por leitura', 'Isolamento e ADR'])
],
'fl-12': [
  mc('fl-12-e1', 2, 'O que faz registerLazySingleton no get_it?', ['Cria a instância na inicialização', 'Cria a instância só no primeiro get e reutiliza a mesma', 'Cria uma nova a cada get', 'Remove o registro'], 1, 'Medido: criados 0 antes e 1 depois, mesma instância.'),
  tf('fl-12-e2', 3, 'popScope é síncrono e não precisa de await.', false, 'Retorna um Future; sem await o escopo de teste continuava ativo no laboratório.'),
  code('fl-12-e3', 'Modele o get_it. Implemente §criarContainer()§ com §singleton(nome, valor)§, §lazy(nome, fabrica)§ (fábrica chamada no primeiro §obter§; guarda o resultado), §factory(nome, fabrica)§ (chama a cada §obter§) e §obter(nome)§ (nome não registrado lança §Error(\'não registrado: nome\')§). Inclua §pushScope()§ e §popScope()§: registros feitos depois de §pushScope§ sobrepõem os anteriores até o §popScope§ (que descarta os do escopo).', 'criarContainer', 'function criarContainer() {\n  // seu código aqui\n}\n', ['Use uma pilha de mapas (escopos).', 'Procure o nome do escopo mais interno para fora.'], [{ name: 'singleton, lazy e factory', code: R`const c = criarContainer(); let criados = 0;
c.lazy('servico', () => { criados++; return { n: criados }; }); c.factory('lista', () => []); c.singleton('relogio', 'real');
assert.equal(criados, 0); const a = c.obter('servico'); const b = c.obter('servico'); assert.equal(a, b); assert.equal(criados, 1);
assert.notEqual(c.obter('lista'), c.obter('lista')); assert.equal(c.obter('relogio'), 'real');
assert.throws(() => c.obter('x'), 'não registrado: x');` }, { name: 'escopos', code: R`const c = criarContainer(); c.singleton('relogio', 'real');
c.pushScope(); c.singleton('relogio', 'fixo'); assert.equal(c.obter('relogio'), 'fixo');
c.popScope(); assert.equal(c.obter('relogio'), 'real');` }], R`function criarContainer() {
  const escopos = [new Map()];
  const topo = () => escopos[escopos.length - 1];
  return {
    singleton(nome, valor) { topo().set(nome, { tipo: 'singleton', valor }); },
    lazy(nome, fabrica) { topo().set(nome, { tipo: 'lazy', fabrica, pronto: false }); },
    factory(nome, fabrica) { topo().set(nome, { tipo: 'factory', fabrica }); },
    pushScope() { escopos.push(new Map()); },
    popScope() { if (escopos.length > 1) escopos.pop(); },
    obter(nome) {
      for (let i = escopos.length - 1; i >= 0; i--) {
        const r = escopos[i].get(nome);
        if (!r) continue;
        if (r.tipo === 'singleton') return r.valor;
        if (r.tipo === 'factory') return r.fabrica();
        if (!r.pronto) { r.valor = r.fabrica(); r.pronto = true; }
        return r.valor;
      }
      throw new Error('não registrado: ' + nome);
    }
  };
}`, 'Reproduz os comportamentos medidos do get_it.'),
  open('fl-12-e4', 'Explique por que usar o locator só na raiz e injetar por construtor, e como você testaria uma classe que usa o relógio do sistema.', 'O locator espalhado esconde dependências (a classe não declara o que precisa) e exige configurar o registro global nos testes; injetando por construtor, as dependências ficam explícitas e basta passar um fake. Para o relógio: depender de uma interface Relogio, implementar RelogioReal e RelogioFixo; o teste cria o serviço com RelogioFixo(09h) e afirma "bom dia" (como no laboratório), sem tocar no get_it; na composição (main), o get_it ou a montagem manual liga RelogioReal; escopos/overrides só em testes de integração; testar que todos os tipos registrados resolvem.', ['Dependências explícitas', 'Interface e fakes', 'Locator só na raiz', 'Teste de resolução do registro', 'Overrides/escopos'])
],
'fl-13': [
  mc('fl-13-e1', 2, 'Qual a regra de dependência da Clean Architecture?', ['O domínio depende da UI', 'As camadas externas dependem das internas: o domínio não conhece Flutter, banco nem rede', 'Todas dependem de todas', 'O banco depende da UI'], 1, 'Verificada no laboratório lendo os imports.'),
  tf('fl-13-e2', 3, 'Medido: o detector de dependências apontou 2 violações em um arquivo de domínio sintético que importava package:flutter e ../dados.', true, 'Provar que o detector funciona é parte do teste.'),
  code('fl-13-e3', 'Implemente §violacoes(camadas, proibidos)§: §camadas\' é {nome: {arquivo: [linhas de import]}} e §proibidos\' é {nome: [trechos proibidos]}. Devolva a lista ORDENADA de strings §"camada/arquivo: linha"§ para cada linha que comece com §"import "§ e contenha algum trecho proibido da sua camada. Camada sem lista de proibidos não gera violação.', 'violacoes', 'function violacoes(camadas, proibidos) {\n  // seu código aqui\n}\n', ['Filtre só as linhas que começam com "import ".', 'Ordene o resultado no fim.'], [{ name: 'violação sintética', code: R`const camadas = { dominio: { 'x.dart': ["import 'package:flutter/material.dart';", "import '../dados/a.dart';", "import 'resultado.dart';", '// import flutter'] }, dados: { 'y.dart': ["import '../dominio/p.dart';"] } };
const proibidos = { dominio: ['package:flutter', '../dados'], dados: ['package:flutter/'] };
assert.equal(JSON.stringify(violacoes(camadas, proibidos)), JSON.stringify(["dominio/x.dart: import '../dados/a.dart';", "dominio/x.dart: import 'package:flutter/material.dart';"]));` }, { name: 'sem violação', code: R`assert.equal(JSON.stringify(violacoes({ dominio: { 'a.dart': ["import 'b.dart';"] } }, { dominio: ['dart:io'] })), '[]');
assert.equal(JSON.stringify(violacoes({ apresentacao: { 'a.dart': ["import '../dados/x.dart';"] } }, {})), '[]');` }], R`function violacoes(camadas, proibidos) {
  const r = [];
  for (const [camada, arquivos] of Object.entries(camadas)) {
    const lista = proibidos[camada] || [];
    for (const [arq, linhas] of Object.entries(arquivos)) for (const l of linhas) {
      if (l.startsWith('import ') && lista.some((p) => l.includes(p))) r.push(camada + '/' + arq + ': ' + l);
    }
  }
  return r.sort();
}`, 'Mesma ideia do teste de arquitetura em Dart (20 imports verificados).'),
  { id: 'fl-13-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o elemento do laboratório à camada.', pairs: [['Dinheiro e Pedido (com invariantes)', 'dominio'], ['PedidoDto e PedidoRepositorioMemoria', 'dados'], ['PedidoCubit e seus estados selados', 'apresentacao'], ['PedidoRepositorio (interface)', 'dominio (porta)']], explanation: 'A porta fica no domínio e a implementação em dados.' },
  open('fl-13-e5', 'Uma equipe quer adotar Clean Architecture em um app CRUD simples de 5 telas e outro com regras de preço complexas. Dê o parecer para cada um e como evitar a cerimônia inútil.', 'Para o CRUD de 5 telas sem regras: arquitetura enxuta (repositório fino + estado + UI, package by feature), sem casos de uso triviais nem mapeamentos redundantes; para o app com regras de preço complexas: domínio em Dart puro (objetos de valor como Dinheiro, entidades com invariantes, casos de uso), portas e implementações na camada de dados, DTOs separados, testes do domínio sem Flutter (rápidos) e verificação automática da regra de dependência (o laboratório leu 20 imports em 8 arquivos). Evite cerimônia: crie casos de uso e DTOs quando houver regra ou formato divergente; evolua a arquitetura conforme a complexidade, medindo o custo.', ['Parecer por contexto', 'Domínio puro e portas', 'DTOs e testes sem Flutter', 'Verificação da regra de dependência', 'Evitar cerimônia'])
],
'fl-14': [
  mc('fl-14-e1', 2, 'O que o teste de widget (flutter test) NÃO mede?', ['Contagem de builds', 'Tamanhos e posições de layout', 'Desempenho real de renderização em GPU', 'Estados e navegação'], 2, 'Para isso, use profile em dispositivo e o DevTools.'),
  tf('fl-14-e2', 3, 'Medido: a cobertura do mini-domínio foi de 92,2% (59 de 64 linhas), o que prova que não há defeitos nele.', false, 'Cobertura mostra lacunas, não qualidade.'),
  code('fl-14-e3', 'Implemente §coberturaLcov(texto)§: recebe o conteúdo de um §lcov.info§ (blocos §SF:arquivo§, §LF:linhas§, §LH:executadas§, §end_of_record§). Devolva §{ arquivos, total }§: §arquivos§ é uma lista de §{ arquivo, cobertas, linhas }§ na ordem de aparição e §total\' é §{ cobertas, linhas, pct }§ com §pct§ arredondado a 1 casa (§0§ se não houver linhas).', 'coberturaLcov', 'function coberturaLcov(texto) {\n  // seu código aqui\n}\n', ['Percorra as linhas guardando o SF atual.', 'No end_of_record, empilhe o arquivo.'], [{ name: 'dados do laboratório', code: R`const t = 'SF:lib/dominio/dinheiro.dart\nDA:1,1\nLF:9\nLH:6\nend_of_record\nSF:lib/dominio/pedido.dart\nLF:7\nLH:7\nend_of_record\nSF:lib/apresentacao/pedido_cubit.dart\nLF:14\nLH:12\nend_of_record\n';
const r = coberturaLcov(t);
assert.equal(r.arquivos.length, 3); assert.equal(JSON.stringify(r.arquivos[0]), '{"arquivo":"lib/dominio/dinheiro.dart","cobertas":6,"linhas":9}');
assert.equal(JSON.stringify(r.total), '{"cobertas":25,"linhas":30,"pct":83.3}');` }, { name: 'vazio', code: R`assert.equal(JSON.stringify(coberturaLcov('')), '{"arquivos":[],"total":{"cobertas":0,"linhas":0,"pct":0}}');` }], R`function coberturaLcov(texto) {
  const arquivos = []; let atual = null;
  for (const l of texto.split('\n')) {
    if (l.startsWith('SF:')) atual = { arquivo: l.slice(3), cobertas: 0, linhas: 0 };
    else if (l.startsWith('LF:') && atual) atual.linhas = Number(l.slice(3));
    else if (l.startsWith('LH:') && atual) atual.cobertas = Number(l.slice(3));
    else if (l === 'end_of_record' && atual) { arquivos.push(atual); atual = null; }
  }
  const cobertas = arquivos.reduce((s, a) => s + a.cobertas, 0); const linhas = arquivos.reduce((s, a) => s + a.linhas, 0);
  return { arquivos, total: { cobertas, linhas, pct: linhas ? Math.round(1000 * cobertas / linhas) / 10 : 0 } };
}`, 'Mesma soma de LH/LF usada para os 92,2% do laboratório.'),
  open('fl-14-e4', 'Defina a estratégia de testes de um app Flutter com Bloc, API REST, SQLite e login, citando tipos de teste, ferramentas, o que cada um garante e o que fica sem cobertura.', 'Pirâmide: muitos testes unitários de domínio, casos de uso, DTOs e repositórios com fakes/servidor local (milissegundos); bloc_test para sequências de estados; testes de widget por tela (estados, layout em 320 px e fonte 200% capturando exceções, navegação com go_router, animações com pump); testes do SQLite com banco em memória e migrações; testes de API com MockClient/servidor local cobrindo 404/503/timeout/formato; poucos integration_test em dispositivo para fluxos críticos (login, compra), golden tests onde fizer sentido. Cobertura para achar lacunas (92,2% no laboratório), análise e testes em CI. Sem cobertura: renderização real, desempenho, plugins nativos e permissões, lojas, redes reais.', ['Pirâmide e ferramentas', 'Cenários de falha e layout', 'Banco e rede', 'Integração em dispositivo', 'Limites e CI'])
],
'fl-15': [
  mc('fl-15-e1', 2, 'Quando usar uma animação explícita em vez de implícita?', ['Sempre', 'Quando for preciso repetir, reverter, pausar, sincronizar ou reagir a gestos', 'Nunca', 'Só na web'], 1, 'Implícitas cobrem a maioria dos casos sem controller.'),
  tf('fl-15-e2', 3, 'Medido: a curva easeIn em t = 0,5 vale 0,316 e a easeOut 0,684.', true, 'easeIn começa devagar e cobre menos trajeto na metade do tempo.'),
  code('fl-15-e3', 'Modele a animação por tempo. Implemente §valorAnimacao(t, duracao, de, para, curva)§: §t\' em ms; a fração = clamp(t/duracao, 0, 1); a curva é §\'linear\'§ (f=x), §\'easeIn\'§ (f = x², aproximação) ou §\'easeOut\'§ (f = 1-(1-x)²); o valor é §de + (para-de)*f§ arredondado a 1 casa. Curva desconhecida lança §Error(\'curva inválida: x\')§.', 'valorAnimacao', 'function valorAnimacao(t, duracao, de, para, curva) {\n  // seu código aqui\n}\n', ['Limite a fração entre 0 e 1.', 'Use um objeto com as funções das curvas.'], [{ name: 'linear do laboratório', code: R`assert.equal(valorAnimacao(0, 200, 100, 300, 'linear'), 100); assert.equal(valorAnimacao(50, 200, 100, 300, 'linear'), 150); assert.equal(valorAnimacao(100, 200, 100, 300, 'linear'), 200); assert.equal(valorAnimacao(200, 200, 100, 300, 'linear'), 300); assert.equal(valorAnimacao(999, 200, 100, 300, 'linear'), 300);` }, { name: 'curvas e erro', code: R`assert.equal(valorAnimacao(250, 500, 0, 100, 'easeIn'), 25); assert.equal(valorAnimacao(250, 500, 0, 100, 'easeOut'), 75);
assert.throws(() => valorAnimacao(1, 10, 0, 1, 'x'), 'curva inválida: x');` }], R`function valorAnimacao(t, duracao, de, para, curva) {
  const curvas = { linear: (x) => x, easeIn: (x) => x * x, easeOut: (x) => 1 - (1 - x) * (1 - x) };
  if (!curvas[curva]) throw new Error('curva inválida: ' + curva);
  const x = Math.min(1, Math.max(0, t / duracao));
  return Math.round((de + (para - de) * curvas[curva](x)) * 10) / 10;
}`, 'O linear reproduz 100, 150, 200 e 300 px do AnimatedContainer.'),
  code('fl-15-e4', 'Implemente §quadros(duracaoMs, passoMs)§: número de quadros de §passoMs\' ms necessários para uma animação de §duracaoMs\' ms terminar (arredondado para cima). §passoMs <= 0§ lança §Error(\'passo inválido\')§.', 'quadros', 'function quadros(duracaoMs, passoMs) {\n  // seu código aqui\n}\n', ['Math.ceil da divisão.', 'Valide o passo.'], [{ name: 'laboratório', code: R`assert.equal(quadros(500, 16), 32); assert.equal(quadros(500, 8), 63); assert.equal(quadros(16, 16), 1);` }, { name: 'bordas', code: R`assert.equal(quadros(0, 16), 0); assert.throws(() => quadros(100, 0), 'passo inválido');` }], R`function quadros(duracaoMs, passoMs) {
  if (passoMs <= 0) throw new Error('passo inválido');
  return Math.ceil(duracaoMs / passoMs);
}`, '500 ms em passos de 16 ms: 32 quadros (medido).', 15),
  open('fl-15-e5', 'Uma tela de lista tem um cartão que cresce ao tocar e um carregamento infinito. Desenhe as animações, o gerenciamento de recursos e os testes.', 'Cartão: AnimatedContainer/AnimatedSize implícito (sem controller). Carregamento: AnimationController(repeat) em State com SingleTickerProviderStateMixin e dispose, animando uma transformação (RotationTransition) isolada com RepaintBoundary e AnimatedBuilder com child. Respeitar reduzir movimento. Testes: pump(Duration) para afirmar valores intermediários (100→150→200→300), conferir que o widget removido não deixa exceção de ticker, pumpAndSettle apenas nas animações finitas; medir a suavidade em profile em dispositivo.', ['Implícita para o cartão', 'Explícita com dispose', 'Transform/RepaintBoundary', 'Testes por tempo', 'Medição em dispositivo'])
],
'fl-16': [
  mc('fl-16-e1', 2, 'Qual navegação o laboratório escolheu para 600 e 839 px?', ['NavigationBar', 'NavigationRail', 'Menu lateral permanente', 'Nenhuma'], 1, 'Classe média: 600 a < 840 dp.'),
  tf('fl-16-e2', 3, 'Para decidir o layout, é melhor usar Platform.isIOS do que o tamanho da janela.', false, 'A classe de tamanho da janela é a base; a plataforma serve para estilo e comportamento.'),
  code('fl-16-e3', 'Implemente §navegacaoPara(largura)§: devolve §{ classe, componente }§: §< 600§ → §compacta/NavigationBar§; §600 ≤ largura < 840§ → §media/NavigationRail§; §≥ 840§ → §expandida/menu lateral§. Largura §<= 0§ ou não numérica lança §Error(\'largura inválida\')§.', 'navegacaoPara', 'function navegacaoPara(largura) {\n  // seu código aqui\n}\n', ['Valide o número primeiro.', 'Fronteiras: 600 e 840 (inclui o limite inferior).'], [{ name: 'larguras do laboratório', code: R`assert.equal(JSON.stringify(navegacaoPara(360)), '{"classe":"compacta","componente":"NavigationBar"}');
assert.equal(JSON.stringify(navegacaoPara(600)), '{"classe":"media","componente":"NavigationRail"}'); assert.equal(JSON.stringify(navegacaoPara(839)), '{"classe":"media","componente":"NavigationRail"}');
assert.equal(JSON.stringify(navegacaoPara(840)), '{"classe":"expandida","componente":"menu lateral"}'); assert.equal(navegacaoPara(599.9).classe, 'compacta');` }, { name: 'inválidas', code: R`assert.throws(() => navegacaoPara(0), 'largura inválida'); assert.throws(() => navegacaoPara('x'), 'largura inválida'); assert.throws(() => navegacaoPara(-5), 'largura inválida');` }], R`function navegacaoPara(largura) {
  if (typeof largura !== 'number' || !(largura > 0)) throw new Error('largura inválida');
  if (largura < 600) return { classe: 'compacta', componente: 'NavigationBar' };
  if (largura < 840) return { classe: 'media', componente: 'NavigationRail' };
  return { classe: 'expandida', componente: 'menu lateral' };
}`, 'Mesma regra do responsivo_test.dart.', 20),
  { id: 'fl-16-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Para componentes reutilizáveis use [[0]] (restrições do pai); para a estrutura global use MediaQuery.[[1]]', answers: [['LayoutBuilder'], ['sizeOf']], explanation: 'sizeOf depende só do tamanho e evita reconstruções por outros aspectos.' },
  open('fl-16-e5', 'Planeje a adaptação de um app de e-mail (lista e leitura) de celular para tablet e desktop, com testes e acessibilidade.', 'Classes de tamanho: compacta → lista e leitura em telas separadas com NavigationBar; média → NavigationRail e lista; expandida → três painéis (menu, lista, leitura) lado a lado, mesmo estado/lógica com apresentações diferentes; LayoutBuilder nos componentes e MediaQuery.sizeOf na estrutura; largura de leitura limitada; teclado, foco, hover, atalhos e seleção de texto para web/desktop; fonte em 200% sem overflow; testes de widget em 320, 360, 600, 839, 840 e 1280 px com takeException e afirmando o componente de navegação; golden por tamanho e teste em dobráveis (não executados).', ['Classes de tamanho e painéis', 'Estado compartilhado', 'Entrada por mouse/teclado/foco', 'Testes por largura e fonte', 'Dobráveis e goldens'])
],
'fl-17': [
  mc('fl-17-e1', 2, 'Em que modo se mede o desempenho de um app Flutter?', ['Debug', 'Profile em dispositivo real', 'No emulador sempre', 'Em flutter test'], 1, 'Debug é lento de propósito e o teste não usa GPU nem tempo real de quadro.'),
  tf('fl-17-e2', 3, 'Medido: sem RepaintBoundary um CustomPaint repintou +10 vezes quando o irmão mudava 10 vezes; com ele, +0.', true, 'Camadas isolam a pintura.'),
  code('fl-17-e3', 'Modele a virtualização. Implemente §linhasConstruidas({ total, viewport, itemAltura, scroll, cache })§: o número de itens que o builder cria em uma lista rolada a §scroll§ px: primeiro visível = §floor(scroll/itemAltura)§; último visível = §ceil((scroll+viewport)/itemAltura) - 1§; some §cache§ itens de margem em cada lado (limitando a [0, total-1]). Devolva a contagem (último - primeiro + 1) ou 0 se §total§ for 0.', 'linhasConstruidas', 'function linhasConstruidas({ total, viewport, itemAltura, scroll, cache }) {\n  // seu código aqui\n}\n', ['Calcule primeiro e último visíveis.', 'Aplique a margem e depois o clamp.'], [{ name: 'sem cache e com cache', code: R`assert.equal(linhasConstruidas({ total: 10000, viewport: 600, itemAltura: 50, scroll: 0, cache: 0 }), 12);
assert.equal(linhasConstruidas({ total: 10000, viewport: 600, itemAltura: 50, scroll: 5000, cache: 0 }), 12);
assert.equal(linhasConstruidas({ total: 10000, viewport: 600, itemAltura: 50, scroll: 5000, cache: 5 }), 22);` }, { name: 'bordas', code: R`assert.equal(linhasConstruidas({ total: 0, viewport: 600, itemAltura: 50, scroll: 0, cache: 3 }), 0);
assert.equal(linhasConstruidas({ total: 5, viewport: 600, itemAltura: 50, scroll: 0, cache: 3 }), 5);
assert.equal(linhasConstruidas({ total: 100, viewport: 600, itemAltura: 50, scroll: 0, cache: 5 }), 17);` }], R`function linhasConstruidas({ total, viewport, itemAltura, scroll, cache }) {
  if (total === 0) return 0;
  const primeiro = Math.max(0, Math.floor(scroll / itemAltura) - cache);
  const ultimo = Math.min(total - 1, Math.ceil((scroll + viewport) / itemAltura) - 1 + cache);
  return ultimo - primeiro + 1;
}`, 'No laboratório o viewport de 600 px com cacheExtent padrão construiu 17 linhas (12 visíveis + margem).', 25),
  { id: 'fl-17-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o artefato ao tamanho medido (app mínimo).', pairs: [['APK debug', '146,1 MB'], ['APK release (todas as ABIs)', '43,4 MB'], ['APK release arm64 (split)', '15,3 MB'], ['AAB release', '43,7 MB']], explanation: 'Medidos no app_build com Flutter 3.44.0.' },
  open('fl-17-e5', 'Uma tela de feed trava ao rolar em aparelhos modestos. Descreva como diagnosticar com o DevTools e quais correções tentar, e como evitar regressões.', 'Reproduzir em profile em um aparelho modesto; no DevTools Performance ver qual thread (UI ou raster) estoura o orçamento de ≈ 16 ms e abrir o CPU Profiler/Track widget rebuilds. Se for a UI: ListView.builder com itens simples, const, setState menor, select/buildWhen, parsing/imagens fora da thread (isolate, cacheWidth/Height). Se for raster: RepaintBoundary em partes caras (+10 contra +0 repinturas), evitar Opacity/saveLayer/sombras e clipes pesados, imagens redimensionadas. Medir antes/depois; guardar benchmarks (integration_test/flutter drive) e orçamentos de tamanho em CI. O laboratório não executou DevTools nem dispositivo.', ['Profile em dispositivo', 'Thread de UI x raster', 'Correções por causa', 'Medição antes e depois', 'Regressões em CI'])
],
'fl-18': [
  mc('fl-18-e1', 2, 'Qual mensagem push é tratada pelo app e pode não exibir nada?', ['Notificação', 'Mensagem de dados', 'Banner', 'Alerta do sistema'], 1, 'A de dados serve de gatilho de sincronização.'),
  tf('fl-18-e2', 3, 'O push é um transporte confiável de dados, com entrega garantida e imediata.', false, 'Não há garantia: use como gatilho e sincronize.'),
  code('fl-18-e3', 'Implemente §tratarPayload(j)§ (JS): devolve §{ tipo: \'notificacao\', id, titulo, corpo, rota }§ se §j\' tem §messageId\' string, §notification\' com §title\' e §body\' strings e §data\' objeto (§rota\' = §data.rota\' se for string iniciada em §/\'; senão §null\'); §{ tipo: \'silenciosa\', id, dados }§ se tem §messageId\' e §data\' objeto (sem notification; dados com valores convertidos a texto); §{ tipo: \'invalida\', motivo: \'sem messageId\' }§ se tem §notification\' mas não §messageId\'; senão §{ tipo: \'invalida\', motivo: \'formato desconhecido\' }§.', 'tratarPayload', 'function tratarPayload(j) {\n  // seu código aqui\n}\n', ['Teste as formas na ordem do enunciado.', 'Rotas só se começarem com /.'], [{ name: 'tipos do laboratório', code: R`const n = tratarPayload({ messageId: 'm1', notification: { title: 'Pedido enviado', body: 'Chega amanhã' }, data: { rota: '/pedido/42' } });
assert.equal(JSON.stringify(n), '{"tipo":"notificacao","id":"m1","titulo":"Pedido enviado","corpo":"Chega amanhã","rota":"/pedido/42"}');
const s = tratarPayload({ messageId: 'm2', data: { sync: 'pedidos', n: 3 } });
assert.equal(JSON.stringify(s), '{"tipo":"silenciosa","id":"m2","dados":{"sync":"pedidos","n":"3"}}');` }, { name: 'inválidas e rota externa', code: R`assert.equal(tratarPayload({ notification: { title: 'x', body: 'y' } }).motivo, 'sem messageId'); assert.equal(tratarPayload({ foo: 1 }).motivo, 'formato desconhecido');
const e = tratarPayload({ messageId: 'm3', notification: { title: 'a', body: 'b' }, data: { rota: 'https://malicioso.exemplo' } }); assert.equal(e.rota, null);` }], R`function tratarPayload(j) {
  const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  if (obj(j) && typeof j.messageId === 'string' && obj(j.notification) && typeof j.notification.title === 'string' && typeof j.notification.body === 'string' && obj(j.data)) {
    const rota = typeof j.data.rota === 'string' && j.data.rota.startsWith('/') ? j.data.rota : null;
    return { tipo: 'notificacao', id: j.messageId, titulo: j.notification.title, corpo: j.notification.body, rota };
  }
  if (obj(j) && typeof j.messageId === 'string' && obj(j.data)) {
    const dados = {}; for (const [k, v] of Object.entries(j.data)) dados[k] = String(v);
    return { tipo: 'silenciosa', id: j.messageId, dados };
  }
  if (obj(j) && obj(j.notification)) return { tipo: 'invalida', motivo: 'sem messageId' };
  return { tipo: 'invalida', motivo: 'formato desconhecido' };
}`, 'Equivale ao switch com patterns do push_test.dart (inclusive a rota interna).'),
  code('fl-18-e4', 'Implemente §deduplicar(ids)§: devolve os ids na ordem da PRIMEIRA ocorrência, sem repetição (como no laboratório: §m1, m2, m1, m1§ → §[m1, m2]§).', 'deduplicar', 'function deduplicar(ids) {\n  // seu código aqui\n}\n', ['Use um Set.', 'Preserve a ordem.'], [{ name: 'laboratório', code: R`assert.equal(JSON.stringify(deduplicar(['m1', 'm2', 'm1', 'm1'])), '["m1","m2"]');` }, { name: 'vazio e únicos', code: R`assert.equal(JSON.stringify(deduplicar([])), '[]'); assert.equal(JSON.stringify(deduplicar(['a', 'b'])), '["a","b"]');` }], R`function deduplicar(ids) {
  const vistos = new Set();
  return ids.filter((id) => !vistos.has(id) && vistos.add(id));
}`, '4 entregas viraram 2 processadas.', 10),
  open('fl-18-e5', 'Descreva como implementar notificações de pedido com abertura direta da tela, respeitando permissões e segurança, e o que testaria sem dispositivo.', 'Fluxo: pedir a permissão no momento certo (POST_NOTIFICATIONS no Android 13+, autorização no iOS, uma única chance), registrar o token no servidor e tratar renovações; mensagens combinadas com data.rota; app em primeiro plano (onMessage), segundo plano (onMessageOpenedApp) e encerrado (getInitialMessage); navegação por go_router com redirect de login. Segurança: payload é entrada externa: validar com tipos selados, aceitar só rotas internas, deduplicar por messageId, não enviar dados sensíveis no corpo (buscar autenticado ao abrir), credenciais do FCM só no servidor. Sem dispositivo: testes de unidade do tratamento de payloads, roteamento e deduplicação (como no laboratório); entrega e permissões exigem dispositivo e conta.', ['Permissões e token', 'Os três estados do app', 'Validação e rotas permitidas', 'Dados sensíveis e credenciais', 'O que é testável sem dispositivo'])
],
'fl-19': [
  mc('fl-19-e1', 2, 'O que lança MissingPluginException?', ['Erro de rede', 'Chamar um canal sem implementação nativa registrada', 'Overflow de layout', 'Um erro de SQL'], 1, 'Medido: sem handler registrado.'),
  tf('fl-19-e2', 3, 'O StandardMessageCodec aceita DateTime diretamente.', false, 'Lançou ArgumentError no laboratório: converta para milissegundos ou texto.'),
  code('fl-19-e3', 'Implemente §suportadoPeloCodec(valor)§: verdadeiro para §null§, boolean, number, string, listas e mapas (chaves string) cujos elementos também sejam suportados (recursivo); falso para §Date§, funções, símbolos e objetos de classes (que não sejam objetos literais ou arrays).', 'suportadoPeloCodec', 'function suportadoPeloCodec(valor) {\n  // seu código aqui\n}\n', ['Trate os primitivos primeiro.', 'Para objetos, aceite apenas literais (Object.prototype).'], [{ name: 'suportados', code: R`assert.equal(suportadoPeloCodec({ i: 1, d: 1.5, s: 'é', l: [1, 2], n: null, b: true }), true); assert.equal(suportadoPeloCodec([]), true);` }, { name: 'não suportados', code: R`assert.equal(suportadoPeloCodec(new Date()), false); assert.equal(suportadoPeloCodec({ d: new Date() }), false); assert.equal(suportadoPeloCodec(() => 1), false); assert.equal(suportadoPeloCodec([1, [new Map()]]), false);` }], R`function suportadoPeloCodec(v) {
  if (v === null || ['boolean', 'number', 'string'].includes(typeof v)) return true;
  if (Array.isArray(v)) return v.every(suportadoPeloCodec);
  if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.values(v).every(suportadoPeloCodec);
  return false;
}`, 'Resume o que o codec padrão aceita (DateTime foi recusado).'),
  { id: 'fl-19-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a situação (medida) ao resultado no Dart.', pairs: [['Lado nativo devolve result.error("SEM_PERMISSAO", ...)', 'PlatformException'], ['Nenhum handler registrado', 'MissingPluginException'], ['invokeMethod("nivel") com handler que devolve 87', '87'], ['Mapa com 6 tipos básicos', '54 bytes no codec']], explanation: 'Resultados do canal_test.dart.' },
  open('fl-19-e5', 'Seu app precisa ler o nível de bateria (Android) e uma informação do Keychain (iOS). Escolha entre plugin, MethodChannel, Pigeon e FFI e descreva o teste de cada lado.', 'Primeiro procurar plugins mantidos (battery_plus, flutter_secure_storage); se não houver, MethodChannel com nome único (lab.academia/bateria), Kotlin (BatteryManager) e Swift; preferir Pigeon para contratos tipados; FFI se for uma biblioteca C. Tratar PlatformException e MissingPluginException (plataforma sem implementação), converter tipos não suportados, trabalho nativo pesado fora da thread principal. Testes: Dart com setMockMethodCallHandler (87, erros, ausência); Kotlin compilado no build (como o APK do laboratório) e testes unitários na JVM; Swift com XCTest no macOS; fluxo completo em dispositivo (não executado aqui).', ['Plugin x canal x Pigeon x FFI', 'Erros e plataformas sem suporte', 'Tipos e threads', 'Testes do lado Dart', 'Testes do lado nativo e dispositivo'])
],
'fl-20': [
  mc('fl-20-e1', 2, 'O que o apksigner mostrou sobre o APK de release gerado sem configuração?', ['Assinado com a chave de produção', 'Assinado com o certificado CN=Android Debug, que a Play rejeita', 'Não assinado', 'Assinado pela Apple'], 1, 'Medido; é preciso configurar a assinatura de upload.'),
  tf('fl-20-e2', 3, 'A ofuscação (--obfuscate) protege segredos guardados no app.', false, 'Dificulta a engenharia reversa, mas não impede; segredos não devem estar no app.'),
  code('fl-20-e3', 'Implemente §parseVersao(texto)§ para o formato do pubspec §"X.Y.Z+B"§: devolve §{ nome, build }§ (§nome\' string "X.Y.Z", §build\' inteiro). Sem §+B§, build = 1. Formato inválido (não três números separados por ponto, ou build não inteiro positivo) lança §Error(\'versão inválida: texto\')§. Implemente também §podeEnviar(atual, nova)§: verdadeiro se o build novo for MAIOR que o atual (ambos os textos).', 'parseVersao', 'function parseVersao(texto) {\n  // seu código aqui\n}\nfunction podeEnviar(atual, nova) {\n  // seu código aqui\n}\n', ['Use uma expressão regular.', 'podeEnviar compara apenas o build.'], [{ name: 'parse', code: R`assert.equal(JSON.stringify(parseVersao('1.2.3+45')), '{"nome":"1.2.3","build":45}'); assert.equal(JSON.stringify(parseVersao('2.0.0')), '{"nome":"2.0.0","build":1}');` }, { name: 'inválidas e envio', code: R`assert.throws(() => parseVersao('1.2+3'), 'versão inválida: 1.2+3'); assert.throws(() => parseVersao('1.2.3+0'), 'versão inválida: 1.2.3+0'); assert.throws(() => parseVersao('abc'), 'versão inválida: abc');
assert.equal(podeEnviar('1.2.3+45', '1.2.4+46'), true); assert.equal(podeEnviar('1.2.3+45', '1.3.0+45'), false);` }], R`function parseVersao(texto) {
  const m = /^(\d+\.\d+\.\d+)(?:\+(\d+))?$/.exec(texto);
  if (!m) throw new Error('versão inválida: ' + texto);
  const build = m[2] === undefined ? 1 : Number(m[2]);
  if (!(build >= 1)) throw new Error('versão inválida: ' + texto);
  return { nome: m[1], build };
}
function podeEnviar(atual, nova) { return parseVersao(nova).build > parseVersao(atual).build; }`, 'A Play exige versionCode crescente a cada envio.'),
  { id: 'fl-20-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete com os valores medidos.', code: 'APK release com todas as ABIs: [[0]] MB; só arm64: [[1]] MB; o formato que a Play exige para novos apps é o [[2]]', answers: [['43,4', '43.4'], ['15,3', '15.3'], ['AAB']], explanation: 'Medidos no app_build.' },
  open('fl-20-e5', 'Descreva o checklist para a primeira publicação de um app Flutter nas duas lojas, incluindo assinatura, versionamento, políticas e liberação.', 'Android: AAB assinado com chave de upload (Play App Signing), versionCode crescente, conferir com apksigner que não é o certificado de debug, símbolos de ofuscação guardados, ficha da loja, política de privacidade, Data safety coerente com o app e SDKs, trilha interna e fechada, liberação em etapas. iOS: macOS, conta Apple Developer, certificados/perfis, Bundle ID, flutter build ipa, TestFlight, privacy labels, textos de uso de permissões, Sign in with Apple se houver login social, revisão. Em ambos: testar em dispositivos reais, permissões mínimas, monitorar crashes, servidor compatível com versões antigas, segredos fora do app, CI com segredos protegidos. O laboratório executou apenas os builds Android e a verificação de assinatura.', ['Assinatura e Play App Signing', 'Versionamento e símbolos', 'Políticas e privacidade', 'Fluxo iOS e TestFlight', 'Liberação em etapas e monitoramento'])
],
'fl-21': [
  mc('fl-21-e1', 2, 'Qual a ordem de falha rápida recomendada no CI?', ['Build, depois analyze', 'Format, analyze, test e só então build', 'Test, depois format', 'Publicar primeiro'], 1, 'Etapas baratas primeiro economizam tempo.'),
  tf('fl-21-e2', 3, 'O actionlint executa o workflow no GitHub para verificar se funciona.', false, 'Só analisa a sintaxe e as expressões estaticamente.'),
  code('fl-21-e3', 'Implemente §ordenarJobs(jobs)§: §jobs\' é {nome: {needs: [nomes]}}. Devolva a ordem de execução (lista) em que cada job aparece depois de todos os seus §needs§ (ordenação topológica estável: entre os prontos, siga a ordem de declaração). Dependência inexistente lança §Error(\'job inexistente: x\')§ e ciclo lança §Error(\'ciclo entre jobs\')§.', 'ordenarJobs', 'function ordenarJobs(jobs) {\n  // seu código aqui\n}\n', ['Valide as dependências antes.', 'Repita escolhendo o primeiro job cujos needs já foram executados.'], [{ name: 'workflow do laboratório', code: R`const j = { qualidade: { needs: [] }, android: { needs: ['qualidade'] }, ios: { needs: ['qualidade'] } };
assert.equal(JSON.stringify(ordenarJobs(j)), '["qualidade","android","ios"]');
assert.equal(JSON.stringify(ordenarJobs({ b: { needs: ['a'] }, a: { needs: [] } })), '["a","b"]');` }, { name: 'erros', code: R`assert.throws(() => ordenarJobs({ a: { needs: ['x'] } }), 'job inexistente: x');
assert.throws(() => ordenarJobs({ a: { needs: ['b'] }, b: { needs: ['a'] } }), 'ciclo entre jobs');` }], R`function ordenarJobs(jobs) {
  const nomes = Object.keys(jobs);
  for (const n of nomes) for (const d of jobs[n].needs) if (!jobs[d]) throw new Error('job inexistente: ' + d);
  const feitos = []; const restantes = [...nomes];
  while (restantes.length) {
    const i = restantes.findIndex((n) => jobs[n].needs.every((d) => feitos.includes(d)));
    if (i < 0) throw new Error('ciclo entre jobs');
    feitos.push(restantes.splice(i, 1)[0]);
  }
  return feitos;
}`, 'É o que o campo needs do GitHub Actions define.'),
  { id: 'fl-21-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a ferramenta ao papel.', pairs: [['GitHub Actions', 'CI/CD integrado ao repositório'], ['fastlane', 'Automação de build, assinatura e envio às lojas'], ['Codemagic', 'CI/CD focado em Flutter e mobile, com macOS na nuvem'], ['actionlint', 'Verificador estático de workflows']], explanation: 'Papéis das ferramentas.' },
  open('fl-21-e5', 'Projete o pipeline de CI/CD de um app Flutter com equipe de 6 pessoas: etapas, gatilhos, caches, segredos, ambientes e métricas, usando os tempos medidos.', 'CI em PR: format, analyze --fatal-infos, test --coverage (43 testes em 13,7 s sem carga), cache de pub/Gradle/SDK, concorrência com cancelamento e permissões mínimas; PRs de forks sem segredos. CD na main/tag: AAB ofuscado com símbolos guardados (22,6 s com cache; 253 s na primeira vez no ambiente limpo), keystore base64 em secret restrito e ambiente protegido com aprovação, envio à trilha interna e TestFlight (job macOS), liberação em etapas; número de build automático; versões fixas do Flutter/actions; validar workflows com actionlint; métricas de duração por etapa, taxa de falha e instabilidade; notificações. Mesmos comandos localmente.', ['PR x main/tag', 'Cache e tempos medidos', 'Segredos e ambientes protegidos', 'Assinatura, símbolos e trilhas', 'Métricas e validação do workflow'])
]
};

export const assessment = {
  id: 'flutter', title: 'Avaliação final — Flutter', passPct: 70, minutes: 60,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual das árvores é recriada a cada build e é barata?', options: ['Element', 'RenderObject', 'Widget', 'Layer'], answer: 2, explanation: 'Widgets são descrições imutáveis; elementos e render objects são reaproveitados.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: sem chaves, remover o item A de uma lista fez o estado dele migrar para B ([B:2, C:0]).', answer: true, explanation: 'Com ValueKey: [B:0, C:0].' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições de rebuild (1 inicial + 10 mudanças de b + 1 de a).', code: 'Provider watch: 12 builds; select(a): 2\nRiverpod watch: 12; select(a): 2\nBlocBuilder: 12; com buildWhen(a): 2', lang: 'text', steps: [{ q: 'Quantos builds a menos teve cada consumidor filtrado?', answers: ['10'] }, { q: 'Por que o select(a) teve 2 builds?', answers: ['inicial e a mudança de a', 'build inicial e quando a mudou', 'inicial e a'] }], explanation: '12 − 2 = 10.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a regra central de layout do Flutter?', options: ['O filho define seu tamanho livremente', 'Restrições descem, tamanhos sobem e o pai define a posição', 'O pai ignora os filhos', 'Tamanhos descem e restrições sobem'], answer: 1, explanation: 'Base da explicação dos overflows e da altura ilimitada.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Para evitar "setState() called after dispose()", verifique [[0]] depois de um await; para listas grandes use ListView.[[1]]', answers: [['mounted'], ['builder']], explanation: 'Aulas 3 e 17.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que deixa a lista com altura ilimitada.', code: "Column(children: [\n  const Text('Título'),\n  ListView.builder(itemCount: n, itemBuilder: (_, i) => Text('linha $i')),\n])", answer: 3, explanation: 'Envolva o ListView em Expanded.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado.', pairs: [['1.000 inserções SQLite uma a uma', '5.826 ms'], ['1.000 inserções em batch', '32 ms'], ['APK release (todas as ABIs)', '43,4 MB'], ['Cobertura do mini-domínio', '92,2%']], explanation: 'Medições das aulas 10, 17 e 14.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que uma consulta GraphQL com HTTP 200 pode ter falhado?', options: ['Impossível', 'O servidor devolve errors no corpo com status 200', 'O JSON é inválido', 'Falta de TLS'], answer: 1, explanation: 'Verifique sempre o campo errors.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório publicou o app nas lojas, executou o Firebase real e testou push em dispositivo.', answer: false, explanation: 'Foram usados builds Android locais, fakes do Firebase e modelos de payload; sem lojas, sem projeto Firebase e sem dispositivos.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'O que a regra de dependência da Clean Architecture proíbe?', options: ['O domínio importar package:flutter ou a camada de dados', 'A UI chamar casos de uso', 'Usar interfaces', 'Testar o domínio'], answer: 0, explanation: 'O teste do laboratório leu 20 imports e acusou 2 violações sintéticas.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Descreva a arquitetura, os testes e o pipeline de entrega de um app Flutter de pedidos com login, lista, detalhes, offline e notificações, usando o que mediu neste curso.', model: 'Arquitetura por feature em camadas (domínio em Dart puro com objetos de valor e casos de uso; dados com DTOs, API REST com Resultado selado, prazos e retentativas, SQLite com batch e migrações; apresentação com Bloc/Riverpod e estados selados), DI na raiz (get_it/overrides), go_router com redirect e deep links de notificações, layout responsivo por classe de tamanho. Testes: unitários e de widget (layout em 320 px e fonte 200%, contagem de builds, navegação), bloc_test, banco em memória, fakes do Firebase; poucos de integração em dispositivo; regra de dependência verificada. Desempenho: ListView.builder, const, select/buildWhen, RepaintBoundary, isolates para JSON grande, medir em profile. Entrega: AAB assinado com Play App Signing, símbolos guardados, CI com format, analyze, test e build (segredos protegidos), TestFlight no macOS, liberação em etapas. Push como gatilho com payloads validados.', explanation: EXPL, rubric: ['Camadas e estado', 'Rede, banco e offline', 'Testes e regra de dependência', 'Desempenho com medições', 'Entrega, assinatura e CI'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que o resultado de flutter test não substitui medir em dispositivo?', options: ['Porque os testes são lentos', 'Porque o teste headless não usa GPU nem o tempo real de quadro', 'Porque o teste não cria widgets', 'Porque o teste só roda em iOS'], answer: 1, explanation: 'Use profile e DevTools em aparelhos reais.' }
  ]
};

export const project = {
  id: 'app-flutter-completo', name: 'App Flutter completo e testado: arquitetura, estado, rede, banco, navegação, UI adaptativa e entrega medida', lv: 'A', stack: 'Flutter 3.44 / Dart 3.12, go_router, Riverpod ou Bloc, http, SQLite, contêiner oficial (cirruslabs/flutter)', ds: ['flutter'],
  desc: 'Construa um **app Flutter de pedidos (dados sintéticos)** com **domínio em Dart puro (objetos de valor, entidades com invariantes, casos de uso), camada de dados com DTO, API REST local simulada (resultados selados, prazos, retentativas) e SQLite com migração, estado em Riverpod ou Bloc com estados selados, navegação com go_router (parâmetros, redirect, deep link), interface responsiva (compacta, média, expandida) e animações.** **Execute no contêiner oficial do Flutter: flutter analyze (limpo), testes unitários e de widget (layout em 320 px e fonte 200%, contagem de builds, navegação, ciclo de vida, estados), teste da regra de dependência, cobertura; construa APK/AAB release e MEÇA (tamanho por ABI, tempo de build, cobertura, rebuilds com e sem select/buildWhen, tempo de gravação com e sem batch), assine com uma chave de teste e verifique com apksigner; escreva o workflow de CI e valide com actionlint.** **Entregue um relatório com a arquitetura, os números e o que NÃO foi executado (dispositivos, lojas, Firebase real, push, DevTools).**',
  rf: ['Domínio em Dart puro com objetos de valor, invariantes e casos de uso testados sem Flutter', 'DTOs e repositório com Resultado selado, prazos, retentativas e validação de formato', 'SQLite com transações/batch, consultas parametrizadas e migração testada', 'Estado em Riverpod ou Bloc com estados selados e medição de rebuilds (watch x select/buildWhen)', 'go_router com parâmetros, redirect e deep link testados', 'Interface responsiva com NavigationBar, NavigationRail e menu lateral, testada em 320 a 1280 px e fonte 200%', 'Teste que verifica a regra de dependência entre camadas e relatório de cobertura', 'Builds release (AAB e APK por ABI), assinatura de teste verificada e workflow de CI validado com actionlint'],
  rnf: ['Execução em contêiner oficial, sem contas, lojas ou dispositivos', 'Dados sintéticos e chave de assinatura de teste descartável', 'Medições com condições declaradas e repetidas', 'Versões fixadas do Flutter e dos pacotes'],
  ac: ['flutter analyze sem problemas e todos os testes passam', 'Nenhum overflow nas larguras de 320 a 1280 px com fonte 200%', 'O domínio não importa Flutter nem dados (teste automatizado)', 'O relatório declara o que não foi executado (dispositivos, Play/App Store, Firebase, push, DevTools)'],
  ch: ['Adicionar integration_test e executar em um emulador', 'Trocar a API simulada por Firebase com Security Rules testadas no emulador', 'Implementar push com FCM e tratamento de payloads', 'Publicar na trilha interna da Play (fora do laboratório)']
};
