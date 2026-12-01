// C10.8 — Arquitetura de apps Flutter: exercícios, prova e projeto. Medições: Flutter 3.44 (C10.7) e Dart 3.14.1 (workspace + Melos 7). Desafios "code" em JavaScript.
const R = String.raw;
const P = 'flutter-arch-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';
const mc = (id, d, prompt, options, answer, explanation) => ({ id, type: 'mc', difficulty: d, points: 10, prompt, options, answer, explanation });
const tf = (id, d, prompt, answer, explanation) => ({ id, type: 'tf', difficulty: d, points: 10, prompt, answer, explanation });
const open = (id, prompt, model, rubric) => ({ id, type: 'open', difficulty: 3, points: 10, prompt, model, explanation: EXPL, rubric });
const code = (id, prompt, starter, hints, tests, solution, explanation, points = 25) => ({ id, type: 'code', difficulty: 3, points, prompt, lang: 'javascript', starter, hints, tests, solution, explanation });

export const exsets = {
'fa-01': [
  mc('fa-01-e1', 2, 'Qual a regra para uma feature usar outra no feature-first?', ['Importar qualquer arquivo', 'Importar só a API pública (barrel) da outra feature', 'Copiar os arquivos', 'Nunca interagir'], 1, 'Os internos ficam privados.'),
  tf('fa-01-e2', 3, 'A pasta shared deve receber qualquer código que "pode ser útil um dia".', false, 'Só o que 2+ features usam, para não virar lixeira.'),
  code('fa-01-e3', 'Implemente §violacoesFeatures(arquivos)§: §arquivos\' é uma lista de §{ caminho, imports }§ (caminhos como §"features/pedidos/dados/dto.dart"§; imports também são caminhos sob §lib/§). Regras: um arquivo em §features/X/...§ pode importar §core/...§, §shared/...§, qualquer caminho da própria feature X e APENAS §features/Y/Y.dart§ (API pública) de outra feature Y; um arquivo em §core/...§ não pode importar §features/...§. Devolva a lista ORDENADA de §"caminho -> import"§ violadores.', 'function violacoesFeatures(arquivos) {\n  // seu código aqui\n}\n', ['Extraia a feature do caminho com split("/").', 'A API pública é features/Y/Y.dart.'], [{ name: 'regras', code: R`const a = [
  { caminho: 'features/pedidos/apresentacao/tela.dart', imports: ['core/rede.dart', 'features/perfil/perfil.dart', 'features/perfil/dados/dto.dart', 'features/pedidos/dominio/pedido.dart'] },
  { caminho: 'core/rede.dart', imports: ['features/pedidos/pedidos.dart', 'shared/util.dart'] }
];
assert.equal(JSON.stringify(violacoesFeatures(a)), JSON.stringify(['core/rede.dart -> features/pedidos/pedidos.dart', 'features/pedidos/apresentacao/tela.dart -> features/perfil/dados/dto.dart']));` }, { name: 'sem violações', code: R`assert.equal(JSON.stringify(violacoesFeatures([{ caminho: 'features/a/a.dart', imports: ['shared/x.dart', 'features/b/b.dart'] }])), '[]'); assert.equal(JSON.stringify(violacoesFeatures([])), '[]');` }], R`function violacoesFeatures(arquivos) {
  const r = [];
  for (const a of arquivos) {
    const p = a.caminho.split('/');
    for (const i of a.imports) {
      const q = i.split('/');
      if (p[0] === 'core' && q[0] === 'features') r.push(a.caminho + ' -> ' + i);
      else if (p[0] === 'features' && q[0] === 'features' && q[1] !== p[1] && !(q.length === 3 && q[2] === q[1] + '.dart')) r.push(a.caminho + ' -> ' + i);
    }
  }
  return r.sort();
}`, 'Estende o teste de camadas do laboratório (20 imports, 0 violações) às features.'),
  open('fa-01-e4', 'Uma equipe tem lib/models, lib/views e lib/services com 300 arquivos e conflitos constantes. Proponha a migração para feature-first.', 'Mapear funcionalidades (pedidos, perfil, pagamento) e mover por feature, criando em cada uma dominio/dados/apresentacao e um arquivo público; extrair um core pequeno (rede, tema, erros) e shared só com o que 2+ features usam; migrar uma feature por vez com testes verdes; escrever o teste de imports (como o do laboratório) para impedir internos de outras features; comunicação por contratos e rotas; avaliar pacotes depois, medindo tempo de análise e conflitos.', ['Mapeamento por funcionalidade', 'API pública e core/shared pequenos', 'Migração incremental com testes', 'Teste automático de imports', 'Próximo passo: pacotes medidos'])
],
'fa-02': [
  mc('fa-02-e1', 2, 'O que o ViewModel não deve conhecer?', ['O repositório', 'Widgets e BuildContext', 'Os estados', 'Os casos de uso'], 1, 'Assim a lógica é testável sem UI.'),
  tf('fa-02-e2', 3, 'Medido: o PedidoCubit foi testado sem pumpWidget, com a sequência [Salvando, Criado(R$ 5.00)].', true, 'Lógica fora da UI.'),
  code('fa-02-e3', 'Substitua flags por estado selado. Implemente §estadoDeTela({ carregando, erro, dados })§: devolve §{ tipo: \'carregando\' }§, §{ tipo: \'erro\', mensagem }§, §{ tipo: \'vazio\' }§ (dados lista vazia) ou §{ tipo: \'dados\', itens }§. Combinações impossíveis lançam §Error(\'estado impossível\')§: carregando junto com erro; erro junto com dados não nulos; carregando=false sem erro e dados nulos.', 'function estadoDeTela({ carregando, erro, dados }) {\n  // seu código aqui\n}\n', ['Valide as impossíveis primeiro.', 'dados null significa "ainda não há".'], [{ name: 'válidos', code: R`assert.equal(JSON.stringify(estadoDeTela({ carregando: true, erro: null, dados: null })), '{"tipo":"carregando"}');
assert.equal(JSON.stringify(estadoDeTela({ carregando: false, erro: 'falhou', dados: null })), '{"tipo":"erro","mensagem":"falhou"}');
assert.equal(JSON.stringify(estadoDeTela({ carregando: false, erro: null, dados: [] })), '{"tipo":"vazio"}'); assert.equal(JSON.stringify(estadoDeTela({ carregando: false, erro: null, dados: [1] })), '{"tipo":"dados","itens":[1]}');` }, { name: 'impossíveis', code: R`assert.throws(() => estadoDeTela({ carregando: true, erro: 'x', dados: null }), 'estado impossível');
assert.throws(() => estadoDeTela({ carregando: false, erro: 'x', dados: [1] }), 'estado impossível');
assert.throws(() => estadoDeTela({ carregando: false, erro: null, dados: null }), 'estado impossível');` }], R`function estadoDeTela({ carregando, erro, dados }) {
  if ((carregando && erro) || (erro && dados) || (!carregando && !erro && dados === null)) throw new Error('estado impossível');
  if (carregando) return { tipo: 'carregando' };
  if (erro) return { tipo: 'erro', mensagem: erro };
  return dados.length === 0 ? { tipo: 'vazio' } : { tipo: 'dados', itens: dados };
}`, 'Com tipos selados esses estados impossíveis nem podem ser construídos.'),
  open('fa-02-e4', 'Uma tela chama http dentro do initState, usa setState com várias flags e navega dentro do build. Reestruture.', 'Criar um repositório injetado (porta no domínio) e um ViewModel/Cubit que recebe o caso de uso; estado selado (Carregando, Dados, Vazio, Erro) imutável; View com switch exaustivo; navegação como efeito de uma vez via BlocListener/ref.listen; mapear DTO para modelo antes da UI; testes: bloc_test da sequência, widget test do layout em tela estreita e fonte 200%.', ['Repositório e ViewModel', 'Estado selado e switch', 'Efeitos de uma vez', 'Mapeamento de DTO', 'Testes'])
],
'fa-03': [
  mc('fa-03-e1', 2, 'O que são portas e adaptadores?', ['Interfaces de rede', 'Interface declarada no domínio e implementada pela infraestrutura', 'Widgets', 'Pacotes pub'], 1, 'Inversão de dependência.'),
  tf('fa-03-e2', 3, 'Todo app deve ter um caso de uso para cada método de repositório.', false, 'Isso gera pass-through sem regra.'),
  code('fa-03-e3', 'Implemente §camadaDoArquivo(caminho)§ para §"lib/features/X/..."§ ou §"lib/core/..."§: devolve §"X:dominio"§, §"X:dados"§, §"X:apresentacao"§ conforme o segmento após a feature; §"core"§ para §lib/core/...§; §"raiz"§ para §lib/main.dart§ e §"desconhecida"§ para o resto (inclusive feature sem camada reconhecida).', 'function camadaDoArquivo(caminho) {\n  // seu código aqui\n}\n', ['Divida o caminho em segmentos.', 'Use uma lista das camadas válidas.'], [{ name: 'casos', code: R`assert.equal(camadaDoArquivo('lib/features/pedidos/dominio/pedido.dart'), 'pedidos:dominio'); assert.equal(camadaDoArquivo('lib/features/perfil/dados/dto.dart'), 'perfil:dados');
assert.equal(camadaDoArquivo('lib/features/perfil/apresentacao/tela.dart'), 'perfil:apresentacao'); assert.equal(camadaDoArquivo('lib/core/rede.dart'), 'core');` }, { name: 'raiz e desconhecida', code: R`assert.equal(camadaDoArquivo('lib/main.dart'), 'raiz'); assert.equal(camadaDoArquivo('lib/features/pedidos/pedidos.dart'), 'desconhecida'); assert.equal(camadaDoArquivo('test/x.dart'), 'desconhecida');` }], R`function camadaDoArquivo(caminho) {
  const p = caminho.split('/');
  if (p.join('/') === 'lib/main.dart') return 'raiz';
  if (p[0] === 'lib' && p[1] === 'core') return 'core';
  if (p[0] === 'lib' && p[1] === 'features' && ['dominio', 'dados', 'apresentacao'].includes(p[3])) return p[2] + ':' + p[3];
  return 'desconhecida';
}`, 'Base para o verificador de dependências por camada e feature.', 20),
  { id: 'fa-03-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o tipo à camada.', pairs: [['Dinheiro (objeto de valor)', 'domínio'], ['PedidoDto e mapeador', 'dados'], ['PedidoCubit', 'apresentação'], ['Texto formatado "R$ 37,00"', 'apresentação (formatação)']], explanation: 'Formatação para a tela é da apresentação.' },
  open('fa-03-e5', 'Justifique a arquitetura (completa ou enxuta) para: (a) app de cadastro de contatos; (b) app de seguros com cálculo de prêmios.', '(a) Enxuta: apresentação + repositório fino, sem casos de uso pass-through, modelo único se o formato for estável, testes de ViewModel e widget. (b) Completa: domínio em Dart puro com objetos de valor, entidades com invariantes e casos de uso (cálculo de prêmios), portas e adaptadores, DTOs separados, testes do domínio sem Flutter e verificação das dependências no CI; registrar em ADR e revisar quando a complexidade mudar.', ['Decisão por contexto', 'Arquitetura enxuta no CRUD', 'Domínio rico nas regras', 'Testes e verificação', 'ADR'])
],
'fa-04': [
  mc('fa-04-e1', 2, 'O que é cache-then-network?', ['Só rede', 'Emitir o dado local e depois o atualizado', 'Só cache', 'Apagar o cache'], 1, 'Boa percepção de velocidade.'),
  tf('fa-04-e2', 3, 'O repositório deve devolver DTOs à UI para evitar mapeamentos.', false, 'DTOs ficam na camada de dados; a UI recebe modelos.'),
  code('fa-04-e3', 'Implemente §lerComCache(cache, agora, ttl, buscar)§: §cache\' é §null§ ou §{ valor, em }§ (ms); se existir e §agora - em < ttl§, devolva §{ valor, origem: \'cache\', cache }§; senão chame §buscar()§ (síncrono, devolve §{ ok, valor }§ ou §{ ok: false, motivo }§): em sucesso devolva §{ valor, origem: \'rede\', cache: { valor, em: agora } }§; em falha, se houver cache vencido devolva §{ valor: cache.valor, origem: \'cache-vencido\', cache }§, senão §{ erro: motivo }§.', 'function lerComCache(cache, agora, ttl, buscar) {\n  // seu código aqui\n}\n', ['Teste a validade pelo TTL.', 'Em falha da rede, use o cache vencido se houver.'], [{ name: 'cache válido e rede', code: R`const c = { valor: [1], em: 1000 };
assert.equal(JSON.stringify(lerComCache(c, 1500, 1000, () => { throw new Error('não deveria'); })), '{"valor":[1],"origem":"cache","cache":{"valor":[1],"em":1000}}');
assert.equal(JSON.stringify(lerComCache(c, 3000, 1000, () => ({ ok: true, valor: [2] }))), '{"valor":[2],"origem":"rede","cache":{"valor":[2],"em":3000}}');` }, { name: 'falha da rede', code: R`const c = { valor: [1], em: 1000 };
assert.equal(lerComCache(c, 3000, 1000, () => ({ ok: false, motivo: 'timeout' })).origem, 'cache-vencido');
assert.equal(JSON.stringify(lerComCache(null, 3000, 1000, () => ({ ok: false, motivo: 'timeout' }))), '{"erro":"timeout"}');` }], R`function lerComCache(cache, agora, ttl, buscar) {
  if (cache && agora - cache.em < ttl) return { valor: cache.valor, origem: 'cache', cache };
  const r = buscar();
  if (r.ok) return { valor: r.valor, origem: 'rede', cache: { valor: r.valor, em: agora } };
  if (cache) return { valor: cache.valor, origem: 'cache-vencido', cache };
  return { erro: r.motivo };
}`, 'Modelo de TTL com relógio injetado (agora).'),
  open('fa-04-e4', 'Projete o repositório de produtos de um app que precisa funcionar offline, com atualização em segundo plano e testes.', 'Porta no domínio; fontes remota (REST com retentativa só em 5xx/timeout) e local (SQLite com batch e migrações); leitura offline-first: a UI observa um Stream do banco local, o repositório sincroniza com cursor/ETag e TTL; escrita por outbox com idempotência; resultados tipados; relógio injetado; testes: fonte remota fake/servidor local (404, 503, timeout), SQLite em memória, caso de uso sem Flutter e teste de contrato do fake.', ['Porta e fontes', 'Offline-first e sincronização', 'Outbox e idempotência', 'Resultados tipados e relógio', 'Testes de contrato'])
],
'fa-05': [
  mc('fa-05-e1', 2, 'Onde o grafo de dependências deve ser construído?', ['Em cada widget', 'No composition root (main/bootstrap)', 'Dentro do domínio', 'Em testes apenas'], 1, 'Um único ponto de composição.'),
  tf('fa-05-e2', 3, 'Valores passados por --dart-define são seguros para guardar segredos.', false, 'São extraíveis do app.'),
  code('fa-05-e3', 'Implemente §ordemDeCriacao(registros)§: §registros\' é {nome: {deps: [nomes]}}. Devolva a ordem de criação (dependências antes de quem depende; entre os prontos, ordem de declaração). Dependência inexistente: §Error(\'dependência ausente: a -> b\')§ (a depende de b); ciclo: §Error(\'ciclo: a -> b -> a\')§ com o caminho do ciclo.', 'function ordemDeCriacao(registros) {\n  // seu código aqui\n}\n', ['Busca em profundidade com pilha de visitação.', 'Mantenha a ordem de declaração ao percorrer.'], [{ name: 'ordem', code: R`const r = { app: { deps: ['servico', 'relogio'] }, servico: { deps: ['relogio'] }, relogio: { deps: [] } };
assert.equal(JSON.stringify(ordemDeCriacao(r)), '["relogio","servico","app"]');` }, { name: 'erros', code: R`assert.throws(() => ordemDeCriacao({ a: { deps: ['b'] } }), 'dependência ausente: a -> b');
assert.throws(() => ordemDeCriacao({ a: { deps: ['b'] }, b: { deps: ['a'] } }), 'ciclo: a -> b -> a');` }], R`function ordemDeCriacao(registros) {
  const feitos = []; const pilha = [];
  const visita = (n) => {
    if (feitos.includes(n)) return;
    if (pilha.includes(n)) throw new Error('ciclo: ' + [...pilha.slice(pilha.indexOf(n)), n].join(' -> '));
    pilha.push(n);
    for (const d of registros[n].deps) {
      if (!registros[d]) throw new Error('dependência ausente: ' + n + ' -> ' + d);
      visita(d);
    }
    pilha.pop(); feitos.push(n);
  };
  Object.keys(registros).forEach(visita);
  return feitos;
}`, 'É o teste que resolve o grafo e acusa registros ausentes e ciclos antes da produção.'),
  open('fa-05-e4', 'Após logout e login de outro usuário, o app mostra pedidos do usuário anterior por alguns segundos. Diagnostique e corrija.', 'Dependências de sessão (repositório de pedidos, cache e streams) foram criadas como singletons de app e continuam vivas após o logout. Corrigir: escopo de sessão (pushNewScope/popScope com await, ou providers dependentes do usuário que se recriam, ou um container por sessão) descartado no logout; limpar caches/bancos pessoais; cancelar streams; teste que faz login A, logout, login B e afirma que nenhum dado de A permanece; revisar a documentação da vida útil.', ['Singletons de app com dados de sessão', 'Escopo de sessão e descarte', 'Cancelar streams e limpar caches', 'Teste A→B', 'Documentar a vida útil'])
],
'fa-06': [
  mc('fa-06-e1', 2, 'Qual comando prepara os pacotes de um monorepo com Melos?', ['melos bootstrap', 'melos delete', 'dart publish', 'flutter doctor'], 0, 'Medido: "3 packages bootstrapped".'),
  tf('fa-06-e2', 3, 'No laboratório, importar um pacote não declarado no pubspec foi reportado como erro de compilação.', false, 'Apareceu como info depend_on_referenced_packages; use --fatal-infos no CI.'),
  code('fa-06-e3', 'Implemente §ciclosEViolacoes(pacotes)§: §pacotes\' é {nome: {tipo, deps}} com §tipo\' em §feature§, §core§, §app§. Devolva §{ ciclo, violacoes }§: §ciclo\' é o primeiro ciclo encontrado como lista de nomes (ex.: §["a","b","a"]§) ou §null§; §violacoes\' lista ORDENADA "a -> b" quando uma feature depende de outra feature ou um core depende de feature ou app, ou depende de pacote inexistente.', 'function ciclosEViolacoes(pacotes) {\n  // seu código aqui\n}\n', ['Para o ciclo use DFS com pilha.', 'Verifique a existência antes do tipo.'], [{ name: 'violações', code: R`const p = { app: { tipo: 'app', deps: ['pedidos', 'perfil'] }, pedidos: { tipo: 'feature', deps: ['perfil', 'core_rede'] }, perfil: { tipo: 'feature', deps: [] }, core_rede: { tipo: 'core', deps: ['x'] } };
const r = ciclosEViolacoes(p); assert.equal(r.ciclo, null); assert.equal(JSON.stringify(r.violacoes), '["core_rede -> x","pedidos -> perfil"]');` }, { name: 'ciclo', code: R`const r = ciclosEViolacoes({ a: { tipo: 'core', deps: ['b'] }, b: { tipo: 'core', deps: ['a'] } }); assert.equal(JSON.stringify(r.ciclo), '["a","b","a"]'); assert.equal(r.violacoes.length, 0);` }], R`function ciclosEViolacoes(pacotes) {
  const violacoes = [];
  for (const [n, p] of Object.entries(pacotes)) for (const d of p.deps) {
    const alvo = pacotes[d];
    if (!alvo || (p.tipo === 'feature' && alvo.tipo === 'feature') || (p.tipo === 'core' && (alvo.tipo === 'feature' || alvo.tipo === 'app'))) violacoes.push(n + ' -> ' + d);
  }
  let ciclo = null; const pilha = []; const ok = new Set();
  const visita = (n) => {
    if (ciclo || ok.has(n)) return;
    if (pilha.includes(n)) { ciclo = [...pilha.slice(pilha.indexOf(n)), n]; return; }
    pilha.push(n);
    for (const d of pacotes[n].deps) if (pacotes[d]) visita(d);
    pilha.pop(); ok.add(n);
  };
  Object.keys(pacotes).forEach(visita);
  return { ciclo, violacoes: violacoes.sort() };
}`, 'O lint e o pub impõem parte; o verificador completa as regras do monorepo.'),
  code('fa-06-e4', 'Implemente §afetados(pacotes, alterados)§ (modelo do §melos --diff§): §pacotes\' é {nome: {deps}}; devolva, em ordem alfabética, os pacotes alterados mais todos os que dependem deles direta ou indiretamente.', 'function afetados(pacotes, alterados) {\n  // seu código aqui\n}\n', ['Repita até não haver novos afetados.', 'Ordene o resultado.'], [{ name: 'transitivo', code: R`const p = { dominio: { deps: [] }, dados: { deps: ['dominio'] }, apresentacao: { deps: ['dados', 'dominio'] }, isolado: { deps: [] } };
assert.equal(JSON.stringify(afetados(p, ['dados'])), '["apresentacao","dados"]'); assert.equal(JSON.stringify(afetados(p, ['dominio'])), '["apresentacao","dados","dominio"]');` }, { name: 'nenhum e isolado', code: R`const p = { a: { deps: [] }, b: { deps: ['a'] } };
assert.equal(JSON.stringify(afetados(p, [])), '[]'); assert.equal(JSON.stringify(afetados(p, ['b'])), '["b"]');` }], R`function afetados(pacotes, alterados) {
  const s = new Set(alterados); let mudou = true;
  while (mudou) {
    mudou = false;
    for (const [n, p] of Object.entries(pacotes)) if (!s.has(n) && p.deps.some((d) => s.has(d))) { s.add(n); mudou = true; }
  }
  return [...s].sort();
}`, 'Em CI, rodar testes só nos afetados economiza tempo.', 20),
  open('fa-06-e5', 'Planeje a transição de um app de 400 mil linhas em um único pacote para um monorepo com Melos, com métricas e riscos.', 'Medir antes: tempo de analyze, testes e builds; mapear módulos e dependências; extrair primeiro o domínio puro e o core (rede, tema), depois features, uma de cada vez, sem dependências entre features (contratos/rotas); workspace + Melos (bootstrap, exec, --diff), lint depend_on_referenced_packages e dart analyze --fatal-infos no CI; testes por pacote; medir após cada passo; riscos: configuração, ciclos, versões, equipe dividida, pacotes minúsculos; critério de parada se os ganhos não aparecerem. No laboratório o workspace de 3 pacotes resolveu em 2,8 s e o bootstrap levou 3,0 s; o ganho real depende da escala e deve ser medido.', ['Medição inicial', 'Ordem de extração', 'Ferramentas e CI', 'Riscos e critérios', 'Métricas por passo'])
]
};

