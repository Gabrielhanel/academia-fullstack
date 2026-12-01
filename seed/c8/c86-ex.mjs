// C8.6 — Escalabilidade: exercícios, avaliação final e projeto. Medições: Node 26.13.1, Redis 8.12.0 e PostgreSQL 17.12 reais em Docker (um nó, loopback), simulações com semente fixa, processos reais. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;
const P = 'scale-p';
const EXPL = 'Resposta modelo: compare com o modelo e a rubrica.';

export const exsets = {
'scal-01': [
  { id: 'scal-01-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'No método USE, o que significa o S?', options: ['Servidor', 'Saturação (trabalho esperando pelo recurso)', 'Segurança', 'Sessão'], answer: 1, explanation: 'Utilização, Saturação e Erros por recurso.' },
  { id: 'scal-01-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: num processo Node, colocar 256 clientes em vez de 4 aumentou a vazão da requisição de CPU de 5 ms.', answer: false, explanation: 'Ficou em ≈ 197 req/s (1 ÷ 5 ms): só a latência cresceu (p50 de 15 para 873 ms).' },
  { id: 'scal-01-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §capacidadeProcesso(cpuMs)§ = §1000 / cpuMs§; §latenciaEsperada(clientes, vazao)§ = §clientes / vazao§ (segundos; lei de Little); §eficiencia(vazaoN, vazao1, n)§ = §vazaoN / vazao1 / n§ e §amdahl(fracaoSerial, n)§ = ganho máximo §1 / (fracaoSerial + (1 - fracaoSerial) / n)§.', lang: 'javascript', starter: 'function capacidadeProcesso(cpuMs) {\n  // seu código aqui\n}\nfunction latenciaEsperada(clientes, vazao) {\n  // seu código aqui\n}\nfunction eficiencia(vazaoN, vazao1, n) {\n  // seu código aqui\n}\nfunction amdahl(fracaoSerial, n) {\n  // seu código aqui\n}\n', hints: ['Little: W = L / λ.', 'Com fração serial zero, o ganho é n.'], tests: [{ name: 'capacidade e Little', code: R`assert.equal(capacidadeProcesso(5), 200);
assert.ok(Math.abs(latenciaEsperada(64, 197) - 0.3249) < 1e-3);
assert.ok(Math.abs(eficiencia(1395, 194, 8) - 0.8988) < 1e-3);` }, { name: 'Amdahl', code: R`assert.equal(amdahl(0, 8), 8);
assert.ok(Math.abs(amdahl(0.05, 8) - 5.9259) < 1e-3);
assert.ok(Math.abs(amdahl(0.05, 1e9) - 20) < 1e-3);` }], solution: R`function capacidadeProcesso(cpuMs) { return 1000 / cpuMs; }
function latenciaEsperada(clientes, vazao) { return clientes / vazao; }
function eficiencia(vazaoN, vazao1, n) { return vazaoN / vazao1 / n; }
function amdahl(fracaoSerial, n) { return 1 / (fracaoSerial + (1 - fracaoSerial) / n); }`, explanation: 'Medido: 197 req/s, 325 ms esperados com 64 clientes (321 ms medidos) e 90% de eficiência com 8 processos.' },
  { id: 'scal-01-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §instancias(pico, capacidade, folga, reserva)§ = §Math.ceil(pico / (capacidade * folga)) + reserva§ (valores padrão: §folga = 0.7§, §reserva = 1§).', lang: 'javascript', starter: 'function instancias(pico, capacidade, folga = 0.7, reserva = 1) {\n  // seu código aqui\n}\n', hints: ['Divida o pico pela capacidade útil (com folga).', 'Some a reserva N+1 no final.'], tests: [{ name: 'exemplos', code: R`assert.equal(instancias(3000, 200), 22 + 1);
assert.equal(instancias(100, 200), 1 + 1);
assert.equal(instancias(1400, 200, 0.7, 2), 12);` }], solution: R`function instancias(pico, capacidade, folga = 0.7, reserva = 1) { return Math.ceil(pico / (capacidade * folga)) + reserva; }`, explanation: '3.000 ÷ 140 = 21,4 → 22, mais 1 de reserva.' },
  { id: 'scal-01-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado (um processo Node ou cluster).', pairs: [['Requisição de E/S de 20 ms, 256 clientes', '12.131 req/s'], ['Requisição de CPU de 5 ms, qualquer concorrência > 4', '≈ 197 req/s'], ['Cluster com 4 processos (CPU 5 ms)', '3,94x de ganho'], ['Cluster com 8 processos', '90% de eficiência']], explanation: 'Resultados do laboratório.' },
  { id: 'scal-01-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Um serviço Node de CPU pesada fica lento com mais usuários. Como você diagnostica o gargalo e o que escala, em que ordem? Cite as medições.', model: 'Método USE por recurso: CPU a 100% de um núcleo com latência crescente indica saturação da thread única (medido: vazão trava em ≈ 197 req/s e a latência cresce como clientes ÷ vazão). Escalar na ordem de menor custo: menos trabalho por requisição (algoritmo, cache), mover o trabalho pesado para workers ou filas, mais processos com cluster (1,99x, 3,94x e 7,20x com 2, 4 e 8 processos, 90% de eficiência com 8) mantendo o serviço sem estado, depois máquinas maiores ou mais instâncias, com folga de ≈ 70% e N+1. Verificar que o próximo gargalo (banco, pool) aguenta. Medir com p99; o teste tinha o gerador na mesma máquina. Não executado: autoscaling e perfis de CPU.', explanation: EXPL, rubric: ['Usa USE e identifica a saturação da CPU', 'Escala na ordem de menor custo', 'Cita as medições de cluster', 'Considera o próximo gargalo', 'Declara limites do teste'] }
],
'scal-02': [
  { id: 'scal-02-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'No padrão cache-aside, o que a aplicação faz numa falta (miss)?', options: ['Retorna erro', 'Busca na fonte, grava no cache e devolve', 'Espera o TTL expirar', 'Apaga o cache inteiro'], answer: 1, explanation: 'Carregamento sob demanda.' },
  { id: 'scal-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: com TTL e sem invalidação na escrita, 999 de 1.000 leituras imediatas depois de atualizações devolveram dado velho.', answer: true, explanation: 'Só TTL serve o valor antigo até expirar; invalidar ou atualizar na escrita deu 0.' },
  { id: 'scal-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §hitRatioLRU(trilha, capacidade)§: simule um cache LRU (remove o menos recentemente usado ao exceder a capacidade) sobre a lista de chaves §trilha§ e devolva a fração de leituras atendidas pelo cache (hits ÷ total; 0 para trilha vazia). Implemente também §latenciaMedia(hit, tCache, tBanco)§ = §hit * tCache + (1 - hit) * tBanco§.', lang: 'javascript', starter: 'function hitRatioLRU(trilha, capacidade) {\n  // seu código aqui\n}\nfunction latenciaMedia(hit, tCache, tBanco) {\n  // seu código aqui\n}\n', hints: ['Um Map mantém a ordem de inserção: reinsira ao acessar.', 'O menos recente é a primeira chave do Map.'], tests: [{ name: 'LRU', code: R`assert.equal(hitRatioLRU(['a', 'b', 'a', 'c', 'a', 'b'], 2), 2 / 6);
assert.equal(hitRatioLRU(['a', 'a', 'a', 'a'], 1), 0.75);
assert.equal(hitRatioLRU([], 3), 0);` }, { name: 'latência média', code: R`assert.ok(Math.abs(latenciaMedia(0.943, 0.14, 20) - 1.27202) < 1e-4);
assert.equal(latenciaMedia(1, 1, 100), 1);` }], solution: R`function hitRatioLRU(trilha, capacidade) {
  const m = new Map(); let hits = 0;
  for (const k of trilha) {
    if (m.has(k)) { hits++; m.delete(k); m.set(k, 1); }
    else { m.set(k, 1); if (m.size > capacidade) m.delete(m.keys().next().value); }
  }
  return trilha.length ? hits / trilha.length : 0;
}
function latenciaMedia(hit, tCache, tBanco) { return hit * tCache + (1 - hit) * tBanco; }`, explanation: 'Mesma lógica do laboratório (95,1% com 100% das chaves; 45,5% com 5%).' },
  { id: 'scal-02-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarSingleFlight(buscar)§ devolvendo uma função assíncrona §(chave)§ que, se já houver uma busca em andamento para a mesma chave, devolve a promessa dela (sem chamar §buscar§ de novo); ao terminar (com sucesso ou erro) a entrada é removida, de modo que uma nova chamada posterior busca outra vez.', lang: 'javascript', starter: 'function criarSingleFlight(buscar) {\n  // seu código aqui\n}\n', hints: ['Guarde as promessas em um Map por chave.', 'Remova a chave no finally.'], tests: [{ name: 'coalesce', code: R`let chamadas = 0;
const sf = criarSingleFlight(async (k) => { chamadas++; await new Promise((r) => setTimeout(r, 20)); return 'v-' + k; });
const rs = await Promise.all(Array.from({ length: 50 }, () => sf('a')));
assert.equal(chamadas, 1); assert.ok(rs.every((r) => r === 'v-a'));
await sf('a'); assert.equal(chamadas, 2);
await Promise.all([sf('a'), sf('b')]); assert.equal(chamadas, 4);` }, { name: 'erro libera a chave', code: R`let n = 0;
const sf = criarSingleFlight(async () => { n++; throw new Error('x'); });
await assert.rejects(sf('k'), 'x'); await assert.rejects(sf('k'), 'x');
assert.equal(n, 2);` }], solution: R`function criarSingleFlight(buscar) {
  const voo = new Map();
  return (chave) => {
    if (voo.has(chave)) return voo.get(chave);
    const p = Promise.resolve().then(() => buscar(chave)).finally(() => voo.delete(chave));
    voo.set(chave, p); return p;
  };
}`, explanation: 'Medido: 200 requisições simultâneas → 1 chamada ao banco com coalescência.' },
  { id: 'scal-02-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a estratégia ao resultado medido.', pairs: [['Cache-aside ingênuo, 200 requisições simultâneas', '200 chamadas ao banco'], ['Single-flight', '1 chamada ao banco'], ['Só TTL em uma chave atualizada 1.000 vezes', '999 leituras velhas'], ['Revalidação com ETag', '304 sem corpo']], explanation: 'Resultados da aula.' },
  { id: 'scal-02-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Projete o cache de um catálogo de produtos lido 100 vezes mais do que escrito: onde cachear, TTL ou invalidação, debandada e o que medir. Cite os números.', model: 'Cache-aside no Redis (e HTTP/CDN para imagens e páginas, com ETag) na frente do banco; dimensionar pelo conjunto quente (distribuição Zipf: 5% das chaves deram 45,5% de hit ratio e 30% deram 76,1%); TTL moderado com jitter como rede de segurança e invalidação na escrita depois do commit (só TTL deixou 999 de 1.000 leituras velhas; invalidar deixou 0); proteção contra debandada com single-flight ou trava distribuída (1 chamada em vez de 200) e refresh antecipado; chaves com versão, sem dados personalizados compartilhados. Medir hit ratio, latência por camada, chamadas ao banco e o comportamento com cache frio (o banco deve aguentar). Medido: de 2.484 para 37.491 req/s com 94,3% das chamadas evitadas. CDN e stale-while-revalidate não foram executados.', explanation: EXPL, rubric: ['Cache-aside e conjunto quente', 'TTL com jitter e invalidação', 'Proteção contra debandada', 'Métricas e cache frio', 'Cita as medições'] }
],
'scal-03': [
  { id: 'scal-03-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Por que usar um pool de conexões?', options: ['Para criptografar as consultas', 'Para reaproveitar conexões caras de abrir e limitar a carga no banco', 'Para evitar índices', 'Para replicar dados'], answer: 1, explanation: 'Medido: 139 contra 6.596 consultas/s.' },
  { id: 'scal-03-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: para consultas de CPU, aumentar o pool de 16 para 64 conexões aumentou muito a vazão.', answer: false, explanation: 'A vazão ficou em ≈ 81 a 86 consultas/s e o p99 piorou (941 → 1.640 ms).' },
  { id: 'scal-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §conexoesEmUso(consultasPorSeg, tempoMs)§ (lei de Little, em conexões, sem arredondar), §vazaoPool(pool, consultaMs, clientes)§ = consultas/s de consultas de espera: §Math.min(pool, clientes) * 1000 / consultaMs§, e §poolPorInstancia(maxBanco, reserva, instancias)§ = §Math.floor((maxBanco - reserva) / instancias)§.', lang: 'javascript', starter: 'function conexoesEmUso(consultasPorSeg, tempoMs) {\n  // seu código aqui\n}\nfunction vazaoPool(pool, consultaMs, clientes) {\n  // seu código aqui\n}\nfunction poolPorInstancia(maxBanco, reserva, instancias) {\n  // seu código aqui\n}\n', hints: ['Little: L = λ × W, com W em segundos.', 'O número de consultas em paralelo é o menor entre pool e clientes.'], tests: [{ name: 'Little e vazão', code: R`assert.equal(conexoesEmUso(500, 20), 10);
assert.equal(vazaoPool(1, 10, 100), 100);
assert.equal(vazaoPool(50, 10, 100), 5000);
assert.equal(vazaoPool(200, 10, 100), 10000);` }, { name: 'divisão do limite', code: R`assert.equal(poolPorInstancia(100, 10, 20), 4);
assert.equal(poolPorInstancia(100, 10, 3), 30);
assert.equal(poolPorInstancia(100, 10, 200), 0);` }], solution: R`function conexoesEmUso(consultasPorSeg, tempoMs) { return consultasPorSeg * tempoMs / 1000; }
function vazaoPool(pool, consultaMs, clientes) { return Math.min(pool, clientes) * 1000 / consultaMs; }
function poolPorInstancia(maxBanco, reserva, instancias) { return Math.floor((maxBanco - reserva) / instancias); }`, explanation: 'Medido: pool de 100 → 9.198 consultas/s (modelo: 10.000); 20 instâncias com max_connections 100 deixam só 4 por instância.' },
  { id: 'scal-03-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarPool(tamanho)§ devolvendo §{ adquirir(), liberar(c), emUso() }§. §adquirir()§ devolve uma promessa de uma conexão (objeto §{ id }§ com ids 1..tamanho); se todas estiverem em uso, a promessa fica pendente até alguém liberar, atendendo a fila na ordem de chegada. §liberar(c)§ devolve a conexão (ou a entrega ao primeiro da fila). §emUso()§ devolve quantas estão emprestadas.', lang: 'javascript', starter: 'function criarPool(tamanho) {\n  // seu código aqui\n}\n', hints: ['Mantenha uma lista de livres e uma fila de esperas.', 'Ao liberar, se houver espera, resolva a primeira com a mesma conexão.'], tests: [{ name: 'empresta e enfileira', code: R`const p = criarPool(2);
const a = await p.adquirir(), b = await p.adquirir();
assert.equal(p.emUso(), 2);
let c = null; const espera = p.adquirir().then((x) => { c = x; });
await new Promise((r) => setTimeout(r, 10)); assert.equal(c, null);
p.liberar(a); await espera; assert.equal(c.id, a.id); assert.equal(p.emUso(), 2);
p.liberar(b); p.liberar(c); assert.equal(p.emUso(), 0);` }, { name: 'ordem da fila', code: R`const p = criarPool(1); const x = await p.adquirir(); const ordem = [];
const w1 = p.adquirir().then((c) => { ordem.push(1); p.liberar(c); }), w2 = p.adquirir().then((c) => { ordem.push(2); p.liberar(c); });
p.liberar(x); await Promise.all([w1, w2]);
assert.equal(JSON.stringify(ordem), '[1,2]');` }], solution: R`function criarPool(tamanho) {
  const livres = Array.from({ length: tamanho }, (_, i) => ({ id: i + 1 })); const fila = []; let emUso = 0;
  return {
    adquirir() { if (livres.length) { emUso++; return Promise.resolve(livres.shift()); } return new Promise((res) => fila.push(res)); },
    liberar(c) { if (fila.length) fila.shift()(c); else { livres.push(c); emUso--; } },
    emUso: () => emUso
  };
}`, explanation: 'A fila de espera pelo pool é o que aparece como latência quando o pool é pequeno.' },
  { id: 'scal-03-e5', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que vaza a conexão se a consulta lançar uma exceção.', code: "async function saldo(id) {\n  const c = await pool.connect();\n  const r = await c.query('select saldo from contas where id = $1', [id]);\n  c.release();\n  return r.rows[0];\n}", answer: 4, explanation: 'O release está depois da consulta e fora de um finally: uma exceção deixa a conexão emprestada para sempre e esgota o pool.' },
  { id: 'scal-03-e6', type: 'open', difficulty: 3, points: 10, prompt: 'A equipe vai escalar a API de 4 para 40 instâncias, cada uma com pool de 20, sobre um PostgreSQL com max_connections 200. O que acontece e como corrigir? Cite as medições.', model: 'Passará de 80 para 800 conexões possíveis, acima do limite de 200: o banco recusará conexões (medido: sorry, too many clients already, 100 aceitas e 30 recusadas com limite 100, e até uma conexão extra recusada), e sob carga de CPU as conexões em excesso só pioram a cauda (p99 de 941 para 1.640 ms de 16 para 64 conexões; o platô foi com 8 a 16, perto dos 8 núcleos). Correção: pool por instância calculado como (max_connections − reserva) ÷ instâncias (por exemplo (200 − 10) ÷ 40 = 4), medir a necessidade com Little (consultas/s × tempo), pooler externo (PgBouncer em modo de transação) para multiplexar, réplicas de leitura, tempo limite de espera e falha rápida, transações curtas. Não executado: PgBouncer e réplicas.', explanation: EXPL, rubric: ['Calcula o total de conexões e o limite', 'Cita o erro e o platô de CPU medidos', 'Pool por instância e Little', 'Pooler externo e réplicas', 'Declara limites'] }
],
'scal-04': [
  { id: 'scal-04-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual código HTTP indica excesso de requisições?', options: ['401', '404', '429', '503 apenas'], answer: 2, explanation: '429 Too Many Requests, com Retry-After.' },
  { id: 'scal-04-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: um limitador distribuído que lê o contador, compara e grava admitiu cerca de 100 de 600 requisições simultâneas com limite de 100.', answer: false, explanation: 'Admitiu as 600: todas leram 0 antes de qualquer gravação; INCR atômico e Lua admitiram 100.' },
  { id: 'scal-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarTokenBucket(taxaPorSeg, capacidade, agora)§ devolvendo uma função §admite()§ sem argumentos: §agora()§ devolve o tempo em ms; o balde começa cheio; a cada chamada repõe §((t - ultimo) / 1000) * taxaPorSeg§ fichas (até a capacidade) e consome uma se houver pelo menos 1 (devolvendo §true§), senão §false§.', lang: 'javascript', starter: 'function criarTokenBucket(taxaPorSeg, capacidade, agora) {\n  // seu código aqui\n}\n', hints: ['Guarde as fichas e o instante da última reposição.', 'Math.min com a capacidade ao repor.'], tests: [{ name: 'rajada e reposição', code: R`let t = 0; const adm = criarTokenBucket(10, 5, () => t);
const r = Array.from({ length: 7 }, () => adm());
assert.equal(JSON.stringify(r), '[true,true,true,true,true,false,false]');
t = 100; assert.equal(adm(), true); assert.equal(adm(), false);
t = 10000; const r2 = Array.from({ length: 6 }, () => adm());
assert.equal(JSON.stringify(r2), '[true,true,true,true,true,false]');` }, { name: 'cenário da aula', code: R`let t = 0; const adm = criarTokenBucket(100, 20, () => t); let ok = 0;
for (let i = 0; i < 100; i++) { t = 900 + i; if (adm()) ok++; }
for (let i = 0; i < 100; i++) { t = 1000 + i; if (adm()) ok++; }
assert.equal(ok, 39);` }], solution: R`function criarTokenBucket(taxaPorSeg, capacidade, agora) {
  let fichas = capacidade, ultimo = agora();
  return () => {
    const t = agora(); fichas = Math.min(capacidade, fichas + ((t - ultimo) / 1000) * taxaPorSeg); ultimo = t;
    if (fichas >= 1) { fichas -= 1; return true; }
    return false;
  };
}`, explanation: 'No laboratório, balde de 20 e taxa de 100/s admitiu 39 das 200 na virada da janela.' },
  { id: 'scal-04-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §janelaFixa(limite, janelaMs)§ devolvendo §admite(t)§ (conta por §Math.floor(t / janelaMs)§) e §janelaDeslizante(limite, janelaMs)§ devolvendo §admite(t)§ (admite se houver menos de §limite§ instantes admitidos em §(t - janelaMs, t]§). Tempos crescentes. Só as requisições admitidas entram no log da janela deslizante; na janela fixa, conte todas as tentativas da janela e admita se a contagem for ≤ limite.', lang: 'javascript', starter: 'function janelaFixa(limite, janelaMs) {\n  // seu código aqui\n}\nfunction janelaDeslizante(limite, janelaMs) {\n  // seu código aqui\n}\n', hints: ['Na fixa: Map de janela → contagem.', 'Na deslizante: descarte do início os instantes ≤ t - janelaMs.'], tests: [{ name: 'virada da janela', code: R`const f = janelaFixa(100, 1000), d = janelaDeslizante(100, 1000); let a = 0, b = 0;
for (const t of [...Array.from({ length: 100 }, (_, i) => 900 + i), ...Array.from({ length: 100 }, (_, i) => 1000 + i)]) { if (f(t)) a++; if (d(t)) b++; }
assert.equal(a, 200); assert.equal(b, 100);` }, { name: 'bordas', code: R`const d = janelaDeslizante(2, 1000);
assert.equal(d(0), true); assert.equal(d(500), true); assert.equal(d(999), false); assert.equal(d(1000), true);
const f = janelaFixa(1, 1000); assert.equal(f(0), true); assert.equal(f(1), false); assert.equal(f(1000), true);` }], solution: R`function janelaFixa(limite, janelaMs) {
  const c = new Map();
  return (t) => { const j = Math.floor(t / janelaMs); c.set(j, (c.get(j) || 0) + 1); return c.get(j) <= limite; };
}
function janelaDeslizante(limite, janelaMs) {
  const log = [];
  return (t) => { while (log.length && log[0] <= t - janelaMs) log.shift(); if (log.length < limite) { log.push(t); return true; } return false; };
}`, explanation: 'Medido: 200 contra 100 admitidas na virada da janela.' },
  { id: 'scal-04-e5', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que torna o limitador distribuído incorreto sob concorrência.', code: "async function admite(redis, chave, limite) {\n  const n = Number(await redis.get(chave)) || 0;\n  if (n >= limite) return false;\n  await redis.set(chave, n + 1);\n  return true;\n}", answer: 2, explanation: 'Ler e depois gravar abre uma janela de corrida: use INCR ou um script Lua (medido: 600 admitidas com limite 100).' },
  { id: 'scal-04-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Projete o rate limiting de uma API pública multi-instância: algoritmo, armazenamento, chave, resposta, falha do Redis e proteção do restante. Cite as medições.', model: 'Token bucket por chave de API (taxa sustentada e capacidade de rajada, custo ponderado por rota cara), com camadas global, por cliente e por rota; limite distribuído no Redis de forma atômica (script Lua com reposição de fichas ou INCR com expiração; ler-comparar-gravar admitiu 600 de 100 na corrida; INCR e Lua admitiram 100), usando o relógio do Redis; a janela fixa evitada onde o limite é rígido (admitiu 200 em 200 ms na virada, contra 100 da deslizante e 119 ou 39 do token bucket). Resposta 429 com Retry-After e RateLimit-*, clientes com backoff e jitter. Política para a falha do Redis (fail-open com limite local de contingência para proteção; fail-closed para cobrança). Limitar na borda (gateway/CDN), não limitar health checks, combinar com load shedding por prioridade e quotas de negócio. Não executado: token bucket completo em Lua, falha do Redis, gateways.', explanation: EXPL, rubric: ['Escolhe o algoritmo e justifica', 'Atomicidade no Redis', 'Resposta 429 e Retry-After', 'Política de falha do limitador', 'Cita as medições'] }
],
'scal-05': [
  { id: 'scal-05-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual algoritmo se adapta sozinho a servidores de velocidades diferentes, sem pesos configurados?', options: ['Rodízio simples', 'Aleatório', 'Menos conexões', 'Hash do IP fixo'], answer: 2, explanation: 'Enxerga a carga atual de cada servidor.' },
  { id: 'scal-05-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: o hash módulo moveu cerca de 9% das chaves ao passar de 10 para 11 nós, como o hash consistente.', answer: false, explanation: 'O módulo moveu 90,8%; o anel com 100 pontos virtuais moveu 8,9%.' },
  { id: 'scal-05-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Dada §h32(s)§ (já implementada), implemente §criarAnel(nos, virtuais)§ devolvendo uma função §(chave)§ → nó: coloque §virtuais§ pontos por nó em §[h32(no + \'#\' + j), no]§, ordene por posição e devolva o nó do primeiro ponto com posição ≥ §h32(chave)§ (volte ao início se não houver). Implemente também §fracaoMovida(a, b, chaves)§ = fração das chaves cujo nó difere entre as funções §a§ e §b§.', lang: 'javascript', starter: 'function h32(s) { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return h >>> 0; }\nfunction criarAnel(nos, virtuais) {\n  // seu código aqui\n}\nfunction fracaoMovida(a, b, chaves) {\n  // seu código aqui\n}\n', hints: ['Busca binária nos pontos ordenados.', 'Compare a(k) e b(k) para cada chave.'], tests: [{ name: 'estabilidade', code: R`const chaves = Array.from({ length: 20000 }, (_, i) => 'k' + i);
const a = criarAnel(['n0', 'n1', 'n2', 'n3'], 100), b = criarAnel(['n0', 'n1', 'n2', 'n3', 'n4'], 100);
assert.equal(a('k5'), a('k5'));
const m = fracaoMovida(a, b, chaves);
assert.ok(m > 0.12 && m < 0.30, 'moveu ' + m);
const mod = (n) => (k) => h32(k) % n;
assert.ok(fracaoMovida(mod(4), mod(5), chaves) > 0.7);` }, { name: 'só o nó novo recebe chaves', code: R`const chaves = Array.from({ length: 5000 }, (_, i) => 'x' + i);
const a = criarAnel(['a', 'b', 'c'], 50), b = criarAnel(['a', 'b', 'c', 'd'], 50);
for (const k of chaves) { if (a(k) !== b(k)) assert.equal(b(k), 'd'); }` }], solution: R`function h32(s) { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return h >>> 0; }
function criarAnel(nos, virtuais) {
  const pts = [];
  for (const no of nos) for (let j = 0; j < virtuais; j++) pts.push([h32(no + '#' + j), no]);
  pts.sort((x, y) => x[0] - y[0]);
  return (chave) => { const h = h32(chave); let lo = 0, hi = pts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pts[m][0] < h) lo = m + 1; else hi = m; } return pts[lo % pts.length][1]; };
}
function fracaoMovida(a, b, chaves) { return chaves.filter((k) => a(k) !== b(k)).length / chaves.length; }`, explanation: 'Quando um nó entra, só ele recebe chaves; o módulo remapeia a maioria.' },
  { id: 'scal-05-e4', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §menosConexoes(servidores)§ (devolve o índice do servidor com menor §emVoo§; empate: o de menor índice) e §duasEscolhas(servidores, rnd)§ (sorteia dois índices distintos com §Math.floor(rnd() * n)§, repetindo o segundo sorteio enquanto igual ao primeiro, e devolve o índice do de menor §emVoo§; empate: o primeiro sorteado).', lang: 'javascript', starter: 'function menosConexoes(servidores) {\n  // seu código aqui\n}\nfunction duasEscolhas(servidores, rnd) {\n  // seu código aqui\n}\n', hints: ['Percorra a lista guardando o menor.', 'rnd é uma função que devolve números em [0, 1).'], tests: [{ name: 'menos conexões', code: R`assert.equal(menosConexoes([{ emVoo: 3 }, { emVoo: 1 }, { emVoo: 1 }]), 1);
assert.equal(menosConexoes([{ emVoo: 0 }]), 0);` }, { name: 'duas escolhas', code: R`const s = [{ emVoo: 5 }, { emVoo: 1 }, { emVoo: 9 }];
const seq = [0.0, 0.0, 0.5]; let i = 0; const rnd = () => seq[i++];
assert.equal(duasEscolhas(s, rnd), 1);
const seq2 = [0.9, 0.0]; let j = 0; assert.equal(duasEscolhas(s, () => seq2[j++]), 0);` }], solution: R`function menosConexoes(servidores) { let m = 0; for (let i = 1; i < servidores.length; i++) if (servidores[i].emVoo < servidores[m].emVoo) m = i; return m; }
function duasEscolhas(servidores, rnd) {
  const n = servidores.length; const a = Math.floor(rnd() * n); let b = a;
  while (b === a) b = Math.floor(rnd() * n);
  return servidores[a].emVoo <= servidores[b].emVoo ? a : b;
}`, explanation: 'Medido: menos conexões teve p99 de 70 ms contra ≈ 96 s do rodízio simples a 200 req/s.' },
  { id: 'scal-05-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a configuração do anel (10 → 11 nós, 100.000 chaves) ao resultado.', pairs: [['Módulo', '90,8% das chaves movidas'], ['Anel com 1 ponto por nó', 'maior nó com 3,74x a média'], ['Anel com 100 pontos por nó', '8,9% movidas e maior nó com 1,09x'], ['Ideal teórico', '9,1% (1/11)']], explanation: 'Resultados da aula.' },
  { id: 'scal-05-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Um cache distribuído com 10 nós vai crescer para 11. Compare módulo e hash consistente, o efeito no banco e os cuidados (nós virtuais, drenagem, saúde). Cite as medições.', model: 'Com hash % n, passar de 10 para 11 nós move 90,8% das chaves: quase todo o cache fica frio e o banco recebe uma debandada (200 chamadas contra 1 numa chave quente sem proteção). Com o anel de hash consistente, só ≈ 1/11 muda de nó (8,9% com 100 pontos virtuais contra 9,1% ideal). Poucos pontos desequilibram (1 ponto: maior nó com 3,74x a média; 100 pontos: 1,09x). Cuidados: nós virtuais, replicação nos nós seguintes, aquecimento gradual (slow start), proteção contra debandada, saúde e ejeção de nós, e balanceamento por requisição. Alternativa: slots fixos (Redis Cluster). Medido em simulação; clusters reais não foram executados.', explanation: EXPL, rubric: ['Compara o movimento de chaves (90,8% x 8,9%)', 'Explica nós virtuais e equilíbrio', 'Efeito no banco e proteção', 'Saúde, drenagem e slow start', 'Declara que é simulação'] }
],
'scal-06': [
  { id: 'scal-06-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que as réplicas de leitura escalam?', options: ['Escritas', 'Leituras', 'Ambas igualmente', 'O tamanho dos dados por nó'], answer: 1, explanation: 'Escritas continuam no primário.' },
  { id: 'scal-06-e2', type: 'tf', difficulty: 2, points: 10, prompt: 'Uma chave de partição que concentra o volume em poucas partições cria um hot shard e limita a escala.', answer: true, explanation: 'Hot keys anulam o ganho do particionamento.' },
  { id: 'scal-06-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarRoteador(primario, replica, janelaMs, agora)§ devolvendo §{ escrever(sessao, ...a), ler(sessao, ...a) }§: §escrever§ chama §primario(...a)§ e registra §sessao.escreveuEm = agora()§; §ler§ chama §primario§ se §sessao.escreveuEm§ existir e §agora() - sessao.escreveuEm < janelaMs§ (read-your-writes), senão §replica§. Ambos devolvem o resultado da função chamada.', lang: 'javascript', starter: 'function criarRoteador(primario, replica, janelaMs, agora) {\n  // seu código aqui\n}\n', hints: ['A sessão é um objeto compartilhado entre as chamadas.', 'Sem escrita anterior, a leitura vai à réplica.'], tests: [{ name: 'read-your-writes', code: R`let t = 0; const chamadas = [];
const r = criarRoteador((...a) => { chamadas.push('p'); return 'P'; }, (...a) => { chamadas.push('r'); return 'R'; }, 2000, () => t);
const s = {};
assert.equal(r.ler(s), 'R');
r.escrever(s, 1);
t = 500; assert.equal(r.ler(s), 'P');
t = 2500; assert.equal(r.ler(s), 'R');
assert.equal(chamadas.join(''), 'rppr');
const a = {}, b = {}; r.escrever(a);
assert.equal(r.ler(a), 'P'); assert.equal(r.ler(b), 'R');` }], solution: R`function criarRoteador(primario, replica, janelaMs, agora) {
  return {
    escrever(sessao, ...a) { const r = primario(...a); sessao.escreveuEm = agora(); return r; },
    ler(sessao, ...a) { return sessao.escreveuEm !== undefined && agora() - sessao.escreveuEm < janelaMs ? primario(...a) : replica(...a); }
  };
}`, explanation: 'Trata o atraso de replicação lendo do primário logo depois de escrever.' },
  { id: 'scal-06-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarMapa(particoes, nos)§ (partição lógica → nó, distribuída em rodízio: partição §p§ vai ao nó §p % nos.length§) e §adicionarNo(mapa, novo, quantas)§ que move para o nó §novo§ exatamente §quantas§ partições, tirando sempre as de maior número de partições do nó que hoje tem mais partições (empate: o de menor nome) e, dentro dele, a de maior id. Devolva a lista de partições movidas (em ordem de movimento). O mapa é um §Map§.', lang: 'javascript', starter: 'function criarMapa(particoes, nos) {\n  // seu código aqui\n}\nfunction adicionarNo(mapa, novo, quantas) {\n  // seu código aqui\n}\n', hints: ['Conte as partições por nó a cada passo.', 'Compare por contagem e depois por nome.'], tests: [{ name: 'mapa inicial', code: R`const m = criarMapa(8, ['a', 'b']);
assert.equal(m.get(0), 'a'); assert.equal(m.get(1), 'b'); assert.equal(m.get(7), 'b'); assert.equal(m.size, 8);` }, { name: 'rebalanceamento', code: R`const m = criarMapa(8, ['a', 'b']);
const mov = adicionarNo(m, 'c', 3);
assert.equal(JSON.stringify(mov), '[6,7,4]');
const cont = {}; for (const n of m.values()) cont[n] = (cont[n] || 0) + 1;
assert.equal(JSON.stringify(cont), '{"a":2,"b":3,"c":3}');
assert.equal(m.size, 8);` }], solution: R`function criarMapa(particoes, nos) { const m = new Map(); for (let p = 0; p < particoes; p++) m.set(p, nos[p % nos.length]); return m; }
function adicionarNo(mapa, novo, quantas) {
  const movidas = [];
  for (let i = 0; i < quantas; i++) {
    const cont = new Map(); for (const n of mapa.values()) if (n !== novo) cont.set(n, (cont.get(n) || 0) + 1);
    let alvo = null; for (const [n, c] of cont) if (alvo === null || c > cont.get(alvo) || (c === cont.get(alvo) && n < alvo)) alvo = n;
    let p = -1; for (const [id, n] of mapa) if (n === alvo && id > p) p = id;
    mapa.set(p, novo); movidas.push(p);
  }
  return movidas;
}`, explanation: 'Rebalancear move partições inteiras, não remapeia chaves.' },
  { id: 'scal-06-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o problema à solução típica.', pairs: [['Leituras sobrecarregam o primário', 'Réplicas de leitura'], ['Escritas e volume excedem um nó', 'Particionamento por chave'], ['Ler logo depois de escrever devolve dado antigo', 'Read-your-writes (ler do primário)'], ['Consulta lenta de 25 ms de CPU', 'Otimizar a consulta antes de escalar']], explanation: 'A ordem pragmática da aula.' },
  { id: 'scal-06-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Um sistema com um PostgreSQL único chega a 70% de CPU. Descreva a sequência de decisões para escalar, até o particionamento, e como escolher a chave. Cite as medições.', model: 'Primeiro entender o gargalo (USE) e otimizar consultas, índices e pool (uma consulta de 25 ms de CPU limitou o banco de 8 núcleos a ≈ 85 consultas/s: o problema era a consulta), depois cache (94,3% das chamadas evitadas), escala vertical, réplicas de leitura com read-your-writes para o atraso de replicação, filas e escrita assíncrona, e só então particionamento, que é caro de reverter. Chave de partição: a que está na maioria das consultas e distribui o volume (tenant, usuário, pedido), sem hot keys; hash com muitas partições lógicas (1.024) mapeadas a poucos nós, para rebalancear movendo partições (o módulo simples move 90,8% das chaves, o hash consistente ≈ 9%); atenção a consultas e transações entre partições (scatter-gather, sagas). A camada de aplicação sem estado escala quase linearmente (7,2x com 8 processos). Não executado: réplicas, sharding e failover.', explanation: EXPL, rubric: ['Ordem pragmática de alavancas', 'Réplicas e atraso de replicação', 'Escolha da chave e hot keys', 'Partições lógicas e rebalanceamento', 'Cita as medições e os limites'] }
],
'scal-07': [
  { id: 'scal-07-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual verificação, ao falhar, retira a instância da rotação SEM reiniciá-la?', options: ['Liveness', 'Readiness', 'Startup', 'Nenhuma'], answer: 1, explanation: 'Readiness controla o recebimento de tráfego; liveness reinicia.' },
  { id: 'scal-07-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: com verificação de saúde ativa (200 ms, 2 falhas) e retry, o servidor morto foi ejetado cerca de 210 ms depois da queda e nenhum erro chegou aos clientes.', answer: true, explanation: 'Resultado do laboratório: ejetado a 2.210 ms (queda a 2.000 ms) e 0 erros.' },
  { id: 'scal-07-e3', type: 'code', difficulty: 2, points: 20, prompt: 'Implemente §serie(...d)§ (produto das disponibilidades), §paralelo(...d)§ (§1 - produto de (1 - d)§) e §minutosPorAno(d)§ = §(1 - d) * 365 * 24 * 60§.', lang: 'javascript', starter: 'function serie(...d) {\n  // seu código aqui\n}\nfunction paralelo(...d) {\n  // seu código aqui\n}\nfunction minutosPorAno(d) {\n  // seu código aqui\n}\n', hints: ['Reduce com valor inicial 1.', 'Redundância multiplica as indisponibilidades.'], tests: [{ name: 'série e paralelo', code: R`assert.ok(Math.abs(serie(0.999, 0.999, 0.999) - 0.997003) < 1e-6);
assert.ok(Math.abs(paralelo(0.99, 0.99) - 0.9999) < 1e-9);
assert.equal(serie(), 1);` }, { name: 'minutos por ano', code: R`assert.ok(Math.abs(minutosPorAno(0.999) - 525.6) < 1e-6);
assert.ok(Math.abs(minutosPorAno(0.9999) - 52.56) < 1e-6);` }], solution: R`function serie(...d) { return d.reduce((a, b) => a * b, 1); }
function paralelo(...d) { return 1 - d.reduce((a, b) => a * (1 - b), 1); }
function minutosPorAno(d) { return (1 - d) * 365 * 24 * 60; }`, explanation: 'Três serviços de 99,9% em cadeia dão 99,7%; dois de 99% em paralelo, 99,99%, se as falhas forem independentes.' },
  { id: 'scal-07-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §criarSaude(n, limiteFalhas)§ devolvendo §{ resultado(i, ok), saudavel(i) }§ para §n§ servidores: §resultado(i, ok)§ registra uma verificação; §ok§ falso incrementa as falhas consecutivas do servidor §i§ e, ao atingir §limiteFalhas§, ele fica não saudável; §ok§ verdadeiro zera as falhas e o torna saudável. §saudavel(i)§ devolve o estado. Implemente também §escolher(saude, n, proximo)§ que, a partir de §proximo§ (índice), devolve o primeiro índice saudável percorrendo em círculo, ou §-1§ se nenhum.', lang: 'javascript', starter: 'function criarSaude(n, limiteFalhas) {\n  // seu código aqui\n}\nfunction escolher(saude, n, proximo) {\n  // seu código aqui\n}\n', hints: ['Guarde falhas e saudável por índice.', 'Percorra n posições a partir de proximo.'], tests: [{ name: 'ejeta e recupera', code: R`const s = criarSaude(3, 2);
s.resultado(1, false); assert.equal(s.saudavel(1), true);
s.resultado(1, false); assert.equal(s.saudavel(1), false);
s.resultado(1, true); assert.equal(s.saudavel(1), true);
s.resultado(1, false); s.resultado(1, true); s.resultado(1, false); assert.equal(s.saudavel(1), true);` }, { name: 'escolha', code: R`const s = criarSaude(3, 1); s.resultado(1, false);
assert.equal(escolher(s, 3, 1), 2); assert.equal(escolher(s, 3, 2), 2); assert.equal(escolher(s, 3, 0), 0);
s.resultado(0, false); s.resultado(2, false); assert.equal(escolher(s, 3, 0), -1);` }], solution: R`function criarSaude(n, limiteFalhas) {
  const falhas = Array(n).fill(0), ok = Array(n).fill(true);
  return {
    resultado(i, bom) { if (bom) { falhas[i] = 0; ok[i] = true; } else if (++falhas[i] >= limiteFalhas) ok[i] = false; },
    saudavel: (i) => ok[i]
  };
}
function escolher(saude, n, proximo) { for (let k = 0; k < n; k++) { const i = (proximo + k) % n; if (saude.saudavel(i)) return i; } return -1; }`, explanation: 'Mesma lógica da verificação de saúde ativa do laboratório (2 falhas ejetam).' },
  { id: 'scal-07-e5', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a configuração ao resultado medido (servidor morto por 2 s sob 200 req/s).', pairs: [['Sem verificação e sem retry', '148 erros em 1.158 (12,8%)'], ['Retry em outro servidor', '0 erros, mas gasta tentativas no nó morto'], ['Verificação de saúde ativa + retry', '0 erros e nó ejetado em 210 ms'], ['Servidor morto recebia 1/3 do tráfego', '≈ 65 erros por segundo na configuração A']], explanation: 'Resultados do laboratório.' },
  { id: 'scal-07-e6', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a alta disponibilidade de uma API (3 instâncias, banco primário com réplica): verificações de saúde, retry, failover, capacidade, deploys e testes. Cite as medições.', model: 'Instâncias em pelo menos 2 zonas com capacidade N+1 (static stability); balanceador redundante com verificação de saúde ativa e passiva (200 ms e 2 falhas ejetaram o nó morto em 210 ms), liveness simples sem dependências externas e readiness que retira da rotação (sem derrubar todas as instâncias por uma dependência compartilhada); retry limitado e idempotente (0 erros contra 12,8% sem proteção, mas com tentativas desperdiçadas); desligamento gracioso e drenagem nos deploys. Banco: primário e réplica com failover automatizado e consenso para evitar split-brain, RPO e RTO definidos (replicação assíncrona pode perder transações). Eliminar SPOFs, calcular disponibilidade em série e paralelo (3 serviços de 99,9% em série dão 99,7%), testar falhas e zonas regularmente, runbooks. Não executado: Kubernetes, failover de banco e zonas.', explanation: EXPL, rubric: ['Health checks, retry e idempotência', 'Redundância independente e capacidade N+1', 'Failover de dados, RPO/RTO e split-brain', 'Drenagem e testes de falha', 'Cita as medições e os limites'] }
]
};

export const assessment = {
  id: 'scale', title: 'Avaliação final — Escalabilidade', passPct: 70, minutes: 45,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que acontece com a vazão de um processo Node saturado de CPU quando se adicionam mais clientes?', options: ['Aumenta linearmente', 'Fica no teto (≈ 1 ÷ tempo de CPU) e a latência cresce', 'Diminui a zero', 'Dobra'], answer: 1, explanation: 'Medido: ≈ 197 req/s e latência crescente.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'O hash módulo e o hash consistente movem aproximadamente a mesma fração de chaves ao adicionar um nó.', answer: false, explanation: '90,8% contra 8,9% (de 10 para 11 nós).' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Medições de cache (20.000 leituras).', code: 'sem cache: 2.484 req/s, 20.000 chamadas ao banco\ncache-aside: 37.491 req/s, 1.136 chamadas ao banco', lang: 'text', steps: [{ q: 'Quantas chamadas ao banco foram evitadas?', answers: ['18864', '18.864'] }, { q: 'Aproximadamente quantas vezes a vazão aumentou (inteiro)?', answers: ['15'] }], explanation: '20.000 − 1.136 = 18.864; 37.491 ÷ 2.484 ≈ 15,1.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que escalar a aplicação de 4 para 40 instâncias pode derrubar o banco?', options: ['Porque o banco fica ocioso', 'Porque instâncias × tamanho do pool pode exceder o max_connections', 'Porque o cache enche', 'Porque o balanceador falha'], answer: 1, explanation: 'Medido: com limite 100, 30 de 130 conexões foram recusadas.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete.', code: 'Um limitador distribuído deve usar uma operação [[0]], como INCR ou um script [[1]], para evitar a corrida', answers: [['atômica', 'atomica'], ['Lua', 'lua']], explanation: 'GET+SET admitiu 600 de um limite de 100.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que produz a debandada de cache.', code: "async function ler(chave) {\n  const v = await redis.get(chave);\n  if (v !== null) return v;\n  const n = await banco.ler(chave);\n  await redis.set(chave, n, { EX: 60 });\n  return n;\n}", answer: 4, explanation: 'Todas as requisições simultâneas que veem a falta vão ao banco ao mesmo tempo; falta coalescência ou trava (200 chamadas contra 1).' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao resultado.', pairs: [['Pool de 1 conexão x 100 (consulta de espera de 10 ms)', '96 x 9.198 consultas/s'], ['Janela fixa na virada da janela', '200 admitidas de 200'], ['Servidor morto sem proteção', '12,8% de erros'], ['Cluster com 8 processos', '7,2x de ganho']], explanation: 'Medições das aulas 1, 3, 4 e 7.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual algoritmo de balanceamento foi melhor com servidores de 5, 10 e 20 ms, sem pesos configurados?', options: ['Rodízio simples', 'Aleatório', 'Menos conexões', 'Todos iguais'], answer: 2, explanation: 'Média de 11,2 ms e p99 de 70 ms a 200 req/s; rodízio simples e aleatório deixaram a fila do mais lento crescer sem limite.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório mediu o failover do PostgreSQL com réplicas e o sharding.', answer: false, explanation: 'Não foram executados: o laboratório usou um nó de PostgreSQL para o pool e processos Node para a alta disponibilidade.' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que a liveness não deve depender do banco de dados compartilhado?', options: ['Porque é mais lenta', 'Porque uma falha do banco reiniciaria todas as instâncias em cascata', 'Porque o banco não responde a verificações', 'Porque aumenta o cache'], answer: 1, explanation: 'Liveness decide reinício; dependências compartilhadas devem ser tratadas por readiness e degradação.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Planeje a escala de uma API de leitura intensiva de 200 para 5.000 req/s: diagnóstico, cache, pool, limites, balanceamento, dados e alta disponibilidade. Cite as medições e o que não foi executado.', model: 'Diagnosticar com USE o recurso que satura (CPU de um processo satura em ≈ 197 req/s para 5 ms de CPU); reduzir o trabalho (cache-aside: 94,3% das chamadas evitadas, proteção contra debandada com single-flight, invalidação na escrita); cluster/instâncias sem estado com folga de 70% e N+1; pool de conexões dimensionado por Little e pelo max_connections (instâncias × pool; platô de CPU em 8 a 16 conexões); rate limiting atômico com token bucket e 429; balanceador por menos conexões com hash consistente para chaves (8,9% contra 90,8%); réplicas de leitura com read-your-writes antes de particionar; verificação de saúde, retry idempotente, desligamento gracioso e testes de falha (12,8% de erros sem proteção contra 0). Não executado: autoscaling, CDN, PgBouncer, réplicas e failover de banco, balanceadores reais.', explanation: EXPL, rubric: ['Diagnóstico e redução de trabalho', 'Cache e pool com números', 'Limites, balanceamento e dados', 'Alta disponibilidade', 'Medições e limites'] },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a ordem pragmática para escalar dados?', options: ['Particionar primeiro', 'Otimizar consultas e pool, cache, escala vertical, réplicas de leitura e só então particionar', 'Replicar escritas em todos os nós sempre', 'Trocar de banco'], answer: 1, explanation: 'O particionamento é caro de reverter: adie até medir que é necessário.' }
  ]
};

export const project = {
  id: 'plano-de-escala', name: 'Plano de escala: gargalos, cache, pool, limites, balanceamento e alta disponibilidade medidos', lv: 'A', stack: 'Node.js, Docker, Redis, PostgreSQL, node:test', ds: ['scale'],
  desc: 'Construa e **meça o caminho de escala de uma API sintética** (**Node, Redis e PostgreSQL em Docker com nomes lab-\\*, loopback**): **servidor com endpoints de E/S e de CPU, cluster, cache-aside com proteção contra debandada, pool de conexões dimensionado, limitador atômico no Redis, balanceador com verificação de saúde e três instâncias, e um teste de falha que mata uma instância sob carga.** **MEÇA** (**saturação e eficiência do cluster, hit ratio e chamadas ao banco, vazão por tamanho de pool, admitidas com e sem atomicidade, erros com e sem retry e saúde**) **e entregue um relatório com o diagnóstico (USE), a estimativa de capacidade com folga e N+1, ADRs (cache, pool, limites, balanceamento, replicação e particionamento) e os limites do que foi executado.**',
  rf: ['Servidor com endpoints de E/S e de CPU e medição da saturação por concorrência', 'Cluster com 1, 2, 4 e 8 processos, medindo ganho e eficiência', 'Cache-aside no Redis com single-flight e invalidação, medindo hit ratio e chamadas ao banco', 'Pool de conexões ao PostgreSQL com tamanhos variados para consulta de espera e de CPU, e esgotamento de max_connections', 'Limitador distribuído atômico no Redis (INCR ou Lua) comparado a leitura-e-escrita', 'Balanceador com verificação de saúde e retry, matando uma instância sob carga e medindo erros', 'Estimativa de capacidade (Little, folga, N+1) e plano de réplicas e particionamento', 'Relatório com ADRs, gráficos de latência e vazão e limites'],
  rnf: ['Contêineres lab-* criados e removidos pelo próprio projeto, sem tocar em recursos preexistentes', 'Dados sintéticos', 'Medições com condições declaradas (um nó, loopback, gerador na mesma máquina) e janelas corretas', 'Dependências de cliente instaladas fora do repositório'],
  ac: ['A saturação por CPU é demonstrada e o cluster aumenta a vazão com eficiência medida', 'O cache reduz as chamadas ao banco e a debandada é contida em 1 chamada', 'O pool mostra o platô e o esgotamento do max_connections é reproduzido e explicado', 'O limitador atômico admite exatamente o limite sob concorrência', 'Com verificação de saúde e retry, a morte de uma instância não produz erros ao cliente; sem proteção, a taxa de erros é medida'],
  ch: ['Adicionar réplica de leitura e medir o atraso de replicação', 'Colocar PgBouncer na frente e comparar', 'Implementar o token bucket completo em Lua', 'Medir o custo das tentativas desperdiçadas do retry sem verificação de saúde']
};
