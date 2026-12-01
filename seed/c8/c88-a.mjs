// C8.8 — Fundamentos de System Design. Aulas 1 a 3 (requisitos e estimativas, latência e disponibilidade, replicação e particionamento).
import { REF as B } from './c86-b.mjs';
const R = String.raw;

export const REF = {
  ...B,
  ddia: { title: 'Martin Kleppmann — Designing Data-Intensive Applications', url: 'https://dataintensive.net/', kind: 'livro' },
  latencyNumbers: { title: 'Interactive Latency (Colin Scott) — Latency numbers every programmer should know', url: 'https://colin-scott.github.io/personal_website/research/interactive_latency.html', kind: 'artigo' },
  sreMonitoring: { title: 'Google SRE Book — Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/', kind: 'livro' },
  sreWorkbook: { title: 'Google SRE Workbook — Implementing SLOs', url: 'https://sre.google/workbook/implementing-slos/', kind: 'livro' },
  awsWaf: { title: 'AWS Well-Architected Framework — Reliability pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html', kind: 'guia' },
  pgBackup: { title: 'PostgreSQL — Log-Shipping Standby Servers (replicação em streaming)', url: 'https://www.postgresql.org/docs/17/warm-standby.html', kind: 'doc' },
  raft: { title: 'The Raft Consensus Algorithm', url: 'https://raft.github.io/', kind: 'artigo' },
  jepsen: { title: 'Jepsen — Consistency Models', url: 'https://jepsen.io/consistency', kind: 'artigo' },
  kleppmannCap: { title: 'Martin Kleppmann — Please stop calling databases CP or AP', url: 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html', kind: 'artigo' },
  pacelc: { title: 'Daniel Abadi — Consistency Tradeoffs in Modern Distributed Database System Design (PACELC)', url: 'http://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf', kind: 'artigo' },
  adr: { title: 'Architectural Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guia' },
  nygardAdr: { title: 'Michael Nygard — Documenting Architecture Decisions', url: 'https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions', kind: 'artigo' }
};

export const lessonsA = [
{
  id: 'sdf-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['requisitos', 'estimativas', 'back-of-the-envelope', 'QPS', 'armazenamento', 'banda', 'números de latência'],
  title: 'Requisitos e estimativas de capacidade: do enunciado vago aos números, com as latências medidas desta máquina',
  objectives: ['Separar requisitos funcionais e não funcionais e fazer as perguntas certas', 'Estimar QPS, armazenamento e banda com cálculo de cabeça e premissas explícitas', 'Usar números de latência medidos para raciocinar sobre onde está o custo', 'Validar estimativas contra a realidade e declarar incertezas'],
  intro: R`**System Design começa antes dos diagramas: começa por entender o que se pede e quanto.** **Um sistema para 1.000 usuários e outro para 100 milhões não têm a mesma arquitetura, e quem desenha sem números está adivinhando.** **Aqui você aprende a transformar um enunciado vago em requisitos e estimativas, e mede nesta máquina os "números de latência": da leitura de um array (≈ 50 ns) ao fsync em disco (1,86 ms) e à ida e volta ao PostgreSQL (≈ 0,9 ms).**`,
  theory: R`### Requisitos: o que perguntar
**Requisitos funcionais (RF):** **o que o sistema faz** (**"encurtar uma URL e redirecionar"**), **com os fluxos mais importantes e o que fica FORA do escopo.**
**Requisitos não funcionais (RNF), os que mais moldam a arquitetura:** **escala** (**usuários, requisições por segundo, volume de dados, crescimento**), **latência** (**p50 e p99 aceitáveis por operação**), **disponibilidade** (**SLO**), **durabilidade** (**pode perder dado? quanto?**), **consistência** (**o usuário pode ver dado velho? por quanto tempo?**), **segurança e privacidade** (**LGPD**), **custo, prazo e equipe, observabilidade, conformidade.**
**Perguntas úteis:** **quem são os usuários e quantos? qual a proporção leitura/escrita? há picos (sazonalidade, campanhas)? onde estão (regiões)? qual o tamanho dos dados? o que acontece se falhar (consequência)? o que já existe (integrações)? qual o orçamento?** **Em entrevista, faça essas perguntas em voz alta e registre as premissas.** **No trabalho, escreva as premissas no documento de design.**

### Estimativas de cabeça (*back-of-the-envelope*)
**O objetivo não é precisão: é a ordem de grandeza e descobrir o gargalo.** **Regras:**
- **Arredonde para números fáceis** (**86.400 segundos por dia ≈ 10⁵; 2,6 milhões por mês ≈ 2,5×10⁶**).
- **Escreva as premissas e as unidades.**
- **Calcule média e pico** (**pico = 2 a 10 vezes a média, conforme o negócio**).
- **Calcule leitura e escrita separadas.**
- **Use potências de dois e dez** (**KB, MB, GB**).
**Exemplo (encurtador de URLs, premissas ilustrativas):**
| Item | Cálculo | Resultado |
|---|---|---|
| **Novas URLs** | **100 milhões por mês ÷ 2,5×10⁶ s** | **≈ 40 escritas/s** (**pico 4x: ≈ 160/s**) |
| **Leituras (100:1)** | **40 × 100** | **≈ 4.000 redirecionamentos/s** (**pico ≈ 16.000/s**) |
| **Armazenamento em 5 anos** | **100 M × 12 × 5 = 6 bilhões de URLs × ≈ 500 B** | **≈ 3 TB** |
| **Banda de saída** | **4.000/s × ≈ 500 B (resposta 301)** | **≈ 2 MB/s ≈ 16 Mbit/s** |
| **Cache (20% das URLs geram 80% do tráfego)** | **4.000/s × 86.400 × 20% × 500 B** | **≈ 35 GB/dia: um cache de dezenas de GB cobre o conjunto quente** |
**O que isso diz:** **40 escritas/s cabem em um banco simples; 4.000 leituras/s cabem em um nó com cache (aula C8.6: 37 mil req/s com cache-aside); os 3 TB em cinco anos pedem planejamento de particionamento só a médio prazo.** **A arquitetura sai dos números: nada aqui exige 100 servidores.** **Um erro comum é superdimensionar por reflexo.**

### Os números de latência (medidos nesta máquina)
**Para raciocinar sobre onde o tempo vai, é preciso conhecer as ordens de grandeza.** **Medidos aqui (Node 26.13.1, NVMe, Redis e PostgreSQL em Docker, loopback; mediana):**
| Operação | Tempo |
|---|---|
| **ler um elemento de um array (em cache, incluindo o laço)** | **≈ 52 ns** |
| **JSON.stringify de ~1 KB / JSON.parse** | **2,1 µs / 4,6 µs** |
| **SHA-256 de 1 KB** | **22 µs** |
| **SQLite em memória: INSERT / SELECT por chave** | **5,4 µs / 4,1 µs** |
| **gzip de 107 KB de texto** | **1,3 ms** |
| **ordenar 100.000 números** | **65 ms** |
| **write de 4 KB sem fsync** | **10 µs** |
| **fsync de 4 KB no NVMe** | **1,86 ms** |
| **SQLite em arquivo, INSERT + commit (synchronous=full)** | **2,12 ms** |
| **HTTP em conexão persistente (loopback)** | **476 µs** |
| **HTTP com conexão nova** | **1,40 ms** |
| **Redis GET (contêiner, loopback)** | **494 µs** |
| **PostgreSQL select 1 (contêiner, loopback)** | **859 µs** |
| **PostgreSQL INSERT com commit (fsync do WAL)** | **1,05 ms** |
**Padrões que todo design usa:**
1. **Memória e CPU: nanossegundos a microssegundos.** **A rede, mesmo em loopback, custa centenas de microssegundos (30 a 1.000 vezes mais que uma operação de memória).** **Em rede real: ≈ 0,5 ms na mesma zona, 1 a 2 ms entre zonas, dezenas de ms entre regiões, 100+ ms entre continentes (valores de referência típicos, NÃO medidos aqui).**
2. **Durabilidade custa: o fsync (1,86 ms) é ≈ 180 vezes mais caro que o write em cache (10 µs).** **Bancos que confirmam só após o fsync têm um teto por transação (≈ 500/s por disco sem agrupamento; o agrupamento de commits, *group commit*, muda isso).**
3. **Conexão nova custa 3x uma persistente (1,40 x 0,48 ms), e em TLS, mais.** **Daí os *pools*.**
4. **Serialização e compressão não são grátis** (**gzip de 107 KB = 1,3 ms ≈ 3 idas e voltas ao Redis**).
**Uso na estimativa:** **se uma requisição faz 5 chamadas sequenciais ao banco (5 × 0,9 ms) + 1 chamada ao Redis, o piso é ≈ 5 ms, mesmo sem CPU.** **Com 100 requisições simultâneas de 5 ms cada, a vazão máxima seria 100 ÷ 0,005 s = 20.000 req/s, se o recurso aguentasse.** **Faça a conta de Little (C8.3):** **concorrência = taxa × latência.**
**Aviso:** **estes números mudam com o hardware, o SO, o contêiner e a carga; use-os como ordem de grandeza e meça no seu ambiente. A lista clássica "Latency Numbers Every Programmer Should Know" (Jeff Dean; versão interativa de Colin Scott) é uma referência, mas os valores dela são de outra época: confira os seus.**

### Um roteiro de estimativa e de design
1. **Escopo e requisitos** (**RF e RNF, premissas, o que fica de fora**).
2. **Estimativas** (**QPS médio e pico, leitura/escrita, dados, banda, memória do cache**).
3. **API e modelo de dados** (**as operações principais e o armazenamento**).
4. **Design de alto nível** (**componentes e fluxos**).
5. **Aprofundar os gargalos** (**o que os números mostram: cache, particionamento, fila**).
6. **Trade-offs, falhas e evolução** (**o que quebra primeiro, como escala, o que fica para depois**).
7. **Documentar** (**aula 6**).

### Armadilhas
- **Estimar sem escrever as premissas** (**ninguém consegue contestar nem refazer**).
- **Superdimensionar por reflexo ou ignorar o pico.**
- **Ignorar a proporção leitura/escrita** (**ela decide cache e replicação**).
- **Confundir QPS médio com pico.**
- **Esquecer o crescimento** (**o design deve suportar 3 a 10 vezes, com um plano para além disso**).
- **Tratar números de latência como constantes universais.**
- **Resolver o requisito errado** (**perguntar primeiro**).

### Executado e não executado
**Executado:** **medição dos números de latência desta máquina** (**numeros.mjs**); **as estimativas são cálculos com premissas declaradas.** **Não executado:** **medições de rede entre zonas e regiões (valores de referência), de discos de nuvem, de contêineres em hardware diferente.**`,
  concepts: [
    { term: 'Requisito funcional', def: 'Comportamento que o sistema deve realizar.' },
    { term: 'Requisito não funcional', def: 'Propriedade de qualidade do sistema, como escala, latência, disponibilidade ou segurança.' },
    { term: 'QPS', def: 'Consultas ou requisições por segundo.' },
    { term: 'Back-of-the-envelope', def: 'Estimativa rápida de ordem de grandeza feita com premissas explícitas.' },
    { term: 'Pico', def: 'Carga máxima em um período, geralmente um múltiplo da média.' },
    { term: 'Proporção leitura/escrita', def: 'Relação entre o número de leituras e escritas, que orienta cache e replicação.' },
    { term: 'Group commit', def: 'Técnica em que várias transações compartilham um único fsync do log.' },
    { term: 'Premissa', def: 'Suposição explícita usada em uma estimativa ou design e passível de validação.' }
  ],
  examples: R`**Analogia:** **planejar uma festa.** **Antes de escolher o salão, perguntam-se quantos convidados, que horas, se haverá jantar; depois calcula-se cadeiras, comida e banheiros com margem para o pico da meia-noite.** **Ninguém aluga um estádio para 20 pessoas, nem um sofá para 2.000.**

**Exemplo concreto:** **100 milhões de URLs por mês e proporção 100:1 dão ≈ 40 escritas/s e ≈ 4.000 leituras/s (pico de ≈ 16.000/s), ≈ 3 TB em cinco anos e ≈ 16 Mbit/s: um banco, um cache e poucos servidores bastam, e o fsync de 1,86 ms não limita 40 escritas/s.**`,
  code: [
    { title: 'Calculadora de estimativas', lang: 'javascript', code: R`const SEG_MES = 2.5e6;
const qps = (porMes) => porMes / SEG_MES;
const pico = (media, fator = 4) => media * fator;
const armazenamentoGB = (itens, bytes) => itens * bytes / 1e9;
const bandaMbit = (reqPorSeg, bytes) => reqPorSeg * bytes * 8 / 1e6;
const escritas = qps(100e6);            // ≈ 40
const leituras = escritas * 100;        // ≈ 4.000
console.log(pico(leituras), armazenamentoGB(6e9, 500), bandaMbit(leituras, 500));   // 16.000 · 3.000 GB · 16 Mbit/s`, notes: [{ l: 1, t: '2,5 milhões de segundos por mês: número fácil.' }, { l: 8, t: 'Cada resultado é uma ordem de grandeza.' }] },
    { title: 'Medir a latência de uma operação (mediana)', lang: 'javascript', code: R`function medir(n, fn, rep = 5) {
  const t = [];
  for (let r = 0; r < rep; r++) { const t0 = process.hrtime.bigint(); for (let i = 0; i < n; i++) fn(i); t.push(Number(process.hrtime.bigint() - t0) / n); }
  return t.sort((a, b) => a - b)[Math.floor(t.length / 2)];   // ns por operação
}`, notes: [{ l: 5, t: 'Mediana de repetições; use o resultado para não perder o laço.' }] }
  ],
  bestPractices: ['Pergunte e registre os requisitos e as premissas antes de desenhar.', 'Separe leitura e escrita, média e pico, e inclua o crescimento.', 'Arredonde para números fáceis e declare as unidades.', 'Use os números de latência para achar onde o custo está e meça no seu ambiente.', 'Deixe as estimativas guiarem a arquitetura (e a simplicidade).', 'Valide estimativas com dados reais assim que existirem.', 'Registre o que ficou fora do escopo.'],
  mistakes: ['Desenhar sem requisitos e sem números.', 'Superdimensionar por reflexo.', 'Confundir média e pico.', 'Ignorar a proporção leitura/escrita.', 'Estimativa sem premissas.', 'Tratar números de latência de outra época ou de outro hardware como verdade.', 'Esquecer o fsync e o custo de durabilidade.'],
  market: R`**Estimativas e requisitos** **são a primeira etapa de qualquer entrevista de System Design e de qualquer documento de design sério;** **quem calcula em voz alta e declara premissas** **se destaca imediatamente.**`,
  summary: R`System Design começa por requisitos funcionais e não funcionais e por estimativas de ordem de grandeza com premissas explícitas: QPS médio e de pico, leitura e escrita separadas, armazenamento, banda e memória de cache. Um encurtador com 100 milhões de URLs por mês (leitura 100:1) dá ≈ 40 escritas/s, ≈ 4.000 leituras/s, ≈ 3 TB em cinco anos e ≈ 16 Mbit/s: uma arquitetura simples basta. Os números de latência medidos nesta máquina orientam o raciocínio: memória em dezenas de ns, JSON em µs, loopback HTTP 476 µs, Redis 494 µs, PostgreSQL 859 µs, fsync 1,86 ms e commit de SQLite em arquivo 2,12 ms (a /tmp em tmpfs deu 5,1 µs e 41,8 µs, números falsos para disco). Latências entre zonas e regiões são valores de referência, não medidos.`,
  refs: [REF.ddia, REF.latencyNumbers, REF.sreSlo, REF.awsWaf],
  cards: [
    { q: 'Qual a diferença entre RF e RNF?', a: 'RF é o que o sistema faz; RNF é como ele deve se comportar (escala, latência, disponibilidade, segurança, custo).' },
    { q: 'Por que separar leituras e escritas na estimativa?', a: 'A proporção decide cache, replicação e particionamento (100:1 favorece cache e réplicas de leitura).' },
    { q: 'Quanto custou o fsync medido?', a: '≈ 1,86 ms por fsync de 4 KB, cerca de 180 vezes um write em cache (10 µs).' },
    { q: 'Por que registrar as premissas?', a: 'Permitem contestar, refazer e validar a estimativa quando os dados reais chegarem.' }
  ]
},
{
  id: 'sdf-02', moduleId: 'm1', order: 2, minutes: 95, tags: ['latência', 'throughput', 'disponibilidade', 'percentis', 'SLO', 'orçamento de erro', 'fan-out', 'hedging'],
  title: 'Latência, throughput e disponibilidade: percentis, cauda em fan-out, hedging e orçamento de erro, em simulação',
  objectives: ['Definir latência, vazão e disponibilidade e relacioná-las com Little e com SLOs', 'Simular a amplificação da latência de cauda em fan-out e o efeito do hedging', 'Calcular disponibilidade em série e paralelo e orçamentos de erro', 'Escolher SLIs e SLOs e usá-los para decisões de design'],
  intro: R`**Latência e vazão não são a mesma coisa, e a média esconde o que importa.** **Em sistemas com fan-out, a cauda de cada serviço domina a latência do usuário.** **Aqui você simula (Monte Carlo, semente fixa) um serviço com 0,5% de requisições lentas e vê que, com 100 chamadas em paralelo, 64,0% das requisições do usuário passam do p99 de um serviço; e que enviar uma segunda cópia após 15 ms reduz o p99 de 370 ms para 34 ms ao custo de 12,8% de chamadas extras.**`,
  theory: R`### Definições
- **Latência:** **tempo de uma operação** (**do pedido à resposta**). **Mede-se em percentis (p50, p95, p99, p99,9), nunca só em média.**
- **Vazão (*throughput*):** **operações concluídas por unidade de tempo.**
- **Disponibilidade:** **fração do tempo (ou das requisições) atendida com sucesso dentro do SLO.**
- **Relação:** **latência e vazão se ligam por Little (L = λ × W, C8.3/C8.6); aumentar a vazão com recursos fixos eleva a latência perto da saturação (curva do taco de hóquei, C8.3 e C8.7).**
**Por que percentis:** **uma média de 50 ms pode esconder 1% de requisições de 3 s;** **o usuário que faz muitas requisições (ou que depende de muitas chamadas) quase certamente encontra a cauda.** **Percentis não se somam nem se tiram a média entre servidores: combine histogramas.**

### SLI, SLO e SLA
- ***SLI* (indicador):** **uma medida do serviço** (**proporção de requisições com sucesso e < 300 ms**).
- ***SLO* (objetivo):** **a meta para o SLI** (**99,9% em 30 dias**).
- ***SLA* (acordo):** **compromisso contratual, com consequências** (**costuma ser menos rigoroso que o SLO interno**).
- ***Orçamento de erro* = 1 − SLO:** **a quantidade de falha tolerada, que financia mudanças e experimentos** (**se o orçamento acaba, prioriza-se a confiabilidade**).
**Cálculos (30 dias):** **SLO 99% = 432 min; 99,9% = 43,2 min; 99,95% = 21,6 min; 99,99% = 4,3 min (por ano: 5.256, 526, 263 e 53 min).** **Cada nove a mais custa muito mais em redundância e processo (C8.6/07).**
**Escolha de SLIs:** **disponibilidade** (**taxa de sucesso**), **latência** (**% abaixo de um limite**), **qualidade, frescor dos dados, durabilidade.** **Meça do ponto de vista do usuário** (**na borda ou no cliente**), **não só do servidor.** **Poucos SLIs bem escolhidos por serviço.**

### Latência de cauda em fan-out (simulação)
**Modelo:** **um serviço com latência lognormal (mediana 10 ms) e 0,5% de requisições 20 vezes mais lentas: p50 10,0 ms, p95 18,1, p99 24,5 e p99,9 261 ms.** **A requisição do usuário chama N serviços em paralelo e espera todos (50.000 requisições simuladas):**
| N | p50 | p99 | Acima do p99 de UM serviço | Teoria 1 − 0,99ᴺ |
|---|---|---|---|---|
| **1** | **10,0 ms** | **24,9 ms** | **1,1%** | **1,0%** |
| **5** | **15,0 ms** | **221,5 ms** | **5,0%** | **4,9%** |
| **10** | **17,1 ms** | **267,4 ms** | **9,9%** | **9,6%** |
| **25** | **20,1 ms** | **327,1 ms** | **22,5%** | **22,2%** |
| **50** | **23,0 ms** | **368,3 ms** | **40,1%** | **39,5%** |
| **100** | **27,5 ms** | **408,3 ms** | **64,0%** | **63,4%** |
**A teoria bate com a simulação.** **Com 100 chamadas, quase dois terços das requisições do usuário sofrem pelo menos uma chamada lenta; o p99 do usuário (408 ms) é 16 vezes o p99 de um serviço (24,9 ms).** **Moral:** **o SLO de cada componente precisa ser MUITO mais rígido que o do sistema; reduzir o fan-out** (**agregação, cache, dados desnormalizados, chamadas em lote**) **ajuda tanto quanto acelerar cada serviço.**
**Achado de método:** **com 1% de requisições lentas, o p99 de um serviço caía na fronteira da mistura e variava de 34 a 130 ms entre usos: percentis perto de uma descontinuidade são instáveis; com 0,5% ficou estável.** **Em dados reais, meça janelas longas e olhe vários percentis.**

### Mitigações da cauda
- ***Hedging* (requisição duplicada):** **se a resposta não chega em T (ex.: próximo do p95), envia a mesma chamada a outra réplica; usa a primeira resposta e cancela a outra.** **Medido (N = 50; segunda cópia após 15 ms):** **p99 de 369,8 para 33,8 ms (11x menor), com 12,8% de chamadas extras e p50 quase igual (22,9 → 22,1 ms).** **Requer operações idempotentes e réplicas ociosas; pode amplificar a carga numa degradação** (**limite de tentativas e orçamento: C8.3**).
- **Timeouts curtos e retry em outra réplica; *tied requests* (enviar a duas réplicas e cancelar a perdedora).**
- **Reduzir a variabilidade** (**isolar cargas pesadas, GC e *compaction* fora do caminho crítico**).
- **Resultados parciais** (**mostrar o que chegou e degradar o resto: C8.3/03**).
- **Microparticionamento e balanceamento por carga** (**C8.6/05**).
- **Cache, para tirar o serviço lento do caminho.**
(*The Tail at Scale*, Dean e Barroso, é a referência.)

### Disponibilidade em série e paralelo
**Série:** **disponibilidades se multiplicam** (**3 dependências de 99,9% = 99,70%; 5 = 99,50%**). **Paralelo independente:** **as indisponibilidades se multiplicam** (**2 réplicas de 99% = 99,99%**). **Isso exige independência real (zonas, deploys, configuração) e que o balanceador, a detecção de falhas e o failover também sejam confiáveis.** **Regra:** **a disponibilidade de um sistema com dependências síncronas críticas é menor que a de qualquer uma delas; desacople (filas), torne opcional (degradação graciosa) ou duplique.** **Dependências não críticas não devem entrar no cálculo da requisição crítica.**

### Throughput e capacidade em design
- **Vazão máxima = recurso mais lento** (**o gargalo, C8.6/01**).
- **Pipelines e filas desacoplam estágios com ritmos diferentes** (**C8.4**).
- **Lotes aumentam vazão e latência** (**compromisso**: **o produtor Kafka em lotes de 5.000, o commit em grupo**).
- **Paralelismo escala até as partes seriais** (**Amdahl, C8.6/01**).
- **Backpressure e rejeição** (**load shedding, rate limiting, C8.6/04**) **protegem a latência.**

### Latência x consistência x custo
**Quase toda decisão de design troca uma coisa por outra:** **cache reduz latência e custo e permite dados velhos; replicação síncrona dá durabilidade e custa latência (aula 4); mais réplicas dão disponibilidade e custam dinheiro e consistência.** **Explicite o que se troca e por quê** (**aula 6**).

### Executado e não executado
**Executado:** **simulação Monte Carlo de fan-out e de hedging (semente fixa), cálculos de disponibilidade e orçamento de erro.** **Não executado:** **medições em um sistema real com fan-out, tied requests, histogramas HDR, cálculo de SLO com burn rate, alertas.**`,
  concepts: [
    { term: 'Vazão', def: 'Número de operações concluídas por unidade de tempo.' },
    { term: 'SLI', def: 'Indicador de nível de serviço: a medida do comportamento do serviço.' },
    { term: 'SLO', def: 'Objetivo de nível de serviço: a meta para um SLI em um período.' },
    { term: 'SLA', def: 'Acordo de nível de serviço: compromisso contratual com consequências.' },
    { term: 'Orçamento de erro', def: 'Quantidade de falha tolerada pelo SLO, igual a 1 menos o SLO.' },
    { term: 'Hedging', def: 'Envio de uma segunda cópia de uma requisição lenta a outra réplica, usando a primeira resposta.' },
    { term: 'Amplificação de cauda', def: 'Aumento da probabilidade de latência alta quando uma requisição depende de várias chamadas.' },
    { term: 'Burn rate', def: 'Velocidade com que o orçamento de erro está sendo consumido.' }
  ],
  examples: R`**Analogia:** **uma refeição com 100 pratos que só é servida quando o último está pronto.** **Se cada cozinheiro atrasa 1% das vezes, é quase certo que algum prato atrase, e o jantar atrasa em dois de cada três serviços.** **Mandar o prato duas vezes para cozinhas diferentes quando passa de 15 minutos (hedging) resolve quase tudo ao custo de alguns pratos extras.**

**Exemplo concreto (simulação):** **N = 100 chamadas em paralelo: 64,0% das requisições acima do p99 de um serviço (teoria 63,4%) e p99 do usuário de 408 ms contra 24,9 ms de um serviço; com hedging (N = 50), p99 de 369,8 para 33,8 ms com 12,8% de chamadas extras.**`,
  code: [
    { title: 'Fan-out e hedging por Monte Carlo (latencia.mjs, trecho)', lang: 'javascript', code: R`const servico = () => { let t = 10 * Math.exp(0.35 * gauss()); if (r() < 0.005) t *= 20; return t; };
const requisicao = (N, hedge) => { let m = 0;
  for (let i = 0; i < N; i++) { let t = servico(); if (hedge && t > 15) t = Math.min(t, 15 + servico()); m = Math.max(m, t); }   // espera o MAIS LENTO
  return m; };`, notes: [{ l: 3, t: 'Hedging: a cópia sai aos 15 ms e vale a primeira resposta.' }, { l: 4, t: 'A latência do usuário é o máximo das chamadas.' }] },
    { title: 'Probabilidade de cauda e orçamento de erro', lang: 'javascript', code: R`const probCauda = (p, n) => 1 - (1 - p) ** n;                           // chance de ao menos uma chamada acima do percentil
const serie = (...d) => d.reduce((a, b) => a * b, 1);
const paralelo = (...d) => 1 - d.reduce((a, b) => a * (1 - b), 1);
const orcamentoMin = (slo, dias = 30) => (1 - slo) * dias * 24 * 60;    // 99,9% → 43,2`, notes: [{ l: 1, t: 'Com p = 0,01 e n = 100: 63,4%.' }] }
  ],
  bestPractices: ['Use percentis e histogramas, nunca só a média, e combine histogramas em vez de somar percentis.', 'Defina SLIs do ponto de vista do usuário e SLOs com orçamento de erro.', 'Dimensione os SLOs dos componentes bem mais rígidos que o do sistema quando há fan-out.', 'Reduza o fan-out e use hedging, timeouts e resultados parciais para a cauda.', 'Calcule a disponibilidade em série e em paralelo e verifique a independência da redundância.', 'Explicite as trocas entre latência, consistência e custo.', 'Meça janelas longas e vários percentis.'],
  mistakes: ['Reportar só a média.', 'Somar ou tirar a média de percentis.', 'SLO sem orçamento de erro.', 'Ignorar o fan-out ao definir SLOs.', 'Hedging sem idempotência e sem limite.', 'Redundância correlacionada contada como independente.', 'Medir só no servidor.'],
  market: R`**SLO, percentis e fan-out** **são o vocabulário de SRE e de System Design;** **explicar por que o p99 do usuário é muito pior que o de cada serviço** **(com o número 1 − 0,99ᴺ)** **é pergunta clássica.**`,
  summary: R`Latência se mede em percentis; vazão e latência se ligam por Little; SLI, SLO e orçamento de erro transformam disponibilidade em decisão. Em simulação com semente fixa (serviço lognormal de mediana 10 ms com 0,5% de requisições 20x lentas), 100 chamadas em paralelo deixam 64,0% das requisições acima do p99 de um serviço (teoria 63,4%) e o p99 do usuário em 408 ms contra 24,9 ms; o hedging (segunda cópia após 15 ms) levou o p99 de 369,8 a 33,8 ms com 12,8% de chamadas extras. Disponibilidade multiplica em série (3 de 99,9% = 99,70%) e cresce em paralelo apenas com independência; o orçamento de 99,9% é 43,2 min em 30 dias. Sistemas reais, tied requests e burn rate não foram executados.`,
  refs: [REF.tailAtScale, REF.sreSlo, REF.sreWorkbook, REF.sreMonitoring, REF.ddia],
  cards: [
    { q: 'Por que o p99 do usuário é pior que o de cada serviço?', a: 'Com N chamadas em paralelo, a chance de ao menos uma lenta é 1 − 0,99ᴺ (64% com 100); o usuário espera a mais lenta.' },
    { q: 'O que é o orçamento de erro?', a: '1 − SLO: a falha tolerada no período (43,2 min em 30 dias para 99,9%), que financia mudanças.' },
    { q: 'O que faz o hedging?', a: 'Envia uma segunda cópia da chamada lenta a outra réplica e usa a primeira resposta (p99 de 369,8 para 33,8 ms, 12,8% de chamadas extras).' },
    { q: 'Quando a redundância não aumenta a disponibilidade?', a: 'Quando as falhas são correlacionadas (mesma zona, versão, configuração ou balanceador).' }
  ]
},
{
  id: 'sdf-03', moduleId: 'm2', order: 3, minutes: 100, tags: ['replicação', 'particionamento', 'quórum', 'líder-seguidor', 'failover', 'sharding', 'hot key', 'hash consistente'],
  title: 'Replicação e particionamento: líder e seguidores, quórum, perda no failover e chaves de partição',
  objectives: ['Comparar replicação líder-seguidor, multi-líder e sem líder e entender o atraso de replicação', 'Mostrar com simulação que R + W > N elimina leituras velhas e quanto se perde num failover assíncrono', 'Escolher estratégia e chave de particionamento, lidar com hot keys, rebalanceamento e consultas entre partições', 'Combinar replicação e particionamento em um design'],
  intro: R`**Replicação copia dados para durabilidade, disponibilidade e escala de leitura; particionamento divide dados para escala de escrita e volume.** **Cada um traz problemas próprios: atraso, conflito, perda no failover; chave ruim, hot shard, consulta entre partições.** **Aqui você simula um quórum de 3 réplicas (W=R=1 deixa 66,5% das leituras velhas; R + W > N, 0%) e calcula o que se perde num failover assíncrono: ≈ 5, 50 e 499 escritas em três cenários.**`,
  theory: R`### Por que replicar
**Durabilidade** (**o dado existe em mais de um lugar**), **disponibilidade** (**uma cópia serve se outra cai**), **latência** (**cópias perto do usuário**), **escala de leitura** (**mais nós atendendo**). **O preço é a coordenação: manter as cópias consistentes.**

### Modelos de replicação
- **Líder-seguidor (primário-réplica):** **escritas vão ao líder, que replica para os seguidores; leituras podem ir aos seguidores.** **Simples, base de PostgreSQL, MySQL, MongoDB, Kafka (por partição).** **Replicação *síncrona* (o líder só confirma após o seguidor gravar: sem perda no failover; escritas mais lentas e indisponíveis se o seguidor cair) ou *assíncrona* (confirma antes: rápido; pode perder o que não replicou) ou *semi-síncrona* (uma réplica síncrona).**
- **Multi-líder:** **vários nós aceitam escritas (regiões, dispositivos offline); exige resolução de conflitos** (**último a escrever vence com relógios (perigoso), merge, CRDTs, regras de negócio**).
- **Sem líder (Dynamo, Cassandra):** **o cliente ou um coordenador escreve em várias réplicas e lê de várias, com quórum e reparo (*read repair*, *hinted handoff*, *anti-entropy*).**
**Consenso (Raft, Paxos):** **protocolos que fazem um conjunto de nós concordar sobre uma sequência de operações e eleger o líder com segurança (etcd, Consul, Zookeeper, bancos como CockroachDB e Spanner).** **Evitam *split-brain* exigindo maioria.**

### Quórum: R + W > N (simulação)
**N = 3 réplicas; a escrita chega a W réplicas escolhidas ao acaso (as demais ficam atrasadas) e a leitura consulta R réplicas ao acaso e devolve a versão mais nova (200.000 leituras simuladas por linha):**
| W | R | R + W > N? | Leituras velhas |
|---|---|---|---|
| **1** | **1** | **não** | **66,5%** |
| **1** | **2** | **não** | **33,5%** |
| **2** | **1** | **não** | **33,4%** |
| **2** | **2** | **sim** | **0%** |
| **3** | **1** | **sim** | **0%** |
| **1** | **3** | **sim** | **0%** |
**Quando R + W > N, os conjuntos de leitura e de escrita sempre se sobrepõem em pelo menos uma réplica, que tem a versão mais nova.** **Com W = R = 1, apenas 1/3 das leituras vê o dado novo (66,5% velhas).** **Escolhas típicas:** **W = R = 2 em N = 3 (equilíbrio e tolera uma falha), W = N e R = 1 (leitura rápida, escrita frágil), W = 1 e R = N (escrita rápida, leitura cara).** **Quórum não é linearizabilidade:** **com atrasos, falhas parciais e relógios, ainda há casos de leitura velha ou conflito; veja a aula 4.**

### Atraso de replicação e failover assíncrono
**Em líder-seguidor assíncrono, o seguidor está atrás: ler dele logo após escrever pode devolver o dado antigo** (**C8.6/06: *read-your-writes*, leituras monotônicas, prefixo consistente**). **No failover (o líder cai e um seguidor é promovido), as escritas confirmadas mas não replicadas SE PERDEM (e o líder antigo, ao voltar, pode divergir).** **Cálculo (taxa de escrita × atraso de replicação):**
| Cenário | Escritas confirmadas e perdidas |
|---|---|
| **atraso de 5 ms, 1.000 escritas/s** | **≈ 5** |
| **atraso de 50 ms, 1.000 escritas/s** | **≈ 50** |
| **atraso de 50 ms, 10.000 escritas/s** | **≈ 499** |
| **replicação síncrona** | **0** |
**É um cálculo (a perda real depende do instante da falha), mas mostra a ordem de grandeza e o compromisso:** **durabilidade (RPO = 0) exige replicação síncrona e paga em latência (aula 4) e disponibilidade (se o seguidor síncrono cai, ou se aceita perder a garantia ou se bloqueia).** **Defina o RPO e o RTO** (**C8.6/07**). **Promoção automática exige detecção confiável, eleição por maioria e cercamento do líder antigo.**

### Particionamento
**Dividir os dados em partições por uma chave; cada partição tem seu líder e réplicas.** **Estratégias:** **por hash** (**distribuição uniforme, sem consultas por intervalo**), **por faixa** (**intervalos; hot spots em chaves monotônicas como datas**), **por diretório** (**mapa chave → partição: flexível, ponto de consulta extra**), **geográfica.**
**Problemas:**
- ***Hot keys / hot shards:*** **popularidade desigual (Zipf, C8.6/02: 1% das chaves com 38,8% dos acessos).** **Mitigações:** **dividir a chave quente com sufixo aleatório (e juntar na leitura), cache, replicar só a chave quente, limitar.**
- **Rebalanceamento:** **o módulo move 90,8% das chaves ao passar de 10 para 11 nós; o anel de hash consistente com nós virtuais, ≈ 9% (C8.6/05); partições lógicas numerosas (ex.: 1.024) movidas inteiras entre nós são a técnica mais usada.**
- **Consultas entre partições:** ***scatter-gather*** **(lento e amplifica a cauda: aula 2), índices secundários globais (consistência eventual) ou locais (consulta em todas as partições).**
- **Transações entre partições:** **2PC (bloqueante) ou sagas (C8.1/C8.2): evite desenhando a chave** (**tudo do tenant ou do usuário na mesma partição**).
- **Identificadores sem coordenação** (**UUID/ULID/Snowflake**).
**Escolher a chave:** **a que está nas consultas mais frequentes, com cardinalidade alta e distribuição uniforme, e que mantém junto o que é consultado e alterado junto.** **Mudá-la depois é muito caro.**

### Replicação + particionamento
**O desenho comum: P partições, cada uma com 1 líder e 2 seguidores em zonas diferentes** (**Kafka, Cassandra, MongoDB, DynamoDB, CockroachDB, Spanner**). **Capacidade = P × capacidade da partição (escritas) e P × (1 + seguidores) (leituras).** **Exemplo: 5.000 escritas/s com partições de 1.000 escritas/s ⇒ ≥ 5 partições, com folga ≈ 8; mais 2 seguidores por partição = 24 nós.**

### Armadilhas
- **Ler de seguidores sem pensar no atraso.**
- **Replicação assíncrona com a expectativa de durabilidade total.**
- **Quórum sem relógios e sem reparo, achando que é linearizável.**
- **Failover automático sem consenso (split-brain).**
- **Chave de partição monotônica ou concentradora.**
- **Hash módulo para dados.**
- **Transações entre partições sem plano.**
- **Particionar cedo demais.**

### Executado e não executado
**Executado:** **simulação de quórum (N = 3, 200.000 leituras por configuração), cálculo de perda no failover; distribuições por hash (C8.6).** **Não executado:** **replicação real (PostgreSQL, Kafka em cluster), failover com consenso, conflitos multi-líder, CRDTs, sharding real.**`,
  concepts: [
    { term: 'Replicação líder-seguidor', def: 'Modelo em que um nó recebe as escritas e as replica para os seguidores.' },
    { term: 'Replicação síncrona', def: 'Confirmação da escrita só depois de gravada nas réplicas necessárias.' },
    { term: 'Quórum', def: 'Número mínimo de réplicas que precisam participar de uma leitura ou escrita (R e W com R + W > N).' },
    { term: 'Split-brain', def: 'Situação em que dois nós se consideram líderes ao mesmo tempo.' },
    { term: 'Consenso', def: 'Protocolo pelo qual nós concordam sobre um valor ou sequência mesmo com falhas (Raft, Paxos).' },
    { term: 'Hot key', def: 'Chave com acessos desproporcionais que sobrecarrega uma partição.' },
    { term: 'Scatter-gather', def: 'Consulta enviada a várias partições com resultados combinados.' },
    { term: 'RPO / RTO', def: 'Perda máxima tolerada de dados e tempo máximo tolerado de recuperação.' }
  ],
  examples: R`**Analogia:** **o caderno da turma.** **Replicar é ter 3 cópias do caderno de presença; se você anota em uma só (W=1) e outro aluno consulta outra (R=1), ele não vê sua anotação; se você anota em duas e ele consulta duas (R+W > 3), as duas listas sempre têm uma em comum.** **Particionar é dividir a turma por sobrenome em salas diferentes, e o problema é a sala dos "Silva" lotar.**

**Exemplo concreto (simulação):** **W = R = 1 em N = 3: 66,5% de leituras velhas; W = R = 2: 0%. Failover assíncrono: ≈ 5, 50 ou 499 escritas confirmadas e perdidas conforme o atraso e a taxa (5 ms a 1.000/s, 50 ms a 1.000/s, 50 ms a 10.000/s); síncrona: 0.**`,
  code: [
    { title: 'Simulação de quórum (replicacao.mjs, trecho)', lang: 'javascript', code: R`function leiturasVelhas(N, W, R, tentativas, rnd) {
  let velhas = 0;
  for (let k = 0; k < tentativas; k++) {
    const rep = Array(N).fill(0);
    for (const i of amostra(N, W, rnd)) rep[i] = 1;                    // a escrita da versão 1 chega a W réplicas
    const lido = Math.max(...amostra(N, R, rnd).map((i) => rep[i]));    // a leitura devolve a mais nova das R consultadas
    if (lido !== 1) velhas++;
  }
  return velhas / tentativas;
}`, notes: [{ l: 5, t: 'amostra sorteia W índices distintos.' }, { l: 6, t: 'Se R + W > N sempre há sobreposição.' }] },
    { title: 'Perda esperada no failover e partições necessárias', lang: 'javascript', code: R`const perdaFailover = (escritasPorSeg, atrasoMs) => escritasPorSeg * atrasoMs / 1000;     // 10.000 × 50 ms → 500
const particoes = (escritasPorSeg, capacidadePorParticao, folga = 0.6) => Math.ceil(escritasPorSeg / (capacidadePorParticao * folga));   // 5.000 / 600 → 9
const nos = (particoes, seguidores) => particoes * (1 + seguidores);`, notes: [{ l: 2, t: 'Folga evita partições sempre no limite.' }] }
  ],
  bestPractices: ['Escolha síncrona, assíncrona ou semi-síncrona pelo RPO e pelo custo de latência.', 'Use R + W > N quando precisar de leituras atuais em sistemas com quórum, sabendo que não é linearizabilidade.', 'Trate o atraso de replicação (read-your-writes, leituras monotônicas).', 'Automatize o failover com consenso e cercamento do líder antigo.', 'Escolha a chave de partição pelas consultas e pela distribuição e planeje hot keys.', 'Use partições lógicas numerosas para rebalancear.', 'Evite consultas e transações entre partições com o desenho da chave.'],
  mistakes: ['Ler de seguidores assumindo dados atuais.', 'Esperar durabilidade total de replicação assíncrona.', 'Failover automático sem consenso.', 'Chave de partição monotônica.', 'Hash módulo para dados.', 'Ignorar hot keys.', 'Particionar sem necessidade.'],
  market: R`**Replicação, quórum e particionamento** **são o centro do livro DDIA e de qualquer entrevista de System Design;** **mostrar o número 66,5% de leituras velhas com W=R=1** **e a regra R + W > N** **demonstra compreensão.**`,
  summary: R`Replicar traz durabilidade, disponibilidade e escala de leitura ao custo de coordenação; particionar traz escala de escrita e volume ao custo de chaves, hot shards e consultas entre partições. Em simulação de quórum (N = 3), W = R = 1 deixou 66,5% das leituras velhas, W = 1 com R = 2 (e o inverso) 33,4%, e qualquer combinação com R + W > N, 0%. O failover de replicação assíncrona perde ≈ taxa de escrita × atraso: ≈ 5, 50 e 499 escritas em três cenários (síncrona: 0), com o preço da síncrona em latência e disponibilidade. Particionamento por hash ou faixa exige atenção a hot keys (1% das chaves com 38,8% dos acessos), a rebalanceamento (módulo move 90,8%) e a consultas entre partições. Replicação e consenso reais não foram executados.`,
  refs: [REF.ddia, REF.karger, REF.pgBackup, REF.raft, REF.pgPartition],
  cards: [
    { q: 'O que garante R + W > N?', a: 'Que os conjuntos de leitura e de escrita se sobreponham em pelo menos uma réplica, que tem a versão mais nova (medido: 0% de leituras velhas).' },
    { q: 'O que se perde num failover assíncrono?', a: 'As escritas confirmadas e ainda não replicadas: ≈ taxa de escrita × atraso (≈ 499 com 10.000/s e 50 ms).' },
    { q: 'O que é uma hot key e como mitigar?', a: 'Chave com acessos desproporcionais; dividir com sufixo, cache, replicar só ela ou limitar.' },
    { q: 'Como escolher a chave de partição?', a: 'Pela que aparece nas consultas, com alta cardinalidade e distribuição uniforme, mantendo junto o que se altera junto.' }
  ]
}
];
