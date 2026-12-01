// C8.6 — Escalabilidade. Aulas 1 a 4 (gargalos, cache, pool de conexões, rate limiting).
import { REF as B } from './c84-a.mjs';
import { REF as RS } from './c83-a.mjs';
const R = String.raw;

export const REF = {
  ...B,
  tailAtScale: RS.tailAtScale, sreSlo: RS.sreSlo, awsShedding: RS.awsShedding, sreOverload: RS.sreOverload,
  msCompeting: { title: 'Microsoft Learn — Competing Consumers pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers', kind: 'guia' },
  gregg: { title: 'Brendan Gregg — The USE Method', url: 'https://www.brendangregg.com/usemethod.html', kind: 'artigo' },
  nodeCluster: { title: 'Node.js — Cluster', url: 'https://nodejs.org/api/cluster.html', kind: 'doc' },
  mdnCache: { title: 'MDN — HTTP caching', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching', kind: 'doc' },
  rfc9111: { title: 'RFC 9111 — HTTP Caching', url: 'https://datatracker.ietf.org/doc/html/rfc9111', kind: 'rfc' },
  redisEviction: { title: 'Redis — Key eviction', url: 'https://redis.io/docs/latest/develop/reference/eviction/', kind: 'doc' },
  awsCaching: { title: 'AWS Builders’ Library — Caching challenges and strategies', url: 'https://aws.amazon.com/builders-library/caching-challenges-and-strategies/', kind: 'artigo' },
  pgConnections: { title: 'PostgreSQL — Connections and Authentication (max_connections)', url: 'https://www.postgresql.org/docs/17/runtime-config-connection.html', kind: 'doc' },
  nodePg: { title: 'node-postgres — Pooling', url: 'https://node-postgres.com/features/pooling', kind: 'doc' },
  pgWiki: { title: 'PostgreSQL Wiki — Number Of Database Connections', url: 'https://wiki.postgresql.org/wiki/Number_Of_Database_Connections', kind: 'doc' },
  redisRate: { title: 'Redis — Rate limiting (padrões com INCR)', url: 'https://redis.io/glossary/rate-limiting/', kind: 'doc' },
  redisEval: { title: 'Redis — Scripting com Lua (EVAL)', url: 'https://redis.io/docs/latest/develop/programmability/eval-intro/', kind: 'doc' },
  rfc6585: { title: 'RFC 6585 — 429 Too Many Requests', url: 'https://datatracker.ietf.org/doc/html/rfc6585#section-4', kind: 'rfc' }
};

export const lessonsA = [
{
  id: 'scal-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['gargalo', 'USE', 'Little', 'CPU', 'E/S', 'cluster', 'Amdahl', 'saturação'],
  title: 'Gargalos: encontrar o recurso que limita, medir a saturação e escalar o que importa',
  objectives: ['Aplicar o método USE (utilização, saturação, erros) para localizar o gargalo', 'Distinguir cargas limitadas por E/S e por CPU e prever o comportamento de cada uma', 'Medir a escala horizontal de um servidor Node com cluster e interpretar a eficiência', 'Relacionar latência, concorrência e vazão com a lei de Little'],
  intro: R`**"Vamos escalar" sem saber o gargalo é gastar dinheiro no componente errado.** **Todo sistema tem um recurso que satura primeiro, e só aliviá-lo muda a vazão.** **Aqui você mede, num servidor Node real, uma requisição de E/S que escala com a concorrência até 12 mil req/s e uma de CPU que trava em 197 req/s, e vê o cluster multiplicar a CPU por 7,2 com 8 processos.**`,
  theory: R`### Procurar o gargalo, não o culpado
**O gargalo é o recurso que, saturado, limita a vazão total** (**CPU, memória, E/S de disco, rede, conexões de banco, locks, uma fila, um serviço externo**). **Método USE** (**Brendan Gregg**) **para cada recurso: *Utilização* (quanto do tempo/capacidade está ocupado), *Saturação* (trabalho esperando: filas, esperas) e *Erros*.** **Recurso com alta utilização e saturação é o suspeito; só depois se escala.**
**Ferramentas:** **CPU (§top§, perfil de CPU, C8.7), memória (heap, GC), disco (§iostat§), rede, e as métricas do próprio serviço** (**latência por percentil, fila, conexões em uso, tempo de espera por conexão**). **Meça sob carga realista; um gargalo muda de lugar depois de corrigido.**

### Dois tipos de carga em Node
**Medido (um processo Node; clientes simultâneos em laço fechado):**
| Clientes | Requisição de **E/S** (espera de 20 ms, sem CPU) | Requisição de **CPU** (5 ms de processamento) |
|---|---|---|
| **1** | **49 req/s**, 20,6 ms | **190 req/s**, 5,2 ms |
| **4** | **192 req/s**, 20,9 ms | **196 req/s**, p50 15,4 ms |
| **16** | **784 req/s**, 20,4 ms | **198 req/s**, p50 76 ms |
| **64** | **3.121 req/s**, 20,6 ms | **196 req/s**, p50 321 ms |
| **256** | **12.131 req/s**, 20,6 ms (p99 33,5) | **197 req/s**, p50 873 ms |
**Leituras:**
- **E/S:** **o laço de eventos não bloqueia na espera; a vazão cresce linearmente com a concorrência (vazão ≈ clientes ÷ 20 ms) e a latência não muda.** **O limite ainda não apareceu aos 256 clientes: está em outro recurso** (**conexões, memória, a dependência que se espera**).
- **CPU:** **um processo tem UMA thread de JavaScript: satura em 1 ÷ 5 ms = 200 req/s; mais clientes só ENFILEIRAM.** **A vazão fica em ≈ 197 e a latência cresce como clientes ÷ 197 (*lei de Little*: L = λ × W): 64 clientes → ≈ 325 ms; 256 → ≈ 1.300 ms.** **Colocar mais clientes (ou mais usuários) num processo saturado só piora a latência.**
**Consequência:** **diagnostique antes: se a latência cresce com a concorrência e a vazão estagna, há saturação; o que satura?** **Para E/S, o remédio é mais concorrência até o próximo limite; para CPU, mais núcleos/processos, menos trabalho por requisição ou deslocar o trabalho** (**fila e *workers*; C8.7: perfis**).

### Escala horizontal com cluster
**O módulo §cluster§ do Node cria processos que compartilham a mesma porta; o sistema operacional distribui as conexões.** **Medido (requisição de CPU de 5 ms, 64 clientes; máquina de 8 núcleos, gerador na mesma máquina):**
| Processos | Vazão | Ganho | Eficiência | p99 |
|---|---|---|---|---|
| **1** | **194 req/s** | **1,00x** | **100%** | **2.098 ms** |
| **2** | **385 req/s** | **1,99x** | **99%** | **1.894 ms** |
| **4** | **764 req/s** | **3,94x** | **99%** | **348 ms** |
| **8** | **1.395 req/s** | **7,20x** | **90%** | **92 ms** |
**A escala foi quase linear até 4 e caiu para 90% com 8:** **os 8 núcleos também precisam atender o gerador de carga, o sistema operacional e os outros processos da máquina.** **O p99 caiu de 2,1 s para 92 ms: com mais processos a fila encurta.**
**Eficiência = ganho ÷ processos.** **Por que cai:** **partes seriais** (**um lock, um banco, uma fila compartilhada**: ***lei de Amdahl***: **o ganho máximo é 1 ÷ (parte serial + parte paralela ÷ N)**; **com 5% de parte serial, o teto é 20x, e com 8 processos 5,9x**), **custo de coordenação** (***Universal Scalability Law***: **contenção e coerência derrubam a vazão até para valores menores com mais nós**) **e recursos compartilhados** (**o gargalo desloca-se para o banco**).
**Aviso:** **este experimento tem a parte serial praticamente zerada (cada requisição é puro CPU e independente); em um sistema real a eficiência cai mais rápido.**

### Escalar vertical, horizontal e o que não escala
- **Vertical** (**máquina maior**): **simples, sem mudar o código; limite físico, preço superlinear, ponto único de falha.**
- **Horizontal** (**mais instâncias**): **exige serviços sem estado, balanceamento** (**aula 5**), **dados compartilhados escaláveis** (**cache, replicas, partições**) **e tolerância a falhas parciais.** **Melhor para disponibilidade.**
- **O que não escala horizontalmente por si só:** **um banco relacional de nó único** (**leituras escalam com réplicas; escritas, com particionamento**), **um lock global, um contador, uma fila de uma partição.**
**Regra:** **escale o gargalo, na ordem de menor custo:** **(1) elimine trabalho** (**cache, índices, algoritmo**), **(2) concorrência/paralelismo** (**pool, workers**), **(3) mais instâncias, (4) máquinas maiores, (5) redesenho** (**particionamento, assíncrono**).

### Sem estado
**Para escalar horizontalmente, a instância não pode guardar o que as outras precisam:** **sessão em armazenamento compartilhado (Redis) ou em token assinado; arquivos em armazenamento de objetos; *caches* locais toleram inconsistência ou usam invalidação; agendamentos com trava distribuída.** **Cuidado: requisições "pegajosas" (*sticky*) escondem o problema e atrapalham o rebalanceamento.**

### Planejar a capacidade com os números
**Dados:** **tamanho do trabalho por requisição** (**5 ms de CPU**), **capacidade por instância** (**≈ 197 req/s num núcleo; usar ≤ 70% para folga: ≈ 140 req/s; C8.3, aula 4**), **pico esperado** (**3.000 req/s ⇒ 3.000 ÷ 140 ≈ 22 processos de um núcleo, mais N+1**). **Meça a capacidade; não a estime.**

### Armadilhas
- **Escalar o que não é o gargalo** (**mais servidores quando o banco é o limite: o ganho é zero e o banco cai primeiro**).
- **Confiar na média** (**p99 conta**).
- **Testar com o gerador na mesma máquina e concluir sobre produção** (**viés conhecido e declarado aqui**).
- **Contar respostas que chegaram depois da janela:** **a primeira versão deste experimento fez isso e "mediu" até 323 req/s para um servidor de capacidade 200; corrigida para contar só o que termina dentro da janela.**

### Executado e não executado
**Executado:** **servidor Node com requisições de E/S e de CPU; cluster com 1, 2, 4 e 8 processos.** **Não executado:** **autoscaling, balanceadores reais, perfis de CPU (C8.7), Amdahl e USL ajustadas a dados, vários hosts.**`,
  concepts: [
    { term: 'Gargalo', def: 'Recurso que, ao saturar, limita a vazão total do sistema.' },
    { term: 'Método USE', def: 'Análise de cada recurso por utilização, saturação e erros.' },
    { term: 'Saturação', def: 'Situação em que trabalho espera por um recurso, formando fila.' },
    { term: 'Lei de Little', def: 'L = λ × W: itens no sistema = taxa de chegada × tempo no sistema.' },
    { term: 'Lei de Amdahl', def: 'O ganho máximo de paralelizar é limitado pela fração serial do trabalho.' },
    { term: 'Eficiência de escala', def: 'Ganho de vazão dividido pelo número de recursos adicionados.' },
    { term: 'Cluster (Node)', def: 'Módulo que cria processos filhos compartilhando a mesma porta para usar vários núcleos.' },
    { term: 'Serviço sem estado', def: 'Serviço em que qualquer instância atende qualquer requisição porque o estado fica fora dela.' }
  ],
  examples: R`**Analogia:** **o caixa do supermercado**: **se a fila anda devagar porque a máquina de cartão trava, contratar mais empacotadores (E/S) não adianta; abrir mais caixas (processos) ajuda, até a cabine de fiscalização na saída (parte serial) virar o novo limite.**

**Exemplo concreto (medido):** **requisição de CPU de 5 ms: 197 req/s com qualquer concorrência acima de 4, latência p50 de 321 ms com 64 clientes; com 8 processos, 1.395 req/s e p99 de 92 ms (7,2x, 90% de eficiência).** **Requisição de E/S de 20 ms: 12.131 req/s com 256 clientes sem mudar a latência.**`,
  code: [
    { title: 'Servidor com cluster (servidor.mjs, trecho)', lang: 'javascript', code: R`import cluster from 'node:cluster';
import http from 'node:http';
const WORKERS = Number(process.env.WORKERS || 1);
if (WORKERS > 1 && cluster.isPrimary) { for (let i = 0; i < WORKERS; i++) cluster.fork(); }   // um processo por núcleo
else http.createServer((req, res) => { /* trabalho de CPU de 5 ms */ res.end('ok'); }).listen(8080);`, notes: [{ l: 4, t: 'Os filhos compartilham a porta; o SO distribui as conexões.' }] },
    { title: 'Capacidade, Little e eficiência', lang: 'javascript', code: R`const capacidadeProcesso = (cpuMs) => 1000 / cpuMs;              // 5 ms → 200 req/s
const latenciaEsperada = (clientes, vazao) => clientes / vazao;     // Little: W = L / λ
const eficiencia = (vazaoN, vazao1, n) => vazaoN / vazao1 / n;      // 1395 / 194 / 8 ≈ 0,90
const instancias = (pico, capacidade, folga = 0.7, reserva = 1) => Math.ceil(pico / (capacidade * folga)) + reserva;`, notes: [{ l: 2, t: 'Com saturação, a latência cresce com a concorrência.' }] }
  ],
  bestPractices: ['Localize o gargalo com USE antes de escalar.', 'Diferencie cargas de E/S e de CPU e dimensione cada uma.', 'Meça a eficiência de escala e observe onde ela cai.', 'Mantenha os serviços sem estado para escalar horizontalmente.', 'Escale o gargalo na ordem de menor custo: menos trabalho, concorrência, instâncias, máquinas.', 'Dimensione com folga (≈ 70%) e N+1.', 'Declare o viés do teste (gerador na mesma máquina) e use janelas de medição corretas.'],
  mistakes: ['Escalar o componente errado.', 'Esperar que mais clientes aumentem a vazão de um processo saturado.', 'Confiar só na média de latência.', 'Estado de sessão em memória da instância.', 'Ignorar o banco como próximo gargalo.', 'Contar respostas fora da janela de medição.', 'Extrapolar a eficiência do laboratório para sistemas com partes seriais.'],
  market: R`**Diagnosticar o gargalo e dimensionar a capacidade com números** **é o centro de entrevistas de System Design e de SRE;** **a diferença entre carga de E/S e de CPU em Node é pergunta recorrente.**`,
  summary: R`O gargalo é o recurso que satura primeiro, localizado com o método USE. Medido num servidor Node: a requisição de E/S de 20 ms escalou de 49 a 12.131 req/s (1 a 256 clientes) com latência constante, enquanto a de CPU de 5 ms saturou em cerca de 197 req/s com qualquer concorrência acima de 4 e a latência cresceu como clientes ÷ vazão (p50 de 5,2 a 873 ms). Com cluster de 1, 2, 4 e 8 processos a vazão foi de 194 a 1.395 req/s (7,2x, 90% de eficiência) e o p99 caiu de 2.098 ms para 92 ms. Escale na ordem de menor custo, mantenha os serviços sem estado e meça. Autoscaling, balanceadores reais e perfis de CPU não foram executados.`,
  refs: [REF.gregg, REF.nodeCluster, REF.sreSlo, REF.tailAtScale],
  cards: [
    { q: 'O que é o método USE?', a: 'Para cada recurso, observar utilização, saturação e erros para achar o gargalo.' },
    { q: 'Por que a vazão de uma requisição de CPU estagnou em ≈ 197 req/s?', a: 'Um processo Node tem uma thread de JavaScript: 1 ÷ 5 ms = 200 req/s; mais clientes só formam fila.' },
    { q: 'Qual foi a eficiência do cluster com 8 processos?', a: '90% (ganho de 7,2x); a parte restante vai para o gerador de carga e o sistema na mesma máquina.' },
    { q: 'O que a lei de Little diz da latência sob saturação?', a: 'W = L ÷ λ: com 64 clientes e 197 req/s, ≈ 325 ms.' }
  ]
},
{
  id: 'scal-02', moduleId: 'm1', order: 2, minutes: 95, tags: ['cache', 'cache-aside', 'Redis', 'hit ratio', 'stampede', 'invalidação', 'TTL', 'ETag', 'CDN'],
  title: 'Cache: cache-aside, hit ratio, debandada, invalidação e cache HTTP, medidos com Redis real',
  objectives: ['Implementar cache-aside e medir o ganho de latência e a redução de carga no banco', 'Relacionar hit ratio, tamanho do cache e distribuição de acesso', 'Evitar a debandada (cache stampede) com coalescência e travas', 'Escolher entre TTL, invalidação e atualização na escrita e usar cache HTTP (ETag, 304, CDN)'],
  intro: R`**Cache é a forma mais barata de escalar leituras: o trabalho mais rápido é o que não se faz.** **Também é fonte clássica de bugs: dados velhos, debandadas, caches frios.** **Aqui você mede um cache-aside com Redis real em frente a um banco de 20 ms (de 2.484 para 37.491 req/s), vê o hit ratio por capacidade numa distribuição Zipf, a debandada de 200 requisições e o custo de dados velhos.**`,
  theory: R`### Cache-aside (carregamento sob demanda)
**A aplicação consulta o cache; em falta (*miss*), busca na fonte, grava no cache e devolve.**
§§§
valor = cache.get(chave)
se nulo: valor = banco.ler(chave); cache.set(chave, valor, TTL)
devolve valor
§§§
**Medido (20.000 leituras, 1.000 chaves, distribuição Zipf, banco de 20 ms, 50 clientes):**
| | Vazão | p50 | Chamadas ao banco |
|---|---|---|---|
| **sem cache** | **2.484 req/s** | **20,3 ms** | **20.000** |
| **cache-aside no Redis (TTL 60 s)** | **37.491 req/s** | **0,14 ms** | **1.136 (94,3% evitadas)** |
**O p99 do cache ficou em 20,7 ms: as faltas pagam o banco.** **As 1.136 chamadas incluem as 1.000 chaves distintas (faltas obrigatórias) e 136 faltas simultâneas na partida a frio** (**duas requisições pela mesma chave antes da primeira gravar**). **A latência média depende do hit ratio:** **tempo = hit × T_cache + (1 − hit) × T_banco.**

### Hit ratio, tamanho e distribuição
**O acesso real é muito desigual (*Zipf*): neste experimento, as 10 chaves mais populares (1%) recebem 38,8% das leituras.** **Por isso um cache pequeno já ajuda muito.** **Medido (LRU em processo, mesma trilha):**
| Capacidade | Hit ratio |
|---|---|
| **1% das chaves** | **20,9%** |
| **5%** | **45,5%** |
| **10%** | **57,0%** |
| **30%** | **76,1%** |
| **100%** | **95,1%** |
**Retornos decrescentes:** **os primeiros 5% dão 45%, os 5% seguintes só 11,5 pontos.** **Mesmo com 100% das chaves o hit ratio é 95,1%: os 4,9% restantes são as faltas obrigatórias da primeira leitura (*compulsory misses*).** **Políticas de remoção:** **LRU (a menos recente), LFU (a menos frequente), TTL; o Redis oferece §maxmemory§ com §allkeys-lru§/§allkeys-lfu§.** **Dimensione pelo conjunto quente, não pelo total; meça o hit ratio em produção** (**métrica de primeira classe**).

### Debandada (*cache stampede*, *thundering herd*)
**Uma chave quente expira (ou o cache esfria) e centenas de requisições simultâneas veem a falta e vão ao banco ao mesmo tempo.** **Medido (200 requisições simultâneas à chave quente expirada):**
| Estratégia | Chamadas ao banco |
|---|---|
| **cache-aside ingênuo** | **200** |
| **coalescência no processo (*single-flight*: as demais esperam a primeira)** | **1** |
| **trava distribuída no Redis (§SET lock NX PX§) em 4 conexões** | **1** |
**Defesas:** **coalescência (uma busca por chave por processo), trava distribuída com tempo limite** (**quem não pega a trava espera e relê o cache**), **TTL com *jitter*** (**evita expirações sincronizadas**), ***refresh* antecipado** (**renova antes de expirar**), **servir dados ligeiramente velhos enquanto uma renovação ocorre** (***stale-while-revalidate***), **aquecimento do cache.** **A trava precisa de tempo limite** (**quem a tem pode morrer**) **e o dono deve apagá-la só se ainda for dele.**

### Dados velhos: TTL, invalidação ou atualização
**Medido (uma chave atualizada 1.000 vezes, lida logo após cada escrita):**
| Estratégia | Leituras velhas |
|---|---|
| **só TTL (a escrita não toca o cache)** | **999 de 1.000** |
| **invalidar (§DEL§) depois do commit** | **0** |
| **atualizar o cache (§SET§) na escrita** | **0** |
**TTL sozinho é a escolha mais simples e a que mais serve dados velhos: até o fim do TTL todos os leitores veem o valor antigo.** **Invalidação na escrita dá consistência muito melhor, mas exige disciplina** (**todo caminho de escrita invalida; ordem: grave no banco e depois invalide, e mesmo assim uma leitura concorrente pode regravar o valor antigo: use TTL como rede de segurança, e versões ou eventos de invalidação**). **O cache pode ser invalidado por eventos** (**C8.2**). **Escolha pelo custo do dado velho:** **catálogo (minutos)** **×** **saldo (nunca).**
**Também:** **cache negativo** (**guardar "não existe" por pouco tempo**), **evitar caches de dados personalizados sem a chave do usuário** (**vazamento entre usuários: falha de segurança**), **cuidado com dados pessoais em caches compartilhados (LGPD)**.

### Onde cachear
**Cliente/navegador, CDN/borda, proxy reverso, cache de aplicação (processo ou Redis), cache do banco/consulta, resultados pré-computados (*materialized views*).** **Quanto mais perto do usuário, menor a latência e mais difícil invalidar.**
**Cache HTTP:** **o servidor envia §Cache-Control§ (§max-age§, §no-cache§, §s-maxage§), §ETag§ e §Last-Modified§; o cliente/CDN revalida com §If-None-Match§.** **Medido:** **primeira resposta de 51.200 bytes (HTTP 200); revalidação com §If-None-Match§: HTTP 304 com 0 byte de corpo** (**economiza banda, ainda paga uma ida e volta**). **CDN:** **réplicas geográficas de conteúdo estático e cacheável; reduz latência e carga na origem; exige regras de cache, invalidação por URL/tag e cuidado com conteúdo personalizado** (**não executado aqui**).

### Cache local x distribuído
**Cache em processo é o mais rápido (sem rede) e inconsistente entre instâncias; Redis é compartilhado e consistente entre instâncias, com uma ida e volta de rede (≈ 0,14 ms medidos) e um novo ponto de falha.** **Em camadas (L1 local pequeno + L2 Redis) combinam as vantagens, com invalidação mais complexa.** **O cache não pode ser a fonte da verdade: o sistema deve funcionar (mais devagar) sem ele, e o banco precisa suportar a carga de um cache frio** (**planeje para esse dia**).

### Armadilhas
- **Cache sem métricas de hit ratio.**
- **Chaves mal construídas** (**sem versão, sem usuário/idioma**).
- **TTL único para tudo.**
- **Invalidar antes de gravar o banco.**
- **Debandada na partida a frio ou na expiração sincronizada.**
- **Cache que esconde um problema de desempenho do banco** (**que reaparece na primeira falta**).

### Executado e não executado
**Executado:** **cache-aside em Redis 8.12.0, hit ratio de LRU em processo, debandada com três estratégias, dados velhos, ETag/304.** **Não executado:** **CDN, stale-while-revalidate, cache em camadas, §maxmemory§ e políticas de remoção do Redis, cache de resultados de consulta do banco.**`,
  concepts: [
    { term: 'Cache-aside', def: 'Padrão em que a aplicação consulta o cache e, em falta, busca na fonte e grava no cache.' },
    { term: 'Hit ratio', def: 'Fração das leituras atendidas pelo cache.' },
    { term: 'Distribuição Zipf', def: 'Distribuição em que poucos itens recebem a maior parte dos acessos.' },
    { term: 'Cache stampede', def: 'Surto de requisições simultâneas ao banco quando uma chave quente expira ou o cache esfria.' },
    { term: 'Single-flight', def: 'Coalescência de requisições simultâneas pela mesma chave em uma só busca à fonte.' },
    { term: 'Invalidação', def: 'Remoção ou atualização de uma entrada do cache quando o dado de origem muda.' },
    { term: 'ETag', def: 'Identificador de versão de um recurso usado na revalidação condicional (If-None-Match).' },
    { term: 'CDN', def: 'Rede de servidores de borda que guardam cópias de conteúdo próximo dos usuários.' }
  ],
  examples: R`**Analogia:** **a biblioteca com a prateleira de "mais pedidos" na entrada.** **Os livros populares (Zipf) saem da prateleira sem ir ao depósito (banco); se o livro mais pedido some da prateleira de repente, 200 pessoas correm ao depósito ao mesmo tempo (debandada) até o bibliotecário dizer "um de cada vez, e eu trago para todos" (single-flight).**

**Exemplo concreto (medido):** **de 2.484 para 37.491 req/s com cache-aside em Redis (94,3% das chamadas ao banco evitadas); 200 requisições simultâneas à chave quente: 200 chamadas ao banco sem proteção e 1 com coalescência ou trava; só TTL deixou 999 de 1.000 leituras velhas, invalidar na escrita 0.**`,
  code: [
    { title: 'Cache-aside com coalescência (single-flight) em Redis', lang: 'javascript', code: R`const voo = new Map();                                         // buscas em andamento por chave
async function ler(chave) {
  const em = await redis.get('c:' + chave); if (em !== null) return em;
  if (!voo.has(chave)) voo.set(chave, banco.ler(chave).then(async (v) => {
    await redis.set('c:' + chave, v, { EX: 60 + Math.floor(Math.random() * 10) });   // TTL com jitter
    voo.delete(chave); return v; }));
  return voo.get(chave);                                       // todos esperam a mesma busca
}`, notes: [{ l: 5, t: 'Jitter evita expirações sincronizadas.' }, { l: 7, t: 'Uma busca por chave por processo.' }] },
    { title: 'Latência média e hit ratio de um LRU', lang: 'javascript', code: R`const latenciaMedia = (hit, tCache, tBanco) => hit * tCache + (1 - hit) * tBanco;   // 0,943 × 0,14 + 0,057 × 20 ≈ 1,3 ms
function hitRatioLRU(trilha, capacidade) {
  const m = new Map(); let hits = 0;
  for (const k of trilha) { if (m.has(k)) { hits++; const v = m.get(k); m.delete(k); m.set(k, v); } else { m.set(k, 1); if (m.size > capacidade) m.delete(m.keys().next().value); } }
  return hits / trilha.length;
}`, notes: [{ l: 5, t: 'Map mantém a ordem de inserção: o primeiro é o menos recente.' }] }
  ],
  bestPractices: ['Meça o hit ratio e a latência por camada.', 'Dimensione o cache pelo conjunto quente.', 'Proteja chaves quentes contra a debandada (coalescência, trava, jitter, refresh).', 'Escolha TTL, invalidação ou atualização conforme o custo do dado velho; invalide depois de gravar.', 'Inclua versão e contexto (usuário, idioma) nas chaves; nunca compartilhe dados personalizados.', 'Planeje o cache frio: o banco deve suportá-lo.', 'Use cache HTTP e CDN para conteúdo estático.'],
  mistakes: ['Só TTL em dados que mudam.', 'Debandada na expiração de chaves quentes.', 'Cache sem métrica.', 'Invalidar antes de gravar o banco.', 'Chave sem usuário em dados personalizados.', 'Tratar o cache como fonte da verdade.', 'Cache local sem lidar com inconsistência entre instâncias.'],
  market: R`**Cache é pergunta certa em qualquer entrevista de desempenho;** **explicar debandada, invalidação e hit ratio por distribuição de acesso** **demonstra maturidade.**`,
  summary: R`Cache-aside com Redis real em frente a um banco de 20 ms elevou a vazão de 2.484 para 37.491 req/s e evitou 94,3% das chamadas ao banco. O hit ratio depende da distribuição de acesso (Zipf: 1% das chaves recebem 38,8% das leituras): um LRU de 5% das chaves deu 45,5% e de 100% deu 95,1% (faltas obrigatórias). Na debandada de 200 requisições simultâneas, o cache ingênuo fez 200 chamadas ao banco e a coalescência e a trava distribuída fizeram 1. Só TTL deixou 999 de 1.000 leituras velhas; invalidar ou atualizar na escrita, 0. Cache HTTP: 304 com 0 byte. CDN, stale-while-revalidate e cache em camadas não foram executados.`,
  refs: [REF.awsCaching, REF.mdnCache, REF.rfc9111, REF.redisEviction, REF.msCompeting],
  cards: [
    { q: 'O que é a debandada de cache?', a: 'Uma chave quente expira e muitas requisições simultâneas vão ao banco juntas (medido: 200 chamadas sem proteção, 1 com coalescência).' },
    { q: 'Por que um cache pequeno já ajuda?', a: 'O acesso é desigual (Zipf): 5% das chaves deram 45,5% de hit ratio.' },
    { q: 'Por que só TTL é arriscado?', a: 'Serve dados velhos até o fim do TTL (medido: 999 de 1.000 leituras velhas).' },
    { q: 'O que o 304 economiza?', a: 'O corpo da resposta (51.200 bytes viraram 0), mas ainda paga uma ida e volta.' }
  ]
},
{
  id: 'scal-03', moduleId: 'm1', order: 3, minutes: 90, tags: ['pool de conexões', 'PostgreSQL', 'max_connections', 'Little', 'PgBouncer', 'dimensionamento'],
  title: 'Pool de conexões: por que conexões custam, como dimensionar o pool e o limite do PostgreSQL',
  objectives: ['Explicar o custo de abrir uma conexão por requisição e medir o ganho do pool', 'Dimensionar o pool para consultas de espera e de CPU e identificar o platô', 'Relacionar o pool, a lei de Little e o limite max_connections', 'Planejar vários serviços e instâncias compartilhando um banco (e o papel de um pooler externo)'],
  intro: R`**A conexão com o banco é o recurso mais caro e mais escasso do caminho de uma requisição.** **Abrir uma por consulta custa 7 ms; reaproveitar custa 0,13 ms.** **O banco tem um limite (100 por padrão no PostgreSQL) e cada conexão consome memória e um processo.** **Aqui você mede, num PostgreSQL 17 real, o ganho de ≈ 47x do pool, o tamanho ideal para consultas de espera e de CPU e o erro que aparece quando as conexões acabam.**`,
  theory: R`### O custo de uma conexão
**Abrir uma conexão com o PostgreSQL envolve TCP, autenticação, e a criação de um processo no servidor (um processo por conexão).** **Medido (PostgreSQL 17.12, loopback, 300 consultas §select 1§ em sequência):**
| | Consultas/s | p50 | p99 |
|---|---|---|---|
| **conexão nova por consulta** | **139** | **6,96 ms** | **10,2 ms** |
| **pool (conexões reaproveitadas)** | **6.596** | **0,132 ms** | **0,36 ms** |
**O pool foi ≈ 47 vezes mais rápido (e em rede real, com TLS, a diferença é maior).** **Cada conexão aberta também ocupa memória no servidor e um processo; milhares de conexões ociosas são um desperdício.**

### Como um pool funciona
**Um conjunto de conexões abertas e reutilizáveis:** **a requisição pede uma conexão, usa e devolve; se todas estão em uso, ESPERA numa fila** (**com tempo limite**). **Parâmetros:** **tamanho máximo e mínimo, tempo limite de espera, tempo de ociosidade, validação de conexões** (**verificar que não caíram**), **tempo máximo de vida** (**reciclar**). **Sempre devolva a conexão** (§finally§): **vazar conexões esgota o pool e trava a aplicação.** **Transações mantêm a conexão: transações longas esgotam o pool.**

### Tamanho do pool: consulta de espera
**Medido (§select pg_sleep(0.01)§: 10 ms sem uso de CPU; 100 clientes simultâneos; 1.000 consultas):**
| Pool | Consultas/s | p50 (inclui a espera na fila) |
|---|---|---|
| **1** | **96** | **1.047 ms** |
| **5** | **480** | **208 ms** |
| **10** | **960** | **104 ms** |
| **20** | **1.925** | **52 ms** |
| **50** | **4.787** | **20,5 ms** |
| **100** | **9.198** | **10,3 ms** |
**Vazão = pool ÷ 10 ms (linear): se a consulta espera (E/S, lock, outra chamada), mais conexões ajudam até o limite do banco.** **A latência do cliente é a fila de espera pelo pool + 10 ms** (**Little: 100 clientes ÷ vazão**). **O que mais aparece quando a "consulta" é uma espera: a falta de conexões vira latência, não erro.**

### Tamanho do pool: consulta de CPU
**Medido (soma de 150.000 números por consulta, ≈ 25 ms de CPU no servidor; 64 clientes; 800 consultas; máquina de 8 núcleos):**
| Pool | Consultas/s | p50 | p99 |
|---|---|---|---|
| **1** | **38** | **1.706 ms** | **1.848 ms** |
| **2** | **62** | **1.028 ms** | **1.091 ms** |
| **4** | **78** | **809 ms** | **918 ms** |
| **8** | **83** | **748 ms** | **907 ms** |
| **16** | **86** | **740 ms** | **941 ms** |
| **32** | **85** | **766 ms** | **1.135 ms** |
| **64** | **81** | **853 ms** | **1.640 ms** |
**Quando a consulta consome CPU, a vazão satura em ≈ 83 a 86 consultas/s a partir de 8 a 16 conexões (perto do número de núcleos: 8) e mais conexões só pioram a cauda (p99 de 941 ms com 16 para 1.640 ms com 64: concorrência demais disputando a CPU).** **Regra prática:** **para carga de CPU/disco, pool ≈ núcleos × 2 a 4 (o wiki do PostgreSQL usa "núcleos × 2 + discos" como ponto de partida), a ajustar por medição; mais conexões não criam capacidade, apenas enfileiram dentro do banco.** **Para espera (E/S, locks), mais conexões ajudam. A realidade fica entre os dois: meça com a sua carga.**

### Esgotamento do max_connections
**Medido (sem pool; 130 tentativas de conexão):** **100 aceitas e 30 recusadas com §sorry, too many clients already§; com as 100 abertas, uma conexão extra também foi recusada.** **O PostgreSQL reserva algumas conexões para superusuários, mas o limite vale para todos.** **Em produção:** **N instâncias da aplicação × tamanho do pool deve ser MENOR que o §max_connections§ menos a reserva.** **Exemplo: 20 instâncias × pool de 10 = 200 conexões; com §max_connections=100§ o sistema cai quando escala.** **Isso é o que mais derruba bancos em autoscaling:** **escalar a aplicação multiplica as conexões.**
**Soluções:** **pool menor por instância; um *pooler* externo** (**PgBouncer: multiplexa milhares de conexões de clientes em poucas do servidor, normalmente em modo de transação; atenção a recursos de sessão como §PREPARE§, §SET§, travas consultivas**; **não executado aqui**), **réplicas de leitura, filas para suavizar rajadas e aumento planejado do §max_connections§** (**com custo de memória**).

### Dimensionando com a lei de Little
**Conexões necessárias = taxa de consultas × tempo médio de cada consulta** (**500 consultas/s × 20 ms = 10 conexões em uso em média; some folga para picos**). **Se o pool está sempre cheio e a fila cresce, ou o pool é pequeno demais para consultas de espera, ou o banco/consultas são lentos demais: diagnostique o tempo da consulta primeiro** (**índices, planos; C3**). **Meça o tempo de espera pela conexão como métrica** (**é a assinatura da saturação**).

### Boas práticas
- **Um pool por processo, tamanho derivado de medição e do limite do banco.**
- **Tempo limite de espera pelo pool** (**falhar rápido e degradar, C8.3**).
- **Transações curtas; nada de chamadas de rede dentro de transações.**
- **Separe pools por criticidade** (**bulkhead: relatórios não devem esgotar o pool dos pedidos**).
- **Monitore conexões em uso, fila e erros de conexão.**
- **Cuidado com réplicas: o pool de leitura e o de escrita são separados.**

### Executado e não executado
**Executado:** **PostgreSQL 17.12 em Docker, pool de node-postgres 8.23.1, conexão por consulta x pool, tamanhos de 1 a 100, consultas de espera e de CPU, esgotamento de max_connections.** **Não executado:** **PgBouncer, réplicas de leitura, failover, TLS, transações longas, vazamento de conexões.**`,
  concepts: [
    { term: 'Pool de conexões', def: 'Conjunto de conexões abertas reutilizadas pelas requisições, com fila de espera quando todas estão em uso.' },
    { term: 'max_connections', def: 'Limite de conexões simultâneas aceitas pelo servidor PostgreSQL.' },
    { term: 'PgBouncer', def: 'Pooler externo que multiplexa muitas conexões de clientes em poucas conexões com o PostgreSQL.' },
    { term: 'Tempo limite de espera pelo pool', def: 'Tempo máximo que uma requisição aguarda uma conexão livre antes de falhar.' },
    { term: 'Vazamento de conexão', def: 'Conexão obtida e não devolvida ao pool, esgotando-o aos poucos.' },
    { term: 'Consulta de espera', def: 'Consulta cujo tempo é dominado por espera (E/S, travas) e não por CPU.' },
    { term: 'Reserva de conexões', def: 'Conexões do banco guardadas para administração e fora do limite das aplicações.' },
    { term: 'Pooler em modo de transação', def: 'Modo em que a conexão do servidor é emprestada ao cliente apenas durante cada transação.' }
  ],
  examples: R`**Analogia:** **o táxi de ponto.** **Chamar um táxi novo para cada corrida (conexão por consulta) custa o deslocamento até você; manter uma frota no ponto (pool) atende na hora.** **Mas se a frota é maior que as vagas do estacionamento (max_connections), os carros excedentes são barrados.** **E com 8 estradas livres (núcleos), colocar 64 táxis nelas só congestiona.**

**Exemplo concreto (medido):** **139 consultas/s com conexão por consulta contra 6.596 com pool; consulta de espera: 96 consultas/s com pool de 1 e 9.198 com pool de 100; consulta de CPU: platô em ≈ 85 consultas/s a partir de 8 a 16 conexões e p99 de 1.640 ms com 64; 130 tentativas sem pool: 100 aceitas e 30 recusadas.**`,
  code: [
    { title: 'Pool com node-postgres e limites explícitos', lang: 'javascript', code: R`import pg from 'pg';
const pool = new pg.Pool({ host, user, password, database,
  max: 10,                          // por processo: instâncias × max < max_connections
  connectionTimeoutMillis: 2000,    // falha rápida se não houver conexão livre
  idleTimeoutMillis: 30000 });
async function consulta(sql, params) { return (await pool.query(sql, params)).rows; }   // devolve a conexão sozinho
async function transacao(fn) { const c = await pool.connect(); try { await c.query('begin'); const r = await fn(c); await c.query('commit'); return r; }
  catch (e) { await c.query('rollback'); throw e; } finally { c.release(); } }`, notes: [{ l: 3, t: 'Multiplique pelo número de instâncias.' }, { l: 8, t: 'Sempre liberar a conexão.' }] },
    { title: 'Dimensionamento a partir de Little e do limite do banco', lang: 'javascript', code: R`const conexoesEmUso = (consultasPorSeg, tempoMs) => consultasPorSeg * tempoMs / 1000;     // 500 × 20 ms → 10
const poolPorInstancia = (maxConexoesBanco, reserva, instancias) => Math.floor((maxConexoesBanco - reserva) / instancias);   // (100 − 10) / 20 → 4`, notes: [{ l: 2, t: 'Escalar instâncias reduz o pool possível por instância.' }] }
  ],
  bestPractices: ['Sempre use pool e devolva as conexões (finally).', 'Dimensione o pool por medição e pela soma de todas as instâncias contra o max_connections.', 'Defina tempo limite de espera pelo pool e falhe rápido.', 'Mantenha transações curtas.', 'Separe pools por criticidade.', 'Use um pooler externo (PgBouncer) quando as conexões de clientes forem muitas.', 'Monitore em uso, fila de espera e erros de conexão.'],
  mistakes: ['Conexão por requisição.', 'Pool grande demais para consultas de CPU.', 'Escalar a aplicação sem recalcular o total de conexões.', 'Vazar conexões.', 'Chamar serviços externos dentro de transações.', 'Pool único para cargas de criticidades diferentes.', 'Aumentar o max_connections em vez de resolver as consultas lentas.'],
  market: R`**Pool de conexões e limites do banco** **são causa recorrente de incidentes em autoscaling;** **explicar a conta instâncias × pool e o platô de CPU** **mostra experiência em produção.**`,
  summary: R`Abrir uma conexão por consulta custa ≈ 7 ms; o pool reaproveita (139 contra 6.596 consultas/s num PostgreSQL 17.12, ≈ 47x). Para consultas de espera a vazão é pool ÷ 10 ms (96 consultas/s com 1 conexão e 9.198 com 100); para consultas de CPU o platô aparece em ≈ 85 consultas/s com 8 a 16 conexões (próximo dos 8 núcleos) e mais conexões pioram a cauda (p99 de 941 para 1.640 ms). Sem pool, 130 tentativas resultaram em 100 aceitas e 30 recusadas (too many clients). O total de instâncias × pool precisa caber no max_connections; um pooler externo ajuda. PgBouncer, réplicas e vazamento de conexões não foram executados.`,
  refs: [REF.pgConnections, REF.nodePg, REF.pgWiki, REF.sreOverload],
  cards: [
    { q: 'Quanto o pool ganhou sobre a conexão por consulta?', a: '≈ 47x (139 contra 6.596 consultas/s).' },
    { q: 'Por que um pool maior não ajuda consultas de CPU?', a: 'A CPU do banco satura: o platô veio com 8 a 16 conexões e a cauda piorou com 64.' },
    { q: 'Como o autoscaling derruba o banco?', a: 'Instâncias × tamanho do pool pode ultrapassar o max_connections.' },
    { q: 'O que faz um pooler como o PgBouncer?', a: 'Multiplexa muitas conexões de clientes em poucas conexões reais com o PostgreSQL.' }
  ]
},
{
  id: 'scal-04', moduleId: 'm2', order: 4, minutes: 90, tags: ['rate limiting', 'token bucket', 'janela fixa', 'janela deslizante', 'Redis', 'Lua', '429', 'atomicidade'],
  title: 'Rate limiting: algoritmos, rajadas na virada da janela e limite distribuído atômico no Redis',
  objectives: ['Comparar janela fixa, janela deslizante e token bucket e medir a rajada na virada da janela', 'Implementar um limitador distribuído atômico (INCR e script Lua) e demonstrar a corrida da leitura-e-escrita', 'Escolher chave, limite e resposta (429, Retry-After) e tratar clientes legítimos', 'Relacionar rate limiting, quotas e load shedding'],
  intro: R`**Rate limiting protege o sistema de clientes barulhentos, bugs e abuso, e é a primeira linha de defesa contra a sobrecarga.** **O algoritmo escolhido muda o que passa: a janela fixa deixa passar o DOBRO do limite na virada da janela.** **E num sistema com várias instâncias, o contador precisa ser atômico: ler, comparar e gravar sem atomicidade admitiu 600 requisições num limite de 100.** **Aqui você mede ambos.**`,
  theory: R`### Para que limitar
**Proteger recursos** (**CPU, banco, APIs pagas**), **garantir justiça entre clientes** (**um barulhento não derruba os outros: raio de impacto, C8.3**), **conter abusos e ataques de força bruta** (**C7**), **impor planos comerciais (quotas)** **e manter o sistema na parte plana da curva de filas** (**C8.3**). **Rejeitar cedo e barato é mais saudável que degradar todos.**

### Algoritmos e seu comportamento
**Cenário medido: limite de 100 por segundo; 100 requisições entre 0,900 s e 0,999 s e outras 100 entre 1,000 s e 1,099 s (200 requisições em 200 ms):**
| Algoritmo | Admitidas das 200 |
|---|---|
| **janela fixa (contador por segundo)** | **200** |
| **janela deslizante (log dos instantes)** | **100** |
| **token bucket (100/s, balde de 100)** | **119** |
| **token bucket (100/s, balde de 20)** | **39** |
- **Janela fixa:** **um contador por janela (§INCR§ + expiração).** **Simples e barato, mas o cliente pode usar o limite do fim de uma janela e o do início da seguinte: *até 2x o limite* em um intervalo curto** (**200 em 200 ms medidos**).
- **Janela deslizante (log):** **guarda os instantes das requisições dos últimos 1 s e admite se houver menos que o limite.** **Preciso (100), mas custa memória O(limite) por chave.** **A variante *contador deslizante* aproxima com duas janelas fixas ponderadas: barata e quase precisa.**
- ***Token bucket* (balde de fichas):** **o balde recebe fichas a uma taxa fixa até a capacidade; cada requisição gasta uma.** **Permite rajadas até a capacidade e limita a taxa média: com balde de 100 admitiu 119 (as 100 fichas iniciais + 19 reabastecidas em 200 ms); com balde de 20, 39 (20 + 19).** **É o mais usado em APIs: a capacidade é a rajada tolerada, a taxa é o limite sustentado.**
- ***Leaky bucket*:** **fila que escoa a taxa constante; suaviza a saída.**
- **Limite de concorrência** (**não de taxa**): **no máximo N requisições em andamento** (**bulkhead, C8.3**).
**Escolha:** **janela fixa quando a precisão não importa e o custo sim; token bucket para APIs públicas; janela deslizante quando o limite é rígido; concorrência para proteger recursos lentos.**

### Limite distribuído: a atomicidade é tudo
**Com várias instâncias, o contador precisa ficar num armazenamento compartilhado (Redis).** **Medido (600 requisições simultâneas por 12 conexões; limite 100):**
| Implementação | Admitidas |
|---|---|
| **ler (§GET§), comparar e gravar (§SET§)** | **600** |
| **§INCR§ atômico (admite se o valor ≤ 100)** | **100** |
| **script Lua (verifica e incrementa em uma operação)** | **100** |
**O padrão leitura-e-escrita sofre a janela de corrida (C8.3): todas as 600 leram "0" antes de qualquer gravação e passaram.** **O §INCR§ é atômico: cada chamada recebe um valor distinto e quem recebe mais de 100 é recusado.** **Um script Lua** (§EVAL§) **executa de forma atômica no Redis e permite lógica maior** (**token bucket completo com fichas e instante da última reposição, tudo numa operação**). **Cuidados:** **expiração da chave** (§EXPIRE§/§PX§; **o INCR da primeira vez precisa criar a expiração: use Lua ou §SET NX EX§ antes**), **relógio** (**use o relógio do Redis para evitar descompasso entre instâncias**), **Redis indisponível: *fail-open* (deixa passar) ou *fail-closed* (bloqueia)?** **Para proteção contra abuso, geralmente fail-open com limite local de contingência; para cobrança, fail-closed.** **Latência extra:** **uma ida e volta ao Redis por requisição** (**≈ 0,1 ms local; mais em rede real**); **alternativas: limite local por instância (limite global ÷ instâncias, impreciso) ou sincronização em lotes.**

### O que limitar e como responder
- **Chave:** **usuário/chave de API, IP (cuidado com NAT e proxies: confie apenas em cabeçalhos de proxies conhecidos), rota, tenant.** **Limites por camadas** (**global, por cliente, por rota cara**).
- **Resposta:** **HTTP §429 Too Many Requests§ (RFC 6585) com §Retry-After§ e, por convenção, cabeçalhos de limite restante** (§RateLimit-*§). **O cliente deve respeitar o §Retry-After§ com backoff e jitter** (**C8.3**).
- **Custo por requisição:** **requisições caras consomem mais fichas** (**ponderar**).
- **Não limitar a observabilidade nem a saúde** (**health checks**) **e tratar clientes legítimos** (**listas de exceção, limites maiores para parceiros**).
- **Na borda:** **gateway/CDN/WAF limita antes de gastar recursos da aplicação.**

### Limite, quota e shedding
**Rate limit** **protege contra picos por cliente (por segundo).** **Quota** **é um limite de consumo por período (por mês), de negócio.** ***Load shedding*** **(C8.3)** **descarta carga quando o sistema, não o cliente, está sobrecarregado.** **Combine:** **limite por cliente + shedding global com prioridades.**

### Armadilhas
- **Janela fixa em limites rígidos (rajada de 2x).**
- **Contador não atômico (corrida).**
- **Chave por IP atrás de NAT/proxy.**
- **Sem Retry-After e clientes que reentram imediatamente.**
- **Limite que depende do Redis sem política de falha.**
- **Contadores sem expiração (vazamento de chaves).**
- **Limitar o caminho de autenticação por IP e permitir enumeração de contas** (**C7**).

### Executado e não executado
**Executado:** **janela fixa, deslizante e token bucket com relógio injetado; limitador no Redis 8.12.0 com leitura-e-escrita, INCR e Lua.** **Não executado:** **token bucket em Lua com reposição, contador deslizante, limite em gateway/CDN, falha do Redis, limites por camadas.**`,
  concepts: [
    { term: 'Rate limiting', def: 'Limitação da taxa de requisições aceitas por cliente ou recurso em um intervalo.' },
    { term: 'Janela fixa', def: 'Algoritmo que conta requisições em intervalos fixos de tempo.' },
    { term: 'Janela deslizante', def: 'Algoritmo que considera as requisições dos últimos T instantes a partir do momento atual.' },
    { term: 'Token bucket', def: 'Balde de fichas reposto a taxa fixa, gasto por requisição, que permite rajadas até sua capacidade.' },
    { term: 'HTTP 429', def: 'Código de resposta que indica excesso de requisições, acompanhado de Retry-After.' },
    { term: 'Quota', def: 'Limite de consumo por período mais longo, normalmente de negócio.' },
    { term: 'Fail-open', def: 'Comportamento de permitir a operação quando o mecanismo de controle falha.' },
    { term: 'Script Lua (Redis)', def: 'Código executado atomicamente no servidor Redis, usado para operações compostas.' }
  ],
  examples: R`**Analogia:** **a catraca do estádio.** **A janela fixa conta quem entra a cada hora cheia: 100 entram aos 59 minutos e 100 aos 61 (200 em 2 min).** **O balde de fichas distribui uma ficha a cada poucos segundos e permite que quem acumulou fichas entre em grupo.** **E se vários fiscais anotam o total num caderno sem se falarem (leitura-e-escrita), todos veem "faltam 100" e deixam todo mundo passar.**

**Exemplo concreto (medido):** **200 requisições em 200 ms na virada da janela: 200 admitidas na janela fixa, 100 na deslizante, 119 no token bucket de 100 e 39 no de 20; no Redis, 600 requisições simultâneas contra um limite de 100: 600 admitidas com GET+SET, 100 com INCR e 100 com Lua.**`,
  code: [
    { title: 'Token bucket com relógio injetado', lang: 'javascript', code: R`function tokenBucket(taxaPorSeg, capacidade, agora = () => Date.now()) {
  let fichas = capacidade, ultimo = agora();
  return () => {
    const t = agora(); fichas = Math.min(capacidade, fichas + ((t - ultimo) / 1000) * taxaPorSeg); ultimo = t;
    if (fichas >= 1) { fichas -= 1; return true; }
    return false;
  };
}`, notes: [{ l: 4, t: 'Repõe as fichas pelo tempo decorrido, até a capacidade.' }] },
    { title: 'Limitador atômico no Redis (INCR + expiração em Lua)', lang: 'javascript', code: R`const lua = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end; return n";
async function admite(redis, cliente, limite, janelaMs) {
  const chave = 'rl:' + cliente + ':' + Math.floor(Date.now() / janelaMs);
  const n = await redis.eval(lua, { keys: [chave], arguments: [String(janelaMs * 2)] });
  return n <= limite;                       // 429 + Retry-After se false
}`, notes: [{ l: 1, t: 'INCR e expiração numa operação atômica.' }] }
  ],
  bestPractices: ['Escolha o algoritmo pelo requisito (rajada tolerada, precisão, custo).', 'Torne o contador distribuído atômico (INCR ou Lua), com expiração.', 'Responda 429 com Retry-After e faça os clientes usarem backoff com jitter.', 'Limite por chave adequada (usuário, API key, tenant) e por camadas; ponderar o custo.', 'Defina o comportamento quando o Redis falha.', 'Limite na borda quando possível.', 'Monitore as rejeições por cliente e rota.'],
  mistakes: ['Janela fixa em limites rígidos.', 'Ler, comparar e gravar sem atomicidade.', 'Chave por IP atrás de NAT.', 'Contadores sem expiração.', 'Sem Retry-After.', 'Sem política para falha do limitador.', 'Limitar também as verificações de saúde.'],
  market: R`**Projetar um rate limiter distribuído** **é um dos exercícios mais clássicos de System Design (C8.9);** **os números da virada de janela e da corrida** **são o tipo de detalhe que impressiona.**`,
  summary: R`Janela fixa, deslizante e token bucket se comportam diferente na virada da janela: com limite de 100/s e 200 requisições em 200 ms, a janela fixa admitiu 200, a deslizante 100 e o token bucket 119 (balde de 100) ou 39 (balde de 20). Num limitador distribuído no Redis real, 600 requisições simultâneas contra o limite de 100 foram todas admitidas com GET+SET (corrida), e apenas 100 com INCR atômico ou script Lua. Responda 429 com Retry-After, escolha a chave com cuidado e defina o comportamento na falha do Redis. Token bucket em Lua, contador deslizante e limite em gateway não foram executados.`,
  refs: [REF.redisRate, REF.redisEval, REF.rfc6585, REF.awsShedding],
  cards: [
    { q: 'Qual a fraqueza da janela fixa?', a: 'Na virada da janela o cliente pode enviar até o dobro do limite (200 em 200 ms medidos).' },
    { q: 'O que o token bucket permite?', a: 'Rajadas até a capacidade do balde com taxa média limitada pela reposição de fichas.' },
    { q: 'Por que o GET+SET falhou no limitador distribuído?', a: 'Todas as 600 requisições leram 0 antes de qualquer gravação; é preciso uma operação atômica (INCR ou Lua).' },
    { q: 'O que responder ao exceder o limite?', a: 'HTTP 429 com Retry-After; o cliente reage com backoff e jitter.' }
  ]
}
];
