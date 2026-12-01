// C8.2 — Event-Driven, CQRS e Event Sourcing: exercícios, avaliação final e projeto. Medições: Node 26.13.1, node:sqlite em memória, falhas injetadas. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;

export const exsets = {
'evt-01': [
  { id: 'evt-01-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual das opções é um evento de domínio bem nomeado?', options: ['PagarPedido', 'PedidoPago', 'AtualizarPedido', 'Pedido'], answer: 1, explanation: 'Evento é um fato no passado; PagarPedido é um comando.' },
  { id: 'evt-01-e2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: no barramento em memória, a falha de um assinante impediu os outros assinantes do mesmo evento de executar.', answer: false, explanation: 'O barramento isola as falhas: os outros dois assinantes executaram e a falha foi registrada.' },
  { id: 'evt-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarBarramento()§ devolvendo §{ assinar(tipo, fn), publicar(evento), falhas() }§. §publicar§ chama, na ordem de assinatura, as funções do §evento.tipo§; se uma lançar erro, registra §{ tipo, erro: e.message }§ e segue com as demais. §falhas()§ devolve uma cópia da lista. Eventos sem assinantes são ignorados.', lang: 'javascript', starter: 'function criarBarramento() {\n  // seu código aqui\n}\n', hints: ['Use um Map de tipo para lista de funções.', 'Envolva cada chamada em try/catch.'], tests: [{ name: 'ordem e isolamento', code: R`const b = criarBarramento(), vistos = [];
b.assinar('PedidoPago', (e) => vistos.push('notificacao:' + e.pedidoId));
b.assinar('PedidoPago', () => { throw new Error('faturamento fora do ar'); });
b.assinar('PedidoPago', (e) => vistos.push('estoque:' + e.pedidoId));
b.publicar({ tipo: 'PedidoCriado', pedidoId: 1 }); b.publicar({ tipo: 'PedidoPago', pedidoId: 1 }); b.publicar({ tipo: 'PedidoPago', pedidoId: 2 });
assert.equal(JSON.stringify(vistos), '["notificacao:1","estoque:1","notificacao:2","estoque:2"]');
assert.equal(JSON.stringify(b.falhas()), '[{"tipo":"PedidoPago","erro":"faturamento fora do ar"},{"tipo":"PedidoPago","erro":"faturamento fora do ar"}]');` }, { name: 'sem histórico e cópia', code: R`const b = criarBarramento(); let n = 0;
b.publicar({ tipo: 'X' }); b.assinar('X', () => n++); b.publicar({ tipo: 'X' });
assert.equal(n, 1);
const f = b.falhas(); f.push('lixo'); assert.equal(b.falhas().length, 0);` }], solution: R`function criarBarramento() {
  const assinantes = new Map(); const falhas = [];
  return {
    assinar(tipo, fn) { if (!assinantes.has(tipo)) assinantes.set(tipo, []); assinantes.get(tipo).push(fn); },
    publicar(evento) { for (const fn of assinantes.get(evento.tipo) || []) { try { fn(evento); } catch (e) { falhas.push({ tipo: evento.tipo, erro: e.message }); } } },
    falhas: () => falhas.slice()
  };
}`, explanation: 'Mesmo barramento do laboratório.' },
  { id: 'evt-01-e4', type: 'open', difficulty: 3, points: 10, prompt: 'Projete o evento PedidoPago para ser consumido por notificações, faturamento e estoque: campos, payload mínimo ou com estado, versionamento e o que mudaria entre evento interno e de integração.', model: 'Nome no passado e no vocabulário do negócio (PedidoPago), imutável. Campos: id único do evento (para deduplicação), tipo, versao do esquema, ocorridoEm, pedidoId, correlacaoId e dados. Payload: com estado transferido (pedidoId, clienteId, total em centavos, itens com sku e quantidade) para que os consumidores sejam independentes, evitando dados sensíveis desnecessários (minimização); a alternativa mínima (só o id) acopla os consumidores a consultas ao produtor. Versionamento: campos opcionais são compatíveis; mudar significado exige nova versão ou tipo, com upcasting na leitura. O evento de domínio interno pode refletir o modelo do agregado; o de integração é um contrato estável e versionado (Published Language), traduzido a partir do interno, sem expor a estrutura interna. Consumidores idempotentes pelo id do evento.', rubric: ['Nome, imutabilidade e identificadores', 'Payload mínimo x com estado e minimização', 'Versionamento e compatibilidade', 'Interno x integração e idempotência'], explanation: 'Resumo da aula.' },
  { id: 'evt-01-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o conceito à descrição.', pairs: [['Evento', 'Fato já ocorrido, sem destinatário específico'], ['Comando', 'Pedido de ação dirigido a um destinatário, recusável'], ['Mensagem', 'O envelope que transporta evento, comando ou consulta'], ['Event-carried state transfer', 'Evento que leva os dados necessários aos consumidores']], explanation: 'Vocabulário da aula.' },
  { id: 'evt-01-e6', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual limitação do barramento em memória exige durabilidade para efeitos críticos?', options: ['É lento demais', 'Se o processo cair, os eventos somem e não há reentrega nem histórico', 'Não aceita vários assinantes', 'Não preserva a ordem'], answer: 1, explanation: 'Por isso vem o outbox e o broker.' }
],
'evt-02': [
  { id: 'evt-02-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual padrão evita a inconsistência entre gravar no banco e publicar um evento?', options: ['Publicar antes do commit', 'Outbox transacional', 'Ignorar falhas', 'Cache'], answer: 1, explanation: 'O evento é gravado na mesma transação do estado.' },
  { id: 'evt-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: com outbox, o relay entregou exatamente 1.815 mensagens para 1.815 eventos, sem nenhuma duplicata.', answer: false, explanation: 'Foram 2.027 mensagens (196 eventos duplicados): entrega pelo menos uma vez; a idempotência no consumidor elimina os efeitos duplicados.' },
  { id: 'evt-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §processarComInbox(mensagens)§: §mensagens§ é uma lista de §{ id, valor }§ (pode haver ids repetidos por reentrega). Aplique cada id apenas na primeira vez. Devolva §{ aplicados, duplicados, total }§: §aplicados§ = ids processados, §duplicados§ = mensagens repetidas ignoradas, §total§ = soma dos §valor§ aplicados.', lang: 'javascript', starter: 'function processarComInbox(mensagens) {\n  // seu código aqui\n}\n', hints: ['Use um Set de ids.', 'Some só quando o id for novo.'], tests: [{ name: 'reentrega', code: R`const m = [{ id: 1, valor: 10 }, { id: 2, valor: 5 }, { id: 1, valor: 10 }, { id: 1, valor: 10 }];
assert.equal(JSON.stringify(processarComInbox(m)), '{"aplicados":2,"duplicados":2,"total":15}');` }, { name: 'bordas', code: R`assert.equal(JSON.stringify(processarComInbox([])), '{"aplicados":0,"duplicados":0,"total":0}');
assert.equal(JSON.stringify(processarComInbox([{ id: 'a', valor: 1 }, { id: 'b', valor: 2 }])), '{"aplicados":2,"duplicados":0,"total":3}');
assert.equal(JSON.stringify(processarComInbox([{ id: 'x', valor: 7 }, { id: 'x', valor: 7 }, { id: 'x', valor: 7 }])), '{"aplicados":1,"duplicados":2,"total":7}');` }], solution: R`function processarComInbox(mensagens) {
  const vistos = new Set(); let duplicados = 0, total = 0;
  for (const m of mensagens) { if (vistos.has(m.id)) { duplicados++; continue; } vistos.add(m.id); total += m.valor; }
  return { aplicados: vistos.size, duplicados, total };
}`, explanation: 'No laboratório, 212 efeitos duplicados viraram 0 com a inbox.' },
  { id: 'evt-02-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §relay(eventos, falhasMarca)§ (simulação do relay da outbox): a cada ciclo, para cada evento ainda não marcado, ele É ENTREGUE e depois se tenta marcar; a tentativa consome o próximo valor (circular, contador global entre ciclos) de §falhasMarca§ (§true§ = falhou ao marcar, será reentregue no ciclo seguinte). Repita até todos marcados (máximo de 100 ciclos). Devolva §{ entregues, ciclos }§ (total de entregas e de ciclos executados; lista vazia → §{ entregues: 0, ciclos: 0 }§).', lang: 'javascript', starter: 'function relay(eventos, falhasMarca) {\n  // seu código aqui\n}\n', hints: ['Mantenha a lista de pendentes entre os ciclos.', 'O contador de falhas nunca reinicia.'], tests: [{ name: 'reentrega', code: R`assert.equal(JSON.stringify(relay([1, 2, 3], [true, false])), '{"entregues":6,"ciclos":3}');
assert.equal(JSON.stringify(relay([1, 2], [false])), '{"entregues":2,"ciclos":1}');` }, { name: 'bordas', code: R`assert.equal(JSON.stringify(relay([], [true])), '{"entregues":0,"ciclos":0}');
assert.equal(JSON.stringify(relay([7], [true, true, false])), '{"entregues":3,"ciclos":3}');` }], solution: R`function relay(eventos, falhasMarca) {
  let pend = eventos.slice(), entregues = 0, ciclos = 0, k = 0;
  while (pend.length && ciclos < 100) {
    ciclos++; const prox = [];
    for (const e of pend) { entregues++; if (falhasMarca[k++ % falhasMarca.length]) prox.push(e); }
    pend = prox;
  }
  return { entregues, ciclos };
}`, explanation: 'Entrega pelo menos uma vez: 2.027 mensagens para 1.815 eventos no laboratório.' },
  { id: 'evt-02-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Explique a escrita dupla e como o outbox e a inbox, juntos, produzem um processamento efetivamente único. Cite os números medidos.', model: 'Gravar no banco e publicar no broker são dois sistemas sem transação conjunta: com commit e depois publicar, 219 de 2.000 eventos foram perdidos; publicando antes do commit, 208 eventos fantasma (sem pedido). No outbox o evento é gravado na mesma transação do estado (1.815 pedidos e 1.815 linhas, 0 inconsistências) e um relay o publica depois, marcando como enviado; se cair ou falhar ao marcar, reenvia, então a entrega é pelo menos uma vez (2.027 mensagens para 1.815 eventos, 196 eventos duplicados). O consumidor guarda os ids processados (inbox), idealmente na mesma transação do efeito, ou usa efeitos naturalmente idempotentes: sem inbox houve 212 efeitos duplicados, com inbox 0. O resultado é um processamento efetivamente único construído sobre entrega pelo menos uma vez e idempotência.', rubric: ['Escrita dupla e seus dois modos de falha', 'Outbox e entrega pelo menos uma vez', 'Inbox e idempotência', 'Números medidos'], explanation: 'Resumo da aula.' },
  { id: 'evt-02-e6', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a estratégia ao resultado medido (2.000 pedidos, 10% de falhas).', pairs: [['Commit e depois publicar', '219 eventos perdidos'], ['Publicar e depois commit', '208 eventos fantasma'], ['Outbox transacional', '0 inconsistências entre pedido e evento'], ['Consumidor com inbox', '0 efeitos duplicados']], explanation: 'Resultados do laboratório.' }
],
'evt-03': [
  { id: 'evt-03-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que CQRS separa?', options: ['Frontend e backend', 'O modelo de comandos (escrita) do modelo de consultas (leitura)', 'Banco e cache', 'Teste e produção'], answer: 1, explanation: 'Comandos e consultas têm modelos diferentes.' },
  { id: 'evt-03-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: consultar o saldo num fluxo de 100.000 eventos levou 0,006 ms no modelo de leitura e 214 ms por replay.', answer: true, explanation: 'O trabalho foi feito uma vez, na projeção.' },
  { id: 'evt-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §aplicarProjecao(modelo, eventos)§ (sem mutar os argumentos): §modelo = { saldos, ultimo }§ e cada evento é §{ g, stream, tipo, valor? }§ em ordem crescente de §g§. Ignore eventos com §g <= ultimo§ (idempotência). §Aberta§ cria o saldo 0 se não existir; §Depositado§ soma §valor§; §Sacado§ subtrai §valor§. Devolva um novo modelo com §ultimo§ igual ao maior §g§ processado.', lang: 'javascript', starter: 'function aplicarProjecao(modelo, eventos) {\n  // seu código aqui\n}\n', hints: ['Copie saldos antes de alterar.', 'Compare g com o último processado.'], tests: [{ name: 'projeção e idempotência', code: R`const ev = [{ g: 1, stream: 'a', tipo: 'Aberta' }, { g: 2, stream: 'a', tipo: 'Depositado', valor: 100 }, { g: 3, stream: 'a', tipo: 'Sacado', valor: 30 }, { g: 4, stream: 'b', tipo: 'Depositado', valor: 5 }];
const m0 = { saldos: {}, ultimo: 0 };
const m1 = aplicarProjecao(m0, ev);
assert.equal(JSON.stringify(m1), '{"saldos":{"a":70,"b":5},"ultimo":4}');
assert.equal(JSON.stringify(aplicarProjecao(m1, ev)), '{"saldos":{"a":70,"b":5},"ultimo":4}');
assert.equal(JSON.stringify(m0), '{"saldos":{},"ultimo":0}');` }, { name: 'continuação', code: R`const m = { saldos: { a: 70 }, ultimo: 3 };
const r = aplicarProjecao(m, [{ g: 3, stream: 'a', tipo: 'Sacado', valor: 30 }, { g: 4, stream: 'a', tipo: 'Depositado', valor: 10 }]);
assert.equal(JSON.stringify(r), '{"saldos":{"a":80},"ultimo":4}');
assert.equal(JSON.stringify(aplicarProjecao({ saldos: {}, ultimo: 0 }, [])), '{"saldos":{},"ultimo":0}');` }], solution: R`function aplicarProjecao(modelo, eventos) {
  const saldos = { ...modelo.saldos }; let ultimo = modelo.ultimo;
  for (const e of eventos) {
    if (e.g <= ultimo) continue;
    if (e.tipo === 'Aberta') saldos[e.stream] = saldos[e.stream] ?? 0;
    else if (e.tipo === 'Depositado') saldos[e.stream] = (saldos[e.stream] ?? 0) + e.valor;
    else if (e.tipo === 'Sacado') saldos[e.stream] = (saldos[e.stream] ?? 0) - e.valor;
    ultimo = e.g;
  }
  return { saldos, ultimo };
}`, explanation: 'A posição do projetor torna a reaplicação segura.' },
  { id: 'evt-03-e4', type: 'open', difficulty: 3, points: 10, prompt: 'Uma tela mostra o saldo logo depois de um depósito e às vezes exibe o valor antigo. Explique a causa e proponha soluções de UX e de arquitetura, com os números medidos.', model: 'É consistência eventual do CQRS: o comando grava o evento e o modelo de leitura só é atualizado quando o projetor roda; a leitura logo após o comando (antes do projetor) ficou desatualizada em 1.000 de 1.000 casos no laboratório, e 0 de 200 depois de cada ciclo, com atraso máximo de 6 eventos. Soluções: UI otimista (mostrar o resultado esperado), devolver a versão do comando e esperar a projeção chegar a essa versão, projeção síncrona para modelos críticos (perde parte do ganho), ler do modelo de escrita por um período curto para o mesmo usuário e mensagens claras. Medir e monitorar o atraso do projetor e decidir a tolerância por consulta; o ganho compensa: 0,006 ms contra 214 ms por replay.', rubric: ['Causa (consistência eventual)', 'Números medidos', 'Soluções de UX', 'Soluções de arquitetura e monitoramento'], explanation: 'Resumo da aula.' },
  { id: 'evt-03-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o termo à descrição.', pairs: [['Projetor', 'Consome eventos e atualiza o modelo de leitura'], ['Reprojeção', 'Reconstrução do modelo de leitura a partir do log'], ['Read-your-writes', 'Quem escreve consegue ler o que escreveu'], ['Posição do projetor', 'Marcador do último evento processado']], explanation: 'Conceitos de CQRS.' },
  { id: 'evt-03-e6', type: 'mc', difficulty: 2, points: 10, prompt: 'Quando CQRS costuma NÃO compensar?', options: ['Leituras e escritas com perfis muito diferentes', 'CRUD simples com consistência imediata em todo lugar', 'Múltiplas visões dos mesmos dados', 'Relatórios pesados'], answer: 1, explanation: 'Custo de complexidade sem benefício.' }
],
'evt-04': [
  { id: 'evt-04-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'No event sourcing, como se corrige um erro registrado?', options: ['Editando o evento antigo', 'Apagando o evento', 'Acrescentando um evento de correção', 'Reiniciando o banco'], answer: 2, explanation: 'O log é imutável: corrija com um novo evento.' },
  { id: 'evt-04-e2', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §carregarAgregado(eventos, ate)§: reduza a lista §{ versao, tipo, dados }§ (em ordem) até a versão §ate§ (padrão infinito). §Aberta§ → §{ saldo: 0, aberta: true }§; §Depositado§ soma §dados.valor§; §Sacado§ subtrai. Devolva §{ saldo, aberta, versao }§ com a última versão aplicada (0 se nenhuma).', lang: 'javascript', starter: 'function carregarAgregado(eventos, ate = Infinity) {\n  // seu código aqui\n}\n', hints: ['Pare quando versao > ate.', 'Estado inicial: saldo 0, aberta false, versao 0.'], tests: [{ name: 'estado atual e temporal', code: R`const ev = [{ versao: 1, tipo: 'Aberta', dados: {} }, { versao: 2, tipo: 'Depositado', dados: { valor: 500 } }, { versao: 3, tipo: 'Sacado', dados: { valor: 200 } }, { versao: 4, tipo: 'Depositado', dados: { valor: 100 } }];
assert.equal(JSON.stringify(carregarAgregado(ev)), '{"saldo":400,"aberta":true,"versao":4}');
assert.equal(JSON.stringify(carregarAgregado(ev, 3)), '{"saldo":300,"aberta":true,"versao":3}');
assert.equal(JSON.stringify(carregarAgregado(ev, 2)), '{"saldo":500,"aberta":true,"versao":2}');` }, { name: 'vazio', code: R`assert.equal(JSON.stringify(carregarAgregado([])), '{"saldo":0,"aberta":false,"versao":0}');
assert.equal(JSON.stringify(carregarAgregado([{ versao: 1, tipo: 'Aberta', dados: {} }], 0)), '{"saldo":0,"aberta":false,"versao":0}');` }], solution: R`function carregarAgregado(eventos, ate = Infinity) {
  let est = { saldo: 0, aberta: false, versao: 0 };
  for (const e of eventos) {
    if (e.versao > ate) break;
    if (e.tipo === 'Aberta') est = { ...est, saldo: 0, aberta: true };
    else if (e.tipo === 'Depositado') est = { ...est, saldo: est.saldo + e.dados.valor };
    else if (e.tipo === 'Sacado') est = { ...est, saldo: est.saldo - e.dados.valor };
    est = { ...est, versao: e.versao };
  }
  return est;
}`, explanation: 'Estado atual 400 e na versão 3, 300, como no laboratório.' },
  { id: 'evt-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §anexarComVersao(store, stream, esperada, novos)§: §store§ mapeia fluxo → lista de eventos. A versão atual é o tamanho da lista (0 se não existir). Se for diferente de §esperada§, lance §Error("conflito de versão")§. Senão acrescente cada evento de §novos§ como §{ versao, ...evento }§ (versões §esperada+1§ em diante) e devolva a nova versão.', lang: 'javascript', starter: 'function anexarComVersao(store, stream, esperada, novos) {\n  // seu código aqui\n}\n', hints: ['Crie a lista do fluxo se não existir.', 'O conflito é checado antes de qualquer alteração.'], tests: [{ name: 'anexar e conflito', code: R`const s = {};
assert.equal(anexarComVersao(s, 'c1', 0, [{ tipo: 'Aberta' }, { tipo: 'Depositado', valor: 100 }]), 2);
assert.equal(JSON.stringify(s.c1), '[{"versao":1,"tipo":"Aberta"},{"versao":2,"tipo":"Depositado","valor":100}]');
assert.throws(() => anexarComVersao(s, 'c1', 1, [{ tipo: 'Sacado', valor: 10 }]), 'conflito de versão');
assert.equal(s.c1.length, 2);` }, { name: 'dois escritores', code: R`const s = {}; anexarComVersao(s, 'x', 0, [{ tipo: 'Aberta' }]);
let ok = 0, conflitos = 0;
for (const v of [10, 20]) { try { anexarComVersao(s, 'x', 1, [{ tipo: 'Depositado', valor: v }]); ok++; } catch { conflitos++; } }
assert.equal(ok, 1); assert.equal(conflitos, 1);
assert.equal(anexarComVersao({}, 'novo', 0, []), 0);` }], solution: R`function anexarComVersao(store, stream, esperada, novos) {
  const lista = store[stream] || [];
  if (lista.length !== esperada) throw new Error('conflito de versão');
  store[stream] = lista;
  let v = esperada;
  for (const e of novos) lista.push({ versao: ++v, ...e });
  return v;
}`, explanation: '1.000 pares de escritores geraram 1.000 conflitos no laboratório, sem perda de atualização.' },
  { id: 'evt-04-e4', type: 'code', difficulty: 2, points: 25, prompt: 'Implemente §upcast(evento)§ sem mutar o argumento: para eventos §Depositado§ cujo §dados.moeda§ seja §undefined§, devolva um novo evento com §dados.moeda = "BRL"§; qualquer outro evento é devolvido sem alteração.', lang: 'javascript', starter: 'function upcast(evento) {\n  // seu código aqui\n}\n', hints: ['Use espalhamento para copiar dados.', 'Só adicione a moeda quando ela estiver ausente.'], tests: [{ name: 'v1 para v2', code: R`const v1 = { tipo: 'Depositado', dados: { valor: 100 } };
assert.equal(JSON.stringify(upcast(v1)), '{"tipo":"Depositado","dados":{"valor":100,"moeda":"BRL"}}');
assert.equal(v1.dados.moeda, undefined);` }, { name: 'sem alteração', code: R`const v2 = { tipo: 'Depositado', dados: { valor: 5, moeda: 'USD' } };
assert.equal(JSON.stringify(upcast(v2)), '{"tipo":"Depositado","dados":{"valor":5,"moeda":"USD"}}');
const s = { tipo: 'Sacado', dados: { valor: 5 } };
assert.equal(upcast(s), s);` }], solution: R`function upcast(evento) {
  if (evento.tipo === 'Depositado' && evento.dados.moeda === undefined) return { ...evento, dados: { ...evento.dados, moeda: 'BRL' } };
  return evento;
}`, explanation: 'O evento armazenado não muda; a leitura o adapta.' },
  { id: 'evt-04-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Avalie a adoção de event sourcing para um sistema de pagamentos que também precisa atender pedidos de eliminação de dados pessoais. Cite benefícios, custos medidos e como resolver o conflito com a LGPD.', model: 'Benefícios: auditoria completa e imutável, consulta temporal (estado nas versões 2, 3 e 4 reconstruído sem estrutura extra), reprodução de incidentes e novas projeções a qualquer momento (modelo de 115.005 eventos reconstruído em ≈ 1,6 s). Custos medidos e de projeto: replay linear (100.000 eventos em 243,6 ms, resolvido com snapshot a 0,19 ms), concorrência otimista com conflitos a tratar (1.000 conflitos em 1.000 pares), evolução de esquema por upcasting, consultas cruzadas por projeções com consistência eventual e complexidade geral. Conflito com a LGPD: o log é imutável, então não guardar dados pessoais nos eventos (usar referências e armazenamento apagável) ou cifrá-los por titular e destruir a chave (crypto shredding), planejando isso antes do primeiro evento, mantendo a retenção legal onde obrigatória. Não executado: crypto shredding, EventStoreDB e evolução em larga escala.', rubric: ['Benefícios medidos', 'Custos e mitigações', 'Conflito com a eliminação de dados', 'Honestidade sobre o executado'], explanation: 'Resumo da aula.' },
  { id: 'evt-04-e6', type: 'tf', difficulty: 2, points: 10, prompt: 'Snapshots substituem o log de eventos como fonte da verdade.', answer: false, explanation: 'São só uma otimização; o log continua sendo a verdade e os snapshots podem ser recriados.' }
]
};

const P = 'eda-p';
export const assessment = {
  id: 'eda', title: 'Avaliação final — Event-Driven, CQRS e Event Sourcing', passPct: 70, minutes: 45,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que é um evento de domínio?', options: ['Um pedido de ação a um serviço', 'O registro imutável de um fato relevante que já aconteceu', 'Uma consulta ao banco', 'Um arquivo de log qualquer'], answer: 1, explanation: 'Nomeado no passado.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Com outbox e relay, a entrega é garantidamente no máximo uma vez.', answer: false, explanation: 'É pelo menos uma vez (medido: 2.027 mensagens para 1.815 eventos); a idempotência no consumidor resolve os efeitos.' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições da escrita dupla (2.000 pedidos).', code: 'commit → publicar: 1.781 eventos publicados de 2.000 pedidos salvos\npublicar → commit: 2.000 eventos publicados, 1.792 pedidos salvos', lang: 'text', steps: [{ q: 'Quantos eventos foram perdidos no primeiro caso?', answers: ['219'] }, { q: 'Quantos eventos fantasma no segundo caso?', answers: ['208'] }], explanation: '2000 − 1781 = 219; 2000 − 1792 = 208.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Como o consumidor deve lidar com a entrega pelo menos uma vez?', options: ['Ignorando', 'Sendo idempotente (inbox de ids ou efeitos naturalmente idempotentes)', 'Pedindo ao broker para nunca repetir', 'Desligando o relay'], answer: 1, explanation: 'Medido: 212 efeitos duplicados contra 0 com inbox.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete a regra do event sourcing.', code: 'estado = [[0]](eventos); o log é só de [[1]] e imutável', answers: [['reduzir', 'reduce', 'redução'], ['acréscimo', 'acrescimo', 'append']], explanation: 'O estado é derivado do log.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que impede detectar escritores desatualizados.', code: "function anexar(stream, esperada, eventos) {\n  const v = versaoAtual(stream);\n  for (const e of eventos) inserir(stream, ++v, e);\n  return v;\n}", answer: 3, explanation: 'Não compara a versão atual com a esperada: lance conflito de versão.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado.', pairs: [['Replay de 100.000 eventos', '243,6 ms'], ['Com snapshot a 100 eventos do fim', '0,19 ms'], ['Consulta no modelo de leitura', '0,006 ms'], ['Reconstruir o modelo de 115.005 eventos', '≈ 1,6 s']], explanation: 'Medições das aulas 3 e 4.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual o custo principal do CQRS com modelo de leitura separado?', options: ['Leituras mais lentas', 'Consistência eventual: leituras logo após o comando podem estar desatualizadas', 'Impossibilidade de escalar', 'Perda de eventos'], answer: 1, explanation: 'Medido: 1.000 de 1.000 leituras imediatas desatualizadas.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório usou Kafka e EventStoreDB para os experimentos.', answer: false, explanation: 'Usou node:sqlite em memória; brokers reais ficam para o curso seguinte.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Como conciliar event sourcing e eliminação de dados pessoais?', options: ['Editando eventos', 'Guardar referências em vez de dados pessoais ou cifrar por titular e destruir a chave', 'Ignorando a lei', 'Apagando o log inteiro'], answer: 1, explanation: 'Crypto shredding ou referências apagáveis.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a arquitetura de eventos de um sistema de pedidos (criação, pagamento, estoque, notificação): como publicar eventos sem perda, como consumir sem duplicar efeitos, onde usar CQRS e event sourcing. Cite as medições e o que não foi executado.', model: 'Pedido como agregado que emite PedidoCriado e PedidoPago; os eventos são gravados em outbox na mesma transação do estado (0 inconsistências, contra 219 perdidos e 208 fantasmas na escrita dupla) e um relay os publica no broker com entrega pelo menos uma vez; consumidores (estoque, notificações, faturamento) idempotentes por inbox de ids (0 efeitos duplicados contra 212), com ordem garantida por agregado. Coreografia para fluxos curtos e saga orquestrada para o fluxo longo com compensações idempotentes. CQRS onde a leitura difere da escrita (painel de pedidos), com projetor idempotente que guarda a posição, modelo de leitura de 0,006 ms contra 214 ms por replay e UX preparada para a consistência eventual. Event sourcing apenas onde a história importa (ledger de pagamentos), com concorrência otimista (versão esperada), snapshots (243,6 ms para 0,19 ms), upcasting e plano de LGPD (referências ou crypto shredding). Não executado: broker real, ordenação por partição, orquestrador de saga, EventStoreDB, crypto shredding.', rubric: ['Publicação sem perda (outbox)', 'Consumo idempotente', 'CQRS e event sourcing com critério', 'Medições e honestidade'], explanation: 'Resumo do projeto integrador.' },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Para que serve o upcasting?', options: ['Compactar o log', 'Converter, na leitura, eventos de esquemas antigos para a versão atual sem reescrever o log', 'Acelerar o replay', 'Criar snapshots'], answer: 1, explanation: 'No laboratório, o evento v1 foi lido com moeda BRL sem alterar o armazenado.' }
  ]
};

export const project = {
  id: 'pedidos-por-eventos', name: 'Pedidos por eventos: outbox, consumidores idempotentes, CQRS e event sourcing medidos', lv: 'A', stack: 'Node.js, node:sqlite, node:test', ds: ['eda'],
  desc: 'Implemente um **sistema de pedidos orientado a eventos** (**dados sintéticos, SQLite em memória**): **agregado com eventos de domínio**, **outbox transacional e relay com reentrega**, **consumidores idempotentes com inbox**, **projetor CQRS com posição e reconstrução**, **event store com concorrência otimista, snapshots e upcasting**. **Injete falhas determinísticas, MEÇA** (**eventos perdidos e fantasmas sem outbox, duplicatas com e sem inbox, defasagem do modelo de leitura, replay com e sem snapshot, conflitos**) **e escreva o relatório com ADRs** (**quando usar CQRS e event sourcing**) **e o plano de LGPD**, **declarando o que não foi executado.**',
  rf: ['Agregado com invariantes e eventos de domínio nomeados no passado', 'Experimento de escrita dupla (commit→publicar e publicar→commit) com falhas injetadas e contagem de perdas e fantasmas', 'Outbox transacional e relay com reentrega, medindo as duplicatas', 'Consumidor com inbox, medindo os efeitos duplicados com e sem idempotência', 'Projetor CQRS com posição persistida e reconstrução do zero, medindo a defasagem e o ganho de leitura', 'Event store com versão esperada, snapshots e upcasting, medindo replay, snapshot e conflitos', 'Testes automatizados dos cenários de falha', 'Relatório com ADRs, plano de LGPD para eventos e limites'],
  rnf: ['Falhas por semente fixa (reprodutíveis)', 'Sem dependências externas', 'Dados sintéticos e sem dados pessoais nos eventos', 'Medições com mediana de repetições e declaração de condições'],
  ac: ['Sem outbox há eventos perdidos e fantasmas; com outbox, inconsistência 0', 'Com inbox os efeitos duplicados são 0', 'A reprojeção reconstrói o modelo de leitura corretamente', 'O snapshot mantém o estado e reduz o tempo de carga', 'O relatório declara os limites (sem broker, sem rede, sem ordenação por partição)'],
  ch: ['Substituir o relay por um broker real (curso C8.4) e comparar', 'Implementar crypto shredding por titular nos eventos', 'Adicionar uma segunda projeção em outro armazenamento (busca)', 'Implementar uma saga orquestrada com estado persistente']
};
