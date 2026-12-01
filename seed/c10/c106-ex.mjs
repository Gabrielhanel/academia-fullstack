// C10.6 — Dart: exercícios, avaliação final e projeto. Medições: Dart SDK 3.14.1 em contêiner. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'dart-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';
const mc = (id, d, prompt, options, answer, explanation) => ({ id, type: 'mc', difficulty: d, points: 10, prompt, options, answer, explanation });
const tf = (id, d, prompt, answer, explanation) => ({ id, type: 'tf', difficulty: d, points: 10, prompt, answer, explanation });

export const exsets = {
'dt-01': [
  mc('dt-01-e1', 2, 'O que acontece com "String nome = null;" em Dart 3?', ['Compila e lança em execução', 'O analisador reprova: tipos não anuláveis nunca contêm null', 'Vira String? automaticamente', 'Compila com aviso'], 1, 'Medido: "A value of type Null can\'t be assigned to a variable of type String".'),
  tf('dt-01-e2', 3, 'Medido: 0.1 + 0.2 == 0.3 em Dart é true.', false, 'O resultado é 0.30000000000000004; compare com tolerância ou use inteiros em centavos.'),
  { id: 'dt-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele as operações numéricas de Dart. Implemente §opsDart(a, b)§ (inteiros) que devolve §{ div, divInt, mod, resto }§: §div§ = §a / b§ (divisão real); §divInt§ = §a ~/ b§ (trunca em direção a zero); §mod§ = §a % b§ de Dart (resultado SEMPRE não negativo, módulo euclidiano: §((a % b) + |b|) % |b|§); §resto§ = §a.remainder(b)§ (mesmo sinal de §a§). §b === 0§ lança §Error(\'divisão por zero\')§.', lang: 'javascript', starter: 'function opsDart(a, b) {\n  // seu código aqui\n}\n', hints: ['Math.trunc para ~/.', 'O resto de JS (%) tem o sinal do dividendo; normalize para o módulo.'], tests: [{ name: 'valores do laboratório', code: R`assert.equal(JSON.stringify(opsDart(7, 2)), '{"div":3.5,"divInt":3,"mod":1,"resto":1}');
assert.equal(JSON.stringify(opsDart(-7, 3)), '{"div":-2.3333333333333335,"divInt":-2,"mod":2,"resto":-1}');` }, { name: 'divisor negativo e zero', code: R`const r = opsDart(7, -3); assert.equal(r.divInt, -2); assert.equal(r.mod, 1); assert.equal(r.resto, 1);
assert.throws(() => opsDart(1, 0), 'divisão por zero');` }], solution: R`function opsDart(a, b) {
  if (b === 0) throw new Error('divisão por zero');
  const m = Math.abs(b);
  return { div: a / b, divInt: Math.trunc(a / b), mod: ((a % m) + m) % m, resto: a % b };
}`, explanation: '-7 % 3 = 2 e (-7).remainder(3) = -1 em Dart (medido).' },
  { id: 'dt-01-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o conceito ao comportamento medido.', pairs: [['const lista = [1,2,3]; lista.add(9)', 'UnsupportedError'], ['late final com inicializador', 'Calcula só na primeira leitura'], ['"é😀".length', '3'], ['int máximo + 1 na VM', 'Dá a volta para o mínimo']], explanation: 'Resultados do laboratório.' },
  { id: 'dt-01-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Explique por que um sistema de pedidos em Dart deve guardar preços em centavos inteiros, e como tratar o null de um campo opcional "cupom".', model: 'double usa ponto flutuante binário: 0.1 + 0.2 = 0.30000000000000004 e == 0.3 é false; somas e comparações monetárias acumulariam erros. Inteiros em centavos (ou Decimal) são exatos; formatar só na exibição; atenção ao estouro de 64 bits em somas muito grandes (BigInt). O cupom é String? : tratar com ?. e ?? ("sem cupom"), promoção de tipo após if (cupom != null), sem usar ! sem prova; no JSON, validar a presença com patterns.', explanation: EXPL, rubric: ['Erro do ponto flutuante com o exemplo', 'Centavos inteiros ou Decimal', 'Tipo anulável explícito', 'Operadores seguros e promoção', 'Cuidados com estouro/BigInt'] }
],
'dt-02': [
  mc('dt-02-e1', 2, 'Medido: 2.000 buscas em 20.000 itens levaram 47 ms em List.contains e 0,869 ms em Set.contains. Por quê?', ['Set usa menos memória', 'List varre os itens (O(n)); Set usa hash (O(1) médio)', 'List é ordenada', 'Set é compilado'], 1, 'Escolha a estrutura pelo padrão de acesso.'),
  tf('dt-02-e2', 3, 'Um Iterable preguiçoso de map é calculado uma única vez, mesmo que seja percorrido várias vezes.', false, 'Cada iteração reexecuta a cadeia; chame toList() para reaproveitar.'),
  { id: 'dt-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §agruparPor(lista, chave)§: devolve um objeto em que cada §chave(item)§ mapeia para a lista dos itens (na ordem de entrada). As chaves devem sair na ordem da primeira aparição (use um §Map§ internamente e devolva §Object.fromEntries§ ou um array de pares conforme o teste: devolva um array §[[chave, itens]]§).', lang: 'javascript', starter: 'function agruparPor(lista, chave) {\n  // seu código aqui\n}\n', hints: ['Um Map preserva a ordem de inserção.', 'Use m.get(k) ?? [] e acrescente.'], tests: [{ name: 'agrupar', code: R`const r = agruparPor(['aa', 'b', 'cc', 'd'], (s) => s.length);
assert.equal(JSON.stringify(r), '[[2,["aa","cc"]],[1,["b","d"]]]');` }, { name: 'vazio e uma chave', code: R`assert.equal(JSON.stringify(agruparPor([], (x) => x)), '[]');
assert.equal(JSON.stringify(agruparPor([1, 3, 5], (x) => x % 2)), '[[1,[1,3,5]]]');` }], solution: R`function agruparPor(lista, chave) {
  const m = new Map();
  for (const x of lista) { const k = chave(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }
  return [...m.entries()];
}`, explanation: 'Mesmo resultado do agrupar do laboratório: {2: [aa, cc], 1: [b, d]}.' },
  { id: 'dt-02-e4', type: 'code', difficulty: 3, points: 25, prompt: 'A ordenação de Dart não é garantida como estável. Implemente §ordenarPor(lista, criterios)§ que devolve uma NOVA lista ordenada de forma ESTÁVEL por uma lista de §criterios\' = [{ campo, desc }]§ (primeiro critério mais importante; §desc§ inverte). Strings comparam com §localeCompare§ em ordem simples (use § < >§) e números numericamente. Itens iguais mantêm a ordem original.', lang: 'javascript', starter: 'function ordenarPor(lista, criterios) {\n  // seu código aqui\n}\n', hints: ['Decore com o índice original e use como último critério.', 'Compare com < e > para suportar strings e números.'], tests: [{ name: 'multi critério', code: R`const l = [{ n: 'ana', i: 30 }, { n: 'bia', i: 25 }, { n: 'caio', i: 30 }, { n: 'ana', i: 20 }];
assert.equal(JSON.stringify(ordenarPor(l, [{ campo: 'i', desc: true }, { campo: 'n' }]).map((x) => x.n + x.i)), '["ana30","caio30","bia25","ana20"]');` }, { name: 'estável e sem alterar a entrada', code: R`const l = [{ g: 1, k: 'a' }, { g: 0, k: 'b' }, { g: 1, k: 'c' }, { g: 0, k: 'd' }];
const r = ordenarPor(l, [{ campo: 'g' }]); assert.equal(r.map((x) => x.k).join(''), 'bdac'); assert.equal(l.map((x) => x.k).join(''), 'abcd');` }], solution: R`function ordenarPor(lista, criterios) {
  return lista.map((x, i) => [x, i]).sort(([a, ia], [b, ib]) => {
    for (const { campo, desc } of criterios) { if (a[campo] < b[campo]) return desc ? 1 : -1; if (a[campo] > b[campo]) return desc ? -1 : 1; }
    return ia - ib;
  }).map(([x]) => x);
}`, explanation: 'O índice original como desempate dá estabilidade garantida.' },
  { id: 'dt-02-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Um serviço verifica, para cada um de 100.000 e-mails recebidos, se já existe em uma List de 200.000 e-mails bloqueados. Diagnostique e corrija, citando o experimento do curso.', model: 'List.contains é O(n): 100.000 × 200.000 ≈ 2·10^10 comparações; no laboratório 2.000 buscas em 20.000 itens levaram 47 ms contra 0,869 ms em Set (≈ 54×), e o custo cresce com o produto. Converter a lista em Set<String> uma vez (O(n)) e consultar com contains em O(1) médio; normalizar o e-mail (minúsculas, trim) antes; se houver persistência, usar índice no banco; medir antes e depois.', explanation: EXPL, rubric: ['Identifica O(n) por busca', 'Set/Map com custo médio O(1)', 'Usa a medição', 'Normalização da chave', 'Medir antes e depois'] }
],
'dt-03': [
  mc('dt-03-e1', 2, 'Por que sobrescrever == exige sobrescrever hashCode?', ['Por convenção apenas', 'Set e Map usam o hash para localizar objetos; sem coerência o objeto igual não é achado', 'O compilador reclama', 'Para formatar o toString'], 1, 'Sempre juntos (ou use um pacote de geração).'),
  tf('dt-03-e2', 3, 'Medido: Id(3).runtimeType de um extension type é Id.', false, 'É int: o extension type não existe em execução, só em compilação.'),
  { id: 'dt-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a linearização de mixins. Implemente §linearizar(classe, superclasse, mixins)§ para §class A extends B with M1, M2§: devolva a ordem de resolução de métodos (do mais específico ao mais geral): §[A, M2, M1, B, \'Object\']§ (o último mixin vence). §superclasse\' nula significa §\'Object\'§ como superclasse e a lista termina em §\'Object\'§ uma única vez.', lang: 'javascript', starter: 'function linearizar(classe, superclasse, mixins) {\n  // seu código aqui\n}\n', hints: ['Os mixins entram na ordem inversa.', 'Object é o último; não repita.'], tests: [{ name: 'ordem', code: R`assert.equal(JSON.stringify(linearizar('A', 'B', ['M1', 'M2'])), '["A","M2","M1","B","Object"]');
assert.equal(JSON.stringify(linearizar('Conta', null, ['Auditavel'])), '["Conta","Auditavel","Object"]');` }, { name: 'sem mixins e superclasse Object', code: R`assert.equal(JSON.stringify(linearizar('X', null, [])), '["X","Object"]');
assert.equal(JSON.stringify(linearizar('X', 'Object', ['M'])), '["X","M","Object"]');` }], solution: R`function linearizar(classe, superclasse, mixins) {
  const r = [classe, ...[...mixins].reverse()];
  if (superclasse && superclasse !== 'Object') r.push(superclasse);
  r.push('Object');
  return r;
}`, explanation: 'Em with M1, M2, o último mixin sobrescreve os anteriores.' },
  { id: 'dt-03-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o modificador de classe ao efeito.', pairs: [['abstract', 'Não instanciável'], ['interface', 'Só pode ser implementada fora da biblioteca'], ['base', 'Só pode ser estendida'], ['sealed', 'Hierarquia fechada com exaustividade']], explanation: 'Modificadores do Dart 3.' },
  { id: 'dt-03-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Projete em Dart a modelagem de IDs de usuário e de pedido para que não sejam trocados por engano, sem custo em tempo de execução, e explique as escolhas.', model: 'Extension types: extension type const UserId(int valor) e extension type const PedidoId(int valor) criam tipos estáticos distintos sobre int sem alocar objetos (runtimeType continua int em execução); funções recebem UserId ou PedidoId e o compilador impede a troca; adicionar getters de validação (valido); uma classe wrapper normal custaria um objeto por ID; atenção: em execução são o mesmo int (não use is para distinguir) e a serialização continua sendo int; combinar com records para dados compostos e com == por valor.', explanation: EXPL, rubric: ['Extension type e tipos distintos', 'Custo zero em execução', 'Limites (runtimeType, is)', 'Comparação com wrapper', 'Validação e serialização'] }
],
'dt-04': [
  mc('dt-04-e1', 2, 'Qual a ordem de execução no event loop do Dart?', ['Eventos, microtasks, síncrono', 'Código síncrono, depois microtasks, depois eventos', 'Microtasks, síncrono, eventos', 'Depende do compilador'], 1, 'Medido: síncrono → microtask 1 e 2 → Future.value().then → Timer.run → Future().'),
  tf('dt-04-e2', 3, 'Future.timeout cancela a operação subjacente quando o prazo estoura.', false, 'Lança TimeoutException, mas a operação continua; Dart não tem cancelamento de Future.'),
  { id: 'dt-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a ordem do event loop. Implemente §ordemExecucao(agendamentos)§: cada item é §{ nome, tipo }§ com §tipo\' em §\'sync\'§, §\'microtask\'§ ou §\'evento\'§, na ordem em que o §main§ os AGENDA/executa. Devolva a ordem de execução: primeiro todos os §sync§ (em ordem), depois todos os §microtask§ (em ordem) e por fim os §evento§ (em ordem).', lang: 'javascript', starter: 'function ordemExecucao(agendamentos) {\n  // seu código aqui\n}\n', hints: ['Separe por tipo e concatene.', 'A ordem relativa dentro de cada tipo é preservada.'], tests: [{ name: 'laboratório', code: R`const a = [{ nome: 'Timer.run', tipo: 'evento' }, { nome: 'Future()', tipo: 'evento' }, { nome: 'microtask 1', tipo: 'microtask' }, { nome: 'microtask 2', tipo: 'microtask' }, { nome: 'then', tipo: 'microtask' }, { nome: 'síncrono', tipo: 'sync' }];
assert.equal(JSON.stringify(ordemExecucao(a)), '["síncrono","microtask 1","microtask 2","then","Timer.run","Future()"]');` }, { name: 'vazio', code: R`assert.equal(JSON.stringify(ordemExecucao([])), '[]');
assert.equal(JSON.stringify(ordemExecucao([{ nome: 'e', tipo: 'evento' }, { nome: 's', tipo: 'sync' }])), '["s","e"]');` }], solution: R`function ordemExecucao(agendamentos) {
  const por = (t) => agendamentos.filter((a) => a.tipo === t).map((a) => a.nome);
  return [...por('sync'), ...por('microtask'), ...por('evento')];
}`, explanation: 'Modelo simplificado (sem microtasks agendadas dentro de eventos).' },
  { id: 'dt-04-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §tempoTotal(duracoes, modo)§: §\'sequencial\'§ (await em laço) soma as durações; §\'paralelo\'§ (Future.wait) é o MAIOR valor; lista vazia → §0§; modo desconhecido lança §Error(\'modo inválido: x\')§.', lang: 'javascript', starter: 'function tempoTotal(duracoes, modo) {\n  // seu código aqui\n}\n', hints: ['soma x máximo.', 'Cuide da lista vazia no máximo.'], tests: [{ name: 'laboratório', code: R`const d = new Array(10).fill(100);
assert.equal(tempoTotal(d, 'sequencial'), 1000); assert.equal(tempoTotal(d, 'paralelo'), 100);` }, { name: 'bordas', code: R`assert.equal(tempoTotal([], 'paralelo'), 0); assert.equal(tempoTotal([5, 50, 7], 'paralelo'), 50);
assert.throws(() => tempoTotal([1], 'x'), 'modo inválido: x');` }], solution: R`function tempoTotal(duracoes, modo) {
  if (modo === 'sequencial') return duracoes.reduce((a, b) => a + b, 0);
  if (modo === 'paralelo') return duracoes.length ? Math.max(...duracoes) : 0;
  throw new Error('modo inválido: ' + modo);
}`, explanation: 'Medido: 1.012 ms x 111 ms (há overhead real).' },
  { id: 'dt-04-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Um app Flutter congela por 400 ms ao abrir uma tela que faz parsing de um JSON de 20 MB e depois dispara 50 requisições com await em laço. Diagnostique e corrija.', model: 'O parsing síncrono bloqueia o event loop (medido: um laço de 400 ms atrasou o timer em 410 ms): mover o parsing para outro isolate (compute/Isolate.run), mantendo o isolate principal livre; as 50 requisições com await em laço serializam (10 × 100 ms levaram 1.012 ms contra 111 ms com Future.wait): iniciar em lotes e aguardar com Future.wait, limitando a concorrência; tratar erros (Future.wait falha no primeiro) e timeouts com cancelamento; medir no DevTools/timeline.', explanation: EXPL, rubric: ['Bloqueio do event loop', 'Isolate para CPU', 'Future.wait com limite', 'Tratamento de erros e timeouts', 'Medição'] }
],
'dt-05': [
  mc('dt-05-e1', 2, 'O que acontece ao ouvir duas vezes um Stream comum (single-subscription)?', ['Os dois recebem os eventos', 'Lança StateError', 'A segunda escuta é ignorada', 'O stream se duplica'], 1, 'Medido; use broadcast para vários ouvintes.'),
  tf('dt-05-e2', 3, 'Em um stream broadcast, eventos emitidos antes de um ouvinte entrar são entregues a ele quando entra.', false, 'São perdidos: o resultado medido foi [A2, B3, A3].'),
  { id: 'dt-05-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a entrega de eventos. Implemente §entregar(modo, passos)§: §modo\' é §\'unico\'§ (single-subscription) ou §\'broadcast\'§; §passos\' é uma lista de §{ acao: \'add\', v }§ ou §{ acao: \'listen\', nome }§. Em §\'broadcast\'§ cada ouvinte recebe só os eventos adicionados DEPOIS de entrar. Em §\'unico\'§ os eventos adicionados antes da primeira escuta ficam em buffer e são entregues a ela ao entrar; uma segunda §listen§ lança §Error(\'StateError: já há um ouvinte\')§. Devolva um objeto §{ nome: [valores] }§ (na ordem dos eventos).', lang: 'javascript', starter: 'function entregar(modo, passos) {\n  // seu código aqui\n}\n', hints: ['Mantenha um buffer e a lista de ouvintes.', 'No modo único o buffer é entregue na primeira escuta.'], tests: [{ name: 'broadcast do laboratório', code: R`const r = entregar('broadcast', [{ acao: 'add', v: 1 }, { acao: 'listen', nome: 'A' }, { acao: 'add', v: 2 }, { acao: 'listen', nome: 'B' }, { acao: 'add', v: 3 }]);
assert.equal(JSON.stringify(r), '{"A":[2,3],"B":[3]}');` }, { name: 'único com buffer e erro', code: R`const r = entregar('unico', [{ acao: 'add', v: 1 }, { acao: 'add', v: 2 }, { acao: 'listen', nome: 'A' }, { acao: 'add', v: 3 }]);
assert.equal(JSON.stringify(r), '{"A":[1,2,3]}');
assert.throws(() => entregar('unico', [{ acao: 'listen', nome: 'A' }, { acao: 'listen', nome: 'B' }]), 'StateError: já há um ouvinte');` }], solution: R`function entregar(modo, passos) {
  const ouvintes = {}; const buffer = []; let n = 0;
  for (const p of passos) {
    if (p.acao === 'add') {
      const nomes = Object.keys(ouvintes);
      if (nomes.length) nomes.forEach((k) => ouvintes[k].push(p.v));
      else if (modo === 'unico') buffer.push(p.v);
    } else {
      if (modo === 'unico' && n > 0) throw new Error('StateError: já há um ouvinte');
      n++; ouvintes[p.nome] = modo === 'unico' ? buffer.splice(0) : [];
    }
  }
  return ouvintes;
}`, explanation: 'No broadcast, A2 B3 A3 (o 1 se perde).' },
  { id: 'dt-05-e4', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Um gerador [[0]] só avança quando o consumidor pede o próximo item, ao contrário de 100.000 chamadas de [[1]] em um StreamController, que se acumulam em buffer', answers: [['async*', 'async *'], ['add', 'add()']], explanation: 'Medido: com pausa, 0 novos itens em 30 ms; o controlador acumulou 100.000.' },
  { id: 'dt-05-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Uma tela Flutter escuta um Stream de cotações e, depois de navegar várias vezes, o app consome memória e processa eventos de telas fechadas. Diagnostique e corrija.', model: 'Assinaturas não canceladas continuam vivas e mantêm a tela (State/closures) na memória; cada visita adiciona um novo ouvinte. Corrigir: guardar a StreamSubscription e cancelá-la em dispose(); preferir StreamBuilder (gerencia a assinatura), fechar StreamControllers, usar broadcast conscientemente; se o stream for single-subscription, uma segunda escuta lançaria StateError (o app pode estar usando asBroadcastStream); verificar eventos perdidos de broadcast e usar um tipo com último valor para estado; testar com o DevTools de memória.', explanation: EXPL, rubric: ['Assinaturas vazadas', 'cancel() em dispose', 'StreamBuilder', 'single x broadcast', 'Verificação com DevTools'] }
],
'dt-06': [
  mc('dt-06-e1', 2, 'Por que "class Caixa<T extends Comparable<T>>" não aceitou Caixa<int>()?', ['int não é Comparable', 'int implementa Comparable<num>, não Comparable<int>', 'Caixa não pode ser genérica', 'Faltou const'], 1, 'Correção: Comparable<Object> ou um comparador.'),
  tf('dt-06-e2', 3, 'Em Dart, <int>[] is List<String> é false em tempo de execução porque os generics são reificados.', true, 'Medido; diferente do apagamento de tipos de Java.'),
  { id: 'dt-06-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a covariância insegura. Implemente §adicionar(tipoReal, valor)§: §tipoReal\' é o tipo REAL dos elementos da lista (por exemplo §\'int\'§) e §valor\' é um valor JS. O tipo do valor é §\'int\'§ (inteiro), §\'double\'§ (número não inteiro) ou §\'String\'§. Hierarquia: int e double são subtipos de num; num, String são subtipos de Object. Se o tipo do valor é subtipo (ou igual) de §tipoReal§, devolva §\'ok\'§; senão lance §Error(\'TypeError: List<X> não aceita Y\')§ (com os nomes).', lang: 'javascript', starter: 'function adicionar(tipoReal, valor) {\n  // seu código aqui\n}\n', hints: ['Uma tabela de supertipos de cada tipo.', 'Número inteiro: Number.isInteger.'], tests: [{ name: 'casos', code: R`assert.equal(adicionar('int', 3), 'ok'); assert.equal(adicionar('num', 3.5), 'ok'); assert.equal(adicionar('Object', 'x'), 'ok');
assert.throws(() => adicionar('int', 'texto'), 'TypeError: List<int> não aceita String');` }, { name: 'double em int', code: R`assert.throws(() => adicionar('int', 2.5), 'TypeError: List<int> não aceita double');
assert.equal(adicionar('double', 2.5), 'ok'); assert.equal(adicionar('num', 4), 'ok');` }], solution: R`function adicionar(tipoReal, valor) {
  const t = typeof valor === 'string' ? 'String' : Number.isInteger(valor) ? 'int' : 'double';
  const supers = { int: ['int', 'num', 'Object'], double: ['double', 'num', 'Object'], String: ['String', 'Object'] };
  if (supers[t].includes(tipoReal)) return 'ok';
  throw new Error('TypeError: List<' + tipoReal + '> não aceita ' + t);
}`, explanation: 'List<Object> objs = <int>[1] compila, mas add("texto") falha em execução.' },
  { id: 'dt-06-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o trecho ao resultado medido.', pairs: [['<int>[].runtimeType', 'List<int>'], ['<int>[] is List<String>', 'false'], ['List<Object>.of(<int>[1,2]).add("texto")', 'Permitido'], ['List<Object> o = <int>[1,2]; o.add("texto")', 'TypeError em execução']], explanation: 'Reificação e covariância.' },
  { id: 'dt-06-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a assinatura de uma função genérica "maior" que funcione para int, double e String, e justifique a escolha entre limite Comparable e função de comparação.', model: 'Opção 1: T maior<T extends Comparable<Object>>(Iterable<T> xs) funciona para int (Comparable<num>), double e String, mas exige o supertipo mais amplo por causa da covariância (Comparable<T> reprova int). Opção 2 (mais flexível): T maior<T>(Iterable<T> xs, int Function(T, T) compara) — funciona para qualquer tipo e comparações personalizadas (por campo, decrescente) sem exigir Comparable; trata lista vazia (StateError ou retornar T?). Preferir a função comparadora em APIs públicas; documentar o comportamento com listas vazias.', explanation: EXPL, rubric: ['Limite Comparable<Object>', 'Função comparadora', 'Motivo do erro Comparable<T>', 'Lista vazia', 'Escolha justificada'] }
],
'dt-07': [
  mc('dt-07-e1', 2, 'Quando usar um isolate?', ['Para cada chamada de rede', 'Para cálculo pesado de CPU que travaria o isolate principal', 'Para ler variáveis globais', 'Para qualquer await'], 1, 'E/S já é assíncrona; CPU pesada precisa de outro isolate.'),
  tf('dt-07-e2', 3, 'Medido: o contador incrementado dentro de Isolate.run alterou o contador do isolate principal.', false, 'O principal continuou com 0: nada é compartilhado.'),
  { id: 'dt-07-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele o escalonamento em isolates. Implemente §tempoEmIsolates(duracoes, isolates, custoCriacaoMs)§: cada tarefa vai, na ordem, para o isolate que ficar livre primeiro; cada isolate paga §custoCriacaoMs§ UMA vez ao receber a primeira tarefa (antes de executá-la). Devolva o tempo até a última terminar (0 sem tarefas). §isolates < 1§ lança §Error(\'isolates inválido\')§.', lang: 'javascript', starter: 'function tempoEmIsolates(duracoes, isolates, custoCriacaoMs) {\n  // seu código aqui\n}\n', hints: ['Guarde o instante livre e se o isolate já foi criado.', 'Escolha o isolate com menor instante livre.'], tests: [{ name: 'casos', code: R`assert.equal(tempoEmIsolates([100, 100, 100, 100], 4, 5), 105);
assert.equal(tempoEmIsolates([100, 100, 100, 100], 2, 5), 205);
assert.equal(tempoEmIsolates([100, 100, 100, 100], 1, 5), 405);` }, { name: 'bordas', code: R`assert.equal(tempoEmIsolates([], 4, 5), 0);
assert.equal(tempoEmIsolates([10], 8, 5), 15);
assert.throws(() => tempoEmIsolates([1], 0, 1), 'isolates inválido');` }], solution: R`function tempoEmIsolates(duracoes, isolates, custoCriacaoMs) {
  if (isolates < 1) throw new Error('isolates inválido');
  const livre = new Array(isolates).fill(0); const criado = new Array(isolates).fill(false);
  for (const d of duracoes) {
    let i = 0; for (let j = 1; j < isolates; j++) if (livre[j] < livre[i]) i = j;
    if (!criado[i]) { criado[i] = true; livre[i] += custoCriacaoMs; }
    livre[i] += d;
  }
  return Math.max(0, ...livre);
}`, explanation: 'Mostra o ganho e o limite: mais isolates que tarefas não ajuda.' },
  { id: 'dt-07-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §compensa(tarefaMs, custoCriacaoMs, custoMensagemMs)§: devolve §true§ se executar em outro isolate for vantajoso, isto é, §tarefaMs > custoCriacaoMs + 2 * custoMensagemMs§ (ida e volta).', lang: 'javascript', starter: 'function compensa(tarefaMs, custoCriacaoMs, custoMensagemMs) {\n  // seu código aqui\n}\n', hints: ['Compare a tarefa com o custo fixo total.', 'Mensagens contam duas vezes.'], tests: [{ name: 'limites', code: R`assert.equal(compensa(100, 5, 16), true); assert.equal(compensa(30, 5, 16), false); assert.equal(compensa(37, 5, 16), false); assert.equal(compensa(38, 5, 16), true);` }, { name: 'sem custo', code: R`assert.equal(compensa(1, 0, 0), true); assert.equal(compensa(0, 0, 0), false);` }], solution: R`function compensa(tarefaMs, custoCriacaoMs, custoMensagemMs) {
  return tarefaMs > custoCriacaoMs + 2 * custoMensagemMs;
}`, explanation: 'Regra prática: tarefas de poucos milissegundos não compensam.' },
  { id: 'dt-07-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Você precisa decodificar um JSON de 30 MB em um app Flutter e processar 8 imagens. Descreva a estratégia com isolates, incluindo custo de mensagens e riscos.', model: 'Executar a decodificação em Isolate.run/compute para não travar a UI (fib(38) no principal parou o timer por 324 ms; em outro isolate o atraso foi de 10 ms); processar as imagens em paralelo em até ≈ número de núcleos isolates (o ganho medido foi não linear: 8 tarefas 268 ms contra ≈ 1.080 ms em série); passar dados mínimos, usar TransferableTypedData/Isolate.exit para bytes grandes (cópia de 50 MB custou 27 ms), evitar capturar contexto na closure (erro real do contexto capturado), tratar exceções do isolate, no Flutter web compute não é paralelo; medir com o DevTools.', explanation: EXPL, rubric: ['Isolate para UI fluida', 'Paralelismo limitado aos núcleos', 'Custo de mensagens e transferência', 'Contexto capturado e erros', 'Medição e limites da web'] }
],
'dt-08': [
  mc('dt-08-e1', 2, 'Em "({int min, int max}) limites(...)" como acessar o mínimo?', ['r.0', 'r.min', 'r[min]', 'r.first'], 1, 'Campos nomeados têm acessadores; rótulos em record posicional não.'),
  tf('dt-08-e2', 3, 'Dois records (1, "a") e (1, "a") são iguais com ==.', true, 'Igualdade estrutural; também têm o mesmo hashCode.'),
  { id: 'dt-08-e3', type: 'code', difficulty: 3, points: 30, prompt: 'Implemente um casador de patterns §casar(pattern, valor)§ que devolve um objeto com as variáveis ligadas ou §null§ se não casar. Patterns: §{ k: \'const\', v }§ (igual por §===§); §{ k: \'var\', nome, tipo? }§ (casa sempre; se houver §tipo\' em §\'int\'§, §\'string\'§ exige o tipo: int = inteiro); §{ k: \'lista\', itens: [patterns], resto? }§ (a lista deve ter exatamente §itens.length§ elementos, ou pelo menos, se §resto\' for um nome: o restante vai em §resto§ como lista); §{ k: \'curinga\' }§ (casa sempre, sem ligar).', lang: 'javascript', starter: 'function casar(pattern, valor) {\n  // seu código aqui\n}\n', hints: ['Retorne {} quando casa sem ligar nada.', 'Para listas, combine os bindings dos filhos.'], tests: [{ name: 'const, var e tipos', code: R`assert.equal(JSON.stringify(casar({ k: 'const', v: 5 }, 5)), '{}'); assert.equal(casar({ k: 'const', v: 5 }, 6), null);
assert.equal(JSON.stringify(casar({ k: 'var', nome: 'x' }, 'a')), '{"x":"a"}');
assert.equal(JSON.stringify(casar({ k: 'var', nome: 'n', tipo: 'int' }, 7)), '{"n":7}'); assert.equal(casar({ k: 'var', nome: 'n', tipo: 'int' }, 7.5), null); assert.equal(casar({ k: 'var', nome: 's', tipo: 'string' }, 3), null);` }, { name: 'listas', code: R`const p = { k: 'lista', itens: [{ k: 'var', nome: 'x' }], resto: 'resto' };
assert.equal(JSON.stringify(casar(p, [1, 2, 3])), '{"x":1,"resto":[2,3]}'); assert.equal(casar(p, []), null);
const q = { k: 'lista', itens: [{ k: 'var', nome: 'a' }, { k: 'curinga' }] };
assert.equal(JSON.stringify(casar(q, [1, 2])), '{"a":1}'); assert.equal(casar(q, [1, 2, 3]), null); assert.equal(casar(q, 'x'), null);` }], solution: R`function casar(pattern, valor) {
  switch (pattern.k) {
    case 'curinga': return {};
    case 'const': return valor === pattern.v ? {} : null;
    case 'var':
      if (pattern.tipo === 'int' && !Number.isInteger(valor)) return null;
      if (pattern.tipo === 'string' && typeof valor !== 'string') return null;
      return { [pattern.nome]: valor };
    case 'lista': {
      if (!Array.isArray(valor)) return null;
      const n = pattern.itens.length;
      if (pattern.resto === undefined ? valor.length !== n : valor.length < n) return null;
      let r = {};
      for (let i = 0; i < n; i++) { const b = casar(pattern.itens[i], valor[i]); if (b === null) return null; r = { ...r, ...b }; }
      if (pattern.resto !== undefined) r[pattern.resto] = valor.slice(n);
      return r;
    }
    default: return null;
  }
}`, explanation: 'Um núcleo de pattern matching: casar e ligar variáveis.' },
  { id: 'dt-08-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o valor ao resultado do switch descrever() do laboratório.', pairs: [['[1, 2, 3]', 'cabeça 1, resto 2'], ['-3', 'negativo -3'], ['(3, 4)', 'par 3,4'], ['3.5', 'outro double']], explanation: 'Saídas medidas.' },
  { id: 'dt-08-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Reescreva, em Dart 3, uma função fromJson cheia de ifs e casts (nome, idade, tags) usando patterns, e trate o JSON inválido sem lançar exceções genéricas.', model: 'Usar if-case ou switch com patterns de mapa: if (json case {"nome": String nome, "idade": int idade, "tags": [...] }) return Ok(Pessoa(nome, idade, tags)); else return Falha("formato inválido: ..."). Retornar um Result sealed (Ok/Falha) em vez de lançar; validar tipos e presença de chaves de uma vez; tags como List<String> via pattern + verificação de elementos; mensagens de erro específicas por campo; testes com JSON ausente, tipos errados e extras. Evita casts as com TypeError em execução.', explanation: EXPL, rubric: ['If-case/switch com pattern de mapa', 'Result em vez de exceção', 'Validação de tipos e chaves', 'Mensagens específicas', 'Testes dos ramos de falha'] }
],
'dt-09': [
  mc('dt-09-e1', 2, 'O que acontece em um switch sobre uma sealed class sem o caso Triangulo?', ['Compila e lança em execução', 'O analisador reprova: o switch não é exaustivo', 'Vira default', 'Nada'], 1, 'Mensagem medida: "isn\'t exhaustively matched ... pattern Triangulo()".'),
  tf('dt-09-e2', 3, 'Colocar um _ final em um switch sobre sealed mantém a verificação de exaustividade para novos subtipos.', false, 'O curinga cobre tudo e esconde os novos subtipos.'),
  { id: 'dt-09-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §verificarSwitch(subtipos, casos)§: §subtipos\' é a lista de subtipos de uma sealed; §casos\' a lista de casos do switch (nomes, §\'_\'§ é o curinga). Devolva §{ exaustivo, faltando, extras }§: §faltando§ são os subtipos não tratados (ordem de §subtipos§), §extras§ os casos que não são subtipos nem §_§ (ordem de §casos§); §exaustivo§ é verdadeiro se há curinga OU faltando é vazio (com curinga, §faltando§ vem como lista vazia).', lang: 'javascript', starter: 'function verificarSwitch(subtipos, casos) {\n  // seu código aqui\n}\n', hints: ['Com curinga não há faltando.', 'Extras: casos fora dos subtipos e diferentes de _.'], tests: [{ name: 'exaustividade', code: R`const S = ['Circulo', 'Quadrado', 'Triangulo'];
assert.equal(JSON.stringify(verificarSwitch(S, ['Circulo', 'Quadrado'])), '{"exaustivo":false,"faltando":["Triangulo"],"extras":[]}');
assert.equal(JSON.stringify(verificarSwitch(S, ['Triangulo', 'Circulo', 'Quadrado'])), '{"exaustivo":true,"faltando":[],"extras":[]}');` }, { name: 'curinga e extras', code: R`const S = ['A', 'B'];
assert.equal(JSON.stringify(verificarSwitch(S, ['A', '_'])), '{"exaustivo":true,"faltando":[],"extras":[]}');
assert.equal(JSON.stringify(verificarSwitch(S, ['A', 'B', 'C'])), '{"exaustivo":true,"faltando":[],"extras":["C"]}');` }], solution: R`function verificarSwitch(subtipos, casos) {
  const curinga = casos.includes('_');
  const faltando = curinga ? [] : subtipos.filter((s) => !casos.includes(s));
  const extras = casos.filter((c) => c !== '_' && !subtipos.includes(c));
  return { exaustivo: curinga || faltando.length === 0, faltando, extras };
}`, explanation: 'O compilador faz esta verificação em tipos fechados.' },
  { id: 'dt-09-e4', type: 'code', difficulty: 3, points: 20, prompt: 'Modele o §converter(texto)§ do pacote: devolve §{ tipo: \'ok\', valor }§ ou §{ tipo: \'falha\', motivo }§. §null§/§undefined§ → falha com motivo §\'nulo\'§; senão remova espaços das pontas e, se for um inteiro (§/^-?\\d+$/§), ok com o valor numérico; caso contrário falha com motivo §\'não numérico: "<texto original>"\'§ (texto sem aparar).', lang: 'javascript', starter: 'function converter(texto) {\n  // seu código aqui\n}\n', hints: ['Aplique trim antes do teste, mas guarde o original para a mensagem.', 'Use uma expressão regular para inteiros.'], tests: [{ name: 'ok e nulo', code: R`assert.equal(JSON.stringify(converter(' 42 ')), '{"tipo":"ok","valor":42}'); assert.equal(JSON.stringify(converter('-7')), '{"tipo":"ok","valor":-7}');
assert.equal(JSON.stringify(converter(null)), '{"tipo":"falha","motivo":"nulo"}');` }, { name: 'não numérico', code: R`assert.equal(JSON.stringify(converter('x')), '{"tipo":"falha","motivo":"não numérico: \\"x\\""}');
assert.equal(converter(' 4.5 ').tipo, 'falha'); assert.equal(converter('').tipo, 'falha');` }], solution: R`function converter(texto) {
  if (texto === null || texto === undefined) return { tipo: 'falha', motivo: 'nulo' };
  const t = texto.trim();
  if (/^-?\d+$/.test(t)) return { tipo: 'ok', valor: Number(t) };
  return { tipo: 'falha', motivo: 'não numérico: "' + texto + '"' };
}`, explanation: 'Os testes do pacote Dart (6 passando) verificam o mesmo comportamento.' },
  { id: 'dt-09-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Modele em Dart os estados de uma tela de listagem (carregando, vazia, com itens, com erro e atualizando com itens antigos visíveis) e explique a vantagem sobre isLoading/hasError/data.', model: 'sealed class ListaEstado com subtipos final: Carregando, Vazia, ComItens(itens, atualizando: bool) e Falha(erro, itensAnteriores). O switch expression na UI é exaustivo (sem curinga); estados impossíveis (carregando e erro ao mesmo tempo) não são representáveis, ao contrário de flags independentes; novos estados quebram a compilação nos pontos a tratar; Cubit/Bloc/Riverpod emitem esses estados; testes verificam as transições; dados imutáveis e igualdade por valor para evitar reconstruções.', explanation: EXPL, rubric: ['Hierarquia sealed com subtipos', 'switch exaustivo sem curinga', 'Estados impossíveis eliminados', 'Integração com Bloc/Riverpod', 'Testes e imutabilidade'] }
],
'dt-10': [
  mc('dt-10-e1', 2, 'O que o dart pub publish --dry-run faz?', ['Publica o pacote', 'Valida o pacote sem publicar nada', 'Apaga a versão anterior', 'Gera documentação'], 1, 'No laboratório reprovou a falta de LICENSE e pediu README e CHANGELOG.'),
  tf('dt-10-e2', 3, 'Uma versão publicada no pub.dev pode ser apagada livremente pelo autor.', false, 'Versões são imutáveis: só podem ser retiradas (retract) ou o pacote descontinuado.'),
  { id: 'dt-10-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §satisfaz(versao, restricao)§ para versões §"X.Y.Z"§ e restrições do pubspec: §"^X.Y.Z"§ (≥ X.Y.Z e < próximo major; para X = 0, ≥ 0.Y.Z e < 0.(Y+1).0), §">=A <B"§ (intervalo), ou uma versão exata §"X.Y.Z"§. Devolva booleano.', lang: 'javascript', starter: 'function satisfaz(versao, restricao) {\n  // seu código aqui\n}\n', hints: ['Compare versões como tuplas numéricas.', 'Para ^0.Y.Z o limite superior é a próxima minor.'], tests: [{ name: 'caret', code: R`assert.equal(satisfaz('1.4.2', '^1.4.2'), true); assert.equal(satisfaz('1.9.0', '^1.4.2'), true); assert.equal(satisfaz('2.0.0', '^1.4.2'), false); assert.equal(satisfaz('1.4.1', '^1.4.2'), false);
assert.equal(satisfaz('0.2.5', '^0.2.1'), true); assert.equal(satisfaz('0.3.0', '^0.2.1'), false);` }, { name: 'intervalo e exata', code: R`assert.equal(satisfaz('3.5.0', '>=3.0.0 <4.0.0'), true); assert.equal(satisfaz('4.0.0', '>=3.0.0 <4.0.0'), false);
assert.equal(satisfaz('1.0.0', '1.0.0'), true); assert.equal(satisfaz('1.0.1', '1.0.0'), false);` }], solution: R`function satisfaz(versao, restricao) {
  const p = (v) => v.split('.').map(Number);
  const cmp = (a, b) => { for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; } return 0; };
  const v = p(versao);
  if (restricao.startsWith('^')) {
    const b = p(restricao.slice(1));
    const teto = b[0] > 0 ? [b[0] + 1, 0, 0] : [0, b[1] + 1, 0];
    return cmp(v, b) >= 0 && cmp(v, teto) < 0;
  }
  const m = restricao.match(/^>=\s*(\S+)\s+<\s*(\S+)$/);
  if (m) return cmp(v, p(m[1])) >= 0 && cmp(v, p(m[2])) < 0;
  return cmp(v, p(restricao)) === 0;
}`, explanation: '^1.4.2 equivale a >=1.4.2 <2.0.0.' },
  { id: 'dt-10-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a validação do pub. Implemente §validarPacote(arquivos, pubspec)§: §arquivos\' é a lista de nomes na raiz e §pubspec\' um objeto. Devolva §{ erros, avisos }§ (listas de strings, nesta ordem): ERRO §\'LICENSE ausente\'§ se não houver §LICENSE§; ERRO §\'pubspec: campo name ausente\'§ / §\'version\'§ / §\'description\'§ / §\'environment.sdk\'§ para cada campo faltante (nessa ordem, depois da LICENSE); AVISO §\'README.md ausente\'§ e §\'CHANGELOG.md ausente\'§ nessa ordem.', lang: 'javascript', starter: 'function validarPacote(arquivos, pubspec) {\n  // seu código aqui\n}\n', hints: ['Montes separados para erros e avisos.', 'environment.sdk fica em pubspec.environment?.sdk.'], tests: [{ name: 'laboratório', code: R`const r = validarPacote(['pubspec.yaml', 'lib', 'bin', 'test'], { name: 'lab_dart', version: '0.1.0', description: 'x', environment: { sdk: '^3.8.0' } });
assert.equal(JSON.stringify(r), '{"erros":["LICENSE ausente"],"avisos":["README.md ausente","CHANGELOG.md ausente"]}');` }, { name: 'completo e campos faltantes', code: R`const ok = validarPacote(['LICENSE', 'README.md', 'CHANGELOG.md'], { name: 'a', version: '1.0.0', description: 'd', environment: { sdk: '^3.0.0' } });
assert.equal(JSON.stringify(ok), '{"erros":[],"avisos":[]}');
const ruim = validarPacote(['LICENSE', 'README.md', 'CHANGELOG.md'], { name: 'a' });
assert.equal(JSON.stringify(ruim.erros), '["pubspec: campo version ausente","pubspec: campo description ausente","pubspec: campo environment.sdk ausente"]');` }], solution: R`function validarPacote(arquivos, pubspec) {
  const erros = []; const avisos = [];
  if (!arquivos.includes('LICENSE')) erros.push('LICENSE ausente');
  if (!pubspec.name) erros.push('pubspec: campo name ausente');
  if (!pubspec.version) erros.push('pubspec: campo version ausente');
  if (!pubspec.description) erros.push('pubspec: campo description ausente');
  if (!(pubspec.environment && pubspec.environment.sdk)) erros.push('pubspec: campo environment.sdk ausente');
  if (!arquivos.includes('README.md')) avisos.push('README.md ausente');
  if (!arquivos.includes('CHANGELOG.md')) avisos.push('CHANGELOG.md ausente');
  return { erros, avisos };
}`, explanation: 'Simula a primeira parte do que o pub publish --dry-run executou.' },
  { id: 'dt-10-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Defina o pipeline de CI e de publicação de um pacote Dart interno da empresa, incluindo versionamento e segurança.', model: 'CI: dart pub get; dart format --output=none --set-exit-if-changed .; dart analyze --fatal-infos com lints (lints/recommended, strict-casts/inference, unawaited_futures); dart test com cobertura por módulo; dart pub outdated e revisão de dependências. Versionamento semântico com CHANGELOG, MAJOR para quebras e ^ nas dependências; pubspec.lock comitado só em apps. Publicação: tag de versão dispara um job com publicação automatizada por OIDC (sem tokens de longa duração), 2FA na conta/publicador verificado, pub publish --dry-run antes; versões são imutáveis (retract em caso de erro); para pacotes internos, repositório privado/pub server. Documentação ///, README, LICENSE, exemplo.', explanation: EXPL, rubric: ['Formato, análise e testes no CI', 'Versionamento semântico e CHANGELOG', 'Dry-run e imutabilidade das versões', 'Publicação automatizada segura (OIDC/2FA)', 'Documentação e dependências'] }
]
};

export const assessment = {
  id: 'dart', title: 'Avaliação final — Dart', passPct: 70, minutes: 45,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que garante o null safety sólido de Dart?', options: ['Tipos não anuláveis nunca contêm null; T? exige tratamento', 'Verificação só em execução', 'Uso obrigatório de !', 'Nada'], answer: 0, explanation: 'Medido: o analisador reprova String nome = null.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: 10 tarefas de 100 ms levaram 111 ms com Future.wait e 1.012 ms com await em laço.', answer: true, explanation: 'No laço cada await espera a anterior terminar.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições do laboratório (Dart 3.14.1).', code: 'List.contains: 47 ms; Set.contains: 0,869 ms (2.000 buscas, 20.000 itens)\nfib(36): 135 ms no principal; 8 tarefas em 8 isolates: 268 ms\nfib(38): JIT 358 ms; AOT 245 ms', lang: 'text', steps: [{ q: 'Quantas vezes o Set foi mais rápido (arredondado)?', answers: ['54'] }, { q: 'Quanto levariam 8 tarefas fib(36) em série (ms, aprox. 8 × 135)?', answers: ['1080', '1.080'] }], explanation: '47 ÷ 0,869 ≈ 54; 8 × 135 = 1.080.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a ordem de execução no event loop?', options: ['Eventos, microtasks, síncrono', 'Síncrono, microtasks, eventos', 'Microtasks, eventos, síncrono', 'Aleatória'], answer: 1, explanation: 'Medido com Timer.run, Future(), microtasks e Future.value().then.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Um stream [[0]] perde eventos emitidos sem ouvinte; um isolate tem heap [[1]]', answers: [['broadcast'], ['próprio', 'proprio', 'separado']], explanation: 'Medido: [A2, B3, A3]; nada é compartilhado entre isolates.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que faz o switch deixar de ser verificado quando surgirem novos subtipos de Forma (sealed).', code: "double area(Forma f) => switch (f) {\n  Circulo(:final r) => 3.14 * r * r,\n  Quadrado(:final l) => l * l,\n  _ => 0,\n};", answer: 4, explanation: 'O curinga cobre tudo e esconde novos subtipos.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a ferramenta à função.', pairs: [['dart analyze', 'Análise estática'], ['dart test', 'Executa os testes'], ['dart pub publish --dry-run', 'Valida o pacote sem publicar'], ['dart compile exe', 'Gera executável AOT']], explanation: 'Ferramentas do SDK.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que "class Caixa<T extends Comparable<T>>" rejeitou int?', options: ['int não implementa Comparable', 'int implementa Comparable<num>, não Comparable<int>', 'Caixa é abstrata', 'Falta const'], answer: 1, explanation: 'Use Comparable<Object> ou uma função de comparação.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório publicou o pacote no pub.dev e mediu o consumo de bateria em dispositivos.', answer: false, explanation: 'Foi só dry-run e medições no contêiner; sem publicação e sem dispositivos.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual o papel do contexto capturado em Isolate.run?', options: ['Nenhum', 'A closure envia junto o contexto do escopo: capturar objetos grandes ou já transferidos causa custo ou erro', 'Compartilha a memória', 'Acelera a mensagem'], answer: 1, explanation: 'Erro real: "TransferableTypedData has been transferred already".' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a camada de dados de um app Flutter em Dart moderno: modelos, resultados, streams e processamento pesado, justificando com o curso.', model: 'Modelos imutáveis com construtores const, extension types para IDs e records para dados leves; resultados tipados com sealed (Ok/Falha) e switch exaustivo na UI, em vez de exceções para falhas esperadas; JSON validado com patterns/if-case; repositório expondo Stream (async*) para dados reativos, com cancelamento das assinaturas em dispose e escolha consciente entre single e broadcast; Future.wait para chamadas independentes (111 x 1.012 ms); CPU pesada em Isolate.run/compute (a UI não congela: 10 ms contra 324 ms); coleções escolhidas por acesso (Set para busca: 0,869 x 47 ms); lints, testes e CI; AOT em release.', explanation: EXPL, rubric: ['Modelos imutáveis e tipos', 'Sealed/Result e patterns', 'Streams e ciclo de vida', 'Future.wait e isolates com números', 'Qualidade e build'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que versões publicadas no pub.dev não podem ser apagadas?', options: ['Por limitação técnica apenas', 'Imutabilidade garante builds reproduzíveis; só há retract ou descontinuação', 'Elas podem ser apagadas à vontade', 'Só pelo Google'], answer: 1, explanation: 'Dependências de terceiros precisam de estabilidade.' }
  ]
};

export const project = {
  id: 'pacote-dart', name: 'Pacote Dart publicável: API tipada, testes, análise e validação medidos', lv: 'A', stack: 'Dart 3.14, package:test, lints, dart compile (contêiner oficial)', ds: ['dart'],
  desc: 'Construa um **pacote Dart de utilitários de domínio (por exemplo cálculo de preços, validação de pedidos e conversão de dados)**: **modelos imutáveis com extension types para IDs, resultados com sealed (Ok/Falha) e switch exaustivo, parsing de JSON com patterns, uma API assíncrona com Future/Stream e uma função de CPU pesada executada em Isolate.run.** **Execute no contêiner oficial do Dart: dart analyze (limpo), dart format, dart test (com os ramos de falha), MEÇA (JIT x AOT, tamanho do executável e do JavaScript, o ganho dos isolates, o custo de mensagens) e rode dart pub publish --dry-run corrigindo LICENSE, README e CHANGELOG (SEM publicar).** **Entregue um relatório com a estrutura, os números e o que não foi executado.**',
  rf: ['Modelos imutáveis, extension types para IDs e records para dados leves', 'Resultados sealed com switch exaustivo e sem curinga', 'Validação de JSON com patterns e erros específicos', 'API assíncrona com Future.wait e uma API com Stream (async*)', 'Função de CPU pesada em Isolate.run com medição do ganho', 'Testes unitários com os ramos de falha e análise sem avisos', 'Medição de compilação JIT, AOT e JS', 'dart pub publish --dry-run limpo (sem publicar), com versionamento semântico e CHANGELOG'],
  rnf: ['Execução em contêiner oficial, sem publicar no pub.dev', 'Dados sintéticos', 'Medições com condições declaradas', 'Lints recomendados ativados'],
  ac: ['dart analyze --fatal-infos sem problemas no pacote entregue', 'Todos os testes passam e cobrem as falhas', 'O dry-run termina sem erros', 'O relatório declara o que não foi executado (publicação real, dispositivos)'],
  ch: ['Adicionar um Stream com backpressure e testes com emitsInOrder', 'Publicar o pacote em um repositório privado de pacotes', 'Gerar a documentação com dart doc', 'Usar o pacote em um app Flutter (C10.7)']
};
