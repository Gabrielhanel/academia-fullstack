// C9.4 — Testes na JVM: exercícios, avaliação final e projeto. Medições: JUnit 6.1.3, Mockito 5.25.0, REST Assured 7.0.0, Testcontainers 2.0.5, PostgreSQL 17 em contêiner. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'test-jvm-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';

export const exsets = {
'tj-01': [
  { id: 'tj-01-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Um teste sem nenhuma asserção cobriu 100% das linhas e dos ramos de Desconto e Carrinho. O que isso mostra?', options: ['Que o código está correto', 'Que cobertura mede o que foi executado, não o que foi verificado', 'Que o JaCoCo está com defeito', 'Que testes sem asserção são válidos'], answer: 1, explanation: 'Três de quatro mutantes sobreviveram a esse teste e foram mortos pela suíte completa.' },
  { id: 'tj-01-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'O mutante M3 (teto 15 → 16) sobreviveu até à suíte completa; isso prova que faltam testes.', answer: false, explanation: 'É um mutante equivalente: o máximo possível já é 15, então o comportamento não muda.' },
  { id: 'tj-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §analisarMutantes(resultados)§: cada item é §{ id, falhasNaSuite, equivalente }§. Um mutante é MORTO se §falhasNaSuite > 0§; sobrevive se §falhasNaSuite === 0§ e não é equivalente; os equivalentes vão em uma lista própria (sem contar no escore). Devolva §{ mortos, sobreviventes, equivalentes, escore }§ (listas de ids na ordem de entrada) em que §escore§ = §round(100 * mortos / (mortos + sobreviventes))§ (100 se não houver mutantes relevantes).', lang: 'javascript', starter: 'function analisarMutantes(resultados) {\n  // seu código aqui\n}\n', hints: ['Equivalentes não entram no denominador.', 'Cuidado com a divisão por zero.'], tests: [{ name: 'dados do laboratório', code: R`const r = [{ id: 'M1', falhasNaSuite: 2, equivalente: false }, { id: 'M2', falhasNaSuite: 2, equivalente: false }, { id: 'M3', falhasNaSuite: 0, equivalente: true }, { id: 'M4', falhasNaSuite: 1, equivalente: false }];
assert.equal(JSON.stringify(analisarMutantes(r)), '{"mortos":["M1","M2","M4"],"sobreviventes":[],"equivalentes":["M3"],"escore":100}');` }, { name: 'suíte fraca e vazio', code: R`const f = [{ id: 'M1', falhasNaSuite: 0, equivalente: false }, { id: 'M2', falhasNaSuite: 0, equivalente: false }, { id: 'M3', falhasNaSuite: 0, equivalente: true }, { id: 'M4', falhasNaSuite: 1, equivalente: false }];
const a = analisarMutantes(f); assert.equal(a.escore, 33); assert.equal(JSON.stringify(a.sobreviventes), '["M1","M2"]');
assert.equal(analisarMutantes([]).escore, 100);` }], solution: R`function analisarMutantes(resultados) {
  const mortos = []; const sobreviventes = []; const equivalentes = [];
  for (const m of resultados) {
    if (m.falhasNaSuite > 0) mortos.push(m.id);
    else if (m.equivalente) equivalentes.push(m.id);
    else sobreviventes.push(m.id);
  }
  const rel = mortos.length + sobreviventes.length;
  return { mortos, sobreviventes, equivalentes, escore: rel === 0 ? 100 : Math.round(100 * mortos.length / rel) };
}`, explanation: 'Mutation score: mede se os testes detectam alterações no código.' },
  { id: 'tj-01-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Modele o ciclo de vida do JUnit. Implemente §cicloDeVida(testes)§: §testes§ é uma lista de §{ nome, falha }§. Devolva o log (lista de strings): §"beforeAll"§, depois para cada teste §"beforeEach"§, §"teste:<nome>"§, §"afterEach"§ (que roda MESMO se o teste falhar) e, no fim, §"afterAll"§. Se §falha§ for verdadeiro, use §"falha:<nome>"§ no lugar de §"teste:<nome>"§.', lang: 'javascript', starter: 'function cicloDeVida(testes) {\n  // seu código aqui\n}\n', hints: ['Um laço simples gera as linhas de cada teste.', 'afterEach sempre acompanha o teste, passando ou falhando.'], tests: [{ name: 'ordem', code: R`assert.equal(JSON.stringify(cicloDeVida([{ nome: 'a', falha: false }, { nome: 'b', falha: true }])), '["beforeAll","beforeEach","teste:a","afterEach","beforeEach","falha:b","afterEach","afterAll"]');` }, { name: 'sem testes', code: R`assert.equal(JSON.stringify(cicloDeVida([])), '["beforeAll","afterAll"]');` }], solution: R`function cicloDeVida(testes) {
  const log = ['beforeAll'];
  for (const t of testes) { log.push('beforeEach'); log.push((t.falha ? 'falha:' : 'teste:') + t.nome); log.push('afterEach'); }
  log.push('afterAll');
  return log;
}`, explanation: 'Uma instância e um beforeEach/afterEach por teste; os estáticos uma vez.' },
  { id: 'tj-01-e5', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §casosDeFronteira(limites)§: para cada limite devolva §limite - 1§, §limite§ e §limite + 1§; o resultado é uma lista ordenada (crescente) e sem repetições.', lang: 'javascript', starter: 'function casosDeFronteira(limites) {\n  // seu código aqui\n}\n', hints: ['Use um Set para remover repetições.', 'Ordene numericamente.'], tests: [{ name: 'limites', code: R`assert.equal(JSON.stringify(casosDeFronteira([10000])), '[9999,10000,10001]');
assert.equal(JSON.stringify(casosDeFronteira([10, 11, 100])), '[9,10,11,12,99,100,101]');` }, { name: 'vazio', code: R`assert.equal(JSON.stringify(casosDeFronteira([])), '[]');` }], solution: R`function casosDeFronteira(limites) {
  const s = new Set();
  for (const l of limites) { s.add(l - 1); s.add(l); s.add(l + 1); }
  return [...s].sort((a, b) => a - b);
}`, explanation: 'As fronteiras 9.999/10.000 matam o mutante >= x >.' },
  { id: 'tj-01-e6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que impede este teste de detectar um defeito no cálculo do total.', code: "@Test void totalComDesconto() {\n  var c = new Carrinho();\n  c.adicionar(new Item(\"A\", 4, 3000));\n  c.total(true);\n}", answer: 4, explanation: 'O resultado é calculado e descartado: falta assertEquals(10200, c.total(true)).' }
],
'tj-02': [
  { id: 'tj-02-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Qual a diferença entre stub e mock?', options: ['Nenhuma', 'Stub fornece respostas prontas; mock registra interações para verificação', 'Stub é mais lento', 'Mock só funciona com interfaces'], answer: 1, explanation: 'Mockito usa um objeto para os dois papéis; o que muda é o uso (when x verify).' },
  { id: 'tj-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Em um spy, when(spy.metodo()).thenReturn(x) é seguro porque não chama o método real.', answer: false, explanation: 'when(spy.metodo()) chama o método real; use doReturn(x).when(spy).metodo().' },
  { id: 'tj-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele um mock simples. Implemente §criarMock()§ que devolve um objeto com §stub(nome, args, respostas)§ (§respostas§ é uma lista de §{ valor }§ ou §{ erro }§; as chamadas consecutivas recebem a próxima resposta e a ÚLTIMA se repete), §chamar(nome, ...args)§ (devolve o valor, lança §Error(erro)§ quando a resposta é um erro, e devolve §undefined§ se não houver stub; registra a chamada) e §vezes(nome, ...args)§ (quantas vezes foi chamado com esses argumentos; argumentos comparados por §JSON.stringify§).', lang: 'javascript', starter: 'function criarMock() {\n  // seu código aqui\n}\n', hints: ['Use a chave nome + JSON.stringify(args) para stubs e para o registro.', 'Guarde um contador de chamadas por chave para escolher a resposta.'], tests: [{ name: 'falha e depois sucesso', code: R`const m = criarMock(); m.stub('taxa', ['EUR'], [{ erro: 'fora' }, { valor: 6 }]);
assert.throws(() => m.chamar('taxa', 'EUR'), 'fora'); assert.equal(m.chamar('taxa', 'EUR'), 6); assert.equal(m.chamar('taxa', 'EUR'), 6);
assert.equal(m.vezes('taxa', 'EUR'), 3);` }, { name: 'sem stub e argumentos diferentes', code: R`const m = criarMock(); m.stub('taxa', ['USD'], [{ valor: 5 }]);
assert.equal(m.chamar('taxa', 'GBP'), undefined); assert.equal(m.chamar('taxa', 'USD'), 5);
assert.equal(m.vezes('taxa', 'USD'), 1); assert.equal(m.vezes('taxa', 'GBP'), 1); assert.equal(m.vezes('taxa', 'JPY'), 0);` }], solution: R`function criarMock() {
  const stubs = new Map(); const contagem = new Map();
  const chave = (nome, args) => nome + JSON.stringify(args);
  return {
    stub(nome, args, respostas) { stubs.set(chave(nome, args), respostas); },
    chamar(nome, ...args) {
      const k = chave(nome, args); const n = contagem.get(k) || 0; contagem.set(k, n + 1);
      const rs = stubs.get(k); if (!rs) return undefined;
      const r = rs[Math.min(n, rs.length - 1)];
      if ('erro' in r) throw new Error(r.erro);
      return r.valor;
    },
    vezes(nome, ...args) { return contagem.get(chave(nome, args)) || 0; }
  };
}`, explanation: 'Stubbing consecutivo: thenThrow(...).thenReturn(...) do laboratório.' },
  { id: 'tj-02-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Modele os strict stubs. Implemente §stubsNaoUsados(stubs, chamadas)§: §stubs§ e §chamadas§ são listas de strings (por exemplo §"taxa(USD)"§). Devolva, em ordem alfabética e sem repetição, os stubs que nunca foram chamados (o Mockito lançaria §UnnecessaryStubbingException§).', lang: 'javascript', starter: 'function stubsNaoUsados(stubs, chamadas) {\n  // seu código aqui\n}\n', hints: ['Use um Set com as chamadas.', 'Ordene o resultado.'], tests: [{ name: 'não usados', code: R`assert.equal(JSON.stringify(stubsNaoUsados(['taxa(USD)', 'taxa(EUR)', 'log(x)'], ['taxa(USD)'])), '["log(x)","taxa(EUR)"]');` }, { name: 'todos usados e repetidos', code: R`assert.equal(JSON.stringify(stubsNaoUsados(['a', 'b', 'a'], ['a', 'b'])), '[]');
assert.equal(JSON.stringify(stubsNaoUsados(['b', 'b'], [])), '["b"]');` }], solution: R`function stubsNaoUsados(stubs, chamadas) {
  const usadas = new Set(chamadas);
  return [...new Set(stubs.filter((s) => !usadas.has(s)))].sort();
}`, explanation: 'Strict stubs evitam código de teste morto.' },
  { id: 'tj-02-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a situação ao dublê mais adequado.', pairs: [['Fornecer a taxa de câmbio ao serviço', 'Stub'], ['Verificar que a auditoria foi registrada com o valor certo', 'Mock com verify'], ['Relógio fixo em 12/05 às 10h', 'Fake'], ['Chamar métodos reais de um objeto legado e conferir uma chamada', 'Spy']], explanation: 'O papel do dublê define a escolha.' },
  { id: 'tj-02-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Um colega escreveu testes de serviço com 12 mocks e 30 verify de chamadas internas. A refatoração quebrou 25 testes sem mudar o comportamento. Diagnostique e proponha mudanças.', model: 'Os testes estão acoplados à implementação: verificam como o código faz (chamadas internas) e não o que ele produz. Mudanças: verificar o resultado/estado e só os efeitos de saída relevantes (auditoria registrada, e-mail enviado); usar objetos reais para valores e fakes para colaboradores com comportamento (relógio, repositório em memória); simular apenas tipos que o projeto possui; remover verify redundantes e manter strict stubs; extrair builders de dados; complementar com testes de integração (banco real) e de API; medir com mutação se os testes ainda detectam defeitos.', explanation: EXPL, rubric: ['Reconhece o acoplamento à implementação', 'Estado/resultado em vez de chamadas internas', 'Fakes e objetos reais', 'Mocks só para tipos próprios e efeitos de saída', 'Testes de integração e mutação'] }
],
'tj-03': [
  { id: 'tj-03-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Na primeira execução com o REST Assured 7.0.0, as verificações de corpo falharam com "no JSON path engine is on the classpath". Qual a correção?', options: ['Trocar para a versão 6', 'Adicionar a dependência json-path-gpath (ou json-path-jayway)', 'Usar outro servidor', 'Remover as verificações de corpo'], answer: 1, explanation: 'Desde a 7 o mecanismo de caminhos é uma dependência separada.' },
  { id: 'tj-03-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Um teste de API contra um servidor HTTP substituto (como o do JDK) garante o comportamento do contêiner de servlet de produção.', answer: false, explanation: 'Cabeçalhos, codificação, limites e TLS só aparecem com o servidor real.' },
  { id: 'tj-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele o then() do REST Assured. Implemente §verificarResposta(resp, esperado)§: §resp = { status, headers, corpo }§ (§headers§ com chaves em minúsculas) e §esperado = { status, contentType, corpo }§ (§corpo§ é um objeto §{ "a.b": valor }§ de caminhos com ponto). Devolva a lista de falhas (vazia se tudo bate), na ordem: status, content-type, depois cada caminho do corpo na ordem das chaves, nos formatos §"status: esperado 200, obtido 400"§, §"contentType: esperado application/json, obtido text/plain"§ e §"corpo.percentual: esperado 15, obtido 10"§ (§undefined§ para um caminho ausente). Verificações ausentes em §esperado§ são ignoradas.', lang: 'javascript', starter: 'function verificarResposta(resp, esperado) {\n  // seu código aqui\n}\n', hints: ['Percorra o caminho dividindo por ponto e tolerando valores ausentes.', 'Compare com === e monte as mensagens na ordem pedida.'], tests: [{ name: 'tudo certo', code: R`const r = { status: 200, headers: { 'content-type': 'application/json' }, corpo: { percentual: 15, total: 10200, a: { b: 'x' } } };
assert.equal(JSON.stringify(verificarResposta(r, { status: 200, contentType: 'application/json', corpo: { percentual: 15, 'a.b': 'x' } })), '[]');` }, { name: 'falhas', code: R`const r = { status: 400, headers: { 'content-type': 'text/plain' }, corpo: { percentual: 10 } };
assert.equal(JSON.stringify(verificarResposta(r, { status: 200, contentType: 'application/json', corpo: { percentual: 15, 'x.y': 1 } })), JSON.stringify(['status: esperado 200, obtido 400', 'contentType: esperado application/json, obtido text/plain', 'corpo.percentual: esperado 15, obtido 10', 'corpo.x.y: esperado 1, obtido undefined']));
assert.equal(JSON.stringify(verificarResposta(r, {})), '[]');` }], solution: R`function verificarResposta(resp, esperado) {
  const falhas = [];
  if (esperado.status !== undefined && resp.status !== esperado.status) falhas.push('status: esperado ' + esperado.status + ', obtido ' + resp.status);
  if (esperado.contentType !== undefined && resp.headers['content-type'] !== esperado.contentType) falhas.push('contentType: esperado ' + esperado.contentType + ', obtido ' + resp.headers['content-type']);
  for (const caminho of Object.keys(esperado.corpo || {})) {
    let v = resp.corpo;
    for (const k of caminho.split('.')) v = v === undefined || v === null ? undefined : v[k];
    if (v !== esperado.corpo[caminho]) falhas.push('corpo.' + caminho + ': esperado ' + esperado.corpo[caminho] + ', obtido ' + v);
  }
  return falhas;
}`, explanation: 'then().statusCode(...).contentType(...).body(caminho, equalTo(...)) em miniatura.' },
  { id: 'tj-03-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §parseQuery(raw)§ que converte uma query string (§"subtotal=12000&vip=true&x="§) em um objeto: valores decodificados com §decodeURIComponent§, chave sem §=§ recebe §""§, §null§/§undefined§/§""§ de entrada devolve §{}§ e, se uma chave se repete, vale a ÚLTIMA ocorrência.', lang: 'javascript', starter: 'function parseQuery(raw) {\n  // seu código aqui\n}\n', hints: ['Divida por & e por = (só no primeiro =).', 'Use decodeURIComponent nos dois lados.'], tests: [{ name: 'básico', code: R`assert.equal(JSON.stringify(parseQuery('subtotal=12000&vip=true&x=')), '{"subtotal":"12000","vip":"true","x":""}');
assert.equal(JSON.stringify(parseQuery('a=1&a=2&b')), '{"a":"2","b":""}');` }, { name: 'decodificação e vazio', code: R`assert.equal(JSON.stringify(parseQuery('nome=Jo%C3%A3o&k=a%3Db')), '{"nome":"João","k":"a=b"}');
assert.equal(JSON.stringify(parseQuery('')), '{}'); assert.equal(JSON.stringify(parseQuery(null)), '{}');` }], solution: R`function parseQuery(raw) {
  const r = {};
  if (!raw) return r;
  for (const kv of raw.split('&')) {
    if (kv === '') continue;
    const i = kv.indexOf('=');
    const k = decodeURIComponent(i < 0 ? kv : kv.slice(0, i));
    r[k] = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1));
  }
  return r;
}`, explanation: 'Mesma lógica do servidor do laboratório: dividir, decodificar e tratar o ausente.' },
  { id: 'tj-03-e5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'O servidor do laboratório subiu na porta [[0]], para que o sistema escolha uma porta [[1]]; subtotal=abc retornou o status [[2]]', answers: [['0'], ['livre', 'aleatória', 'aleatoria'], ['400']], explanation: 'Porta 0 evita conflitos; entrada inválida → 400.' },
  { id: 'tj-03-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Você deve cobrir uma API de pedidos com testes automatizados. Defina a distribuição entre unitários, API e integração e o que cada camada verifica.', model: 'Muitos unitários rápidos para as regras e fronteiras (descontos, validações, estados), com mocks só nas bordas; testes de API (REST Assured) para o contrato HTTP: status, formato do JSON, erros (400, 404, 401/403, 409), cabeçalhos; testes de integração com banco real (Testcontainers) para repositórios, SQL e restrições; poucos testes ponta a ponta nos fluxos críticos. Servidor em porta aleatória, dados controlados, sem apontar para produção; especificações reutilizáveis; testes de contrato entre serviços se houver consumidores; testes de carga e segurança separados; medir cobertura para achar buracos e mutação para validar a qualidade; tratar testes instáveis como defeitos.', explanation: EXPL, rubric: ['Pirâmide de testes', 'O que cada camada verifica', 'Erros e contrato na API', 'Porta isolada e dados controlados', 'Cobertura e mutação'] }
],
'tj-04': [
  { id: 'tj-04-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Por que o teste com PostgreSQL real descobriu o que um mock do DAO não descobriria?', options: ['O mock é mais lento', 'O banco aplica restrições (check, not null) que o mock desconhece', 'O mock não usa SQL', 'O banco é mais novo'], answer: 1, explanation: 'Total −1 → SQLSTATE 23514; cliente nulo → 23502.' },
  { id: 'tj-04-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Montar o socket do Docker em um contêiner de CI que executa código de pull requests de terceiros é seguro porque o contêiner é descartável.', answer: false, explanation: 'Quem acessa o socket controla o host; use runners efêmeros isolados, Docker rootless ou serviços de contêiner remotos.' },
  { id: 'tj-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele o custo dos contêineres. Implemente §custoSuite({ classes, testesPorClasse, partidaMs, testeMs, estrategia })§ (ms): §\'porTeste\'§ = §classes * testesPorClasse * (partidaMs + testeMs)§; §\'porClasse\'§ = §classes * (partidaMs + testesPorClasse * testeMs)§; §\'compartilhado\'§ (um contêiner para a suíte) = §partidaMs + classes * testesPorClasse * testeMs§. Estratégia desconhecida lança §Error(\'estratégia desconhecida: x\')§.', lang: 'javascript', starter: 'function custoSuite({ classes, testesPorClasse, partidaMs, testeMs, estrategia }) {\n  // seu código aqui\n}\n', hints: ['Três fórmulas diferentes.', 'Use um switch com default que lança.'], tests: [{ name: 'estratégias', code: R`const base = { classes: 5, testesPorClasse: 10, partidaMs: 3600, testeMs: 100 };
assert.equal(custoSuite({ ...base, estrategia: 'porTeste' }), 185000);
assert.equal(custoSuite({ ...base, estrategia: 'porClasse' }), 23000);
assert.equal(custoSuite({ ...base, estrategia: 'compartilhado' }), 8600);` }, { name: 'laboratório e erro', code: R`assert.equal(custoSuite({ classes: 1, testesPorClasse: 4, partidaMs: 3652, testeMs: 177, estrategia: 'porClasse' }), 4360);
assert.throws(() => custoSuite({ classes: 1, testesPorClasse: 1, partidaMs: 1, testeMs: 1, estrategia: 'x' }), 'estratégia desconhecida: x');` }], solution: R`function custoSuite({ classes, testesPorClasse, partidaMs, testeMs, estrategia }) {
  switch (estrategia) {
    case 'porTeste': return classes * testesPorClasse * (partidaMs + testeMs);
    case 'porClasse': return classes * (partidaMs + testesPorClasse * testeMs);
    case 'compartilhado': return partidaMs + classes * testesPorClasse * testeMs;
    default: throw new Error('estratégia desconhecida: ' + estrategia);
  }
}`, explanation: 'Compartilhar o contêiner e isolar os dados reduz 185 s para 8,6 s neste cenário.' },
  { id: 'tj-04-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §traduzirSqlState(estado)§ que devolve §{ nome, http }§: §23514§ → §check_violation§/400; §23502§ → §not_null_violation§/400; §23505§ → §unique_violation§/409; §23503§ → §foreign_key_violation§/409; qualquer outro → §desconhecido§/500.', lang: 'javascript', starter: 'function traduzirSqlState(estado) {\n  // seu código aqui\n}\n', hints: ['Um objeto de mapeamento resolve.', 'O padrão é 500.'], tests: [{ name: 'mapeamentos', code: R`assert.equal(JSON.stringify(traduzirSqlState('23514')), '{"nome":"check_violation","http":400}');
assert.equal(JSON.stringify(traduzirSqlState('23502')), '{"nome":"not_null_violation","http":400}');
assert.equal(JSON.stringify(traduzirSqlState('23505')), '{"nome":"unique_violation","http":409}');
assert.equal(JSON.stringify(traduzirSqlState('23503')), '{"nome":"foreign_key_violation","http":409}');` }, { name: 'desconhecido', code: R`assert.equal(JSON.stringify(traduzirSqlState('XX000')), '{"nome":"desconhecido","http":500}');
assert.equal(JSON.stringify(traduzirSqlState(undefined)), '{"nome":"desconhecido","http":500}');` }], solution: R`function traduzirSqlState(estado) {
  const m = { '23514': { nome: 'check_violation', http: 400 }, '23502': { nome: 'not_null_violation', http: 400 }, '23505': { nome: 'unique_violation', http: 409 }, '23503': { nome: 'foreign_key_violation', http: 409 } };
  return m[estado] || { nome: 'desconhecido', http: 500 };
}`, explanation: 'Os SQLSTATE do laboratório (23514 e 23502) viram respostas HTTP corretas.' },
  { id: 'tj-04-e5', type: 'code', difficulty: 3, points: 25, prompt: 'Audite um §docker run§. Implemente §auditarDockerRun(comando, { confiavel })§: devolva §{ achados, nivel }§; §achados§ (nessa ordem) contém §\'socket-montado\'§ se o comando contém §docker.sock§, §\'privileged\'§ se contém §--privileged§ e §\'rede-do-host\'§ se contém §--network host§. §nivel§: §\'alto\'§ se há §socket-montado§ ou §privileged§ e §confiavel§ é falso; §\'medio\'§ se há algum achado; §\'baixo\'§ se não há.', lang: 'javascript', starter: 'function auditarDockerRun(comando, { confiavel }) {\n  // seu código aqui\n}\n', hints: ['Três testes de substring na ordem pedida.', 'Calcule o nível depois dos achados.'], tests: [{ name: 'laboratório', code: R`const c = 'docker run --rm --network host -v /var/run/docker.sock:/var/run/docker.sock maven:3.9 mvn test';
assert.equal(JSON.stringify(auditarDockerRun(c, { confiavel: true })), '{"achados":["socket-montado","rede-do-host"],"nivel":"medio"}');
assert.equal(auditarDockerRun(c, { confiavel: false }).nivel, 'alto');` }, { name: 'limpo e privilegiado', code: R`assert.equal(JSON.stringify(auditarDockerRun('docker run --rm maven:3.9 mvn test', { confiavel: false })), '{"achados":[],"nivel":"baixo"}');
assert.equal(JSON.stringify(auditarDockerRun('docker run --privileged x', { confiavel: false })), '{"achados":["privileged"],"nivel":"alto"}');` }], solution: R`function auditarDockerRun(comando, { confiavel }) {
  const achados = [];
  if (comando.includes('docker.sock')) achados.push('socket-montado');
  if (comando.includes('--privileged')) achados.push('privileged');
  if (comando.includes('--network host')) achados.push('rede-do-host');
  const grave = achados.includes('socket-montado') || achados.includes('privileged');
  return { achados, nivel: grave && !confiavel ? 'alto' : achados.length ? 'medio' : 'baixo' };
}`, explanation: 'O socket do Docker equivale a controle do host: só para código confiável.' },
  { id: 'tj-04-e6', type: 'open', difficulty: 3, points: 10, prompt: 'A suíte de integração do seu serviço sobe um PostgreSQL por teste e leva 20 minutos. Proponha a reorganização e os cuidados com isolamento e segurança, usando as medições.', model: 'A partida custou ≈ 3,7 s por contêiner: com centenas de testes o custo domina. Compartilhar um contêiner por suíte ou por classe (singleton estático ou @Container static), isolando dados com truncate/rollback e esquemas por teste; migrações reais (Flyway) em vez de ddl-auto; imagens fixas (postgres:17) e cache no CI; testes de integração só onde o banco importa (repositórios e consultas críticas), regras em unitários rápidos; paralelismo com dados disjuntos; reuso só em desenvolvimento local. Segurança: socket do Docker apenas em runners efêmeros e confiáveis (Docker rootless ou serviço de contêineres remoto), Ryuk em CI para limpar órfãos, tempo máximo e limites de recursos.', explanation: EXPL, rubric: ['Contêiner compartilhado e custo medido', 'Isolamento dos dados', 'Migrações reais e imagens fixas', 'Separação unitário x integração', 'Segurança do socket e limpeza'] }
]
};

export const assessment = {
  id: 'test-jvm', title: 'Avaliação final — Testes na JVM', passPct: 70, minutes: 40,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Por padrão, quantas instâncias da classe de teste o JUnit cria?', options: ['Uma para toda a classe', 'Uma por método de teste', 'Duas', 'Nenhuma'], answer: 1, explanation: 'PER_METHOD isola o estado entre testes.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Um teste sem asserções pode cobrir 100% das linhas de uma classe.', answer: true, explanation: 'Medido: 5/5 e 8/8 linhas e 100% dos ramos.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Mutação manual.', code: 'M1 (>= vira >): suíte completa 2 falhas\nM2 (10 vira 11): 2 falhas\nM3 (teto 16): 0 falhas, equivalente\nM4 (<= vira <): 1 falha', lang: 'text', steps: [{ q: 'Quantos mutantes relevantes (não equivalentes) foram mortos?', answers: ['3'] }, { q: 'Qual o escore de mutação (%)?', answers: ['100'] }], explanation: 'O equivalente não conta no denominador.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'No Mockito, o que fazem os strict stubs?', options: ['Aceleram os testes', 'Reprovam o teste com UnnecessaryStubbingException se um stub não for usado', 'Impedem o uso de when', 'Simulam métodos estáticos'], answer: 1, explanation: 'Evitam código de teste morto.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'No REST Assured 7 é preciso adicionar a dependência [[0]] para verificar o corpo JSON; o Testcontainers subiu o PostgreSQL em [[1]] ms', answers: [['json-path-gpath', 'json-path-jayway'], ['3652', '3.652']], explanation: 'Medido no laboratório.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que torna o teste sempre verde.', code: "@Test void rejeitaQuantidadeZero() {\n  try {\n    carrinho.adicionar(new Item(\"B\", 0, 1));\n  } catch (IllegalArgumentException e) { }\n}", answer: 4, explanation: 'O catch vazio engole a exceção e o teste nunca falha, mesmo se ela não for lançada; use assertThrows.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o SQLSTATE à violação.', pairs: [['23514', 'check_violation'], ['23502', 'not_null_violation'], ['23505', 'unique_violation'], ['23503', 'foreign_key_violation']], explanation: 'Os dois primeiros foram observados no laboratório.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a principal vantagem do Testcontainers sobre um banco em memória como H2?', options: ['É mais rápido', 'Usa a mesma tecnologia e versão da produção (dialeto, tipos, restrições)', 'Não precisa de Docker', 'Dispensa testes unitários'], answer: 1, explanation: 'Paridade com produção evita testes verdes e produção quebrada.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório executou testes com Spring Boot (@WebMvcTest, @DataJpaTest), MockK e PIT.', answer: false, explanation: 'Não foram executados: o laboratório usou JUnit, Mockito, REST Assured contra um servidor do JDK e Testcontainers, com mutação manual.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'O que um teste instável (1 falha em 50 execuções) indica sobre o contador sem sincronização do laboratório?', options: ['O teste está mal escrito e o código, correto', 'O código tem uma corrida de dados; o teste está certo ao falhar às vezes', 'A JVM está com defeito', 'Nada'], answer: 1, explanation: 'Um teste instável pode estar certo e o código errado.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Monte a estratégia de testes de um serviço Java com regras de negócio, API REST e PostgreSQL, justificando cada camada com as medições do curso.', model: 'Unitários JUnit (milissegundos; 18 testes em 0,7 s) para regras e fronteiras com @ParameterizedTest, mocks Mockito só nas bordas e verificação de efeitos relevantes; testes de API com REST Assured em porta aleatória (contrato, erros 400/404, formato JSON); integração com Testcontainers e PostgreSQL 17 para repositórios, SQL e restrições (23514/23502), contêiner compartilhado (≈ 3,7 s de partida) e dados isolados; poucos ponta a ponta. Qualidade: cobertura para achar buracos (não como meta: 100% sem asserções), mutação (manual ou PIT) em módulos críticos, tratamento de testes instáveis, CI com cache de imagens e acesso controlado ao socket do Docker.', explanation: EXPL, rubric: ['Camadas e papéis', 'Dublês e fronteiras', 'Banco real e custo', 'Cobertura x mutação', 'CI e segurança'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que montar /var/run/docker.sock em um contêiner exige cuidado?', options: ['Deixa o Docker lento', 'Quem acessa o socket controla o host e pode iniciar contêineres privilegiados', 'Impede o uso de redes', 'Só funciona no Windows'], answer: 1, explanation: 'Use apenas em ambientes confiáveis e descartáveis.' }
  ]
};

export const project = {
  id: 'suite-de-testes-jvm', name: 'Suíte de testes JVM: unitários, mocks, API e PostgreSQL real, com mutação e cobertura medidas', lv: 'A', stack: 'JUnit Jupiter 6, Mockito 5, REST Assured 7, Testcontainers 2, PostgreSQL 17, JaCoCo, Maven (contêineres)', ds: ['test-jvm'],
  desc: 'Construa uma **suíte de testes completa para o serviço de pedidos da C9** (**código sintético; tudo executado em contêineres oficiais, com PostgreSQL 17 via Testcontainers**): **unitários parametrizados nas fronteiras das regras, serviço com colaboradores simulados (stubs, verify, captura, relógio injetado), testes de API contra o servidor em porta aleatória (sucesso e erros) e testes de repositório com banco real (consultas, restrições, constraint violations).** **MEÇA** (**tempo por camada, cobertura JaCoCo, mutação manual de pelo menos 6 mutantes com escore, taxa de falha de um teste instável em 100 repetições, custo do contêiner com e sem compartilhamento**) **e entregue um relatório com a estratégia, os números, os mutantes sobreviventes e o que não foi executado.**',
  rf: ['Testes unitários parametrizados que cobrem as fronteiras das regras', 'Serviço testado com dublês (stub, verify, ArgumentCaptor) e relógio injetado', 'Testes de API com porta aleatória, caminhos de erro e formato do JSON', 'Testes de repositório com PostgreSQL real, incluindo duas violações de restrição', 'Relatório de cobertura JaCoCo e análise de pelo menos 6 mutantes (mortos, sobreviventes, equivalentes)', 'Um teste instável reproduzido, diagnosticado e corrigido', 'Comparação do custo do contêiner por teste, por classe e compartilhado', 'Relatório com limitações e riscos (socket do Docker)'],
  rnf: ['Execução em contêineres oficiais, sem tocar em recursos preexistentes', 'Dados sintéticos', 'Versões fixadas das bibliotecas e das imagens', 'Socket do Docker exposto apenas durante a execução dos testes'],
  ac: ['A suíte falha quando um mutante relevante é introduzido', 'Nenhum teste depende de ordem, rede externa ou relógio real', 'Os contêineres são removidos ao final', 'O relatório declara o que não foi executado (por exemplo PIT, Spring slices, carga)'],
  ch: ['Rodar a mutação com PIT e comparar com a manual', 'Adicionar testes de contrato com Pact', 'Migrar os testes de repositório para @DataJpaTest com @ServiceConnection', 'Rodar a suíte em um pipeline de CI real com cache de imagens']
};