export const assessment = {
  id: 'flutter-arch', title: 'Avaliação final — Arquitetura de apps Flutter', passPct: 70, minutes: 40,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual organização o guia do Flutter recomenda para apps que crescem?', options: ['Por tipo técnico global', 'Por funcionalidade (feature-first) com camadas internas', 'Tudo em um arquivo', 'Aleatória'], answer: 1, explanation: 'Com core pequeno e API pública por feature.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'O ViewModel pode receber BuildContext para navegar.', answer: false, explanation: 'Use efeitos de uma vez (listener); o ViewModel não conhece widgets.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições do laboratório.', code: 'Verificação de dependências: 8 arquivos, 20 imports, 0 violações; detector sintético: 2 violações\nWorkspace Dart: pub get 2.844 ms; melos bootstrap: 3 pacotes', lang: 'text', steps: [{ q: 'Quantas violações o detector apontou no arquivo sintético?', answers: ['2'] }, { q: 'Quantos pacotes o bootstrap preparou?', answers: ['3'] }], explanation: 'Medidos na C10.7 e na C10.8.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'O que a violação sintética (dominio importando dados) revelou no workspace?', options: ['Erro de compilação', 'Apenas aviso e info; é preciso dart analyze --fatal-infos no CI', 'Nada', 'Falha do Melos'], answer: 1, explanation: 'depend_on_referenced_packages é info.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'O repositório devolve [[0]] e não DTOs à UI; dependências de sessão devem ser descartadas no [[1]]', answers: [['modelos', 'entidades', 'modelo'], ['logout']], explanation: 'Evita acoplamento e vazamento entre sessões.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que acopla o ViewModel à UI.', code: "class CarrinhoVm extends ChangeNotifier {\n  final CarrinhoRepo repo;\n  CarrinhoVm(this.repo);\n  Future<void> finalizar(BuildContext context) async {\n    await repo.finalizar();\n    Navigator.of(context).pushNamed('/ok');\n  }\n}", answer: 4, explanation: 'O contexto não pertence ao ViewModel (e é usado após await).' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a ferramenta ao uso.', pairs: [['pub workspace', 'Resolução única de dependências entre pacotes'], ['melos bootstrap', 'Prepara os pacotes do monorepo'], ['melos exec --diff', 'Roda comandos só nos pacotes alterados'], ['dart analyze --fatal-infos', 'Transforma infos de lint em falha de CI']], explanation: 'Ferramentas do monorepo.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Quando a Clean Architecture completa NÃO compensa?', options: ['Regras complexas', 'CRUD simples de vida curta', 'Várias fontes de dados', 'Equipes grandes'], answer: 1, explanation: 'Use a versão enxuta e evolua.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório mediu o ganho de produtividade e de build de uma modularização em um app real de grande porte.', answer: false, explanation: 'O workspace tinha 3 pacotes e 3 arquivos de código; só o mecanismo foi demonstrado.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual estratégia emite o dado local imediatamente e depois o atualizado?', options: ['Só rede', 'Cache-then-network', 'Só cache', 'Nenhuma'], answer: 1, explanation: 'Stale-while-revalidate.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Proponha a arquitetura completa (pastas/pacotes, camadas, estado, repositórios, injeção e verificações em CI) de um app Flutter com 5 features e 3 equipes.', model: 'Monorepo com workspace e Melos: pacotes app, features (uma por feature, API pública), core_* (rede, tema, erros), domain_* compartilhado pequeno e design_system. Cada feature com domínio puro, dados (DTO, repositório com cache/offline-first, fontes local/remota) e apresentação (ViewModel/Bloc com estado selado). Features sem dependência entre si; composição e rotas no app; DI no composition root com escopos de sessão e flavors. CI: format, dart analyze --fatal-infos com depend_on_referenced_packages, testes por pacote com melos --diff, teste de dependências e do grafo de DI, builds por flavor. Medir tempos antes e depois.', explanation: EXPL, rubric: ['Pacotes e fronteiras', 'Camadas e estado por feature', 'Repositórios e offline', 'DI, escopos e flavors', 'CI e métricas'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que o domínio não deve depender de Flutter?', options: ['Por estética', 'Para ser testado em Dart puro, rápido, e sobreviver à troca de UI e infraestrutura', 'Porque Flutter proíbe', 'Para reduzir o APK'], answer: 1, explanation: 'Regra de dependência.' }
  ]
};

