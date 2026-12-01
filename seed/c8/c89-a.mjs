// C8.9 — Estudos de caso de System Design. Aulas 1 a 3 (encurtador de URLs, rate limiter distribuído, sistema de notificações).
import { REF as C } from './c88-a.mjs';
import { REF as RS } from './c83-a.mjs';
const R = String.raw;

export const REF = {
  ...C,
  awsRetries: RS.awsRetries, fowlerCircuitBreaker: RS.fowlerCircuitBreaker, stripeIdem: RS.stripeIdem, idempotencyKey: RS.idempotencyKey,
  rfc9110Redir: { title: 'RFC 9110 — Redirection 3xx (301, 302, 307, 308)', url: 'https://datatracker.ietf.org/doc/html/rfc9110#name-redirection-3xx', kind: 'rfc' },
  tokenBucket: { title: 'Wikipedia — Token bucket', url: 'https://en.wikipedia.org/wiki/Token_bucket', kind: 'artigo' },
  fcm: { title: 'Firebase Cloud Messaging — Documentação', url: 'https://firebase.google.com/docs/cloud-messaging', kind: 'doc' },
  redisSortedSets: { title: 'Redis — Sorted sets', url: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/', kind: 'doc' },
  rfc6455: { title: 'RFC 6455 — The WebSocket Protocol', url: 'https://datatracker.ietf.org/doc/html/rfc6455', kind: 'rfc' },
  wsLib: { title: 'ws — a Node.js WebSocket library', url: 'https://github.com/websockets/ws', kind: 'doc' },
  mdnWs: { title: 'MDN — WebSockets API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API', kind: 'doc' },
  pgLocking: { title: 'PostgreSQL — Explicit Locking (e deadlocks)', url: 'https://www.postgresql.org/docs/17/explicit-locking.html', kind: 'doc' },
  pgInsert: { title: 'PostgreSQL — INSERT (ON CONFLICT)', url: 'https://www.postgresql.org/docs/17/sql-insert.html', kind: 'doc' },
  pgMvcc: { title: 'PostgreSQL — Transaction Isolation', url: 'https://www.postgresql.org/docs/17/transaction-iso.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'cas-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['encurtador de URLs', 'base62', 'colisões', 'redirecionamento', 'cache', 'IDs', 'estudo de caso'],
  title: 'Caso 1 — Encurtador de URLs: requisitos, códigos sem colisão, redirecionamento e escala, com um serviço de verdade',
  objectives: ['Conduzir o design de um encurtador do requisito aos números', 'Comparar geração de códigos por contador (base62) e aleatória e medir colisões', 'Implementar e medir um serviço de redirecionamento e entender quando o cache importa', 'Discutir expiração, analytics, abuso e evolução da arquitetura'],
  intro: R`**O encurtador de URLs é o "olá, mundo" do System Design: pequeno o bastante para caber numa conversa e rico o bastante para exibir geração de IDs, cache, particionamento e abuso.** **Aqui você o desenha com números (≈ 40 escritas/s, ≈ 4.000 leituras/s), mede colisões de códigos aleatórios (15 colisões em 1 milhão de códigos de 6 caracteres) e roda um serviço HTTP real: 100.000 URLs, 30.000 redirecionamentos corretos... e uma lição inesperada sobre cache.**`,
  theory: R`### 1) Requisitos e escopo
**Funcionais:** **criar um link curto para uma URL longa; acessar o link curto redireciona; (opcional) alias personalizado, expiração, estatísticas de cliques, exclusão.** **Fora do escopo (declare): edição de links, contas de equipe, previews.**
**Não funcionais:** **redirecionamento com p99 < 100 ms e disponibilidade 99,9% (a leitura é o caminho crítico); durabilidade (um link criado não pode sumir); códigos curtos, não previsíveis (para não enumerar links privados); abuso (spam, phishing, malware); privacidade (os cliques são dados pessoais: LGPD).**
**Estimativas (premissas da aula 1 do curso anterior):** **100 milhões de novas URLs por mês e 100 leituras por escrita ⇒ ≈ 40 escritas/s, ≈ 4.000 leituras/s (pico ≈ 16.000/s), ≈ 6 bilhões de URLs em 5 anos × ≈ 500 B ≈ 3 TB, ≈ 16 Mbit/s de saída.** **Conclusão: nada exige dezenas de servidores; o desafio é a geração de códigos únicos, a durabilidade e o cache do conjunto quente.**

### 2) API
**§POST /encurtar§ com a URL (e opções) → o código curto; §GET /<código>§ → HTTP §302§ com §Location§ (ou §301§).** **§301§ (permanente) permite que navegadores e CDNs façam cache do redirecionamento: menos carga, mas você perde a contagem de cliques e a capacidade de mudar o destino; §302§/§307§ (temporário) mantém cada clique passando pelo serviço (RFC 9110).** **Escolha pelo requisito de analytics.** **Retorne §404§ para códigos inexistentes e §410§ para expirados.**

### 3) Geração dos códigos
**Quantos caracteres?** **O alfabeto base62 (§0-9A-Za-z§) dá 62⁶ = 5,68×10¹⁰ e 62⁷ = 3,52×10¹² códigos.** **Para 6 bilhões de URLs bastam 6 caracteres** (**medido: o maior id 6×10⁹ em base62 tem 6 caracteres; 100.000 ids têm no máximo 3**), **e 7 caracteres dão folga enorme.**
**A) Contador (base62 de um id sequencial):** **sem colisão por construção; códigos curtos no início e previsíveis (1, 2, 3, ..., z, 10: facilita a enumeração).** **Precisa de um gerador de ids único em um sistema distribuído:** **uma sequência do banco (gargalo e ponto único de falha), **faixas de ids reservadas por servidor** (**cada servidor pega um bloco de 1.000 ids de um serviço central e os gasta localmente: a coordenação ocorre a cada 1.000 criações**), **ou ids tipo Snowflake (timestamp + máquina + sequência, 64 bits).** **Mitigue a previsibilidade com um embaralhamento reversível dos bits do id** (**ex.: cifra de bloco de 42 bits, ou multiplicação modular por um primo) antes do base62.**
**B) Aleatório (7 caracteres sorteados):** **imprevisível; exige verificar colisões (unicidade no banco, com nova tentativa).** **Medido (sorteios com §crypto.randomInt§, comparando colisões medidas e o esperado n²/2N pelo paradoxo do aniversário):**
| Caracteres | Códigos sorteados | Colisões medidas | Esperadas |
|---|---|---|---|
| **5** | **100.000** | **3** | **5,46** |
| **6** | **1.000.000** | **15** | **8,80** |
| **7** | **5.000.000** | **7** | **3,55** |
**A teoria prevê bem a ordem de grandeza (as diferenças são variação de Poisson).** **Com 7 caracteres e 5 milhões de códigos a chance de colisão a cada nova URL é ≈ n/N = 1,4×10⁻⁶: raríssima; com bilhões de URLs ela cresce (6×10⁹/3,5×10¹² ≈ 0,17%).** **Solução: tentar de novo ao violar a restrição de unicidade (§INSERT ... ON CONFLICT§).** **Ambas funcionam; a escolha é entre simplicidade/previsibilidade (contador) e imprevisibilidade/tentativas (aleatório).**
**C) Hash da URL (MD5/SHA-256 truncado):** **a mesma URL gera o mesmo código (deduplicação grátis), mas colisões de truncamento e URLs iguais de usuários diferentes exigem salga.** **D) Alias personalizado:** **verifique a unicidade e reserve palavras (§admin§, §api§).**

### 4) Armazenamento e leitura
**Modelo:** **tabela §urls(id ou código PK, url, criado_em, expira_em, dono)§; leitura por chave primária.** **Um banco relacional com réplicas de leitura aguenta o volume estimado; um armazenamento chave-valor (DynamoDB, Cassandra, Redis com persistência) também; escolha pelo que o time opera.**
**Experimento real (node:http + node:sqlite em memória, 100.000 URLs, redirecionamentos com distribuição Zipf, 64 clientes simultâneos):**
| Medida | Resultado |
|---|---|
| **criação de 100.000 URLs** | **≈ 2.400 escritas/s** |
| **redirecionamentos corretos (302 com Location)** | **30.000 de 30.000** |
| **sem cache** | **≈ 2.324 req/s** |
| **com LRU de 1.000 entradas (50% de acertos)** | **≈ 2.535 req/s** |
| **código inexistente** | **HTTP 404** |
**O cache praticamente NÃO ajudou (+9%).** **Por quê?** **A consulta ao SQLite por chave primária custa ≈ 4 µs (aula C8.8/01), muito menos que o custo de uma requisição HTTP (≈ 400 µs); a vazão medida é limitada por HTTP e pelo gerador de carga.** **Moral dupla:** **(1) cache só ajuda quando o que ele evita custa mais que o resto do caminho (um banco em outra máquina, ≈ 1 ms por consulta, mudaria a conclusão: C8.6/02 mediu 15x com um banco de 20 ms); (2) meça antes de adicionar uma peça.** **No design, o cache (Redis) e a CDN ainda são recomendados para o caso real, em que o banco está em rede e cada consulta custa ≈ 1 ms, para proteger o banco no pico e reduzir a latência de cauda.** **(Medido apenas num processo único com SQLite em memória.)**

### 5) Arquitetura proposta
§§§
cliente → [CDN/borda: 301 cacheável só se não precisar de analytics] → balanceador → serviço sem estado (N instâncias)
   serviço → cache (Redis, conjunto quente: ~35 GB/dia pelo cálculo da aula C8.8/01) → banco (réplicas de leitura; primário para escrita)
   cliques → fila/log (Kafka) → agregação de analytics (fora do caminho crítico)
§§§
**Escrita:** **o serviço pede uma faixa de ids (ou sorteia), embaralha, codifica em base62, insere com unicidade e devolve.** **Leitura:** **cache → banco; resposta 302; o clique vai para uma fila de analytics (assíncrono: a latência do redirecionamento não depende disso).**

### 6) Escala, falhas e evolução
- **Particionamento:** **por hash do código; só necessário perto dos 3 TB; com partições lógicas (C8.8/03).**
- **Hot keys:** **um link viral recebe milhares de req/s: cache local e CDN absorvem; a chave não deve ficar numa só partição de cache.**
- **Falhas:** **banco indisponível ⇒ o cache serve o que tem; criação falha de forma clara.** **Perda de ids: faixas não usadas são descartadas (sem problema).** **Replicação assíncrona pode perder links recém-criados no failover: use replicação síncrona para a escrita ou confirme só após replicar.**
- **Expiração e limpeza:** **TTL por link; jobs de limpeza em lotes (não no caminho crítico).**
- **Abuso:** **rate limiting por usuário/IP (C8.6/04 e aula 2), verificação de URLs maliciosas (listas de reputação), bloqueio e denúncia, CAPTCHAs; não redirecione para esquemas perigosos (§javascript:§).**
- **Privacidade:** **cliques são dados pessoais: minimizar (IP truncado), retenção limitada, base legal (LGPD; conteúdo técnico, não aconselhamento jurídico).**

### 7) Trade-offs e ADRs
- **ADR-1: código por contador embaralhado ou aleatório de 7 caracteres** (**simplicidade e ausência de colisões x imprevisibilidade sem coordenação**).
- **ADR-2: 301 x 302** (**carga e cache x analytics e controle**).
- **ADR-3: banco relacional com réplicas x chave-valor** (**o que o time opera e o crescimento previsto**).
**Gatilhos de revisão:** **volume > 10x o estimado; latência do banco > X; custos.**

### Executado e não executado
**Executado:** **colisões de códigos aleatórios (sorteios reais), serviço HTTP com SQLite em memória, geração base62, medição de cache.** **Não executado:** **banco em rede, Redis na frente, CDN, Snowflake, analytics com fila, abuso e verificação de URLs.**`,
  concepts: [
    { term: 'Base62', def: 'Codificação que usa 62 símbolos (dígitos e letras maiúsculas e minúsculas) para representar números em poucos caracteres.' },
    { term: 'Paradoxo do aniversário', def: 'Efeito pelo qual colisões entre valores aleatórios aparecem com n da ordem da raiz do espaço de valores.' },
    { term: 'Redirecionamento 301/302', def: 'Respostas HTTP que indicam mudança permanente (301) ou temporária (302) de endereço.' },
    { term: 'Faixa de IDs', def: 'Bloco de identificadores reservado por um servidor para gerar ids localmente sem coordenação a cada uso.' },
    { term: 'Snowflake', def: 'Esquema de ID de 64 bits composto por timestamp, identificador da máquina e sequência.' },
    { term: 'Alias personalizado', def: 'Código curto escolhido pelo usuário, sujeito a verificação de unicidade.' },
    { term: 'Conjunto quente', def: 'Parcela dos dados que concentra a maior parte dos acessos.' },
    { term: 'Hot key', def: 'Chave com acessos desproporcionais, como um link viral.' }
  ],
  examples: R`**Analogia:** **o encurtador é o balcão de chaves de um prédio.** **Cada chave tem uma etiqueta curta (o código); quem chega com a etiqueta é levado ao apartamento (a URL longa).** **Se as etiquetas forem sequenciais (1, 2, 3), qualquer um adivinha as vizinhas; se forem sorteadas, é preciso conferir se a etiqueta já existe.** **O porteiro com a lista de moradores na mão (banco local, 4 µs) não precisa de um caderno de "mais pedidos" (cache): o caminho até o porteiro é que demora.**

**Exemplo concreto (medido):** **15 colisões em 1 milhão de códigos aleatórios de 6 caracteres (esperado 8,8); 100.000 URLs criadas a ≈ 2.400/s; 30.000 redirecionamentos corretos a ≈ 2.324 req/s sem cache e ≈ 2.535 com LRU (50% de acertos): o cache quase não ajudou porque o banco local já custa microssegundos.**`,
  code: [
    { title: 'Base62 e decodificação (encurtador.mjs)', lang: 'javascript', code: R`const ALF = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const base62 = (n) => { let s = ''; do { s = ALF[n % 62] + s; n = Math.floor(n / 62); } while (n > 0); return s; };
const decodifica = (s) => [...s].reduce((a, c) => a * 62 + ALF.indexOf(c), 0);
base62(61); base62(62); base62(3844);   // 'z', '10', '100'`, notes: [{ l: 2, t: 'Divisões sucessivas por 62.' }, { l: 3, t: 'O inverso: valor posicional.' }] },
    { title: 'Probabilidade de colisão (aniversário) e tamanho do código', lang: 'javascript', code: R`const colisoesEsperadas = (n, caracteres) => n * n / (2 * 62 ** caracteres);       // n²/2N
const caracteresNecessarios = (itens) => Math.ceil(Math.log(itens + 1) / Math.log(62));
colisoesEsperadas(1e6, 6);          // ≈ 8,8
caracteresNecessarios(6e9);         // 6`, notes: [{ l: 1, t: 'Vale para n pequeno em relação a N.' }] }
  ],
  bestPractices: ['Estime antes de desenhar e deixe os números dizerem que a arquitetura pode ser simples.', 'Escolha entre contador (previsível, sem colisão) e aleatório (imprevisível, com verificação) conscientemente e garanta a unicidade no banco.', 'Reserve faixas de ids por servidor para evitar um gerador central no caminho crítico.', 'Escolha 301 ou 302 pelo requisito de analytics.', 'Meça o efeito do cache antes de adicioná-lo e proteja o banco no pico.', 'Trate abuso, expiração e privacidade como requisitos.', 'Registre as decisões em ADRs com gatilhos de revisão.'],
  mistakes: ['Códigos sequenciais expostos sem embaralhar.', 'Gerar o código aleatório sem verificar a unicidade.', 'Usar uma sequência central no caminho crítico sem plano de falha.', '301 sem perceber que perde a contagem de cliques.', 'Cache que não protege nada.', 'Redirecionar para qualquer esquema de URL sem validar.', 'Ignorar abuso e privacidade.'],
  market: R`**O encurtador de URLs** **é a pergunta de abertura mais comum em entrevistas de System Design;** **mostrar números, colisões medidas e a decisão consciente sobre cache** **diferencia respostas de memória.**`,
  summary: R`O encurtador de URLs, com 100 milhões de novas URLs por mês e leitura 100:1, exige ≈ 40 escritas/s, ≈ 4.000 leituras/s, ≈ 3 TB em cinco anos e códigos de 6 a 7 caracteres base62 (62⁶ = 5,7×10¹⁰). Códigos por contador (base62, sem colisão, com faixas de ids por servidor e embaralhamento) ou aleatórios (com unicidade no banco): colisões medidas em sorteios reais de 3 (5 caracteres, 100 mil), 15 (6 caracteres, 1 milhão) e 7 (7 caracteres, 5 milhões) contra 5,5, 8,8 e 3,6 esperadas. Num serviço HTTP real com SQLite em memória, 100.000 URLs foram criadas a ≈ 2.400/s e 30.000 redirecionamentos corretos serviram ≈ 2.324 req/s sem cache e ≈ 2.535 com LRU: o cache quase não ajudou porque a consulta local custa ≈ 4 µs. Banco em rede, CDN, Snowflake e analytics não foram executados.`,
  refs: [REF.rfc9110Redir, REF.ddia, REF.redisEviction, REF.karger, REF.adr],
  cards: [
    { q: 'Quantos caracteres base62 bastam para 6 bilhões de URLs?', a: '6 (62⁶ ≈ 5,7×10¹⁰); 7 dão folga (3,5×10¹²).' },
    { q: 'Por que usar 302 em vez de 301?', a: 'O 302 mantém cada clique passando pelo serviço (analytics e controle); o 301 permite cache do redirecionamento e perde a contagem.' },
    { q: 'Como se evitam colisões em códigos aleatórios?', a: 'Restrição de unicidade no banco com nova tentativa; a taxa esperada segue n²/2N (15 colisões medidas em 1 milhão de códigos de 6 caracteres).' },
    { q: 'Por que o cache quase não ajudou no experimento?', a: 'A consulta local ao SQLite custa ≈ 4 µs, muito menos que o custo HTTP; com um banco em rede o ganho seria grande.' }
  ]
},
{
  id: 'cas-02', moduleId: 'm1', order: 2, minutes: 95, tags: ['rate limiter', 'token bucket', 'Redis', 'Lua', 'distribuído', 'precisão', 'latência', 'caso'],
  title: 'Caso 2 — Rate limiter distribuído: onde ficam os contadores, quanto custa a precisão e o que fazer quando o Redis cai',
  objectives: ['Desenhar um limitador distribuído com requisitos, algoritmo, armazenamento e política de falha', 'Medir a precisão de um token bucket atômico em Lua e de limites locais com tráfego desigual', 'Quantificar o custo de latência do limite central', 'Discutir alternativas (local, sincronizado em lotes, na borda) e seus compromissos'],
  intro: R`**O rate limiter é o caso em que a teoria simples (um contador) encontra a realidade distribuída (várias instâncias, tráfego desigual, falhas do armazenamento).** **Aqui você recapitula os algoritmos (C8.6/04) e MEDE o que importa no desenho: um token bucket em Lua no Redis admitiu 519 de ≈ 520 requisições ideais, com decisão em ≈ 1,5 ms; um limite local de um quarto por instância admitiu só 328, porque o tráfego era desigual.**`,
  theory: R`### 1) Requisitos
**Funcionais:** **limitar requisições por cliente (chave de API, usuário, IP) e por rota; regras configuráveis (100 req/s com rajada de 20); resposta §429§ com §Retry-After§ e cabeçalhos de limite restante.** **Escopo:** **limitar na borda (gateway) ou em cada serviço? ambos? (aqui: um serviço de limitação usado por vários).**
**Não funcionais:** **latência adicional pequena (o limitador está no caminho de TODA requisição: p99 de poucos ms), alta disponibilidade (não pode derrubar a API), precisão aceitável (até quanto pode errar?), escala (milhões de chaves, 100 mil decisões/s), baixa memória por chave, consistência entre instâncias.**
**Escolha-chave de requisito:** **o limite é de proteção (tolera ±10%) ou comercial (cobrança: preciso)?** **Isso decide o design.**

### 2) Algoritmo
**Token bucket** (**capacidade = rajada tolerada; taxa = limite sustentado**) **é o mais usado:** **uma pequena estrutura por chave** (**fichas e o instante da última reposição**) **e cálculo preguiçoso** (**repõe ao consultar, sem relógio por chave**). **Alternativas na aula C8.6/04** (**janela fixa: 2x na virada; deslizante: exata, mais memória**).

### 3) Onde ficam os contadores
| Opção | Precisão | Latência | Falha |
|---|---|---|---|
| **Local por instância (limite ÷ N)** | **baixa com tráfego desigual** | **≈ µs** | **independente do Redis** |
| **Central no Redis (Lua atômico)** | **alta** | **≈ 1 a 2 ms** | **ponto único: requer política** |
| **Local com sincronização periódica (lotes)** | **média** | **≈ µs** | **tolera falha do Redis** |
| **Na borda (gateway/CDN/WAF)** | **depende do produto** | **mínima** | **gerenciado** |
**Atomicidade:** **a leitura-e-escrita não atômica admite demais (C8.6/04: 600 de 100); use §INCR§ ou um script Lua que faz tudo em uma operação no Redis.** **O script do experimento calcula as fichas pelo tempo decorrido, consome uma e grava, em um único §EVAL§:**
§§§
t = min(cap, t + (agora − u)/1000 × taxa); se t ≥ 1 então t −= 1, admite; grava t e u; expira a chave em 60 s
§§§

### 4) O experimento (Redis 8 real)
**Limite global de 100 req/s (balde de 20); demanda de 120 req/s por 5 s; 4 instâncias recebendo 70/10/10/10% do tráfego (distribuição desigual, como num balanceador por hash ou por conexões):**
| Implementação | Admitidas (ideal ≈ 520) | Por instância | Latência da decisão (p50 / p99) |
|---|---|---|---|
| **Redis, token bucket em Lua** | **519** | **352 / 53 / 50 / 64** | **1,53 ms / 2,06 ms** |
| **limite local (100 ÷ 4 = 25/s por instância)** | **328** | **129 / 69 / 69 / 61** | **0,08 ms / 0,14 ms** |
| **sem limite (referência)** | **600** | **432 / 55 / 61 / 52** | **0,06 ms / 0,14 ms** |
**Leituras:**
1. **O Redis admitiu 519 (ideal 520): o limite global foi respeitado com precisão, independentemente de qual instância recebeu a requisição.**
2. **O limite local admitiu só 328 (63% do ideal):** **a instância com 70% do tráfego (≈ 84 req/s) foi limitada a 25/s, enquanto as outras ficaram abaixo do seu limite e desperdiçaram a capacidade.** **O limite local é "justo" só com balanceamento uniforme e com cada instância saturada.** **(Com demanda de 400 req/s, ou seja, 4x o limite, uma execução anterior admitiu ≈ 515 nos dois: o erro do limite local aparece com tráfego desigual e abaixo da saturação de cada instância.)**
3. **O custo do limite central: ≈ 1,5 ms por decisão (uma ida e volta ao Redis em contêiner), contra ≈ 0,08 ms localmente.** **Em rede real entre a aplicação e o Redis (0,5 a 1 ms na mesma zona), some.** **Com 10 limites por requisição, seriam 15 ms: agrupe (pipeline) ou use um limitador por camada.**
**Capacidade do Redis:** **≈ 23 µs por EVAL em pipeline (C8.9 lab) ≈ 40 mil decisões/s por conexão; um nó Redis serve centenas de milhares por segundo; acima disso, particione as chaves por hash (cluster de Redis).**

### 5) Falha do armazenamento
**O limitador NÃO pode ser um ponto único de falha da API.** **Políticas:**
- ***Fail-open*:** **se o Redis não responde em X ms (timeout curto de ≈ 5 a 10 ms), deixa passar (e conta localmente com limite de contingência por instância, por exemplo limite global ÷ N × fator).** **Adequado para proteção.**
- ***Fail-closed*:** **recusa quando não consegue decidir.** **Adequado para limites de custo ou segurança (força bruta de senhas: C7).**
- **Breaker no cliente do limitador** (**C8.3: abrir após falhas e voltar a tentar periodicamente**) **para não somar a latência do timeout a toda requisição.**
- **Redundância do Redis (réplica, failover) e monitoramento; tolerar perda dos contadores no failover** (**os limites reiniciam: aceitável para proteção**).

### 6) Resposta e clientes
**§429§ com §Retry-After§ (segundos) e §RateLimit-Limit/Remaining/Reset§.** **Clientes educados fazem backoff com jitter (C8.3).** **Regras por camadas** (**global, por cliente, por rota cara com custo ponderado**), **listas de exceção** (**parceiros, health checks**), **limites diferentes por plano** (**quotas de negócio**).

### 7) Escala e evolução
- **Chaves:** **§rl:{cliente}:{rota}§; expiração automática; memória ≈ 100 B por chave; 10 milhões de clientes ativos ≈ 1 GB.**
- **Hot keys:** **um cliente muito grande concentra decisões numa chave: use balde local por instância com reposição do central em lotes (*token bucket hierárquico*), ou fatie a chave em k sub-baldes.**
- **Multi-região:** **limite por região (cada região com sua fatia) para evitar a latência entre regiões; o limite global é aproximado.**
- **Observabilidade:** **taxa de admitidas e recusadas por cliente e rota, latência da decisão, erros do Redis, uso de memória.**

### 8) Trade-offs e ADRs
- **ADR-1:** **limite central em Redis (preciso, ≈ 1,5 ms) x local (impreciso com tráfego desigual, ≈ 0,08 ms) x híbrido.**
- **ADR-2:** **política de falha (fail-open com contingência local).**
- **ADR-3:** **token bucket (rajada) x janela deslizante (rígido).**

### Executado e não executado
**Executado:** **token bucket em Lua no Redis 8.12.0 real, com 4 conexões e tráfego 70/10/10/10%, comparado ao limite local e à ausência de limite; latência das decisões.** **Não executado:** **falha e failover do Redis, token bucket hierárquico, limite em gateway, multi-região, 100 mil decisões/s.**`,
  concepts: [
    { term: 'Token bucket', def: 'Balde de fichas reposto a taxa fixa que permite rajadas até sua capacidade.' },
    { term: 'EVAL / script Lua', def: 'Execução atômica de um script no servidor Redis.' },
    { term: 'Fail-open / fail-closed', def: 'Permitir ou negar a operação quando o mecanismo de controle falha.' },
    { term: 'Retry-After', def: 'Cabeçalho HTTP que informa quanto tempo o cliente deve esperar antes de tentar de novo.' },
    { term: 'Token bucket hierárquico', def: 'Esquema em que baldes locais são repostos em lotes a partir de um balde central.' },
    { term: 'Hot key', def: 'Chave de limite com decisões desproporcionais por um cliente muito ativo.' },
    { term: 'Cota (quota)', def: 'Limite de consumo por período mais longo, normalmente de negócio.' },
    { term: 'Limite de contingência', def: 'Limite local usado quando o limitador central está indisponível.' }
  ],
  examples: R`**Analogia:** **o estacionamento com 4 portarias.** **Se cada portaria só pode deixar entrar 25 carros por hora (limite local) e uma delas recebe 70% da fila, ela barra carros enquanto as outras vagas das demais portarias ficam sem uso; com um painel central que conta as vagas de todo o estacionamento (Redis), cada carro precisa perguntar ao painel (1,5 ms), mas ninguém é barrado indevidamente.** **E se o painel quebrar, o estacionamento precisa decidir: deixa entrar (fail-open) ou fecha os portões (fail-closed)?**

**Exemplo concreto (medido):** **limite global de 100 req/s com demanda de 120 req/s e tráfego 70/10/10/10%: Redis em Lua 519 admitidas (ideal ≈ 520) com decisão de 1,53 ms (p50); limite local de 25/s por instância 328 admitidas (63%) com 0,08 ms.**`,
  code: [
    { title: 'Token bucket atômico em Lua (ratelimiter.mjs)', lang: 'javascript', code: R`const LUA = ` + "`" + R`
local k = KEYS[1]; local taxa = tonumber(ARGV[1]); local cap = tonumber(ARGV[2]); local agora = tonumber(ARGV[3])
local d = redis.call('HMGET', k, 't', 'u'); local t = tonumber(d[1]); local u = tonumber(d[2])
if t == nil then t = cap; u = agora end
t = math.min(cap, t + (agora - u) / 1000 * taxa); u = agora
local ok = 0; if t >= 1 then t = t - 1; ok = 1 end
redis.call('HMSET', k, 't', t, 'u', u); redis.call('PEXPIRE', k, 60000)
return ok` + "`" + R`;
const admite = async (redis, chave, taxa, cap) => (await redis.eval(LUA, { keys: [chave], arguments: [String(taxa), String(cap), String(Date.now())] })) === 1;`, notes: [{ l: 4, t: 'Reposição preguiçosa: sem relógio por chave.' }, { l: 6, t: 'PEXPIRE evita acumular chaves de clientes inativos.' }] },
    { title: 'Fail-open com breaker e limite local de contingência', lang: 'javascript', code: R`async function decidir(chave) {
  try { return await breaker.executar(() => comTimeout(admiteNoRedis(chave), 8)); }          // timeout curto + breaker
  catch { return contingencia(chave); }                                                      // Redis fora: limite local (global ÷ instâncias × fator)
}`, notes: [{ l: 2, t: 'O breaker evita pagar o timeout em toda requisição.' }] }
  ],
  bestPractices: ['Defina se o limite é de proteção ou comercial: isso decide a precisão necessária.', 'Use token bucket atômico (Lua) no armazenamento central quando precisar de precisão e meça a latência da decisão.', 'Não deixe o limitador ser ponto único de falha: timeout curto, breaker e política de contingência.', 'Responda 429 com Retry-After e cabeçalhos de limite.', 'Limite por camadas e por custo; trate exceções e health checks.', 'Cuidado com hot keys: balde hierárquico ou chaves fatiadas.', 'Monitore decisões, recusas e latência e registre as decisões em ADRs.'],
  mistakes: ['Contador não atômico.', 'Limite local dividido por N com tráfego desigual, esperando precisão.', 'Limitador sem política de falha.', 'Latência do limitador somada a cada requisição sem agrupar.', 'Limitar apenas por IP atrás de NAT.', 'Sem Retry-After e sem cabeçalhos.', 'Contadores sem expiração.'],
  market: R`**O rate limiter distribuído** **é um dos casos mais perguntados;** **medir a precisão (519 de 520 contra 328) e o custo de latência (1,5 ms contra 0,08 ms)** **é o tipo de argumento que sustenta a decisão.**`,
  summary: R`O rate limiter distribuído decide entre proteção (tolerante) e cobrança (precisa), escolhe o algoritmo (token bucket) e onde ficam os contadores. Medido com Redis 8 real e 4 instâncias com tráfego 70/10/10/10%, limite global de 100 req/s e demanda de 120 req/s por 5 s: o token bucket atômico em Lua admitiu 519 de ≈ 520 (decisão p50 1,53 ms, p99 2,06 ms), o limite local de 25/s por instância admitiu 328 (63%; p50 0,08 ms) e sem limite foram 600. O limitador não pode ser ponto único de falha: timeout curto, breaker e fail-open com limite de contingência para proteção (ou fail-closed para cobrança). Hot keys, multi-região, falha e failover do Redis não foram executados.`,
  refs: [REF.redisEval, REF.tokenBucket, REF.rfc6585, REF.redisRate, REF.awsShedding],
  cards: [
    { q: 'Por que o limite local falhou no experimento?', a: 'O tráfego era desigual (70/10/10/10%): a instância mais carregada foi limitada a 25/s e as outras desperdiçaram sua cota; admitiu 328 contra ≈ 520.' },
    { q: 'Quanto custou a decisão central no Redis?', a: '≈ 1,5 ms (p50) contra ≈ 0,08 ms local, numa ida e volta ao contêiner; em rede real, de 0,5 a 1 ms.' },
    { q: 'Fail-open ou fail-closed?', a: 'Fail-open (com contingência local) para proteção; fail-closed para limites de custo ou segurança.' },
    { q: 'Por que usar Lua e não GET+SET?', a: 'O script executa de forma atômica: sem janela de corrida entre ler e gravar o contador.' }
  ]
},
{
  id: 'cas-03', moduleId: 'm2', order: 3, minutes: 95, tags: ['notificações', 'fila', 'prioridade', 'deduplicação', 'retentativas', 'provedor', 'fan-out', 'caso'],
  title: 'Caso 3 — Sistema de notificações: filas por prioridade, deduplicação e retentativas, medidas com Redis real',
  objectives: ['Desenhar um sistema de notificações do requisito ao dimensionamento', 'Medir o efeito de uma fila FIFO única x filas por prioridade sobre mensagens críticas durante uma campanha', 'Medir o efeito da deduplicação e das retentativas com provedor instável', 'Discutir preferências do usuário, limites por provedor, ordem, privacidade e observabilidade'],
  intro: R`**Notificações parecem simples (enviar uma mensagem) até a campanha de 12.000 mensagens chegar junto com um código de verificação que não pode esperar.** **Aqui você mede, com Redis real, o que acontece com 1.000 notificações críticas durante uma rajada de campanha: numa fila única, o p50 foi de 2,1 segundos e o p99 de 4,3; com filas por prioridade, 5 ms e 18 ms; e sem deduplicação, 1.827 duplicatas foram entregues.**`,
  theory: R`### 1) Requisitos
**Funcionais:** **enviar notificações por vários canais** (**push, e-mail, SMS, WhatsApp, in-app**) **a partir de eventos do sistema e de campanhas; respeitar preferências, idioma e horários do usuário; templates; agendamento; histórico e status de entrega; opt-out.**
**Não funcionais:** **garantia de entrega pelo menos uma vez com deduplicação (o usuário não recebe duas vezes), prioridade (código de verificação e alertas de segurança antes de marketing), latência (críticas em segundos), escala** (**exemplo: 20 milhões de usuários × 5 notificações/dia ≈ 1.160/s em média, pico 10x ≈ 11.600/s**), **disponibilidade, privacidade (LGPD, consentimento, dados mínimos nas mensagens), observabilidade, custo (SMS e WhatsApp custam por mensagem), limites dos provedores.**
**Fora do escopo (declare):** **conteúdo e criação de campanhas (CMS), A/B testing, análise de engajamento.**

### 2) Arquitetura
§§§
produtores (serviços, campanhas) → API/ingestão → [validação, preferências, dedup] → filas por prioridade e canal
   → workers por canal (limites e retentativas) → provedores (FCM/APNs, e-mail, SMS)
   → status de entrega (callbacks) → armazenamento de histórico/auditoria
§§§
- **Ingestão síncrona e leve** (**aceita e enfileira; responde rápido**).
- **Serviço de preferências:** **canal permitido, horário silencioso, idioma, opt-out (consultado antes de enfileirar; cache).**
- **Fan-out de campanhas:** **uma campanha para 10 milhões de usuários vira 10 milhões de itens, gerados em lotes por um job (não por uma requisição) e enfileirados em fila de baixa prioridade.**
- **Filas separadas por canal e prioridade** (**o SMS não bloqueia o push**; **bulkhead, C8.3**).
- **Workers por canal com limite de taxa por provedor** (**FCM, SMS têm cotas; use rate limiting e backoff: aula 2**), **retentativas, e fila morta (DLQ: C8.5).**
- **Callbacks/webhooks dos provedores atualizam o status** (**entregue, falhou, descadastrado**) **e removem tokens inválidos.**

### 3) O experimento (Redis 8 real, 16 workers)
**Carga:** **12.000 notificações de campanha (15% duplicadas, ou seja, 1.827 repetições do mesmo id) em rajada + 1.000 críticas (código de verificação) ao longo de ≈ 3 s; provedor simulado de 2 ms com 5% de falhas transitórias, até 3 tentativas com backoff.**
| Configuração | Críticas p50 / p99 | Duplicatas entregues | Descartadas na dedup | Retentativas | Falhas finais |
|---|---|---|---|---|---|
| **A) fila única FIFO + deduplicação** | **2.148 ms / 4.331 ms** | **0** | **1.827** | **682** | **2** |
| **B) filas por prioridade (alta antes de baixa) + dedup** | **5 ms / 18 ms** | **0** | **1.827** | **703** | **3** |
| **C) fila única FIFO SEM deduplicação** | **1.727 ms / 3.502 ms** | **1.827** | **0** | **802** | **3** |
**Leituras:**
1. **Prioridade:** **na fila única, as críticas esperaram atrás da campanha: p50 de 2,1 s e p99 de 4,3 s (inaceitável para um código de verificação válido por 60 s ou menos).** **Com filas separadas e workers que consomem primeiro a fila alta (§BLPOP alta baixa§), p50 de 5 ms (≈ 430x menor) e p99 de 18 ms; o tempo total do trabalho foi o mesmo (≈ 5 s).** **Priorização não cria capacidade: apenas decide quem espera.** **Reserve capacidade para as críticas (workers dedicados) para que uma campanha jamais as bloqueie, e evite *starvation* da fila baixa com um limite de proporção ou envelhecimento.**
2. **Deduplicação:** **sem ela, 1.827 mensagens repetidas foram entregues (cada uma é um usuário recebendo duas vezes). Com §SET dedup:<id> NX EX 3600§, 0 duplicatas e 1.827 descartes.** **O id de dedup vem do evento de origem (ex.: §pedido-123-enviado§), não de um id gerado na ingestão; a janela (TTL) deve cobrir o maior intervalo de reenvio.** **A deduplicação cobre "pelo menos uma vez"; "no máximo uma vez" por mensagem exige que o worker registre o envio ANTES ou DEPOIS do provedor, e cada escolha tem uma falha (perder ou duplicar): para notificações, prefira duplicar a perder um alerta crítico e use a idempotência do provedor quando existir.**
3. **Retentativas:** **com 5% de falhas transitórias e até 3 tentativas, houve 682 a 802 retentativas e só 2 a 3 falhas finais em ≈ 13.000 mensagens (0,02%).** **As falhas finais vão para a DLQ e são reprocessadas ou descartadas conforme o canal (C8.5).** **Backoff e orçamento de retentativas protegem o provedor (C8.3).**
**(O provedor é simulado; falhas reais incluem limites de taxa, tokens inválidos e atrasos de minutos.)**

### 4) Dimensionamento
**Pico de 11.600 notificações/s; um worker com provedor de 2 ms processa ≈ 500/s (sem contar a latência do Redis, que no experimento foi o fator limitante); 11.600 ÷ 500 ≈ 24 workers, mais folga de 30%** (**≈ 32**) **e distribuição por canal.** **Provedores reais têm latência de dezenas a centenas de ms: use concorrência assíncrona por worker (centenas de requisições em voo) e respeite as cotas.** **Fila/log (Kafka) para altíssimo volume e replay; Redis ou RabbitMQ bastam para volumes moderados (C8.4/06).**
**Capacidade da fila:** **acúmulo = (chegada − consumo) × duração do pico** (**C8.8/05**); **o atraso máximo aceitável para marketing (minutos) permite filas grandes; para críticas, não.**

### 5) Dados e privacidade
**Preferências e consentimento (LGPD):** **opt-in por canal e finalidade, opt-out fácil, registro do consentimento.** **Conteúdo mínimo na mensagem; evite dados sensíveis em push e SMS.** **Tokens de dispositivo são identificadores pessoais: expirar e remover os inválidos.** **Histórico de entregas com retenção limitada.** **(Conteúdo técnico, não aconselhamento jurídico.)**
**Horário e frequência:** **horários silenciosos, limite de notificações por usuário/dia (um rate limiter por usuário: aula 2), agregação ("5 novas mensagens"), *throttling* de campanhas.**

### 6) Ordem, agendamento e consistência
**A ordem entre notificações de um usuário raramente importa (exceto "pedido enviado" depois de "pedido criado"): use chave por usuário/entidade se importar (partição por chave, C8.4/03).** **Agendamento (§enviar às 9h no fuso do usuário§): uma estrutura ordenada por horário (sorted set no Redis, tabela indexada, ou um agendador) consumida por um job que enfileira os vencidos, com idempotência.** **Eventos de domínio** (**C8.2: outbox**) **disparam notificações sem acoplar os serviços de origem.**

### 7) Falhas e observabilidade
- **Provedor fora do ar:** **breaker por provedor, fila acumula (amortecedor), fallback de canal** (**push falhou → e-mail**, **apenas para críticas e com cuidado de custo**).
- **Worker cai com mensagem em voo:** **ack depois do envio ⇒ possível duplicata (a dedup reduz).**
- **Métricas:** **enfileiradas, enviadas, entregues, falhas por tipo, latência por prioridade (p50/p99), tamanho e idade das filas, duplicatas descartadas, taxas de opt-out e de erro por provedor.** **Alertas na idade da fila de críticas e na taxa de falha.**

### 8) Trade-offs e ADRs
- **ADR-1:** **filas separadas por prioridade e canal (isolamento) x fila única (simplicidade); capacidade reservada às críticas.**
- **ADR-2:** **pelo menos uma vez com deduplicação por id de evento e TTL de 1 h.**
- **ADR-3:** **Redis/RabbitMQ x Kafka para a fila (volume e replay).**

### Executado e não executado
**Executado:** **três configurações com Redis 8.12.0 real (filas em listas, §BLPOP§, §SET NX EX§), 16 workers, provedor simulado.** **Não executado:** **provedores reais (FCM, APNs, SMS), agendamento por fuso, preferências, callbacks de entrega, volumes de milhões, Kafka.**`,
  concepts: [
    { term: 'Fila de prioridade', def: 'Estrutura (ou múltiplas filas) em que itens de maior prioridade são atendidos antes dos demais.' },
    { term: 'Starvation', def: 'Situação em que itens de baixa prioridade nunca são atendidos porque os de alta chegam continuamente.' },
    { term: 'Deduplicação', def: 'Descarte de mensagens repetidas identificadas por um id estável de evento.' },
    { term: 'Fan-out de campanha', def: 'Geração de milhões de notificações individuais a partir de uma única campanha.' },
    { term: 'Opt-out', def: 'Escolha do usuário de deixar de receber um tipo de comunicação.' },
    { term: 'Token de dispositivo', def: 'Identificador de um dispositivo ou app usado por provedores de push para enviar notificações.' },
    { term: 'Callback de entrega', def: 'Retorno do provedor informando o status de uma mensagem enviada.' },
    { term: 'Bulkhead por canal', def: 'Isolamento de filas e workers por canal para que a falha de um não afete os demais.' }
  ],
  examples: R`**Analogia:** **a agência dos Correios na véspera do Dia das Mães.** **Se a carta com a certidão urgente entra na mesma fila dos 12.000 cartões de campanha, ela espera horas; uma janela "prioridade" (fila alta) atende a urgente em segundos sem aumentar o total de cartas processadas.** **O carimbo de "já enviada" (deduplicação) evita que a mesma carta saia duas vezes quando alguém despacha em duplicidade.**

**Exemplo concreto (medido):** **críticas durante uma rajada de 12.000: p50 de 2.148 ms na fila única e 5 ms com prioridade (p99 de 4.331 contra 18 ms); sem deduplicação, 1.827 duplicatas entregues; 2 a 3 falhas finais em ≈ 13.000 com 5% de falhas transitórias do provedor.**`,
  code: [
    { title: 'Worker com prioridade, deduplicação e retentativa (notificacoes.mjs, trecho)', lang: 'javascript', code: R`while (true) {
  const it = await redis.blpop(['q:alta', 'q:baixa'], 0.2);                 // alta antes de baixa
  if (!it) continue; const ev = JSON.parse(it[1]);
  if (await redis.set('dedup:' + ev.id, '1', { NX: true, EX: 3600 }) === null) continue;   // já enviado: descarta
  let ok = false;
  for (let t = 0; t < 3 && !ok; t++) { try { await provedor.enviar(ev); ok = true; } catch { await esperar(10 * 2 ** t); } }
  if (!ok) await redis.rpush('q:morta', it[1]);                             // esgotou: fila morta
}`, notes: [{ l: 2, t: 'BLPOP com várias chaves respeita a ordem de prioridade.' }, { l: 4, t: 'SET NX EX é atômico: só o primeiro worker segue.' }] },
    { title: 'Acúmulo da fila e workers necessários', lang: 'javascript', code: R`const acumulo = (chegada, consumo, segundos) => Math.max(0, (chegada - consumo) * segundos);
const workers = (pico, porWorker, folga = 1.3) => Math.ceil(pico * folga / porWorker);
workers(11600, 500);   // 31`, notes: [{ l: 2, t: 'Folga de 30% para falhas e variação.' }] }
  ],
  bestPractices: ['Separe filas e workers por prioridade e canal e reserve capacidade às críticas.', 'Deduplique por id estável de evento com TTL que cubra o maior reenvio.', 'Retente com backoff e orçamento e leve as falhas finais a uma DLQ.', 'Respeite os limites dos provedores com rate limiting e breaker por provedor.', 'Respeite preferências, consentimento e horários e minimize dados nas mensagens.', 'Gere campanhas em lotes, fora do caminho da requisição.', 'Monitore latência por prioridade, idade das filas e taxas de falha.'],
  mistakes: ['Fila única para tudo.', 'Sem deduplicação.', 'Retentativas sem limite nem backoff.', 'Dados sensíveis em push e SMS.', 'Ignorar opt-out e horários.', 'Campanha enfileirada em uma só requisição.', 'Starvation da fila de baixa prioridade.'],
  market: R`**Sistemas de notificação** **aparecem em entrevistas e em todo produto com usuários;** **mostrar que a prioridade não cria capacidade e que a deduplicação é parte do contrato** **demonstra maturidade.**`,
  summary: R`Um sistema de notificações tem ingestão leve, preferências, filas por prioridade e canal, workers com limites por provedor, retentativas, DLQ, callbacks e histórico. Medido com Redis 8 real, 16 workers e um provedor simulado de 2 ms com 5% de falhas, numa rajada de 12.000 mensagens de campanha (15% duplicadas) com 1.000 críticas: a fila única FIFO deu p50 de 2.148 ms e p99 de 4.331 ms às críticas, as filas por prioridade p50 de 5 ms e p99 de 18 ms (com o mesmo tempo total de ≈ 5 s); sem deduplicação foram entregues 1.827 duplicatas, contra 0 com SET NX; houve 682 a 802 retentativas e 2 a 3 falhas finais. Provedores reais, agendamento por fuso e volumes de milhões não foram executados.`,
  refs: [REF.fcm, REF.redisStreams, REF.rabbitDlx, REF.msCompeting, REF.awsRetries],
  cards: [
    { q: 'O que as filas por prioridade mudaram no experimento?', a: 'A latência das críticas passou de p50 2.148 ms / p99 4.331 ms (FIFO) para 5 ms / 18 ms, com o mesmo tempo total.' },
    { q: 'Como evitar notificações duplicadas?', a: 'Deduplicar por id estável de evento com SET NX EX (0 duplicatas contra 1.827 sem dedup).' },
    { q: 'Prioridade cria capacidade?', a: 'Não: só decide quem espera; é preciso reservar capacidade para as críticas e evitar starvation.' },
    { q: 'Como tratar o provedor indisponível?', a: 'Breaker por provedor, fila como amortecedor, retentativas com backoff e fallback de canal apenas para críticas.' }
  ]
}
];
