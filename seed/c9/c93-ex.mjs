// C9.3 — Kotlin no backend: exercícios, avaliação final e projeto. Medições: Kotlin 2.4.21, coroutines 1.11.0, Ktor 3.6.2 em contêiner Temurin 21. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'kotlin-be-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';

export const exsets = {
'kt-01': [
  { id: 'kt-01-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'No laboratório, "val v: String = System.getenv(\"VARIAVEL_QUE_NAO_EXISTE\")" lançou NullPointerException. Por quê?', options: ['Kotlin não permite getenv', 'getenv vem de Java com tipo de plataforma; atribuir null a String (não nula) dispara a verificação inserida pelo compilador', 'A variável de ambiente estava vazia', 'Faltou o operador !!'], answer: 1, explanation: 'Declarando String? o null é tratado com ?: no tipo.' },
  { id: 'kt-01-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: com N = 10 milhões, a cadeia map/filter com List terminou normalmente e a Sequence foi só um pouco mais rápida.', answer: false, explanation: 'A List estourou o heap (OutOfMemoryError, 247 MB); com N = 2 milhões foram 1.027,6 ms contra 0,203 ms.' },
  { id: 'kt-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele a Sequence do Kotlin. Implemente §sequencia(iteravel)§ que devolve um objeto com §map(f)§, §filter(p)§, §take(n)§ (todos devolvem uma nova sequência, PREGUIÇOSA: nada executa antes de §toList()§ e cada elemento passa por todas as etapas antes do próximo) e §toList()§. §take§ deve parar de consumir a fonte ao atingir §n§ elementos (a fonte pode ser infinita).', lang: 'javascript', starter: 'function sequencia(iteravel) {\n  // seu código aqui\n}\n', hints: ['Use geradores: cada etapa é uma função geradora que lê a anterior.', 'No take, pare logo depois de entregar o n-ésimo elemento, sem pedir mais um à fonte.'], tests: [{ name: 'preguiça e fonte infinita', code: R`function* naturais() { let i = 1; while (true) yield i++; }
let chamadas = 0;
const s = sequencia(naturais()).map((x) => { chamadas++; return x * x; }).filter((x) => x % 2 === 0).take(3);
assert.equal(chamadas, 0);
assert.equal(JSON.stringify(s.toList()), '[4,16,36]');
assert.equal(chamadas, 6);` }, { name: 'bordas', code: R`assert.equal(JSON.stringify(sequencia([1, 2, 3]).map((x) => x + 1).toList()), '[2,3,4]');
assert.equal(JSON.stringify(sequencia([1, 2, 3]).take(0).toList()), '[]');
assert.equal(JSON.stringify(sequencia([]).filter(() => true).toList()), '[]');` }], solution: R`function sequencia(iteravel) {
  function nova(gen) {
    return {
      map: (f) => nova(function* () { for (const x of gen()) yield f(x); }),
      filter: (p) => nova(function* () { for (const x of gen()) if (p(x)) yield x; }),
      take: (n) => nova(function* () { if (n <= 0) return; let i = 0; for (const x of gen()) { yield x; if (++i >= n) return; } }),
      toList: () => [...gen()]
    };
  }
  return nova(function* () { yield* iteravel; });
}`, explanation: 'Seis chamadas de map para obter três pares: sem listas intermediárias, como a Sequence do Kotlin.' },
  { id: 'kt-01-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Modele a chamada segura e o elvis do Kotlin. Implemente §cadeiaSegura(obj, caminho, padrao)§: segue o §caminho§ ("a.b.c") em §obj§; se em qualquer ponto o valor for §null§ ou §undefined§, devolve §padrao§. O valor final §null§/§undefined§ também vira §padrao§, mas §0§, §""§ e §false§ são valores válidos.', lang: 'javascript', starter: 'function cadeiaSegura(obj, caminho, padrao) {\n  // seu código aqui\n}\n', hints: ['Divida o caminho por ponto e avance um passo por vez.', 'Cuidado: não use || (trataria 0 como ausente).'], tests: [{ name: 'caminhos', code: R`const o = { a: { b: { c: 5, z: 0, n: null } } };
assert.equal(cadeiaSegura(o, 'a.b.c', -1), 5);
assert.equal(cadeiaSegura(o, 'a.x.c', -1), -1);
assert.equal(cadeiaSegura(null, 'a', 'x'), 'x');` }, { name: 'zero e nulo', code: R`const o = { a: { z: 0, v: '', f: false, n: null } };
assert.equal(cadeiaSegura(o, 'a.z', 9), 0); assert.equal(cadeiaSegura(o, 'a.v', 9), ''); assert.equal(cadeiaSegura(o, 'a.f', 9), false);
assert.equal(cadeiaSegura(o, 'a.n', 9), 9);` }], solution: R`function cadeiaSegura(obj, caminho, padrao) {
  let v = obj;
  for (const k of caminho.split('.')) {
    if (v === null || v === undefined) return padrao;
    v = v[k];
  }
  return v === null || v === undefined ? padrao : v;
}`, explanation: 'Equivale a a?.b?.c ?: padrao.' },
  { id: 'kt-01-e5', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que lança NullPointerException ao ler uma variável de ambiente inexistente (tipo de plataforma).', code: "fun tamanhoDoNome(): Int {\n  val v: String = System.getenv(\"NOME_INEXISTENTE\")\n  return v.length\n}", answer: 2, explanation: 'Declarar String? e tratar o null com ?: evita a exceção na atribuição.' },
  { id: 'kt-01-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Sua equipe vai escrever Kotlin sobre uma biblioteca Java sem anotações de nulidade. Que regras de fronteira você adotaria, com base no que foi medido?', model: 'Assumir que todo valor vindo de Java pode ser nulo: declarar String? na fronteira e tratar com ?: ou ?. (medido: String recebendo null de getenv lançou NPE na atribuição); anotar o Java com @Nullable/@NonNull (JSpecify) quando possível e compilar com -Xjsr305=strict para respeitar as anotações; converter para tipos não nulos logo na borda (validação) e usar tipos não nulos no domínio; evitar !!; testar a fronteira com casos null; usar sealed/Result para erros esperados em vez de null.', explanation: EXPL, rubric: ['Tipos anuláveis na fronteira', 'Anotações de nulidade e -Xjsr305', 'Conversão na borda e domínio não nulo', 'Evitar !! e testar a fronteira'] }
],
'kt-02': [
  { id: 'kt-02-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Medido: 200 corrotinas com Thread.sleep(100) levaram 2.524 ms em Dispatchers.Default e 112 ms com delay(100). Qual a explicação?', options: ['delay usa mais CPU', 'Thread.sleep bloqueia as ≈ 8 threads do Default (200 ÷ 8 × 100 ms), enquanto delay suspende e libera a thread', 'O Default é mais lento que o IO por padrão em qualquer caso', 'Thread.sleep é cancelável'], answer: 1, explanation: 'No Dispatchers.IO (até 64 threads) foram 408 ms; limitedParallelism(200), 234 ms.' },
  { id: 'kt-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: um laço while (true) { i++ } sem ponto de suspensão parou imediatamente depois de job.cancel().', answer: false, explanation: 'O cancelamento é cooperativo: o contador avançou ≈ 9,6 milhões em 300 ms; com while (isActive) parou.' },
  { id: 'kt-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Modele um dispatcher com pool fixo. Implemente §simularDispatcher(duracoes, threads)§: cada tarefa (duração em ms, BLOQUEANTE) vai, na ordem, para a thread que ficar livre primeiro; devolva o tempo total até a última terminar (0 se não houver tarefas).', lang: 'javascript', starter: 'function simularDispatcher(duracoes, threads) {\n  // seu código aqui\n}\n', hints: ['Guarde, para cada thread, o instante em que fica livre.', 'A tarefa vai para a thread de menor instante livre.'], tests: [{ name: 'números do laboratório', code: R`const t = new Array(200).fill(100);
assert.equal(simularDispatcher(t, 8), 2500); assert.equal(simularDispatcher(t, 64), 400); assert.equal(simularDispatcher(t, 200), 100);` }, { name: 'bordas', code: R`assert.equal(simularDispatcher([], 4), 0);
assert.equal(simularDispatcher([300, 100, 100, 100], 2), 300);
assert.equal(simularDispatcher([50], 8), 50);` }], solution: R`function simularDispatcher(duracoes, threads) {
  const livre = new Array(threads).fill(0);
  for (const d of duracoes) {
    let i = 0;
    for (let j = 1; j < threads; j++) if (livre[j] < livre[i]) i = j;
    livre[i] += d;
  }
  return Math.max(0, ...livre);
}`, explanation: '200 × 100 ms ÷ 8 threads = 2.500 ms (medido 2.524).' },
  { id: 'kt-02-e4', type: 'code', difficulty: 3, points: 20, prompt: 'Modele o cancelamento cooperativo. Implemente §passosExecutados(passos, cancelarEm)§: §passos§ é uma lista de booleanos (§true§ = o passo é um ponto de suspensão/verificação de cancelamento). A corrotina executa os passos em ordem; o cancelamento é solicitado quando o passo §cancelarEm§ é atingido; ela só para ao encontrar um ponto de suspensão no índice §i >= cancelarEm§ (os passos antes de i foram executados). Devolva quantos passos foram executados (§passos.length§ se nunca parar).', lang: 'javascript', starter: 'function passosExecutados(passos, cancelarEm) {\n  // seu código aqui\n}\n', hints: ['Percorra os passos e pare no primeiro true com índice >= cancelarEm.', 'Sem ponto de suspensão depois do cancelamento, executa tudo.'], tests: [{ name: 'cooperativo', code: R`const p = [false, false, true, false, false, true];
assert.equal(passosExecutados(p, 1), 2); assert.equal(passosExecutados(p, 3), 5); assert.equal(passosExecutados(p, 0), 2);` }, { name: 'sem suspensão', code: R`assert.equal(passosExecutados([false, false, false], 0), 3);
assert.equal(passosExecutados([], 0), 0);
assert.equal(passosExecutados([true, true], Infinity), 2);` }], solution: R`function passosExecutados(passos, cancelarEm) {
  for (let i = 0; i < passos.length; i++) if (passos[i] && i >= cancelarEm) return i;
  return passos.length;
}`, explanation: 'Laço sem pontos de suspensão ignora o cancel(); com isActive/delay/yield para.' },
  { id: 'kt-02-e5', type: 'code', difficulty: 3, points: 25, prompt: 'Modele coroutineScope x supervisorScope. Implemente §escopo(filhos, supervisor)§: §filhos§ é uma lista de §{ nome, ms, falha }§ (cada filho termina ou falha aos §ms§). Seja §t§ o menor §ms§ entre os filhos com §falha§ (Infinity se nenhum). Sem §supervisor§, todo filho com §ms > t§ é CANCELADO; os demais com §falha§ são falhados e os sem falha, concluídos. Com §supervisor§, nenhum é cancelado. Devolva §{ falhados, cancelados, concluidos, propaga }§ (listas de nomes na ordem de entrada; §propaga§ = não supervisor e há falhados).', lang: 'javascript', starter: 'function escopo(filhos, supervisor) {\n  // seu código aqui\n}\n', hints: ['Calcule t primeiro.', 'Classifique cada filho em uma das três listas.'], tests: [{ name: 'coroutineScope e supervisorScope', code: R`const f = [{ nome: 'A', ms: 1000, falha: false }, { nome: 'B', ms: 50, falha: true }, { nome: 'C', ms: 20, falha: false }];
assert.equal(JSON.stringify(escopo(f, false)), '{"falhados":["B"],"cancelados":["A"],"concluidos":["C"],"propaga":true}');
assert.equal(JSON.stringify(escopo(f, true)), '{"falhados":["B"],"cancelados":[],"concluidos":["A","C"],"propaga":false}');` }, { name: 'sem falhas', code: R`const f = [{ nome: 'A', ms: 10, falha: false }];
assert.equal(JSON.stringify(escopo(f, false)), '{"falhados":[],"cancelados":[],"concluidos":["A"],"propaga":false}');` }], solution: R`function escopo(filhos, supervisor) {
  const falhas = filhos.filter((f) => f.falha).map((f) => f.ms);
  const t = falhas.length ? Math.min(...falhas) : Infinity;
  const falhados = []; const cancelados = []; const concluidos = [];
  for (const f of filhos) {
    if (!supervisor && f.ms > t) cancelados.push(f.nome);
    else if (f.falha) falhados.push(f.nome);
    else concluidos.push(f.nome);
  }
  return { falhados, cancelados, concluidos, propaga: !supervisor && falhados.length > 0 };
}`, explanation: 'Medido: em coroutineScope a irmã foi cancelada; em supervisorScope sobreviveu.' },
  { id: 'kt-02-e6', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete com as medições.', code: '1.000.000 de corrotinas suspensas ocuparam ≈ [[0]] MB de heap, ou seja, ≈ [[1]] bytes por corrotina; o AtomicInteger levou [[2]] ms contra 18.541 ms do Mutex', answers: [['479', '480'], ['480', '479', '500'], ['153']], explanation: 'Medido: 479 MB para 1 milhão (≈ 480 B cada); atômico 153 ms.' }
],
'kt-03': [
  { id: 'kt-03-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Medido: o endpoint com Thread.sleep(100) ficou em ≈ 80 req/s com 50, 200 e 1.000 clientes. Por quê?', options: ['O gerador de carga era lento', 'Cada chamada ocupa uma das ≈ 8 threads do servidor por 100 ms: 8 ÷ 0,1 s = 80 req/s', 'O Netty limita a 80 req/s', 'O JSON era grande'], answer: 1, explanation: 'Com delay(1000) e 1.000 clientes, a vazão foi ≈ 795 req/s.' },
  { id: 'kt-03-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Como o Ktor partiu em 2,6 s e o Spring Boot do laboratório em 24–42 s, o Ktor é de 10 a 15 vezes melhor que o Spring.', answer: false, explanation: 'São aplicações diferentes (o Spring tinha JPA, Security e Actuator; o Ktor, três rotas): não é um ranking.' },
  { id: 'kt-03-e3', type: 'code', difficulty: 2, points: 20, prompt: 'Modele a vazão máxima. Implemente §vazaoMaxima({ modo, threads, bloqueioMs, clientes, esperaMs })§ em req/s (arredondada): modo §\'bloqueia\'§: §min(threads, clientes) * 1000 / bloqueioMs§; modo §\'suspende\'§: §clientes * 1000 / esperaMs§ (a espera suspensa não consome threads).', lang: 'javascript', starter: 'function vazaoMaxima({ modo, threads, bloqueioMs, clientes, esperaMs }) {\n  // seu código aqui\n}\n', hints: ['No modo bloqueante o limite é o número de threads ocupadas.', 'No modo suspenso o limite é a concorrência de clientes.'], tests: [{ name: 'laboratório', code: R`assert.equal(vazaoMaxima({ modo: 'bloqueia', threads: 8, bloqueioMs: 100, clientes: 1000 }), 80);
assert.equal(vazaoMaxima({ modo: 'suspende', clientes: 1000, esperaMs: 1000 }), 1000);` }, { name: 'bordas', code: R`assert.equal(vazaoMaxima({ modo: 'bloqueia', threads: 8, bloqueioMs: 100, clientes: 4 }), 40);
assert.equal(vazaoMaxima({ modo: 'bloqueia', threads: 8, bloqueioMs: 1000, clientes: 50 }), 8);
assert.equal(vazaoMaxima({ modo: 'suspende', clientes: 200, esperaMs: 1000 }), 200);` }], solution: R`function vazaoMaxima({ modo, threads, bloqueioMs, clientes, esperaMs }) {
  if (modo === 'bloqueia') return Math.round(Math.min(threads, clientes) * 1000 / bloqueioMs);
  return Math.round(clientes * 1000 / esperaMs);
}`, explanation: 'Teto teórico: 80 req/s medidos (80) e 795 req/s para 1.000 clientes (teto 1.000).' },
  { id: 'kt-03-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Audite manipuladores. Implemente §auditarManipuladores(lista)§: §lista§ tem itens §{ rota, codigo }§ (código-fonte Kotlin como texto). Devolva as rotas ORDENADAS cujo código contém uma chamada bloqueante (§Thread.sleep§, §.executeQuery(§, §.executeUpdate(§, §jdbc.§, §.get()§ ou §runBlocking§) e NÃO contém §withContext(Dispatchers.IO§.', lang: 'javascript', starter: 'function auditarManipuladores(lista) {\n  // seu código aqui\n}\n', hints: ['Uma expressão regular para as chamadas bloqueantes e outra para o withContext.', 'Ordene as rotas no fim.'], tests: [{ name: 'auditoria', code: R`const l = [
  { rota: '/b', codigo: 'delay(100); call.respondText("ok")' },
  { rota: '/a', codigo: 'Thread.sleep(100); call.respondText("ok")' },
  { rota: '/c', codigo: 'val p = withContext(Dispatchers.IO) { jdbc.query(sql) }' },
  { rota: '/d', codigo: 'val r = runBlocking { buscar() }' }
];
assert.equal(JSON.stringify(auditarManipuladores(l)), '["/a","/d"]');` }, { name: 'vazio e IO limitado', code: R`assert.equal(JSON.stringify(auditarManipuladores([])), '[]');
assert.equal(JSON.stringify(auditarManipuladores([{ rota: '/x', codigo: 'withContext(Dispatchers.IO.limitedParallelism(10)) { st.executeQuery() }' }])), '[]');
assert.equal(JSON.stringify(auditarManipuladores([{ rota: '/y', codigo: 'val f = futuro.get()' }])), '["/y"]');` }], solution: R`function auditarManipuladores(lista) {
  const ruim = /Thread\.sleep|\.executeQuery\(|\.executeUpdate\(|jdbc\.|\.get\(\)|runBlocking/;
  const seguro = /withContext\(\s*Dispatchers\.IO/;
  return lista.filter((m) => ruim.test(m.codigo) && !seguro.test(m.codigo)).map((m) => m.rota).sort();
}`, explanation: 'Uma varredura simples encontra os bloqueios que derrubaram a vazão para ≈ 80 req/s.' },
  { id: 'kt-03-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado (Ktor 3.6.2).', pairs: [['Tempo até o servidor estar no ar', '2.622 ms'], ['Vazão com delay(1000) e 1.000 clientes', '795 req/s'], ['Vazão com Thread.sleep(100)', '≈ 80 req/s'], ['Memória do contêiner após a carga', '≈ 244 MiB']], explanation: 'Medições do laboratório.' },
  { id: 'kt-03-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Seu serviço Ktor precisa consultar um PostgreSQL via JDBC. Como evitar que a vazão caia como no experimento do Thread.sleep? Dimensione e justifique.', model: 'JDBC bloqueia: nunca no laço de eventos do Netty (≈ 8 threads: 80 req/s no experimento). Executar as consultas em withContext(Dispatchers.IO.limitedParallelism(n)) com n igual ao tamanho do pool Hikari (ex.: 10), que por sua vez respeita o limite do banco; timeouts de consulta e de aquisição de conexão; ou usar um driver assíncrono (R2DBC) e chamadas suspensas; medir vazão e p99 com carga; se o código bloqueante for dominante, considerar threads virtuais como dispatcher ou o Spring MVC com threads virtuais.', explanation: EXPL, rubric: ['Não bloquear o laço de eventos', 'withContext(IO) com paralelismo limitado ao pool', 'Timeouts e limites a jusante', 'Alternativas (R2DBC, threads virtuais)', 'Medição'] }
],
'kt-04': [
  { id: 'kt-04-e1', type: 'mc', difficulty: 2, points: 10, prompt: 'Por que um projeto Spring com Kotlin usa o plugin kotlin-spring (allopen)?', options: ['Para acelerar a compilação', 'Porque classes Kotlin são finais por padrão e os proxies do Spring exigem classes abertas', 'Para habilitar corrotinas', 'Para gerar construtores sem argumentos'], answer: 1, explanation: 'O construtor sem argumentos para a JPA vem do kotlin-jpa (no-arg).' },
  { id: 'kt-04-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Uma data class é uma boa escolha para entidades JPA porque gera equals, hashCode e copy.', answer: false, explanation: 'Igualdade e hash por todos os campos mudam com a identidade e conflitam com proxies lazy; use classes normais.' },
  { id: 'kt-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Verifique um projeto Spring + Kotlin. Implemente §problemasKotlinSpring(classes, pluginAtivo)§: §classes§ tem itens §{ nome, anotacoes, open, data }§. Devolva §{ proxy, entidadesData }§ (listas de nomes ORDENADAS): §proxy§ = classes finais (§!open§) que têm alguma anotação entre §Component§, §Service§, §Repository§, §Controller§, §RestController§, §Configuration§, §Transactional§, §Async§, §Cacheable§ e o plugin NÃO está ativo (com o plugin ativo, a lista é vazia); §entidadesData§ = classes com §Entity§ que são §data§.', lang: 'javascript', starter: 'function problemasKotlinSpring(classes, pluginAtivo) {\n  // seu código aqui\n}\n', hints: ['Defina a lista de anotações do preset e use some.', 'As entidades data são verificadas independentemente do plugin.'], tests: [{ name: 'sem e com plugin', code: R`const c = [{ nome: 'ServicoPedido', anotacoes: ['Service', 'Transactional'], open: false, data: false }, { nome: 'Util', anotacoes: [], open: false, data: false }, { nome: 'Aberto', anotacoes: ['Component'], open: true, data: false }, { nome: 'Pedido', anotacoes: ['Entity'], open: false, data: true }];
assert.equal(JSON.stringify(problemasKotlinSpring(c, false)), '{"proxy":["ServicoPedido"],"entidadesData":["Pedido"]}');
assert.equal(JSON.stringify(problemasKotlinSpring(c, true)), '{"proxy":[],"entidadesData":["Pedido"]}');` }, { name: 'vazio', code: R`assert.equal(JSON.stringify(problemasKotlinSpring([], false)), '{"proxy":[],"entidadesData":[]}');
assert.equal(JSON.stringify(problemasKotlinSpring([{ nome: 'B', anotacoes: ['RestController'], open: false, data: false }, { nome: 'A', anotacoes: ['Configuration'], open: false, data: false }], false)), '{"proxy":["A","B"],"entidadesData":[]}');` }], solution: R`function problemasKotlinSpring(classes, pluginAtivo) {
  const preset = ['Component', 'Service', 'Repository', 'Controller', 'RestController', 'Configuration', 'Transactional', 'Async', 'Cacheable'];
  const proxy = []; const entidadesData = [];
  for (const c of classes) {
    if (!pluginAtivo && !c.open && c.anotacoes.some((a) => preset.includes(a))) proxy.push(c.nome);
    if (c.anotacoes.includes('Entity') && c.data) entidadesData.push(c.nome);
  }
  return { proxy: proxy.sort(), entidadesData: entidadesData.sort() };
}`, explanation: 'O plugin kotlin-spring abre as classes com essas anotações; as entidades continuam sendo responsabilidade do projeto.' },
  { id: 'kt-04-e4', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições do curso.', code: 'Corrotinas: 1.000.000 em 8.519 ms, 479 MB\nThreads virtuais (Java): 100.000 tarefas em 2.496 ms\nSpring MVC, bloqueio de 1 s: Tomcat 182 req/s, threads virtuais 414 req/s', lang: 'text', steps: [{ q: 'Quantas vezes a vazão do Spring aumentou com threads virtuais (arredondada a uma casa)?', answers: ['2,3', '2.3'] }, { q: 'Quantos MB, em média, por 100.000 corrotinas (479 MB para 1 milhão)?', answers: ['47,9', '47.9', '48'] }], explanation: '414 ÷ 182 ≈ 2,27 (≈ 2,3) e 479 ÷ 10 = 47,9.' },
  { id: 'kt-04-e5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Para o Java chamar uma função suspend, exponha um [[0]] na fronteira; para o Java enxergar um método do companion object como estático, use [[1]]', answers: [['CompletableFuture', 'future'], ['@JvmStatic', 'JvmStatic']], explanation: 'Java não chama suspend diretamente; @JvmStatic gera o método estático.' },
  { id: 'kt-04-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Uma equipe de 8 pessoas mantém um serviço Spring/JPA de 40 mil linhas em Java. Proponha uma migração gradual para Kotlin e a decisão sobre corrotinas x threads virtuais, registrando riscos e critérios.', model: 'Código novo em Kotlin nas camadas de domínio (data classes imutáveis, sealed/when exaustivo) e web; legado Java mantido, convertido só quando houver ganho; compilação mista com kotlin-spring, kotlin-jpa e -Xjsr305=strict; convenções de nulidade e erros antes de espalhar; entidades JPA como classes normais; threads virtuais habilitadas (182 → 414 req/s sem reescrever) em vez de corrotinas sobre JPA bloqueante; corrotinas só em fluxos novos com Flow/cancelamento; riscos: tempo de build, curva, dois estilos, ferramentas sem suporte; critérios: defeitos de nulidade, tempo de build, velocidade da equipe; ADR com revisão em 6 meses e critério de parada.', explanation: EXPL, rubric: ['Estratégia incremental e escopo', 'Plugins e convenções de interoperabilidade', 'Decisão corrotinas x threads virtuais com números', 'Riscos e métricas', 'ADR'] }
]
};

export const assessment = {
  id: 'kotlin-be', title: 'Avaliação final — Kotlin no backend', passPct: 70, minutes: 40,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que é um tipo de plataforma em Kotlin?', options: ['Um tipo de uma biblioteca nativa', 'Um tipo vindo de Java cuja nulidade o compilador não conhece', 'Um tipo imutável', 'Um tipo genérico'], answer: 1, explanation: 'Atribuir null a um tipo não nulo lança NullPointerException na atribuição.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Em Kotlin, classes e métodos são finais por padrão.', answer: true, explanation: 'Daí os plugins allopen/kotlin-spring para proxies.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições de corrotinas.', code: 'delay(100) em 10.000 corrotinas: 797 ms, 7 MB\nem 100.000: 1.344 ms, 47 MB\nem 1.000.000: 8.519 ms, 479 MB', lang: 'text', steps: [{ q: 'Quantas vezes mais memória usaram 1.000.000 em relação a 100.000 (a uma casa)?', answers: ['10,2', '10.2'] }, { q: 'Quantos bytes por corrotina, aproximadamente (479 MB por 1 milhão)?', answers: ['480', '479', '500'] }], explanation: '479 ÷ 47 ≈ 10,2; ≈ 480 B cada.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a consequência de bloquear o Dispatchers.Default com Thread.sleep em 200 corrotinas?', options: ['Nenhuma', 'As ≈ 8 threads ficam ocupadas: 200 ÷ 8 × 100 ms ≈ 2,5 s (medido 2.524 ms) contra 112 ms com delay', 'O programa trava para sempre', 'As corrotinas são canceladas'], answer: 1, explanation: 'Use delay, withContext(IO) ou limitedParallelism.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Em coroutineScope, a falha de um filho [[0]] os irmãos; em [[1]], os filhos são independentes', answers: [['cancela'], ['supervisorScope']], explanation: 'Medido: "irmã cancelada" x "irmã sobreviveu".' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que bloqueia as threads do servidor Ktor.', code: "routing {\n  get(\"/publico/x\") {\n    Thread.sleep(100)\n    call.respondText(\"ok\")\n  }\n}", answer: 3, explanation: 'Use delay(100) ou withContext(Dispatchers.IO) para chamadas bloqueantes.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado.', pairs: [['Sequence x List com N = 2 milhões (List)', '1.027,6 ms'], ['Sequence com N = 2 milhões', '0,203 ms'], ['var sem proteção, 1.000.000 de incrementos', '161.063'], ['AtomicInteger, 1.000.000 de incrementos', '153 ms']], explanation: 'Medições das aulas 1 e 2.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual operador de Flow descarta valores intermediários para o consumidor lento processar o mais recente?', options: ['buffer', 'conflate', 'collect', 'map'], answer: 1, explanation: 'Medido: 14 de 100 itens em 150 ms; buffer processou 100 em 1.097 ms.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório executou Spring Boot com Kotlin, MockK e kotlinx.serialization.', answer: false, explanation: 'Não foram executados: o laboratório cobriu Kotlin básico, corrotinas e Ktor com rotas simples.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Como expor ao Java uma função suspend?', options: ['Direto, sem mudanças', 'Com um adaptador como CompletableFuture (future {})', 'Com @JvmStatic', 'Com runBlocking em todo lugar'], answer: 1, explanation: 'Java não chama suspend diretamente.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Compare corrotinas e threads virtuais para um serviço JVM que usa JDBC, citando as medições do curso e do anterior.', model: 'Corrotinas: custo ≈ 480 B cada (1 milhão em 8,5 s), concorrência estruturada, cancelamento cooperativo e Flow na linguagem; JDBC bloqueante exige Dispatchers.IO com limitedParallelism ao pool; bloquear o Default derruba a vazão (2.524 ms contra 112 ms). Threads virtuais: código bloqueante comum funciona em escala (Spring MVC: 182 → 414 req/s com 1 s de bloqueio; 100.000 tarefas em 2,5 s), sem mudança de estilo, mas o gargalo se desloca para o pool de conexões e limites a jusante; sem Flow nem cancelamento estruturado equivalentes. Escolha: base Java/JPA existente → threads virtuais; equipes Kotlin, Ktor, fluxos e cancelamento → corrotinas; ambas podem coexistir com o dispatcher de threads virtuais.', explanation: EXPL, rubric: ['Custo e modelo de cada um', 'Tratamento de JDBC/bloqueio', 'Números medidos', 'Gargalos deslocados', 'Critério de escolha'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que a comparação de partida Ktor (2,6 s) x Spring (24–42 s) não é um ranking?', options: ['Porque o Spring é sempre mais rápido', 'Porque as aplicações eram diferentes (Spring com JPA, Security, Actuator; Ktor com três rotas)', 'Porque o Ktor não usa JVM', 'Porque os tempos foram estimados'], answer: 1, explanation: 'Mostra o custo do que se liga, não a superioridade de um framework.' }
  ]
};

export const project = {
  id: 'servico-kotlin-ktor', name: 'Serviço Kotlin com Ktor e corrotinas: concorrência estruturada, limites e vazão medidos', lv: 'A', stack: 'Kotlin 2.4, kotlinx.coroutines 1.11, Ktor 3.6 (Netty), JDK 21, Maven (contêineres)', ds: ['kotlin-be'],
  desc: 'Construa um **serviço Ktor de catálogo/pedidos** (**dados sintéticos em memória ou PostgreSQL em contêiner lab-\\***): **rotas com plugins de serialização e tratamento de erros, domínio em Kotlin com data classes e sealed (when exaustivo), chamadas a "serviços externos" simuladas com delay, agregação paralela com coroutineScope/async, prazos com withTimeout, fluxo de eventos com Flow e uma rota que usa JDBC bloqueante em withContext(Dispatchers.IO.limitedParallelism(n)).** **MEÇA** (**vazão e p99 com delay x bloqueio, o efeito do limitedParallelism, o cancelamento de requisições, partida e memória no contêiner**) **e entregue um relatório com a arquitetura, os números e o que não foi executado.**',
  rf: ['Domínio com data classes e sealed + when exaustivo, sem null desnecessário', 'Rotas Ktor com erros tratados de forma central e sem vazar detalhes', 'Agregação paralela estruturada com coroutineScope/async e prazo com withTimeout', 'Rota com acesso bloqueante isolada em Dispatchers.IO com paralelismo limitado ao pool', 'Fluxo (Flow) com buffer ou conflate justificado pela semântica', 'Auditoria que reprova manipuladores com chamadas bloqueantes sem withContext', 'Medição de vazão e p99 com 200, 1.000 e 5.000 clientes', 'Relatório com conclusões e limites'],
  rnf: ['Compilação e execução em contêineres oficiais, sem tocar em recursos preexistentes', 'Dados sintéticos', 'Medições com condições declaradas e partida aquecida', 'Versões fixadas'],
  ac: ['Nenhuma rota bloqueia as threads do servidor (auditoria limpa)', 'A falha de um filho cancela a agregação e o erro vira 5xx com corpo padronizado', 'A vazão da rota bloqueante isolada fica próxima de n ÷ tempo medido', 'O relatório declara o que não foi executado (sem autenticação, sem testes de carga reais)'],
  ch: ['Adicionar autenticação JWT com o plugin Authentication', 'Trocar JDBC por R2DBC e comparar', 'Escrever testes com testApplication e runTest (C9.4)', 'Rodar o mesmo serviço com Spring + threads virtuais e comparar']
};
