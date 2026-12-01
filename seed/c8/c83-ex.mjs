// C8.3 — Escalabilidade e resiliência: exercícios, avaliação final e projeto. Medições: Node 26.13.1, loopback, serviço instável real, simulações com semente fixa. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'resil-p';

export const exsets = {
'res-01': [
  { id: 'res-01-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual falha costuma ser a mais perigosa para quem chama uma dependência?', options: ['A dependência cair imediatamente', 'A dependência ficar lenta, prendendo recursos de quem chama', 'A dependência devolver 404', 'A dependência ser reiniciada'], answer: 1, explanation: 'A lentidão acumula requisições em voo e propaga a falha em cascata.' },
  { id: 'res-01-e2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: com o circuit breaker aberto, as chamadas rejeitadas não chegaram ao serviço e tiveram latência próxima de zero.', answer: true, explanation: 'No laboratório, 44 de 60 chamadas foram rejeitadas na hora (p50 0 ms), contra 60 chamadas ao serviço sem breaker.' },
  { id: 'res-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente a classe §CircuitBreaker§ com construtor §({ limiteFalhas, aberturaMs, agora })§ (§agora()§ devolve ms) e o método assíncrono §executar(fn)§. Estados: §fechado§ (conta falhas consecutivas; ao atingir §limiteFalhas§ passa a §aberto§), §aberto§ (lança §Error(\'circuito aberto\')§ sem chamar §fn§ até passar §aberturaMs§; então a próxima chamada vira sonda e o estado é §semiaberto§), §semiaberto§ (sucesso da sonda fecha e zera as falhas; falha reabre; chamadas durante a sonda lançam §circuito aberto§). Um sucesso no estado fechado zera as falhas. Exponha a propriedade §estado§.', lang: 'javascript', starter: 'class CircuitBreaker {\n  constructor({ limiteFalhas, aberturaMs, agora }) {\n    // seu código aqui\n  }\n  async executar(fn) {\n    // seu código aqui\n  }\n}\n', hints: ['Guarde estado, falhas, abertoEm e se há sonda em curso.', 'No aberto, compare agora() - abertoEm com aberturaMs.'], tests: [{ name: 'abre após falhas e rejeita sem chamar', code: R`let t = 0, chamadas = 0;
const b = new CircuitBreaker({ limiteFalhas: 3, aberturaMs: 1000, agora: () => t });
const falha = async () => { chamadas++; throw new Error('x'); };
for (let i = 0; i < 3; i++) await b.executar(falha).catch(() => {});
assert.equal(b.estado, 'aberto');
await assert.rejects(b.executar(falha), 'circuito aberto');
assert.equal(chamadas, 3);`.replace('await ', 'await ') }, { name: 'sonda fecha ou reabre', code: R`let t = 0;
const b = new CircuitBreaker({ limiteFalhas: 2, aberturaMs: 1000, agora: () => t });
const falha = async () => { throw new Error('x'); };
await b.executar(falha).catch(() => {}); await b.executar(falha).catch(() => {});
t = 999; await assert.rejects(b.executar(async () => 1), 'circuito aberto');
t = 1000; await b.executar(falha).catch(() => {});
assert.equal(b.estado, 'aberto');
t = 2000; assert.equal(await b.executar(async () => 42), 42);
assert.equal(b.estado, 'fechado');
await b.executar(falha).catch(() => {}); assert.equal(b.estado, 'fechado');` }, { name: 'sucesso zera as falhas', code: R`const b = new CircuitBreaker({ limiteFalhas: 3, aberturaMs: 10, agora: () => 0 });
const falha = async () => { throw new Error('x'); };
await b.executar(falha).catch(() => {}); await b.executar(falha).catch(() => {});
await b.executar(async () => 1);
await b.executar(falha).catch(() => {}); await b.executar(falha).catch(() => {});
assert.equal(b.estado, 'fechado');` }], solution: R`class CircuitBreaker {
  constructor({ limiteFalhas, aberturaMs, agora }) { Object.assign(this, { limiteFalhas, aberturaMs, agora, estado: 'fechado', falhas: 0, abertoEm: 0, sonda: false }); }
  async executar(fn) {
    if (this.estado === 'aberto') {
      if (this.agora() - this.abertoEm >= this.aberturaMs && !this.sonda) { this.estado = 'semiaberto'; this.sonda = true; }
      else throw new Error('circuito aberto');
    } else if (this.estado === 'semiaberto') throw new Error('circuito aberto');
    try { const r = await fn(); this.falhas = 0; this.sonda = false; this.estado = 'fechado'; return r; }
    catch (e) { this.falhas++; this.sonda = false; if (this.estado === 'semiaberto' || this.falhas >= this.limiteFalhas) { this.estado = 'aberto'; this.abertoEm = this.agora(); } throw e; }
  }
}`, explanation: 'Mesma máquina de estados do laboratório (breaker.mjs).' },
  { id: 'res-01-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §atrasoComJitter(n, base, teto, rnd)§ (backoff exponencial com jitter total): devolve §rnd() * Math.min(teto, base * 2 ** n)§, em que §n§ é o número da tentativa a partir de 0.', lang: 'javascript', starter: 'function atrasoComJitter(n, base, teto, rnd) {\n  // seu código aqui\n}\n', hints: ['O teto limita o crescimento exponencial.', 'Multiplique pelo valor sorteado entre 0 e 1.'], tests: [{ name: 'crescimento e teto', code: R`const um = () => 1;
assert.equal(atrasoComJitter(0, 100, 5000, um), 100);
assert.equal(atrasoComJitter(3, 100, 5000, um), 800);
assert.equal(atrasoComJitter(10, 100, 5000, um), 5000);` }, { name: 'jitter', code: R`assert.equal(atrasoComJitter(3, 100, 5000, () => 0.5), 400);
assert.equal(atrasoComJitter(5, 100, 5000, () => 0), 0);` }], solution: R`function atrasoComJitter(n, base, teto, rnd) { return rnd() * Math.min(teto, base * 2 ** n); }`, explanation: 'Jitter total: sorteia entre 0 e o atraso exponencial (com teto).' },
  { id: 'res-01-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a técnica ao problema que ela ataca.', pairs: [['Timeout', 'Espera indefinida por uma dependência travada'], ['Jitter', 'Retentativas sincronizadas dos clientes'], ['Circuit breaker', 'Continuar chamando um serviço que já está falhando'], ['Bulkhead', 'Uma dependência lenta esgotar o pool compartilhado']], explanation: 'Cada mecanismo cobre um fator diferente da falha em cascata.' },
  { id: 'res-01-e6', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições (60 requisições; serviço travado; abertura de 1 s).', code: 'sem breaker, timeout 1 s: 60 chamadas ao servidor, p50 1.001 ms\ncom breaker, timeout 1 s: 16 chamadas, 44 rejeitadas, p50 0 ms\ncom breaker, timeout 200 ms: 10 chamadas, 50 rejeitadas', lang: 'text', steps: [{ q: 'Quantas chamadas a menos chegaram ao serviço com breaker e timeout de 1 s?', answers: ['44'] }, { q: 'Com timeout de 200 ms e breaker, quantas chamadas foram rejeitadas sem chamar o serviço?', answers: ['50'] }], explanation: '60 − 16 = 44; com 200 ms, 50 rejeitadas.' },
  { id: 'res-01-e7', type: 'open', difficulty: 3, points: 10, prompt: 'Explique por que as retentativas sem jitter pioram uma degradação e como você combinaria timeout, retry, breaker e bulkhead em uma chamada. Cite as medições.', model: 'Clientes que falharam juntos retentam juntos: a carga chega em ondas sincronizadas (medido: pico de 900 retentativas numa janela, 5.500 tentativas, e até 27,2 s no backoff sem jitter); com jitter total o pico caiu para 527 e o total para 3.013. Cadeia: limite de concorrência por dependência (bulkhead: p50 da rápida 10 ms contra 1.157 ms no pool compartilhado), breaker (rejeita sem chamar; 10 a 16 chamadas em vez de 60), timeout curto por percentil (abre o breaker mais cedo; pico em voo de 3 contra 10), retentativa só de operações idempotentes e erros transitórios, com limite, backoff, jitter e orçamento, e fallback. Documentar a ordem. Não executado: bibliotecas de resiliência, service mesh, chaos real.', explanation: 'Resposta modelo: ver o modelo; avalie pela rubrica.', rubric: ['Explica a sincronização das retentativas', 'Cita as medições de jitter', 'Combina as quatro técnicas com ordem', 'Menciona idempotência e orçamento', 'Declara o que não foi executado'] }
],
'res-02': [
  { id: 'res-02-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual método HTTP NÃO é idempotente por definição?', options: ['GET', 'PUT', 'DELETE', 'POST'], answer: 3, explanation: 'POST cria algo novo a cada chamada; por isso precisa de uma chave de idempotência.' },
  { id: 'res-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: com Idempotency-Key, as 228 requisições duplicadas concorrentes foram todas respondidas com 200 imediatamente, sem nenhum 409.', answer: false, explanation: 'As duplicatas concorrentes receberam 409 (em andamento) e o cliente reenviou com a mesma chave, obtendo 200.' },
  { id: 'res-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarServidor()§ devolvendo §{ pagar(chave, corpo), cobrancas() }§. §pagar§ é síncrono e recebe a chave e um objeto §corpo§ (compare com §JSON.stringify(corpo)§). Primeira vez: registra a cobrança, grava a resposta §{ status: 200, corpo: { ok: true, valor: corpo.valor } }§ e a devolve. Mesma chave e mesmo corpo: devolve a MESMA resposta gravada sem cobrar de novo. Mesma chave com corpo diferente: §{ status: 422, corpo: { erro: \'chave reutilizada com outro corpo\' } }§. §cobrancas()§ devolve o número de cobranças efetuadas.', lang: 'javascript', starter: 'function criarServidor() {\n  // seu código aqui\n}\n', hints: ['Guarde num Map: chave → { hash, resposta }.', 'Compare o hash do corpo antes de devolver o replay.'], tests: [{ name: 'replay sem recobrar', code: R`const s = criarServidor();
const a = s.pagar('k1', { valor: 100 }), b = s.pagar('k1', { valor: 100 });
assert.equal(JSON.stringify(a), '{"status":200,"corpo":{"ok":true,"valor":100}}');
assert.equal(JSON.stringify(b), JSON.stringify(a));
assert.equal(s.cobrancas(), 1);` }, { name: 'corpo diferente e chaves distintas', code: R`const s = criarServidor();
s.pagar('k1', { valor: 100 });
const r = s.pagar('k1', { valor: 999 });
assert.equal(r.status, 422); assert.equal(r.corpo.erro, 'chave reutilizada com outro corpo');
assert.equal(s.cobrancas(), 1);
s.pagar('k2', { valor: 100 }); assert.equal(s.cobrancas(), 2);` }], solution: R`function criarServidor() {
  const reg = new Map(); let n = 0;
  return {
    pagar(chave, corpo) {
      const h = JSON.stringify(corpo), r = reg.get(chave);
      if (r) return r.h !== h ? { status: 422, corpo: { erro: 'chave reutilizada com outro corpo' } } : r.resp;
      n++; const resp = { status: 200, corpo: { ok: true, valor: corpo.valor } };
      reg.set(chave, { h, resp }); return resp;
    },
    cobrancas: () => n
  };
}`, explanation: 'Mesma lógica do laboratório, em versão síncrona.' },
  { id: 'res-02-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §processar(requisicoes)§: cada requisição é §{ chave, corpo }§ e chega em ordem. Registre a primeira de cada chave como efetiva. Devolva §{ efetivas, replays, conflitos }§: §efetivas§ = chaves processadas pela primeira vez; §replays§ = repetições com a mesma chave e o mesmo corpo (§JSON.stringify§); §conflitos§ = repetições com a mesma chave e corpo diferente (rejeitadas com 422).', lang: 'javascript', starter: 'function processar(requisicoes) {\n  // seu código aqui\n}\n', hints: ['Um Map de chave para o corpo serializado.', 'Classifique cada repetição pelo corpo.'], tests: [{ name: 'classifica', code: R`const r = [{ chave: 'a', corpo: { v: 1 } }, { chave: 'a', corpo: { v: 1 } }, { chave: 'b', corpo: { v: 2 } }, { chave: 'a', corpo: { v: 9 } }, { chave: 'b', corpo: { v: 2 } }];
assert.equal(JSON.stringify(processar(r)), '{"efetivas":2,"replays":2,"conflitos":1}');` }, { name: 'bordas', code: R`assert.equal(JSON.stringify(processar([])), '{"efetivas":0,"replays":0,"conflitos":0}');
assert.equal(JSON.stringify(processar([{ chave: 'x', corpo: 1 }, { chave: 'y', corpo: 1 }])), '{"efetivas":2,"replays":0,"conflitos":0}');` }], solution: R`function processar(requisicoes) {
  const reg = new Map(); let efetivas = 0, replays = 0, conflitos = 0;
  for (const { chave, corpo } of requisicoes) {
    const h = JSON.stringify(corpo);
    if (!reg.has(chave)) { reg.set(chave, h); efetivas++; } else if (reg.get(chave) === h) replays++; else conflitos++;
  }
  return { efetivas, replays, conflitos };
}`, explanation: 'Distingue replay (200 gravado) de reutilização indevida (422).' },
  { id: 'res-02-e5', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que cria a janela de corrida entre duplicatas concorrentes.', code: "async function pagar(chave, corpo) {\n  const ja = await db.buscar(chave);\n  if (ja) return ja.resposta;\n  const resp = await cobrar(corpo);\n  await db.inserir(chave, resp);\n  return resp;\n}", answer: 2, explanation: 'Verificar e depois agir em dois passos permite que duas requisições passem pela verificação; a chave deve ser inserida de forma atômica antes de cobrar.' },
  { id: 'res-02-e6', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a situação à resposta do servidor com Idempotency-Key.', pairs: [['Chave nova', '200 com a cobrança efetuada'], ['Mesma chave e corpo, já concluída', '200 com a resposta gravada (replay)'], ['Mesma chave, ainda em andamento', '409 e o cliente tenta de novo'], ['Mesma chave com corpo diferente', '422 sem alterar a cobrança']], explanation: 'Padrão do laboratório (idempotencia.mjs).' },
  { id: 'res-02-e7', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a idempotência de um endpoint POST /pagamentos: quem gera a chave, o que se grava, como tratar duplicatas concorrentes, expiração e o provedor externo. Cite os números medidos.', model: 'O cliente gera um UUID por intenção, antes da primeira tentativa, e o reutiliza nas retentativas. O servidor insere de forma atômica (chave primária única) a chave, o hash do corpo e o estado em andamento, executa o efeito e grava status e corpo concluídos. Mesma chave: corpo diferente → 422; em andamento → 409 (o cliente reenvia); concluída → replay da resposta. Ideal: efeito local e chave na mesma transação, e recuperação de chaves órfãs por tempo limite. A chave é propagada ao provedor externo, vale por cliente e expira após horas ou dias. Medido: 500 pagamentos / 728 requisições: 228 cobranças duplicadas sem chave, 0 com chave, 228 replays e 228 respostas 409 reenviadas. Não executado: gateway real e recuperação de órfãs.', explanation: 'Resposta modelo: ver o modelo; avalie pela rubrica.', rubric: ['Chave gerada no cliente por intenção', 'Inserção atômica com hash do corpo', 'Trata 409 e 422', 'Considera provedor externo e expiração', 'Cita as medições e os limites'] }
],
'res-03': [
  { id: 'res-03-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que é o raio de impacto de uma falha?', options: ['A velocidade da recuperação', 'A extensão do sistema ou dos usuários afetados', 'O custo da infraestrutura', 'O tempo de deploy'], answer: 1, explanation: 'Células, bulkheads e filas reduzem esse raio.' },
  { id: 'res-03-e2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido na simulação: com 5 células de 2 clientes e um cliente barulhento, os 10 clientes foram degradados como no pool compartilhado.', answer: false, explanation: 'Só 2 de 10 foram degradados; as outras 4 células atenderam 100%.' },
  { id: 'res-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §fracaoAtendida(demandas, capacidade)§: devolve a lista com a fração atendida de cada cliente. Se a soma das demandas for menor ou igual à capacidade, todos recebem §1§; caso contrário todos recebem §capacidade / soma§ (partilha proporcional). Depois implemente §degradados(demandas, celulas, capacidadePorCelula)§, em que §celulas§ é uma lista de listas de índices de clientes: devolve quantos clientes recebem fração menor que 1, calculando cada célula separadamente.', lang: 'javascript', starter: 'function fracaoAtendida(demandas, capacidade) {\n  // seu código aqui\n}\nfunction degradados(demandas, celulas, capacidadePorCelula) {\n  // seu código aqui\n}\n', hints: ['Some as demandas com reduce.', 'Reutilize fracaoAtendida por célula.'], tests: [{ name: 'pool compartilhado', code: R`const d = [200, ...Array(9).fill(8)];
const f = fracaoAtendida(d, 100);
assert.equal(f.length, 10);
assert.ok(Math.abs(f[0] - 100 / 272) < 1e-9);
assert.equal(degradados(d, [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]], 100), 10);` }, { name: 'células', code: R`const d = [200, ...Array(9).fill(8)];
assert.equal(degradados(d, [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], 20), 2);
assert.equal(JSON.stringify(fracaoAtendida([5, 5], 20)), '[1,1]');` }], solution: R`function fracaoAtendida(demandas, capacidade) {
  const soma = demandas.reduce((a, b) => a + b, 0);
  return demandas.map(() => (soma <= capacidade ? 1 : capacidade / soma));
}
function degradados(demandas, celulas, capacidadePorCelula) {
  let n = 0;
  for (const c of celulas) n += fracaoAtendida(c.map((i) => demandas[i]), capacidadePorCelula).filter((x) => x < 1).length;
  return n;
}`, explanation: 'No laboratório: pool compartilhado 10 de 10; 5 células, 2 de 10.' },
  { id: 'res-03-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §comFallback(fn, cache, padrao)§ devolvendo uma função assíncrona §(chave)§ que chama §await fn(chave)§; em sucesso grava o resultado em §cache§ (um §Map§) e o devolve; em erro devolve §cache.get(chave)§ se existir, senão §padrao§.', lang: 'javascript', starter: 'function comFallback(fn, cache, padrao) {\n  // seu código aqui\n}\n', hints: ['Use try/catch dentro de uma função async.', 'cache.has distingue de valores falsos.'], tests: [{ name: 'degrada com graça', code: R`const cache = new Map(); let ok = true;
const f = comFallback(async (k) => { if (!ok) throw new Error('x'); return 'v-' + k; }, cache, 'PADRAO');
assert.equal(await f('a'), 'v-a');
ok = false;
assert.equal(await f('a'), 'v-a');
assert.equal(await f('b'), 'PADRAO');` }], solution: R`function comFallback(fn, cache, padrao) {
  return async (chave) => {
    try { const r = await fn(chave); cache.set(chave, r); return r; }
    catch { return cache.has(chave) ? cache.get(chave) : padrao; }
  };
}`, explanation: 'Último valor conhecido e, na falta dele, um padrão genérico.' },
  { id: 'res-03-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o mecanismo ao que ele faz.', pairs: [['Bulkhead', 'Separa pools por dependência'], ['Célula', 'Replica uma pilha completa e distribui os clientes'], ['Kill switch', 'Desliga uma funcionalidade sem novo deploy'], ['Load shedding', 'Descarta parte da carga sob sobrecarga']], explanation: 'Quatro formas de limitar o estrago.' },
  { id: 'res-03-e6', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual escolha de fail-open ou fail-closed é a mais adequada?', options: ['Fail-open na verificação de autorização', 'Fail-closed na verificação de autorização e fail-open nas recomendações', 'Fail-closed nas recomendações', 'Sempre fail-open'], answer: 1, explanation: 'Segurança nega ao falhar; itens opcionais mostram algo.' },
  { id: 'res-03-e7', type: 'open', difficulty: 3, points: 10, prompt: 'Um sistema multi-tenant sofre com um cliente barulhento. Proponha uma arquitetura para reduzir o raio de impacto, com custos, e cite o resultado da simulação.', model: 'Dividir em células independentes (pilha completa e dados isolados) com roteamento de clientes por célula, e mover o cliente barulhento para uma célula própria; aplicar quotas, rate limit por cliente e load shedding com prioridades, filas limitadas e backpressure. Medido na simulação: pool compartilhado degradou 10 de 10 clientes (37% atendidos); 5 células de 2 clientes degradaram 2 de 10 e as outras 4 atenderam 100%; bulkhead real manteve a dependência rápida em 10 ms contra 1.157 ms. Custos: capacidade ociosa por célula, mais operação, roteamento e operações entre células. Não executado: células em infraestrutura real.', explanation: 'Resposta modelo: ver o modelo; avalie pela rubrica.', rubric: ['Propõe células ou bulkheads com isolamento de dados', 'Trata o cliente barulhento (quotas, célula própria)', 'Cita os números da simulação', 'Aponta os custos', 'Declara o que não foi executado'] }
],
'res-04': [
  { id: 'res-04-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que afirma a lei de Little?', options: ['L = λ + W', 'L = λ × W', 'L = λ / W', 'L = W²'], answer: 1, explanation: 'Itens no sistema = taxa de chegada × tempo no sistema.' },
  { id: 'res-04-e2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: na fila M/M/1, a resposta média a 99% de utilização foi cerca de 50 vezes a resposta a 50%.', answer: true, explanation: '965,7 ms contra 19,9 ms: ≈ 48,5 vezes.' },
  { id: 'res-04-e3', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §concorrencia(taxaPorSegundo, duracaoSegundos)§ (lei de Little, arredondando para cima com §Math.ceil§) e §caudaFanout(p, n)§ = probabilidade de pelo menos uma de §n§ chamadas exceder o percentil (cada uma com probabilidade §p§): §1 - (1 - p) ** n§.', lang: 'javascript', starter: 'function concorrencia(taxaPorSegundo, duracaoSegundos) {\n  // seu código aqui\n}\nfunction caudaFanout(p, n) {\n  // seu código aqui\n}\n', hints: ['L = λ × W.', 'Chance de nenhuma exceder: (1 - p) ** n.'], tests: [{ name: 'little', code: R`assert.equal(concorrencia(200, 0.25), 50);
assert.equal(concorrencia(1000, 0.0123), 13);` }, { name: 'fan-out', code: R`assert.ok(Math.abs(caudaFanout(0.01, 1) - 0.01) < 1e-12);
assert.ok(Math.abs(caudaFanout(0.01, 10) - 0.0956) < 1e-4);
assert.ok(Math.abs(caudaFanout(0.01, 100) - 0.634) < 1e-3);` }], solution: R`function concorrencia(taxaPorSegundo, duracaoSegundos) { return Math.ceil(taxaPorSegundo * duracaoSegundos); }
function caudaFanout(p, n) { return 1 - (1 - p) ** n; }`, explanation: 'Dimensiona pools e mostra por que o p99 do usuário não é o p99 de cada serviço.' },
  { id: 'res-04-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §respostaMM1(mu, lambda)§ = tempo médio de resposta em ms de uma fila M/M/1 (§1000 / (mu - lambda)§; lance §Error(\'instável\')§ se §lambda >= mu§) e §instancias(pico, capacidadePorInstancia, reserva)§ = §Math.ceil(pico / capacidadePorInstancia) + reserva§.', lang: 'javascript', starter: 'function respostaMM1(mu, lambda) {\n  // seu código aqui\n}\nfunction instancias(pico, capacidadePorInstancia, reserva) {\n  // seu código aqui\n}\n', hints: ['Com λ ≥ μ a fila cresce sem limite.', 'A reserva é N+1 ou N+2.'], tests: [{ name: 'curva', code: R`assert.equal(respostaMM1(100, 50), 20);
assert.ok(Math.abs(respostaMM1(100, 90) - 100) < 1e-9);
assert.ok(Math.abs(respostaMM1(100, 99) - 1000) < 1e-9);
assert.throws(() => respostaMM1(100, 100), 'instável');` }, { name: 'capacidade', code: R`assert.equal(instancias(3000, 400, 1), 9);
assert.equal(instancias(400, 400, 1), 2);
assert.equal(instancias(1, 400, 2), 3);` }], solution: R`function respostaMM1(mu, lambda) { if (lambda >= mu) throw new Error('instável'); return 1000 / (mu - lambda); }
function instancias(pico, capacidadePorInstancia, reserva) { return Math.ceil(pico / capacidadePorInstancia) + reserva; }`, explanation: 'Teoria conferida pela simulação (98,7 ms simulados a 90% contra 100 ms teóricos).' },
  { id: 'res-04-e5', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §limitarFila(chegadas, capacidadeFila, atendePorTick)§ (shedding): a cada tick, §chegadas[i]§ itens tentam entrar; cabem até §capacidadeFila§ na fila (o excedente é rejeitado) e depois a fila atende até §atendePorTick§ itens. Devolva §{ atendidos, rejeitados, filaFinal }§.', lang: 'javascript', starter: 'function limitarFila(chegadas, capacidadeFila, atendePorTick) {\n  // seu código aqui\n}\n', hints: ['Primeiro entra (com limite), depois atende.', 'O espaço livre é capacidadeFila - fila.'], tests: [{ name: 'rejeita o excedente', code: R`assert.equal(JSON.stringify(limitarFila([10, 0, 0], 5, 3)), '{"atendidos":5,"rejeitados":5,"filaFinal":0}');` }, { name: 'sem sobrecarga', code: R`assert.equal(JSON.stringify(limitarFila([2, 2, 2], 10, 2)), '{"atendidos":6,"rejeitados":0,"filaFinal":0}');
assert.equal(JSON.stringify(limitarFila([], 3, 1)), '{"atendidos":0,"rejeitados":0,"filaFinal":0}');` }], solution: R`function limitarFila(chegadas, capacidadeFila, atendePorTick) {
  let fila = 0, atendidos = 0, rejeitados = 0;
  for (const c of chegadas) {
    const cabem = Math.min(c, capacidadeFila - fila); fila += cabem; rejeitados += c - cabem;
    const a = Math.min(fila, atendePorTick); fila -= a; atendidos += a;
  }
  return { atendidos, rejeitados, filaFinal: fila };
}`, explanation: 'Filas limitadas e rejeição antecipada mantêm a utilização no trecho plano da curva.' },
  { id: 'res-04-e6', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'L = λ × [[0]]; dimensionar para 100% de utilização faz a latência tender ao [[1]]', answers: [['W', 'w', 'tempo médio', 'tempo no sistema'], ['infinito', 'infinity']], explanation: 'Little e a curva do taco de hóquei.' },
  { id: 'res-04-e7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a utilização à resposta média medida (serviço de 10 ms).', pairs: [['50%', '19,9 ms'], ['80%', '50,9 ms'], ['90%', '98,7 ms'], ['95%', '206,7 ms']], explanation: 'Valores da simulação M/M/1.' },
  { id: 'res-04-e8', type: 'open', difficulty: 3, points: 10, prompt: 'Defina a capacidade para um serviço com pico previsto de 3.000 req/s e SLO de p99 < 200 ms. Explique a utilização-alvo, a reserva e o que mais mediria. Use a curva medida.', model: 'Medir em teste de carga a capacidade por instância na utilização em que o p99 cabe no SLO (a curva medida mostra que o p99 passa de 200 ms entre 70% e 90% de utilização: 152 ms a 70% e 444 ms a 90%, num serviço de 10 ms); suponha 400 req/s por instância a ~70%: 3.000/400 ≈ 8 instâncias + 1 ou 2 de reserva (N+1/N+2) para falhas e deploys. Considerar sazonalidade, tempo de aquecimento do autoscaling, limites a jusante (pool do banco, lei de Little para conexões) e fan-out. Rever com métricas reais. Números de instâncias são ilustrativos; testes de carga reais ficam para a C8.7.', explanation: 'Resposta modelo: ver o modelo; avalie pela rubrica.', rubric: ['Usa a utilização-alvo da curva', 'Calcula instâncias e reserva', 'Considera dependências a jusante', 'Menciona testes de carga e SLO', 'Declara que os números são ilustrativos'] }
]
};

export const assessment = {
  id: 'resil', title: 'Avaliação final — Escalabilidade e resiliência', passPct: 70, minutes: 45,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual o principal objetivo do circuit breaker?', options: ['Acelerar o serviço', 'Falhar rápido e dar tempo de recuperação a uma dependência com falhas', 'Criptografar chamadas', 'Substituir o timeout'], answer: 1, explanation: 'Rejeita sem chamar após falhas repetidas e usa sondas para fechar.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'O backoff exponencial sem jitter resolve a tempestade de retentativas.', answer: false, explanation: 'Os clientes continuam sincronizados (pico de 900 contra 527 com jitter).' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições de idempotência (500 pagamentos lógicos).', code: 'sem chave: 728 requisições → 728 cobranças\ncom Idempotency-Key: 728 requisições → 500 cobranças', lang: 'text', steps: [{ q: 'Quantas cobranças duplicadas sem chave?', answers: ['228'] }, { q: 'Quantas cobranças duplicadas com chave?', answers: ['0'] }], explanation: '728 − 500 = 228; com chave, 0.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que a inserção da chave de idempotência deve ser atômica?', options: ['Para economizar espaço', 'Para evitar que duplicatas concorrentes passem pela verificação ao mesmo tempo', 'Para ordenar as requisições', 'Para criptografar o corpo'], answer: 1, explanation: 'A verificação seguida da ação cria uma janela de corrida.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Little: L = λ × [[0]]; o isolamento de recursos por dependência chama-se [[1]]', answers: [['W', 'w', 'tempo'], ['bulkhead', 'anteparo']], explanation: 'Conceitos das aulas 1 e 4.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que torna as retentativas perigosas numa sobrecarga.', code: "async function chamar(url) {\n  for (let i = 0; i < 100; i++) {\n    try { return await fetch(url); }\n    catch { await esperar(100); }\n  }\n}", answer: 4, explanation: 'Atraso fixo sem jitter, sem backoff e sem limite razoável (100 tentativas) amplifica a carga e sincroniza os clientes.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado.', pairs: [['Bulkhead 5+5', 'p50 da dependência rápida 10 ms'], ['Pool compartilhado de 10', 'p50 da dependência rápida 1.157 ms'], ['Fila M/M/1 a 99%', '965,7 ms de resposta média'], ['Breaker fecha após a recuperação', '1.009 ms']], explanation: 'Medições das aulas 1 e 4.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Com 100 chamadas em paralelo, qual a chance de pelo menos uma exceder o p99?', options: ['1%', '10%', 'Cerca de 63%', '99%'], answer: 2, explanation: '1 − 0,99^100 ≈ 63,4%.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório usou resilience4j e um service mesh para os experimentos.', answer: false, explanation: 'Usou um breaker em Node, serviço instável em processo filho e simulações; bibliotecas e mesh não foram executados.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a vantagem de arquitetura em células?', options: ['Menos infraestrutura', 'Falhas e sobrecargas ficam contidas numa fração dos clientes', 'Elimina a necessidade de monitoramento', 'Torna as operações entre clientes triviais'], answer: 1, explanation: 'Simulação: 2 de 10 clientes degradados contra 10 de 10 no pool compartilhado.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a resiliência da chamada de um serviço de pedidos a um serviço de pagamentos: timeout, retry, breaker, bulkhead, idempotência e fallback. Cite as medições e o que não foi executado.', model: 'Bulkhead dedicado ao pagamento (p50 da dependência rápida 10 ms contra 1.157 ms em pool compartilhado), breaker com timeout curto (10 a 16 chamadas ao serviço travado em vez de 60; fecha ~1 s após a recuperação), retentativas apenas de falhas transitórias com backoff exponencial, jitter (pico 527 contra 900) e orçamento, sempre com Idempotency-Key gerada pelo cliente por intenção (228 duplicadas contra 0), 409/422 tratados, e fallback: aceitar o pedido e confirmar o pagamento depois (fila), nunca devolver sucesso falso. Fail-closed na autorização. Observabilidade por fronteira e alertas de mudança de estado. Não executado: gateway real, service mesh, chaos em infraestrutura real.', explanation: 'Resposta modelo: ver o modelo; avalie pela rubrica.', rubric: ['Cobre timeout, retry, breaker e bulkhead', 'Usa idempotência', 'Define fallback adequado', 'Cita medições', 'Declara limites'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que não dimensionar para 100% de utilização?', options: ['É proibido', 'A latência explode perto de 100% e qualquer pico forma fila', 'Gasta menos energia', 'Impede o cache'], answer: 1, explanation: 'Medido: 19,9 ms a 50% e 965,7 ms a 99%.' }
  ]
};

export const project = {
  id: 'servico-resiliente', name: 'Serviço resiliente: breaker, retentativas, bulkhead, idempotência e curva de capacidade medidos', lv: 'A', stack: 'Node.js, node:http, node:sqlite, node:test', ds: ['resil'],
  desc: 'Construa um **cliente e um serviço resilientes** (**dados sintéticos, loopback**): **timeout, retentativas com backoff e jitter e orçamento, circuit breaker com estados e sonda, bulkhead por dependência e endpoint de pagamento com Idempotency-Key** (**409, 422 e replay**). **Use um serviço instável com modos ok, erro e hang, injete falhas e MEÇA** (**chamadas que chegam ao serviço com e sem breaker, tempo de recuperação, latência da dependência rápida com e sem bulkhead, pico de retentativas com e sem jitter, duplicatas com e sem chave**) **e simule a curva de fila (M/M/1) para justificar a utilização-alvo.** **Entregue um relatório com ADRs e a ordem de aplicação dos mecanismos, declarando o que não foi executado.**',
  rf: ['Serviço instável com modos ok, erro e hang controláveis', 'Circuit breaker com três estados, relógio injetável e testes', 'Retentativas com backoff exponencial, jitter e orçamento, medindo o pico com e sem jitter', 'Bulkhead por dependência, medindo a latência da dependência rápida', 'Endpoint de pagamento com Idempotency-Key (atomicidade, 409, 422 e replay) e experimento com duplicatas concorrentes', 'Simulação da fila M/M/1 com a curva de latência por utilização', 'Testes automatizados dos cenários de falha', 'Relatório com ADRs, ordem dos mecanismos e limites'],
  rnf: ['Sem dependências externas', 'Semente fixa nas simulações', 'Dados sintéticos', 'Medições com condições declaradas (máquina, carga, Node)'],
  ac: ['Com o breaker, as chamadas que chegam ao serviço travado caem em relação ao cliente sem breaker', 'O breaker fecha após a recuperação do serviço', 'Com bulkhead, a latência da dependência rápida não é afetada pela lenta', 'Com Idempotency-Key, as cobranças duplicadas são 0', 'O relatório declara os limites (sem service mesh, sem rede real, sem chaos em produção)'],
  ch: ['Adicionar propagação de deadlines entre serviços', 'Implementar hedged requests e medir a cauda', 'Implementar a recuperação de chaves órfãs por tempo limite', 'Implementar load shedding por prioridade']
};