export const project = {
  id: 'app-flutter-em-camadas', name: 'App Flutter em camadas e módulos: features, domínio puro, DI com escopos e monorepo verificado', lv: 'A', stack: 'Flutter 3.44, Dart 3.14 (workspace), Melos 7, Riverpod ou Bloc, get_it (contêineres oficiais)', ds: ['flutter-arch'],
  desc: 'Refatore o **app de pedidos da C10.7** em **monorepo com workspace Dart e Melos**: pacotes §domain§ (Dart puro), §data§, §design_system§ e features independentes, **com API pública por feature, injeção no composition root com escopo de sessão (logout descarta tudo) e flavors por §--dart-define§ (sem segredos)**. **Escreva os verificadores (imports por camada e feature, ciclos, grafo de DI) como testes e rode no CI com §dart analyze --fatal-infos§ e §melos exec --diff§. MEÇA** (**tempo de §pub get§, §bootstrap§, análise e testes por pacote antes e depois; violações detectadas por um arquivo sintético; teste login A → logout → login B sem vazamento**) **e entregue um relatório com a arquitetura, os números e o que NÃO foi executado.**',
  rf: ['Workspace com pacotes de domínio (sem Flutter), dados e features', 'API pública por feature e verificador de imports entre features', 'Repositórios com cache/TTL e relógio injetado', 'Composition root com escopos de app, sessão e tela e flavors sem segredos', 'Teste que resolve todo o grafo de dependências e detecta ciclos', 'Teste de logout sem vazamento de dados de sessão', 'CI com análise --fatal-infos e testes só dos pacotes afetados', 'Relatório com medições e limitações'],
  rnf: ['Execução em contêineres oficiais', 'Dados sintéticos', 'Medições com condições declaradas', 'Versões fixadas'],
  ac: ['O detector reprova uma violação sintética entre features', 'Nenhum dado do usuário A aparece após login do usuário B', 'O domínio não depende de Flutter', 'O relatório declara o que não foi medido (apps grandes, dispositivos)'],
  ch: ['Medir o monorepo com milhares de arquivos gerados', 'Adicionar melos version e changelogs', 'Publicar pacotes internos em um repositório privado', 'Aplicar a mesma arquitetura no React Native (C10.2) e comparar']
};
