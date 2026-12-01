// C8.7 — Profiling e memória. Aulas 1 a 3 (perfil de CPU, memória e GC, testes de carga e capacidade).
import { REF as B } from './c86-a.mjs';
const R = String.raw;

export const REF = {
  ...B,
  nodeProfiling: { title: 'Node.js — Profiling Node.js Applications', url: 'https://nodejs.org/en/learn/getting-started/profiling', kind: 'guia' },
  nodeCli: { title: 'Node.js — Command-line options (--cpu-prof, --heap-prof)', url: 'https://nodejs.org/api/cli.html', kind: 'doc' },
  nodeMemory: { title: 'Node.js — Understanding and Tuning Memory', url: 'https://nodejs.org/en/learn/diagnostics/memory/understanding-and-tuning-memory', kind: 'guia' },
  nodePerf: { title: 'Node.js — Performance measurement APIs (perf_hooks)', url: 'https://nodejs.org/api/perf_hooks.html', kind: 'doc' },
  nodeV8: { title: 'Node.js — v8 (getHeapStatistics, writeHeapSnapshot)', url: 'https://nodejs.org/api/v8.html', kind: 'doc' },
  v8Gc: { title: 'V8 — Trash talk: the Orinoco garbage collector', url: 'https://v8.dev/blog/trash-talk', kind: 'artigo' },
  devtoolsCpu: { title: 'Chrome DevTools — Analyze runtime performance', url: 'https://developer.chrome.com/docs/devtools/performance', kind: 'doc' },
  devtoolsMemory: { title: 'Chrome DevTools — Memory problems', url: 'https://developer.chrome.com/docs/devtools/memory-problems', kind: 'doc' },
  k6Models: { title: 'Grafana k6 — Open and closed models', url: 'https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/', kind: 'doc' },
  autocannon: { title: 'autocannon — fast HTTP/1.1 benchmarking tool for Node.js', url: 'https://github.com/mcollina/autocannon', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'prof-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['profiling', 'CPU', 'node --cpu-prof', 'flame graph', 'ponto quente', 'complexidade', 'otimização'],
  title: 'Perfil de CPU: achar o ponto quente com node --cpu-prof, ler o perfil e otimizar com medição',
  objectives: ['Explicar amostragem de perfil e ler self time e total time', 'Gerar e analisar um .cpuprofile real (node --cpu-prof) e identificar o ponto quente', 'Otimizar o ponto quente e confirmar o ganho com medição (mediana, mesma saída)', 'Relacionar a complexidade algorítmica com o ganho medido'],
  intro: R`**Otimizar sem medir é adivinhar, e quem adivinha otimiza o trecho errado.** **Um perfil de CPU mostra onde o tempo realmente vai.** **Aqui você gera um perfil real com §node --cpu-prof§, lê o arquivo §.cpuprofile§ (o JSON de verdade) e descobre que 96,2% do tempo está numa única função; depois troca uma busca linear por um §Map§ e mede ganhos de 10x a 52x (que crescem com o tamanho: era um problema de complexidade).**`,
  theory: R`### Medir antes de otimizar
**Regra de ouro:** **meça, localize, corrija o maior item, meça de novo** (**lei de Amdahl: acelerar 5% do tempo no máximo reduz 5%**). **O gargalo percebido quase nunca é o real.** **Antes de perfilar, tenha uma carga reprodutível e uma métrica** (**latência p99, vazão, CPU por requisição**) **e o critério de "bom o bastante" (SLO).** **E teste a correção: a versão otimizada precisa produzir a MESMA saída.**

### Como um perfilador de amostragem funciona
**O V8 interrompe o programa em intervalos regulares (aqui, 0,5 ms) e registra a pilha de chamadas.** **Depois do programa: cada amostra aponta para um nó da árvore de chamadas.** **Duas medidas:**
- ***Self time* (tempo próprio):** **tempo em que a função estava no topo da pilha, executando seu próprio código.** **É o que procura o ponto quente.**
- ***Total time* (tempo total):** **self + o tempo gasto nas funções que ela chamou.** **Mostra caminhos caros, mesmo que o código próprio seja barato** (**um *handler* que chama tudo**).
**Perfiladores de amostragem têm baixo custo e são adequados a produção controlada; os *instrumentados* (que medem cada chamada) distorcem o que medem.** **Vieses: amostras só veem o que está em CPU** (**esperas de E/S aparecem como "idle"; para elas use traços e métricas**), **funções inlinadas somem ou se fundem, e intervalos curtos aumentam o custo.**

### Gerando e lendo um perfil no Node
§§§
node --cpu-prof --cpu-prof-dir=./perfis --cpu-prof-interval=500 app.mjs
# gera ./perfis/CPU.<data>.<pid>.<tid>.<n>.cpuprofile (JSON)
§§§
**O arquivo contém §nodes§ (a árvore: §callFrame§ com §functionName§, §url§, §lineNumber§), §samples§ (o id do nó em cada amostra) e §timeDeltas§ (microssegundos entre amostras).** **Dá para abri-lo no DevTools do Chrome (aba *Performance*/*Profiler*, ou §chrome://inspect§ para anexar a um processo vivo com §--inspect§) para ver um *flame graph*: eixo x = proporção do tempo, largura = quanto tempo, altura = profundidade da pilha, e ler os blocos mais largos.** **Ferramentas: §--prof§ (V8 interno), §clinic§ (flame/doctor/bubbleprof), §0x§ (flame graphs), §perf§ do Linux** (**não executados aqui: o laboratório analisa o JSON diretamente**).

### O experimento: relatório com ponto quente
**Função §relatorioIngenuo§: soma o total por cliente, **deduplica clientes com §Array.includes§ (busca linear dentro de um laço: O(n²))**, serializa cada linha com §JSON.stringify§ e ordena.** **Perfil de 3 execuções com 20.000 vendas (6.134 amostras de 0,5 ms; 3.995 ms no total):**
| % do tempo | Tempo próprio | Função |
|---|---|---|
| **96,2%** | **3.841 ms** | **relatorioIngenuo (relatorio.mjs:7)** |
| **1,7%** | **68 ms** | **(idle)** |
| **0,5%** | **21 ms** | **(garbage collector)** |
| **0,4%** | **17 ms** | **(anônima) do eval** |
| **0,3%** | **13 ms** | **callbacks do map (linhas 10 e 4)** |
**Uma função concentra 96,2%: é o ponto quente.** **O perfil não diz por que, só onde; olhar o código dentro dela mostra o §includes§ no laço.** **(Num caso real, o ponto quente costuma estar em chamadas internas: §JSON.parse§, regex, §sort§, ou em uma biblioteca; olhe o total time e a árvore.)**

### A otimização e a medição
**Versão otimizada:** **§Map§ para os totais por cliente** (**deduplicação O(1) por chave**), **uma serialização por cliente por concatenação, uma ordenação.** **Mediana de 5 execuções, saídas idênticas (verificado):**
| Vendas | Ingênua | Otimizada | Ganho |
|---|---|---|---|
| **2.000** | **31,0 ms** | **3,04 ms** | **10x** |
| **10.000** | **160,7 ms** | **12,15 ms** | **13x** |
| **20.000** | **566,1 ms** | **27,86 ms** | **20x** |
| **40.000** | **2.302,8 ms** | **44,16 ms** | **52x** |
**O ganho cresce com o tamanho porque a ingênua é quadrática (dobrar a entrada, 4x o tempo: 160,7 → 566 → 2.303 ms) e a otimizada é quase linear.** **Isso é típico: *o maior ganho de desempenho vem de trocar o algoritmo ou a estrutura de dados, não de micro-otimizações*.** **Lições:** **(1) medir em vários tamanhos revela a complexidade; (2) o ganho de 10x em 2.000 itens é pouco perto de 52x em 40.000; (3) testes com dados pequenos escondem o problema que a produção mostrará.**

### Onde costumam estar os pontos quentes em Node
- **Estruturas de dados inadequadas:** **busca linear em arrays, §includes§ em laços, concatenação de arrays com §concat§ em laço (O(n²)), §Object.keys§ repetido.**
- **Serialização:** **§JSON.stringify§/§parse§ de objetos grandes, repetidos.** **Considere serializadores por esquema, cache de resultados ou enviar menos dados.**
- **Expressões regulares** (**catastróficas: ReDoS, C7**), **criptografia/hash síncronos** (**use as versões assíncronas ou *worker threads*; C7**), **ordenações repetidas**, **conversões de string/Buffer**, **N+1 consultas** (**C3**), **logs síncronos e verbosos**, **código em hot paths que cria funções/closures.**
- **Bloqueio do laço de eventos:** **qualquer trabalho síncrono longo bloqueia todas as requisições (aula C8.6/01: 197 req/s por núcleo).** **Mova CPU pesada para *worker threads* ou processos.**
- **Dependências:** **bibliotecas lentas ou em modo debug.**

### Medir bem (micro e macro)
- **Aqueça** (**o JIT otimiza após execuções**), **repita e use mediana**, **mantenha as condições** (**máquina, carga**), **evite que o compilador elimine o código** (**use o resultado**), **compare saídas.** **O *benchmark* de laço isolado engana** (**otimizações do V8 como eliminação de código morto e alocação: aula 2**). **Prefira medir a aplicação/endpoint sob carga (aula 3) além da função.**
- **Ferramentas de medição:** §performance.now()§, §process.hrtime.bigint()§, §performance.timerify§, **o módulo §node:test§ ou *benchmarks* com mitata/tinybench** (**não executados**).
- **Registre:** **versão do Node, hardware, entrada, antes e depois.**

### Fluxo de otimização
1. **Defina a métrica e a meta.**
2. **Reproduza com carga realista.**
3. **Perfile e identifique o maior self time.**
4. **Formule a hipótese** (**complexidade, alocação, serialização, bloqueio**).
5. **Corrija uma coisa de cada vez e meça** (**mediana, vários tamanhos**).
6. **Garanta a corretude** (**testes e a mesma saída**).
7. **Repita até a meta; pare quando o ganho marginal não compensar a complexidade.**
**Não otimize sem perfil, não torne o código ilegível por 2% e documente o motivo de otimizações não óbvias.**

### Executado e não executado
**Executado:** **§node --cpu-prof§ real, análise do §.cpuprofile§ (self time por função) e medição de 4 tamanhos.** **Não executado:** **flame graphs no DevTools, clinic/0x, §--prof§, perfis em produção, profiling de funções assíncronas e de E/S.**`,
  concepts: [
    { term: 'Profiling', def: 'Medição de onde um programa gasta seu tempo ou memória, geralmente por amostragem da pilha.' },
    { term: 'Self time', def: 'Tempo em que uma função estava executando seu próprio código, sem contar as chamadas.' },
    { term: 'Total time', def: 'Self time mais o tempo gasto nas funções chamadas.' },
    { term: 'Flame graph', def: 'Visualização em que a largura de cada bloco representa o tempo e a altura a profundidade da pilha.' },
    { term: 'Ponto quente (hotspot)', def: 'Trecho de código que concentra grande parte do tempo de execução.' },
    { term: 'Perfil de amostragem', def: 'Perfil obtido registrando a pilha em intervalos regulares, com baixo custo.' },
    { term: 'Complexidade algorítmica', def: 'Relação entre o tamanho da entrada e o trabalho executado, como O(n) ou O(n²).' },
    { term: 'Worker thread', def: 'Thread do Node que executa JavaScript em paralelo ao laço de eventos principal.' }
  ],
  examples: R`**Analogia:** **o médico que pede o exame antes de operar.** **Palpite ("deve ser o banco") é como operar o joelho esquerdo porque o paciente mancou; o perfil é a radiografia que mostra que a dor vem do quadril.** **E depois da cirurgia, repete-se o exame para ver se melhorou.**

**Exemplo concreto (medido):** **96,2% do tempo numa função (relatorioIngenuo), corrigida com Map: 10x com 2.000 vendas e 52x com 40.000 (a ingênua cresce 4x quando a entrada dobra); saídas idênticas.**`,
  code: [
    { title: 'Gerar e analisar um .cpuprofile (cpu.mjs, trecho)', lang: 'javascript', code: R`// node --cpu-prof --cpu-prof-dir=perfis --cpu-prof-interval=500 app.mjs
const perfil = JSON.parse(readFileSync(arquivo, 'utf8'));
const nos = new Map(perfil.nodes.map((n) => [n.id, n])); const proprio = new Map();
perfil.samples.forEach((id, i) => {
  const { functionName, url, lineNumber } = nos.get(id).callFrame;
  const k = (functionName || '(anônima)') + ' ' + url.split('/').pop() + ':' + (lineNumber + 1);
  proprio.set(k, (proprio.get(k) || 0) + perfil.timeDeltas[i]);       // µs de self time por função
});`, notes: [{ l: 4, t: 'Cada amostra aponta para o nó do topo da pilha.' }, { l: 7, t: 'timeDeltas dá a duração associada a cada amostra.' }] },
    { title: 'Troca de O(n²) por Map', lang: 'javascript', code: R`// ingênua: includes em laço
for (const v of vendas) { if (!clientes.includes(v.cliente)) clientes.push(v.cliente); }
// otimizada: Map
const totais = new Map();
for (const v of vendas) totais.set(v.cliente, (totais.get(v.cliente) || 0) + v.valor);`, notes: [{ l: 2, t: 'Cada includes percorre a lista inteira.' }, { l: 5, t: 'A busca por chave é O(1) em média.' }] }
  ],
  bestPractices: ['Meça antes de otimizar e perfile sob carga realista.', 'Olhe o self time para achar o ponto quente e o total time para entender o caminho.', 'Corrija uma coisa por vez e meça de novo, com mediana e vários tamanhos.', 'Garanta a mesma saída (testes).', 'Prefira trocar algoritmo e estrutura de dados a micro-otimizações.', 'Mova CPU pesada para workers ou processos.', 'Registre as condições e o antes e depois.'],
  mistakes: ['Otimizar sem perfil.', 'Medir só com entradas pequenas.', 'Micro-otimizar o que ocupa 1% do tempo.', 'Benchmark de laço isolado sem aquecimento ou usando o resultado.', 'Ignorar o bloqueio do laço de eventos.', 'Não verificar a corretude após otimizar.', 'Perfil que só mostra CPU e a lentidão é de E/S.'],
  market: R`**Saber perfilar e justificar uma otimização com medição** **diferencia quem resolve incidentes de desempenho de quem sugere reescrever tudo.**`,
  summary: R`O perfil de amostragem (node --cpu-prof) registra a pilha em intervalos regulares; o self time localiza o ponto quente e o total time mostra o caminho. Medido: o perfil real de 3 execuções com 20.000 vendas (6.134 amostras de 0,5 ms) apontou 96,2% do tempo em uma função, que usava Array.includes em um laço (O(n²)); trocá-lo por Map deu ganhos de 10x (2.000 vendas), 13x, 20x e 52x (40.000 vendas, de 2.303 ms para 44 ms), com saídas idênticas e crescimento quadrático da versão ingênua. O fluxo é medir, localizar, corrigir uma coisa, medir de novo, garantindo a corretude. Flame graphs no DevTools, clinic e perfis de produção não foram executados.`,
  refs: [REF.nodeProfiling, REF.nodeCli, REF.devtoolsCpu, REF.nodePerf],
  cards: [
    { q: 'O que é self time?', a: 'O tempo em que a função estava executando seu próprio código (topo da pilha), sem contar as chamadas; localiza o ponto quente.' },
    { q: 'Por que o ganho cresceu de 10x para 52x?', a: 'A versão ingênua era O(n²) e a otimizada quase linear; a diferença aumenta com o tamanho da entrada.' },
    { q: 'Como gerar um perfil de CPU no Node?', a: 'node --cpu-prof (opcionalmente --cpu-prof-dir e --cpu-prof-interval), que grava um .cpuprofile em JSON.' },
    { q: 'Por que verificar a saída depois de otimizar?', a: 'Otimização não pode mudar o resultado; compare as saídas das duas versões.' }
  ]
},
{
  id: 'prof-02', moduleId: 'm1', order: 2, minutes: 95, tags: ['memória', 'vazamento', 'GC', 'heap snapshot', 'LRU', 'alocação', 'escape analysis', 'perf_hooks'],
  title: 'Memória e garbage collector: vazamentos, caches limitados, custo de alocação e o que o V8 otimiza sozinho',
  objectives: ['Reconhecer vazamentos de memória e medi-los com GC forçado e heap usado', 'Limitar caches e coleções (LRU) e planejar o limite de heap', 'Medir pausas de GC e atraso do laço de eventos com perf_hooks', 'Entender por que alocação nem sempre custa (escape analysis) e quando reaproveitar objetos'],
  intro: R`**O Node tem coletor de lixo, mas isso não impede vazamentos: qualquer referência que sobrevive impede a coleta.** **Aqui você mede um cache sem limite crescer 153 MB em 400.000 requisições enquanto um LRU de 1.000 entradas fica em 0,5 MB, e descobre o contrário do esperado em alocação: o V8 eliminou a alocação de objetos que não escapam (0 coletas de lixo), e só os objetos retidos custaram GC.**`,
  theory: R`### O modelo de memória do V8
**O heap do V8 é dividido em gerações:** ***jovem*** (**objetos recém-criados; coleta frequente e rápida: *scavenge*, copiando os sobreviventes**) **e *velha*** (**objetos que sobreviveram; coleta menos frequente, *mark-sweep-compact*, em grande parte incremental/concorrente: *Orinoco*).** **A maioria dos objetos morre jovem (a "hipótese geracional").** **Fora do heap: §Buffer§ e memória externa (ArrayBuffers), e a memória nativa do processo** (**§rss§ > §heapUsed§**).
**Limite de heap:** **o V8 limita o heap (neste ambiente §heap_size_limit§ ≈ 2.144 MB; ajustável com §--max-old-space-size§).** **Em contêineres, ajuste ao limite de memória do contêiner (o OOM killer mata o processo antes se o heap + externos exceder).**
**Como medir:** §process.memoryUsage()§ (§rss§, §heapTotal§, §heapUsed§, §external§, §arrayBuffers§), §v8.getHeapStatistics()§, **GC forçado em testes com §--expose-gc§ e §global.gc()§ para medir o que realmente sobra.**

### O que é um vazamento
**Memória que o programa não precisa mais mas ainda é alcançável.** **Causas típicas em Node:**
- **Coleções sem limite** (**caches, mapas por usuário/sessão, listas de logs ou eventos**).
- **Ouvintes de eventos nunca removidos** (§emitter.on§ em laço; o aviso §MaxListenersExceededWarning§ é sintoma).
- **Closures que capturam objetos grandes**, **timers e intervalos não limpos**, **variáveis globais**, **promessas nunca resolvidas retendo contexto**.
- ***Buffers* e streams sem *backpressure*** (**ler mais rápido do que se escreve: o buffer interno cresce; use §pipeline§ e respeite §write§ retornando falso**).
- **Memória nativa (addons, compressão, TLS).**
**Sintomas:** **o §heapUsed§ após GC cresce monotonicamente; GCs cada vez mais frequentes e longos; latência p99 piora; por fim §FATAL ERROR: heap out of memory§ ou o OOM killer.** **A observação correta é o *heap após o GC* ao longo do tempo (uma serra que sobe), não o total instantâneo.**

### O experimento: cache sem limite x LRU
**400.000 requisições com chaves quase sempre novas, valor de ≈ 1.000 bytes; mede o heap usado acima da base, após GC forçado, a cada 100.000 requisições:**
| Estratégia | Entradas | Heap acima da base (100k / 200k / 300k / 400k) |
|---|---|---|
| **§Map§ sem limite (vazamento)** | **320.010** | **38,3 / 76,6 / 118,4 / 153,2 MB** |
| **LRU de 1.000 entradas** | **1.000** | **0,5 / 0,5 / 0,5 / 0,5 MB** |
**O crescimento do cache sem limite é linear no número de chaves distintas (≈ 0,48 KB por entrada medidos; o tamanho real depende da representação interna das strings no V8, que não foi investigada) e, extrapolando, em 10 milhões de requisições o processo passaria dos 3 GB e seria encerrado.** **O LRU manteve o consumo constante.** **Regras:** **todo cache e toda coleção que cresce com dados externos precisa de limite** (**tamanho ou TTL**), **política de remoção, e métricas** (**entradas, hit ratio, bytes; aula C8.6/02**). **Para chaves de objetos, considere §WeakMap§/§WeakRef§** (**não impedem a coleta**), **sabendo que não substituem um cache com política.**

### Perfis de memória
- **Heap snapshot** (§v8.writeHeapSnapshot()§, §--heapsnapshot-signal§, DevTools): **foto de todos os objetos e suas referências; compare 2 snapshots (antes/depois) e olhe *retainers* (quem segura o objeto).**
- ***Allocation sampling* / §--heap-prof§:** **mostra *onde* a memória é alocada ao longo do tempo (por pilha de chamada), com baixo custo.**
- **Linha do tempo de alocação no DevTools.**
**Procedimento para vazamentos:** **(1) confirmar a tendência (heap após GC), (2) reproduzir em teste, (3) tirar snapshots em tempos diferentes e comparar, (4) achar o retentor, (5) corrigir (limite, remover ouvintes, limpar timers), (6) validar com a mesma carga.** **(Não executados aqui: a análise foi por heap usado e GC forçado.)**

### Custo de alocação e GC (e uma surpresa)
**Hipótese comum: "alocar objetos novos a cada evento é caro; reaproveitar é mais barato".** **Medido (3.000.000 de eventos, lotes de 100.000, §perf_hooks§ registrando coletas e atraso do laço):**
| Estratégia | Tempo | Coletas de lixo | Pausa total | Atraso do laço p99 |
|---|---|---|---|---|
| **novo objeto por evento, que não escapa da função** | **96 ms** | **0** | **0 ms** | **3,1 ms** |
| **novo objeto por evento, guardado numa janela de 5.000** | **388 ms** | **15** | **24,3 ms** (**maior 1,8 ms**) | **14,5 ms** |
| **pool de 5.000 objetos reaproveitados (mutação)** | **343 ms** | **2** | **3,0 ms** | **13,4 ms** |
**O resultado contraria a hipótese em dois pontos:**
1. **O objeto que não escapa foi o mais rápido e não produziu NENHUMA coleta: o compilador otimizador do V8 (*escape analysis*) eliminou a alocação.** **Benchmarks de laços isolados medem otimizações do compilador, não o custo real: aprenda a desconfiar.**
2. **Quando os objetos ficam retidos (a janela), são promovidos ao heap velho e a GC trabalha: 15 coletas e 24,3 ms de pausa contra 2 coletas e 3,0 ms com o pool; o tempo total dos dois foi parecido (388 x 343 ms) e o p99 do laço (14,5 x 13,4 ms) também.** **O pool reduziu o trabalho da GC, mas aqui não mudou muito o tempo da aplicação: com pausas máximas de 1,8 ms, a GC do V8 já é pouco intrusiva neste cenário.**
**Quando vale reaproveitar objetos:** **em *hot paths* com milhões de objetos retidos por pouco tempo, com pausas de GC visíveis no p99** (**medido!**); **buffers grandes** (**pools de §Buffer§**, §Buffer.allocUnsafe§ **com cuidado**), **conexões e recursos caros** (**pools, C8.6/03**). **Não vale como regra geral: complica o código e o V8 já otimiza muito.** **Meça o p99 do laço (§monitorEventLoopDelay§) e as pausas (§PerformanceObserver('gc')§) antes de decidir.**

### Outras práticas de memória
- **Streams em vez de ler arquivos inteiros;** **processar em lotes.**
- **Evitar cópias de strings e arrays grandes** (**§slice§ de Buffer compartilha memória; strings concatenadas em laço criam intermediários**).
- **Estruturas compactas** (**TypedArrays, Maps em vez de objetos usados como dicionários grandes**).
- **Cuidado com *JSON* grande e *regex* sobre strings enormes.**
- **Reiniciar processos periodicamente (§pm2§, orquestrador) é uma muleta de emergência, não solução.**
- **Em contêineres:** **limite de memória + §--max-old-space-size§ ≈ 75% do limite + alertas por tendência.**

### Executado e não executado
**Executado:** **vazamento x LRU com GC forçado, três estratégias de alocação com §PerformanceObserver§ (gc) e §monitorEventLoopDelay§, §v8.getHeapStatistics§.** **Não executado:** **heap snapshots e sua comparação, §--heap-prof§, WeakRef/FinalizationRegistry, vazamento de listeners, memória nativa, OOM em contêiner.**`,
  concepts: [
    { term: 'Garbage collector', def: 'Mecanismo que libera automaticamente a memória de objetos que não são mais alcançáveis.' },
    { term: 'Geração jovem / velha', def: 'Divisão do heap do V8 entre objetos recém-criados (coleta rápida e frequente) e sobreviventes (coleta menos frequente).' },
    { term: 'Vazamento de memória', def: 'Memória que o programa não precisa mais, mas continua alcançável e não pode ser coletada.' },
    { term: 'Heap snapshot', def: 'Foto de todos os objetos do heap e suas referências, usada para achar retentores.' },
    { term: 'Retentor', def: 'Referência que mantém um objeto vivo e impede sua coleta.' },
    { term: 'Escape analysis', def: 'Otimização do compilador que elimina a alocação de objetos que não escapam da função.' },
    { term: 'LRU', def: 'Política de cache que remove o item menos recentemente usado quando o limite é excedido.' },
    { term: 'Backpressure em streams', def: 'Controle que impede o produtor de encher buffers quando o consumidor é mais lento.' }
  ],
  examples: R`**Analogia:** **a gaveta de papéis.** **Quem nunca joga fora nada (cache sem limite) acaba sem espaço, não importa a faxineira (GC): ela só joga fora o que você marcou como lixo.** **E os papéis que você só olha e joga no mesmo instante (objetos que não escapam) nem chegam à gaveta: o escritório moderno os tritura na hora.**

**Exemplo concreto (medido):** **cache sem limite: 153,2 MB acima da base após 400.000 requisições (320.010 entradas); LRU de 1.000: 0,5 MB constantes. Alocação: objetos que não escapam: 0 coletas; objetos retidos numa janela: 15 coletas e 24,3 ms de pausa; pool: 2 coletas e 3,0 ms.**`,
  code: [
    { title: 'Cache LRU limitado com Map', lang: 'javascript', code: R`class LRU {
  constructor(limite) { this.limite = limite; this.m = new Map(); }
  get(k) { if (!this.m.has(k)) return undefined; const v = this.m.get(k); this.m.delete(k); this.m.set(k, v); return v; }   // renova
  set(k, v) { this.m.delete(k); this.m.set(k, v); if (this.m.size > this.limite) this.m.delete(this.m.keys().next().value); }   // remove o menos recente
}`, notes: [{ l: 3, t: 'Map mantém a ordem de inserção: o último é o mais recente.' }, { l: 4, t: 'A primeira chave é a menos recente.' }] },
    { title: 'Medir pausas de GC e atraso do laço (perf_hooks)', lang: 'javascript', code: R`import { PerformanceObserver, monitorEventLoopDelay } from 'node:perf_hooks';
const pausas = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => pausas.push(e.duration))).observe({ entryTypes: ['gc'] });
const atraso = monitorEventLoopDelay({ resolution: 1 }); atraso.enable();
// ... carga ...
console.log('GCs', pausas.length, 'pausa total', pausas.reduce((a, b) => a + b, 0), 'p99 do laço (ms)', atraso.percentile(99) / 1e6);`, notes: [{ l: 2, t: 'Cada entrada gc traz a duração da pausa.' }, { l: 5, t: 'percentile devolve nanossegundos.' }] }
  ],
  bestPractices: ['Limite todo cache e toda coleção que cresce com dados externos.', 'Observe o heap após GC ao longo do tempo, não só o total instantâneo.', 'Compare heap snapshots para achar retentores.', 'Use streams e backpressure em vez de carregar tudo.', 'Remova ouvintes e limpe timers.', 'Meça pausas de GC e o atraso do laço antes de reaproveitar objetos.', 'Ajuste --max-old-space-size ao limite do contêiner e alerte por tendência.'],
  mistakes: ['Cache sem limite.', 'Ouvintes e timers nunca removidos.', 'Confiar em benchmarks de laço isolado para decidir sobre alocação.', 'Reiniciar processos como solução permanente.', 'Ler arquivos inteiros em memória.', 'Ignorar o heap limit do contêiner.', 'Observar o total instantâneo e não a tendência após GC.'],
  market: R`**Diagnosticar vazamentos e pausas de GC** **é habilidade valorizada em plataformas de alta carga;** **mostrar que o V8 otimiza alocações e quando isso muda** **evita otimizações prematuras.**`,
  summary: R`O heap do V8 tem gerações; um vazamento é memória alcançável que não é mais necessária, e o sinal é o heap após GC crescendo. Medido: um Map sem limite chegou a 153,2 MB acima da base com 320.010 entradas após 400.000 requisições, enquanto um LRU de 1.000 entradas ficou em 0,5 MB. Em alocação, objetos que não escapam da função foram os mais rápidos e geraram 0 coletas (escape analysis); objetos retidos numa janela geraram 15 coletas e 24,3 ms de pausa contra 2 coletas e 3,0 ms de um pool, com tempo total e p99 parecidos. Reaproveitar objetos só vale com pausas de GC visíveis no p99. Heap snapshots, --heap-prof e OOM em contêiner não foram executados.`,
  refs: [REF.nodeMemory, REF.v8Gc, REF.nodeV8, REF.nodePerf, REF.devtoolsMemory],
  cards: [
    { q: 'Qual o sinal de um vazamento de memória?', a: 'O heap usado após GC cresce monotonicamente com o tempo/carga (medido: 153,2 MB em 400.000 requisições com cache sem limite).' },
    { q: 'O que a escape analysis fez no experimento?', a: 'Eliminou a alocação de objetos que não escapam da função: 0 coletas de lixo, a variante mais rápida.' },
    { q: 'Quando vale reaproveitar objetos?', a: 'Em hot paths com milhões de objetos retidos e pausas de GC visíveis no p99; medido antes de decidir.' },
    { q: 'Como evitar que streams encham a memória?', a: 'Respeitar o backpressure (usar pipeline e esperar o write liberar) em vez de ler tudo mais rápido do que se escreve.' }
  ]
},
{
  id: 'prof-03', moduleId: 'm2', order: 3, minutes: 100, tags: ['testes de carga', 'omissão coordenada', 'laço aberto', 'laço fechado', 'capacidade', 'joelho', 'SLO', 'planejamento'],
  title: 'Testes de carga e planejamento de capacidade: laço aberto x fechado, omissão coordenada e o joelho da curva',
  objectives: ['Diferenciar teste de carga em laço fechado e em laço aberto e explicar a omissão coordenada', 'Medir o joelho da curva (taxa x p99) e extrair a capacidade que respeita um SLO', 'Planejar a capacidade com folga, N+1 e crescimento, e desenhar um teste de carga confiável', 'Interpretar resultados e evitar armadilhas de método'],
  intro: R`**Um teste de carga que mede errado é pior que nenhum: dá confiança falsa.** **O erro clássico é a *omissão coordenada*: o gerador de carga espera a resposta antes de enviar a próxima requisição, e quando o servidor trava, o gerador "para de perguntar" e quase não registra o problema.** **Aqui você trava um servidor por 1 s e compara: laço fechado reporta p99 de 8,1 ms; laço aberto, p99 de 938 ms, com 97 requisições afetadas contra 10.**`,
  theory: R`### Para que serve um teste de carga
**Responder com dados:** **quanto o sistema aguenta com o SLO cumprido (capacidade), onde ele quebra (gargalo), como degrada** (**graciosamente ou de repente?**), **se uma mudança piorou o desempenho (regressão), e se a infraestrutura dimensionada é suficiente.** **Tipos:** ***de carga*** (**carga esperada, por tempo suficiente**), ***de estresse*** (**além do limite, para ver como falha e se recupera**), ***de pico*** (**subida súbita**), ***de resistência/soak*** (**horas: vazamentos, esgotamento de recursos**), ***de capacidade*** (**degraus de carga até o SLO quebrar**).

### Laço fechado x laço aberto
- ***Laço fechado:*** **N clientes, cada um envia a próxima requisição quando recebe a resposta.** **A taxa depende do servidor: se ele fica lento, os clientes enviam menos.** **Modela sistemas com número fixo de usuários que esperam** (**uma fila de caixa, um pool de threads**).
- ***Laço aberto:*** **as requisições chegam numa taxa fixa (ex.: 100 req/s), não importa o que o servidor faz.** **Modela a internet pública, onde usuários chegam de forma independente.** **Se o servidor não acompanha, a fila cresce.**
**O sistema real costuma ser aberto (usuários não esperam os outros).** **Ferramentas de laço fechado clássicas (ab, wrk sem opções, muitas configurações de autocannon) produzem resultados otimistas sob lentidão.** **O k6 diferencia os modelos (executores *open* e *closed*); wrk2 e vegeta usam taxa fixa; autocannon permite taxa fixa com §-R§ (**não executados**: o laboratório usou geradores próprios).**

### Omissão coordenada (medida)
**Cenário: o servidor responde em ~2 ms e trava o laço de eventos por 1 s uma vez, aos 3 s; teste de 8 s.**
| Gerador | Requisições | p50 | p99 | Máx | Requisições > 100 ms |
|---|---|---|---|---|---|
| **laço fechado, 10 clientes** | **20.386** | **3,1 ms** | **8,1 ms** | **1.003 ms** | **10** |
| **laço aberto, 100 req/s (latência desde o instante PREVISTO de envio)** | **800** | **3,6 ms** | **938,4 ms** | **1.003 ms** | **97** |
**O laço fechado só viu 10 requisições lentas (as 10 em voo durante a trava; os clientes ficaram parados) e relatou um p99 de 8,1 ms: *"o servidor está ótimo"*, embora tenha ficado 1 segundo sem responder.** **No mundo real, 100 usuários por segundo continuaram chegando durante a trava: 97 deles esperaram, e o p99 verdadeiro foi 938 ms.** **O laço fechado "omitiu" as requisições que deveriam ter sido enviadas durante a trava (*coordenação* entre o gerador e o servidor).** **Correção:** **geradores de laço aberto, medindo a latência a partir do instante em que a requisição DEVERIA ter sido enviada** (**o cabeçalho da requisição quando se atrasa: o gerador também precisa de folga**), **ou correção estatística** (**o HdrHistogram aplica correção para o intervalo esperado**).
**Regra:** **para cargas de internet, use laço aberto com taxa fixa; use laço fechado só para sistemas realmente limitados por usuários concorrentes** (**e declare**).

### O joelho da curva e a capacidade
**Servidor de CPU de 5 ms (capacidade teórica ≈ 200 req/s), taxa fixa por 5 s em cada degrau (laço aberto):**
| Taxa | Vazão | p50 | p99 | Máx |
|---|---|---|---|---|
| **50** | **50** | **6,8 ms** | **10,5 ms** | **38 ms** |
| **100** | **100** | **6,3 ms** | **7,5 ms** | **9 ms** |
| **150** | **150** | **5,4 ms** | **7,3 ms** | **10 ms** |
| **180** | **180** | **6,1 ms** | **7,6 ms** | **8 ms** |
| **195** | **189** | **80,2 ms** | **250,5 ms** | **400 ms** |
| **210** | **188** | **160,1 ms** | **2.883,9 ms** | **3.246 ms** |
**A curva do "taco de hóquei": plana até 180 req/s (90% da capacidade: p99 de 7,6 ms) e, com 195 (97,5%), o p50 vai a 80 ms e o p99 a 250 ms, e a vazão deixa de acompanhar a taxa (189); com 210 req/s (acima da capacidade), a fila cresce a cada segundo: p99 de 2,9 s no teste de 5 s (e continuaria crescendo com a duração).** **A capacidade com SLO (p99 < 50 ms, por exemplo) é ≈ 180 req/s, não 200.** **Dimensione com folga ainda maior** (**≈ 70% da capacidade sustentável: ≈ 125 a 140 req/s por núcleo; C8.3**).
**Como achar o joelho:** **degraus de carga** (**ramp-up**) **com tempo suficiente em cada um** (**as filas demoram a se formar: 5 s é o mínimo; use 1 a 5 minutos em produção**), **observando latência, erros, vazão obtida e recursos** (**CPU, memória, conexões, fila**). **O ponto em que a vazão obtida para de acompanhar a taxa é o limite; o p99 mostra o joelho antes dele.**

### Desenhando um teste confiável
1. **Objetivo e SLO** (**ex.: 99% < 300 ms com 0,1% de erros a X req/s**).
2. **Ambiente representativo** (**mesma topologia, dados, tamanho de banco, caches mornos e frios**). **Não teste a produção sem plano; não teste um ambiente minúsculo e extrapole linearmente.**
3. **Carga realista:** **mix de requisições, tamanhos, distribuição de acesso** (**Zipf: aula C8.6/02**), **dados variados** (**não repetir a mesma chave: cache engana**), ***think time*** **onde há usuários, autenticação.**
4. **O gerador não pode ser o gargalo:** **monitore a CPU do gerador; distribua se necessário; neste laboratório ele rodava na mesma máquina do servidor (declarado).**
5. **Aquecimento (JIT, caches, pools) descartado dos resultados** (**o laboratório descartou os primeiros 300 ms**).
6. **Duração suficiente** (**filas, GC, vazamentos**), **repetições** (**variabilidade**).
7. **Métricas:** **latência por percentil (p50/p95/p99/máx), vazão obtida, erros por tipo, recursos do servidor** (**USE, C8.6/01**), **e do gerador.**
8. **Critérios de aceitação automáticos** (**CI: falhar se p99 passar de X**).
9. **Relatório:** **condições, versão, gráficos** (**latência x taxa**), **conclusões e limites.**
**Armadilhas:** **medir com laço fechado e concluir sobre produção; média em vez de percentis; dados de teste sem variedade; cache quente; rede do gerador; conexões não reaproveitadas (ou só reaproveitadas); ignorar erros (um servidor que devolve 500 rápido "parece rápido"); janelas de medição incluindo respostas fora da janela** (**a primeira versão da C8.6 contava as que chegavam depois do fim e mediu uma vazão impossível**).

### Planejamento de capacidade
**Passos:** **(1) demanda atual e projetada** (**taxa de pico, sazonalidade, crescimento, campanhas**); **(2) capacidade por instância medida no SLO** (**≈ 180 req/s neste serviço de 5 ms; use o joelho, não o máximo**); **(3) folga** (**utilização-alvo ≈ 70%: 125 req/s por núcleo**); **(4) redundância** (**N+1 ou perda de uma zona**); **(5) limites a jusante** (**banco, pools, filas, APIs**); **(6) custo e plano de autoscaling** (**tempo de aquecimento; métricas de escala; limites**); **(7) revisão com métricas reais e novos testes a cada mudança significativa.**
**Exemplo (ilustrativo; números do laboratório):** **pico previsto de 3.000 req/s e 125 req/s por instância de um núcleo ⇒ 24 instâncias + 1 de reserva = 25.** **Se o banco só sustenta 1.500 consultas/s, o gargalo muda para ele: dimensione as duas pontas.**

### Executado e não executado
**Executado:** **dois geradores de carga em Node (fechado e aberto), servidor travado e servidor de CPU, degraus de 50 a 210 req/s.** **Não executado:** **k6, wrk2, vegeta, autocannon, testes distribuídos, soak de horas, testes de estresse e recuperação, autoscaling, testes em ambiente de produção.**`,
  concepts: [
    { term: 'Teste de carga', def: 'Experimento que submete o sistema a uma carga controlada para medir desempenho e capacidade.' },
    { term: 'Laço fechado', def: 'Modelo de gerador em que cada cliente envia a próxima requisição só após receber a resposta.' },
    { term: 'Laço aberto', def: 'Modelo em que as requisições chegam a uma taxa fixa, independente das respostas.' },
    { term: 'Omissão coordenada', def: 'Viés de medição em que o gerador deixa de enviar requisições enquanto o servidor está lento, subestimando a latência de cauda.' },
    { term: 'Joelho da curva', def: 'Ponto em que a latência começa a subir de forma acentuada com o aumento da carga.' },
    { term: 'Teste de soak', def: 'Teste de longa duração para revelar vazamentos e degradações lentas.' },
    { term: 'Think time', def: 'Pausa simulada entre ações de um usuário virtual.' },
    { term: 'Capacidade com SLO', def: 'Maior carga sustentada que mantém os indicadores dentro do objetivo de nível de serviço.' }
  ],
  examples: R`**Analogia:** **o ônibus que quebra por um minuto.** **Se você conta apenas os passageiros que estavam dentro (laço fechado), só vê quem se atrasou; os que chegaram ao ponto e esperaram o minuto inteiro (laço aberto) não entram na estatística.** **E o joelho da curva é a lotação: o ônibus anda bem até 90% dos assentos e, a 97%, já há fila na porta.**

**Exemplo concreto (medido):** **servidor travado por 1 s: laço fechado p99 = 8,1 ms e 10 requisições lentas; laço aberto p99 = 938 ms e 97 lentas; servidor de CPU de 5 ms: p99 de 7,6 ms a 180 req/s, 250 ms a 195 e 2,9 s a 210.**`,
  code: [
    { title: 'Gerador de laço aberto com latência desde o instante previsto (carga.mjs, trecho)', lang: 'javascript', code: R`async function aberto(taxa, duracaoMs, requisitar) {
  const t0 = process.hrtime.bigint(); const lat = []; const ps = [];
  for (let i = 0; i < Math.floor(taxa * duracaoMs / 1000); i++) {
    const previsto = (i * 1000) / taxa;                                     // quando DEVERIA ser enviada
    const agora = Number(process.hrtime.bigint() - t0) / 1e6; if (previsto > agora) await dormir(previsto - agora);
    const alvo = t0 + BigInt(Math.round(previsto * 1e6));
    ps.push(requisitar().then(() => lat.push(Number(process.hrtime.bigint() - alvo) / 1e6)));   // latência desde o previsto
  }
  await Promise.all(ps); return lat;
}`, notes: [{ l: 3, t: 'A taxa é fixa, não depende das respostas.' }, { l: 7, t: 'Medir desde o instante previsto evita a omissão coordenada.' }] },
    { title: 'Capacidade com SLO e instâncias', lang: 'javascript', code: R`const capacidadeComSlo = (degraus, sloP99Ms) => Math.max(0, ...degraus.filter((d) => d.p99 <= sloP99Ms).map((d) => d.taxa));
capacidadeComSlo([{ taxa: 150, p99: 7.3 }, { taxa: 180, p99: 7.6 }, { taxa: 195, p99: 250.5 }], 50);   // 180
const instancias = (pico, porInstancia, folga = 0.7, reserva = 1) => Math.ceil(pico / (porInstancia * folga)) + reserva;`, notes: [{ l: 1, t: 'Maior taxa cujo p99 respeita o SLO.' }] }
  ],
  bestPractices: ['Use laço aberto com taxa fixa para cargas de internet e meça a latência desde o instante previsto.', 'Suba a carga em degraus longos o bastante para formar filas e ache o joelho.', 'Use dados e acessos realistas, aquecimento descartado e repetições.', 'Garanta que o gerador não é o gargalo e registre as condições.', 'Dimensione pela capacidade com SLO (não pelo máximo), com folga de ≈ 70% e N+1.', 'Meça também os limites a jusante (banco, filas).', 'Automatize critérios de regressão no CI.'],
  mistakes: ['Laço fechado para concluir sobre cargas públicas.', 'Reportar média em vez de percentis.', 'Teste curto demais para formar filas.', 'Dados repetidos e cache quente.', 'Gerador saturado.', 'Ignorar os erros rápidos.', 'Extrapolar linearmente de ambientes pequenos.'],
  market: R`**Planejamento de capacidade e testes de carga** **são a base de SRE e de performance engineering;** **explicar omissão coordenada com números** **mostra experiência real com ferramentas de teste.**`,
  summary: R`Testes de carga em laço fechado, em que o próximo pedido espera a resposta, sofrem de omissão coordenada: com o servidor travado por 1 s, o laço fechado (10 clientes) reportou p99 de 8,1 ms e 10 requisições lentas, enquanto o laço aberto (100 req/s, latência desde o instante previsto) reportou p99 de 938 ms e 97 requisições lentas. Em degraus de taxa sobre um servidor de CPU de 5 ms (capacidade ≈ 200 req/s), o p99 ficou em 7,6 ms a 180 req/s, subiu a 250 ms a 195 e chegou a 2,9 s a 210: o joelho da curva define a capacidade com SLO (≈ 180 req/s), e o dimensionamento usa folga de ≈ 70% e N+1. Ferramentas como k6, wrk2 e autocannon, testes de soak e estresse não foram executados.`,
  refs: [REF.k6Models, REF.autocannon, REF.sreSlo, REF.tailAtScale],
  cards: [
    { q: 'O que é a omissão coordenada?', a: 'O gerador de laço fechado para de enviar requisições enquanto o servidor está lento e subestima a cauda (medido: p99 de 8,1 ms contra 938 ms no laço aberto).' },
    { q: 'Qual a diferença entre laço fechado e aberto?', a: 'No fechado cada cliente espera a resposta para enviar a próxima; no aberto as requisições chegam numa taxa fixa independentemente das respostas.' },
    { q: 'O que é o joelho da curva?', a: 'O ponto em que a latência dispara com o aumento da carga (medido: p99 de 7,6 ms a 180 req/s, 250 ms a 195 e 2,9 s a 210).' },
    { q: 'Como dimensionar a partir do teste?', a: 'Pela capacidade que respeita o SLO, com folga de ≈ 70% e N+1, verificando também os limites a jusante.' }
  ]
}
];
