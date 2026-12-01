// C8.6 — Escalabilidade. Aulas 5 a 7 (balanceamento, particionamento e escala horizontal, alta disponibilidade).
import { REF as A } from './c86-a.mjs';
const R = String.raw;

export const REF = {
  ...A,
  envoyLb: { title: 'Envoy — Load balancing overview', url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/overview', kind: 'doc' },
  nginxLb: { title: 'NGINX — HTTP Load Balancing', url: 'https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/', kind: 'doc' },
  p2c: { title: 'Mitzenmacher — The Power of Two Choices in Randomized Load Balancing', url: 'https://www.eecs.harvard.edu/~michaelm/postscripts/tpds2001.pdf', kind: 'artigo' },
  karger: { title: 'Dynamo: Amazon’s Highly Available Key-value Store', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', kind: 'artigo' },
  pgPartition: { title: 'PostgreSQL — Table Partitioning', url: 'https://www.postgresql.org/docs/17/ddl-partitioning.html', kind: 'doc' },
  pgReplication: { title: 'PostgreSQL — High Availability, Load Balancing, and Replication', url: 'https://www.postgresql.org/docs/17/high-availability.html', kind: 'doc' },
  awsStatic: { title: 'AWS Builders’ Library — Static stability using Availability Zones', url: 'https://aws.amazon.com/builders-library/static-stability-using-availability-zones/', kind: 'artigo' },
  sreHa: { title: 'Google SRE Book — Embracing Risk', url: 'https://sre.google/sre-book/embracing-risk/', kind: 'livro' },
  k8sProbes: { title: 'Kubernetes — Liveness, Readiness and Startup Probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/', kind: 'doc' }
};

export const lessonsB = [
{
  id: 'scal-05', moduleId: 'm2', order: 5, minutes: 90, tags: ['balanceamento de carga', 'round-robin', 'menos conexões', 'power of two choices', 'hash consistente', 'camada 4', 'camada 7'],
  title: 'Balanceamento de carga: algoritmos, servidores heterogêneos e hash consistente, em simulação com semente fixa',
  objectives: ['Comparar rodízio, aleatório, ponderado, menos conexões e duas escolhas e prever o efeito em servidores desiguais', 'Explicar por que o hash módulo move quase todas as chaves ao mudar o número de nós e como o anel de hash consistente corrige isso', 'Diferenciar balanceamento de camada 4 e de camada 7 e escolher onde aplicar', 'Considerar afinidade de sessão, conexões persistentes e saúde dos nós'],
  intro: R`**Distribuir requisições entre instâncias parece trivial até que as instâncias sejam diferentes.** **O rodízio simples manda 33% a cada servidor, e o servidor mais lento recebe mais do que aguenta: a fila cresce sem limite.** **Aqui você simula (eventos discretos, semente fixa) três servidores de 5, 10 e 20 ms sob 57% e 80% de carga e compara cinco algoritmos, e mede por que o hash módulo move 90,8% das chaves e o anel com 100 pontos virtuais move 8,9%.**`,
  theory: R`### Onde e como balancear
- **Camada 4 (TCP/UDP):** **distribui conexões sem olhar o conteúdo; muito rápido, simples** (**NLB, HAProxy em modo TCP, Envoy em TCP**).
- **Camada 7 (HTTP):** **vê cabeçalhos, caminho, cookies; permite roteamento por rota, *retry*, TLS, limites, cabeçalhos; custa mais** (**NGINX, Envoy, ALB; ver C6.3 e C6.4**).
- **No cliente** (**biblioteca com lista de instâncias e descoberta de serviços**) **ou em *sidecars* de malha de serviços.**
- **DNS:** **vários endereços; grosseiro (cache), útil para balancear entre regiões.**
**Conexões HTTP persistentes** (***keep-alive*, HTTP/2**) **tornam o balanceamento por conexão desigual: poucos clientes com muitas requisições numa só conexão; balanceie por requisição (camada 7) quando possível.**

### O experimento
**Simulação de eventos discretos (semente fixa): 3 servidores de fila única com tempos de serviço exponenciais de média 5, 10 e 20 ms (capacidades 200, 100 e 50 req/s; total 350 req/s); 60.000 requisições com chegadas de Poisson.**
**Carga de 200 req/s (57% da capacidade total):**
| Algoritmo | Média | p50 | p99 | Parcela por servidor |
|---|---|---|---|---|
| **rodízio simples** | **16.726 ms** | **17,1 ms** | **96.575 ms** | **33 / 33 / 33%** |
| **aleatório** | **16.178 ms** | **23,3 ms** | **96.345 ms** | **34 / 33 / 33%** |
| **rodízio ponderado 4:2:1** | **15,4 ms** | **10,1 ms** | **83 ms** | **57 / 29 / 14%** |
| **menos conexões** | **11,2 ms** | **6,7 ms** | **70 ms** | **59 / 28 / 14%** |
| **duas escolhas (p2c)** | **17,2 ms** | **9,4 ms** | **109 ms** | **46 / 33 / 21%** |
**Carga de 280 req/s (80%):** **ponderado 29,4 ms (p99 163), menos conexões 19,9 ms (p99 125), duas escolhas 30,3 ms (p99 185); rodízio simples e aleatório novamente divergem (média ≈ 30 s).**
**Leituras:**
1. **O rodízio simples e o aleatório ignoram a diferença: 33% das requisições para o servidor de 50 req/s são ≈ 67 req/s a 200 de carga total: a fila dele CRESCE SEM LIMITE.** **A média de 16 s é o acúmulo de uma janela de 5 minutos simulados; numa janela maior seria maior ainda. O p50 baixo (17 ms) esconde que 1/3 das requisições vai para um servidor em colapso: a média e o p99 contam a história.**
2. **O rodízio ponderado, com pesos proporcionais à capacidade (4:2:1), resolve se os pesos forem conhecidos e estáveis.**
3. **Menos conexões (a requisição vai ao servidor com menos requisições em andamento) se adapta sozinho: não precisa de pesos e reage à lentidão; foi o melhor nos dois casos.** **Cuidado com a contagem de conexões em protocolos persistentes.**
4. **Duas escolhas (*power of two choices*): sorteia 2 servidores e escolhe o de menor carga.** **É barato e não exige o estado global; é muito bom em muitos servidores; com apenas 3 e servidores muito desiguais teve parcela mais "justa" que "eficiente"** (**46/33/21%**) **e p99 acima do menos-conexões.** **Seu valor aparece com dezenas de servidores e vários balanceadores independentes.**
**Moral:** **se os servidores forem iguais, quase qualquer algoritmo serve; se forem diferentes ou variarem no tempo (GC, vizinhos barulhentos, lentidão), use algoritmos que enxerguem a carga** (**menos conexões, p2c, latência observada: *EWMA*, usada em alguns balanceadores**).**
**Observação de método: é uma simulação (sem rede, sem conexões persistentes, serviço exponencial); mostra comportamento relativo, não valores de produção.**

### Hash consistente
**Para roteamento por chave** (**cache distribuído, partições, afinidade de sessão**), **a chave deve ir sempre ao mesmo nó.** **O mapeamento ingênuo é §hash(chave) % n§.** **Medido (100.000 chaves; 10 → 11 nós):**
| Estratégia | Chaves que mudam de nó |
|---|---|
| **módulo (§hash % n§)** | **90,8%** (**ideal: 9,1% = 1/11**) |
| **anel, 1 ponto por nó** | **2,3%** (**maior nó com 3,74x a média**) |
| **anel, 10 pontos por nó** | **11,0%** (**1,34x**) |
| **anel, 100 pontos por nó** | **8,9%** (**1,09x**) |
| **anel, 500 pontos por nó** | **8,9%** (**1,12x**) |
**Com módulo, adicionar um nó invalida quase todo o cache (90,8%)** (**uma debandada, aula 2**). **No *anel de hash consistente*, nós e chaves são colocados num círculo e cada chave pertence ao primeiro nó no sentido horário; um nó novo assume só a fatia entre ele e o anterior (≈ 1/n das chaves: 8,9% ≈ 9,1% ideal).** **Com poucos pontos, a distribuição é muito desigual (3,74x a média); com ***nós virtuais*** (100 pontos por nó), fica equilibrada (1,09x).** **Variações:** ***rendezvous* (HRW)**, ***jump hash*** (**sem anel, mas só para nós numerados em sequência**) **e *maglev* (balanceadores).** **Usos:** **Dynamo, Cassandra, caches (Memcached/Redis Cluster usa slots fixos), CDNs.** **Replicação: as réplicas ficam nos nós seguintes do anel.**

### Afinidade de sessão (*sticky*)
**Enviar o mesmo cliente ao mesmo servidor (por cookie ou hash do IP).** **Facilita estado local e caches de usuário, mas:** **distribui mal** (**clientes pesados**), **atrapalha a remoção de nós e a recuperação de falhas** (**a sessão se perde**), **é uma muleta para serviços com estado.** **Prefira estado compartilhado ou em tokens (aula 1) e use afinidade só como otimização, nunca como requisito de correção.**

### Saúde, drenagem e distribuição
**O balanceador precisa de verificações de saúde** (**ativas e passivas: aula 7**), **de *drenagem de conexões* ao remover um nó** (**terminar as requisições em andamento: *connection draining* e *graceful shutdown* da aplicação, C6**), **de *slow start*** (**aumentar a carga de um nó recém-adicionado, com cache frio e JIT, gradualmente**) **e de limites por servidor** (***outlier detection*: ejetar o nó com muitos erros**). **E ele mesmo precisa ser redundante** (**vários balanceadores, IP virtual, DNS**).

### Balanceamento global
**Entre regiões:** **DNS com roteamento por latência/geografia, *anycast*, balanceadores globais; cuidado com o *failover* (capacidade da região de destino) e com a consistência dos dados** (**C8.8**).

### Armadilhas
- **Rodízio simples com instâncias de tamanhos diferentes.**
- **Média sem p99** (**o servidor em colapso fica invisível no p50**).
- **Módulo para chaves de cache.**
- **Afinidade de sessão como requisito.**
- **Balanceador como ponto único de falha.**
- **Balancear por conexão com HTTP/2 sem notar o desequilíbrio.**
- **Sem drenagem e sem slow start.**

### Executado e não executado
**Executado:** **simulação de 5 algoritmos em 2 cargas (60.000 requisições, semente fixa) e hash consistente x módulo com 100.000 chaves.** **Não executado:** **NGINX, HAProxy e Envoy reais (C6.3), balanceamento por EWMA, afinidade de sessão, drenagem, balanceamento global.**`,
  concepts: [
    { term: 'Balanceador de carga', def: 'Componente que distribui requisições ou conexões entre várias instâncias.' },
    { term: 'Menos conexões', def: 'Algoritmo que envia a requisição ao servidor com menos requisições em andamento.' },
    { term: 'Power of two choices', def: 'Algoritmo que sorteia dois servidores e escolhe o de menor carga.' },
    { term: 'Hash consistente', def: 'Técnica de mapear chaves a nós de modo que mudar o conjunto de nós move poucas chaves.' },
    { term: 'Nó virtual', def: 'Ponto adicional de um nó no anel de hash, usado para equilibrar a distribuição.' },
    { term: 'Afinidade de sessão', def: 'Envio repetido do mesmo cliente ao mesmo servidor.' },
    { term: 'Connection draining', def: 'Conclusão das requisições em andamento antes de remover um nó do balanceador.' },
    { term: 'Slow start', def: 'Aumento gradual da carga enviada a um nó recém-adicionado.' }
  ],
  examples: R`**Analogia:** **três caixas de supermercado, um rápido, um médio e um lento.** **Mandar um terço dos clientes a cada um (rodízio) enche a fila do caixa lento sem parar; mandar à fila mais curta (menos conexões) distribui por conta própria.** **Já o "caixa por inicial do sobrenome" (hash módulo) obriga todo mundo a trocar de fila quando um novo caixa abre; com o anel de hash, só quem estava na fila vizinha troca.**

**Exemplo concreto (medido):** **a 200 req/s sobre servidores de 5, 10 e 20 ms, rodízio simples e aleatório deixaram a fila do mais lento crescer sem limite (p99 ≈ 96 s na janela simulada); ponderado e menos conexões deram p99 de 83 e 70 ms; módulo moveu 90,8% das chaves ao passar de 10 para 11 nós, e o anel com 100 pontos virtuais 8,9% (ideal 9,1%).**`,
  code: [
    { title: 'Menos conexões e duas escolhas', lang: 'javascript', code: R`const menosConexoes = (servidores) => servidores.reduce((m, s) => (s.emVoo < m.emVoo ? s : m));
function duasEscolhas(servidores, rnd = Math.random) {
  const a = servidores[Math.floor(rnd() * servidores.length)]; let b = a;
  while (b === a) b = servidores[Math.floor(rnd() * servidores.length)];
  return a.emVoo <= b.emVoo ? a : b;          // o menos carregado dos dois sorteados
}`, notes: [{ l: 6, t: 'Só consulta dois servidores: sem estado global.' }] },
    { title: 'Anel de hash consistente com nós virtuais', lang: 'javascript', code: R`function anel(nos, virtuais, hash) {
  const pontos = [];
  for (const no of nos) for (let j = 0; j < virtuais; j++) pontos.push([hash(no + '#' + j), no]);
  pontos.sort((x, y) => x[0] - y[0]);
  return (chave) => { const h = hash(chave); let lo = 0, hi = pontos.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (pontos[m][0] < h) lo = m + 1; else hi = m; }
    return pontos[lo % pontos.length][1]; };      // primeiro ponto no sentido horário
}`, notes: [{ l: 3, t: 'Cada nó aparece em vários pontos do anel.' }, { l: 7, t: 'O módulo garante a volta ao início do círculo.' }] }
  ],
  bestPractices: ['Use algoritmos que enxerguem a carga quando os servidores forem desiguais ou variáveis (menos conexões, p2c, EWMA).', 'Meça média, p95 e p99, não só a mediana.', 'Use hash consistente com nós virtuais para chaves de cache e partições.', 'Evite afinidade de sessão como requisito de correção.', 'Implemente verificações de saúde, drenagem, slow start e ejeção de nós ruins.', 'Torne o balanceador redundante.', 'Balanceie por requisição em HTTP persistente.'],
  mistakes: ['Rodízio simples com servidores desiguais.', 'Módulo simples para chaves de cache.', 'Poucos pontos virtuais no anel.', 'Sessão pegajosa como muleta.', 'Balanceador único.', 'Ignorar conexões persistentes.', 'Remover nós sem drenar.'],
  market: R`**Balanceamento e hash consistente** **são tópicos recorrentes em System Design (cache distribuído, banco particionado);** **mostrar o efeito do módulo (90,8%) contra o anel (8,9%)** **demonstra entendimento prático.**`,
  summary: R`Em simulação com semente fixa (servidores de 5, 10 e 20 ms; 60.000 requisições), a 200 req/s o rodízio simples e o aleatório deixaram a fila do servidor mais lento crescer sem limite (p99 ≈ 96 s na janela simulada), enquanto o rodízio ponderado (média 15,4 ms, p99 83) e o menos conexões (11,2 ms, p99 70) se mantiveram estáveis; duas escolhas teve 17,2 ms (p99 109) com 3 servidores desiguais. Para roteamento por chave, o módulo moveu 90,8% de 100.000 chaves ao passar de 10 para 11 nós, o anel com 1 ponto por nó 2,3% (mas maior nó com 3,74x a média) e com 100 pontos virtuais 8,9% (maior nó 1,09x). Camada 4 x 7, afinidade de sessão, saúde, drenagem e slow start completam o desenho. Balanceadores reais e EWMA não foram executados.`,
  refs: [REF.envoyLb, REF.nginxLb, REF.p2c, REF.karger, REF.tailAtScale],
  cards: [
    { q: 'Por que o rodízio simples falha com servidores desiguais?', a: 'Manda a mesma parcela a todos e o mais lento recebe mais do que aguenta; a fila dele cresce sem limite.' },
    { q: 'Por que o hash módulo é ruim para caches distribuídos?', a: 'Mudar n move quase todas as chaves (90,8% de 10 para 11 nós); o anel move ≈ 1/n (8,9%).' },
    { q: 'Para que servem os nós virtuais?', a: 'Equilibrar o anel: com 1 ponto por nó o maior nó teve 3,74x a média; com 100 pontos, 1,09x.' },
    { q: 'Qual a diferença entre balancear na camada 4 e na camada 7?', a: 'Camada 4 distribui conexões sem ver o conteúdo; camada 7 enxerga HTTP e permite roteamento, retry e TLS.' }
  ]
},
{
  id: 'scal-06', moduleId: 'm3', order: 6, minutes: 95, tags: ['escala horizontal', 'escala vertical', 'particionamento', 'sharding', 'réplicas de leitura', 'hot key', 'serviço sem estado'],
  title: 'Escala horizontal e vertical: serviços sem estado, réplicas de leitura e particionamento de dados',
  objectives: ['Comparar escala vertical e horizontal com custos e limites', 'Escalar leituras com réplicas e escritas com particionamento, e descrever atraso de replicação e chaves quentes', 'Escolher a chave de particionamento e entender consultas entre partições', 'Planejar a evolução: do monolito com um banco ao sistema particionado'],
  intro: R`**Escalar a camada de aplicação é fácil quando ela não tem estado: basta mais instâncias, como o cluster mostrou (7,2x com 8 processos).** **O difícil é o estado: o banco.** **Aqui você vê as quatro alavancas (vertical, réplicas de leitura, cache e particionamento), seus custos e os problemas de cada uma, e usa números do laboratório (chaves movidas, distribuição por hash) para decidir a chave de partição.**`,
  theory: R`### Camada de aplicação x camada de dados
**Aplicação sem estado:** **escala horizontalmente com um balanceador; o ganho medido foi quase linear (aula 1: 99% de eficiência até 4 processos, 90% com 8).** **Dados:** **cada instância precisa ver o mesmo estado, e isso é um problema de consistência e de capacidade.** **A sequência típica de evolução:**
1. **Um banco, uma instância** (**muita coisa cabe aqui: bancos modernos servem milhares de transações por segundo em uma máquina**).
2. **Índices, consultas e pool** (**aulas anteriores e C3**).
3. **Cache** (**aula 2**).
4. **Escala vertical** (**mais CPU, memória, disco rápido**).
5. **Réplicas de leitura.**
6. **Particionamento (*sharding*) e outros armazenamentos** (**busca, séries temporais, filas**).

### Escala vertical x horizontal
| | Vertical | Horizontal |
|---|---|---|
| **Como** | **máquina maior** | **mais máquinas** |
| **Mudança no código** | **nenhuma** | **sem estado, particionamento, coordenação** |
| **Limite** | **o maior hardware disponível** | **praticamente nenhum, com complexidade crescente** |
| **Custo** | **superlinear nas máquinas grandes** | **linear, mais operação** |
| **Disponibilidade** | **ponto único de falha** | **tolera a perda de nós** |
| **Quando** | **primeiro, enquanto for barato e suficiente** | **quando o limite vertical, o custo ou a disponibilidade exigem** |
**Pragmatismo:** **muitos sistemas caem pelo excesso de complexidade horizontal antes de precisar dela.** **Meça a capacidade da máquina atual** (**o pool de CPU saturou em ≈ 85 consultas/s de 25 ms por consulta com 8 núcleos: dá para calcular o teto**), **e planeje o próximo degrau com antecedência.**

### Réplicas de leitura
**Um primário aceita escritas e replica para réplicas que atendem leituras.** **Escala leituras (a maior parte das cargas) e dá redundância; não escala escritas.** **Problemas:**
- ***Atraso de replicação:*** **a réplica está atrás do primário (milissegundos a segundos, ou mais sob carga): ler logo depois de escrever pode devolver o dado antigo** (**C8.2: consistência eventual**). **Soluções:** **ler do primário depois de escrever** (***read-your-writes***: **por tempo, por sessão ou por versão/posição do log**), **ou aceitar o atraso onde for tolerável.**
- **Roteamento:** **a aplicação precisa saber para onde mandar** (**leituras para réplicas, escritas para o primário; transações com escrita no primário**).
- **Failover:** **promover uma réplica a primário** (**aula 7**).
- **Replicação assíncrona** **pode perder as últimas transações num failover; a síncrona custa latência.** **(PostgreSQL: replicação em streaming, síncrona ou assíncrona; não executado aqui.)**

### Particionamento (*sharding*)
**Dividir os dados entre nós por uma *chave de partição*; cada partição tem seu primário (e réplicas).** **Escala escritas e volume, ao custo de complexidade:**
- **Estratégias:** **por faixa** (**ordenado, bom para consultas por intervalo, sujeito a pontos quentes: datas recentes**), **por hash** (**distribuição uniforme, consultas por intervalo difíceis**), **por diretório/mapa** (**tabela que diz onde cada chave está: flexível, ponto de consulta extra**), **geográfica** (**dados perto do usuário, regras legais**).
- **Escolha da chave:** **a que aparece na maior parte das consultas e distribui o volume** (**tenant, usuário, pedido**). **Uma chave ruim concentra tudo** (***hot key / hot shard***: **um cliente enorme, uma celebridade, um contador global**). **Medido (aula 5, hash de 100.000 chaves em 10 nós): com 100 pontos virtuais o maior nó tinha 1,09x a média; com 1 ponto, 3,74x.** **E em Kafka (C8.4), 100 chaves em 3 partições deram 9.300/9.600/11.100.** **A distribuição por hash é uniforme só com muitas chaves e sem popularidade desigual (Zipf: 1% das chaves com 38,8% dos acessos, aula 2).**
- **Consultas e transações entre partições:** **juntar dados de várias partições é caro** (***scatter-gather***); **transações entre partições exigem 2PC ou sagas** (**C8.1/C8.2**); **evite desenhando a chave (tudo de um tenant na mesma partição).**
- **Rebalanceamento:** **adicionar nós move dados.** **O hash módulo move 90,8% das chaves (aula 5); o hash consistente ou slots fixos movem ≈ 1/n.** **Planeje com mais partições lógicas que nós físicos** (**ex.: 1.024 partições lógicas em 8 nós, que se movem entre nós**).
- **Identificadores:** **gerados sem coordenação global** (**UUID, ULID, Snowflake**), **não sequências de um único banco.**
- **Ferramentas:** **PostgreSQL: partições declarativas dentro de um nó (§PARTITION BY§) para manutenção e poda de partições; sharding entre nós por extensões (Citus), por camadas de roteamento ou por bancos distribuídos** (**CockroachDB, Spanner, Vitess para MySQL, DynamoDB, Cassandra, MongoDB com sharding**), **cada um com compromissos próprios de consistência e consulta.**

### Escrever em escala sem particionar
**Antes de particionar:** **filas e escrita assíncrona** (**C8.4**), **lotes**, **índices menos numerosos**, **tabelas de log de acréscimo** (**append-only**), **separar cargas** (**OLTP e analítico: réplicas e armazenamento colunar**), **arquivar dados antigos.** **O particionamento é caro de reverter: adie até medir que é necessário.**

### Outras partes do sistema
- **Filas e logs:** **partições (Kafka) como unidade de paralelismo (C8.4).**
- **Cache:** **hash consistente ou slots (aula 5).**
- **Armazenamento de objetos:** **escala quase infinita por serviços gerenciados.**
- **Busca, séries temporais, grafos:** **armazenamentos específicos.**
- **Sessões:** **Redis, tokens.**
- **Tarefas agendadas:** **eleição de líder ou travas, para não executar em todas as instâncias.**

### Pensando em capacidade com os números do laboratório
**Exemplo (ilustrativo): 5.000 consultas/s de 25 ms de CPU cada.** **No laboratório, um PostgreSQL de 8 núcleos sustentou ≈ 85 consultas/s dessa consulta de CPU: seriam necessárias ≈ 59 máquinas como aquela. O problema é a consulta (25 ms de CPU), não a escala: primeiro otimize** (**índice, plano, cache**), **depois escale.** **Esse raciocínio evita comprar máquinas para corrigir uma consulta.**

### Armadilhas
- **Particionar cedo demais.**
- **Chave de partição ruim ou sem considerar hot keys.**
- **Ignorar o atraso de replicação.**
- **Hash módulo para dados.**
- **Transações entre partições sem plano.**
- **Réplicas de leitura para resolver um problema de escrita.**
- **Aplicações com estado local que impedem a escala horizontal.**

### Executado e não executado
**Executado:** **escala horizontal do servidor (cluster), pool de conexões do PostgreSQL, distribuição por hash e movimentação de chaves (aulas 1, 3 e 5).** **Não executado:** **réplicas de leitura e atraso de replicação, sharding, partições declarativas do PostgreSQL, Citus, failover, bancos distribuídos.**`,
  concepts: [
    { term: 'Escala vertical', def: 'Aumento da capacidade de uma máquina (CPU, memória, disco).' },
    { term: 'Escala horizontal', def: 'Aumento da capacidade pela adição de mais máquinas ou instâncias.' },
    { term: 'Réplica de leitura', def: 'Cópia do banco que atende consultas e recebe as alterações do primário.' },
    { term: 'Atraso de replicação', def: 'Intervalo entre a gravação no primário e a visibilidade na réplica.' },
    { term: 'Particionamento (sharding)', def: 'Divisão dos dados entre nós por uma chave de partição.' },
    { term: 'Hot shard', def: 'Partição que recebe volume desproporcional por causa da chave ou do acesso.' },
    { term: 'Scatter-gather', def: 'Consulta enviada a várias partições com resultados combinados depois.' },
    { term: 'Partição lógica', def: 'Divisão fixa e numerosa dos dados que é movida entre nós físicos ao rebalancear.' }
  ],
  examples: R`**Analogia:** **uma biblioteca que cresce.** **Primeiro compra-se um prédio maior (vertical), depois abrem-se filiais com cópias dos livros mais lidos (réplicas de leitura; a cópia chega alguns dias depois), e por fim divide-se o acervo por assunto entre prédios diferentes (particionamento).** **Se um único assunto concentra metade dos leitores (hot shard), o prédio dele é o gargalo, e se o leitor quer cruzar dois assuntos, precisa ir a dois prédios.**

**Exemplo concreto (medido): aplicação sem estado: 7,2x com 8 processos; banco de nó único: platô de ≈ 85 consultas/s de 25 ms de CPU; hash módulo move 90,8% das chaves ao adicionar um nó, e o anel com 100 pontos virtuais 8,9%.**`,
  code: [
    { title: 'Roteamento de leitura e escrita com read-your-writes', lang: 'javascript', code: R`async function consulta(sql, params, { depoisDeEscrever } = {}) {
  const alvo = depoisDeEscrever && Date.now() - depoisDeEscrever < 2000 ? primario : replicaDeLeitura();   // lê do primário logo após escrever
  return alvo.query(sql, params);
}
async function escreve(sql, params, sessao) { const r = await primario.query(sql, params); sessao.escreveuEm = Date.now(); return r; }`, notes: [{ l: 2, t: 'Janela de segurança maior que o atraso de replicação típico.' }] },
    { title: 'Partição lógica fixa e mapa para nós físicos', lang: 'javascript', code: R`const PARTICOES = 1024;
const particaoDa = (chave, hash) => hash(chave) % PARTICOES;            // fixo para sempre
const mapa = new Map(); for (let p = 0; p < PARTICOES; p++) mapa.set(p, 'no' + (p % 8));   // partição → nó físico
const noDa = (chave, hash) => mapa.get(particaoDa(chave, hash));
function adicionarNo(novo, quantas) { let n = 0; for (const [p] of mapa) if (n < quantas && Math.random() < 0.2) { mapa.set(p, novo); n++; } }   // move só algumas partições`, notes: [{ l: 2, t: 'O módulo é sobre partições lógicas, não sobre nós.' }, { l: 5, t: 'Rebalancear move partições inteiras.' }] }
  ],
  bestPractices: ['Mantenha a aplicação sem estado e escale-a horizontalmente primeiro.', 'Esgote índices, consultas, cache e escala vertical antes de particionar.', 'Use réplicas de leitura para escalar leituras e trate o atraso de replicação (read-your-writes).', 'Escolha a chave de partição pelas consultas e pela distribuição, evitando hot keys.', 'Use partições lógicas numerosas para rebalancear com poucas movimentações.', 'Planeje as consultas e transações entre partições.', 'Meça a capacidade da máquina atual e planeje o próximo degrau.'],
  mistakes: ['Particionar cedo demais.', 'Escolher uma chave de partição que concentra a carga.', 'Esquecer o atraso de replicação.', 'Hash módulo para dados.', 'Contar com transações entre partições.', 'Escalar máquinas para corrigir uma consulta lenta.', 'Estado local nas instâncias.'],
  market: R`**Escala de dados** **é o miolo de System Design: replicação, particionamento e hot keys;** **saber o porquê da ordem (otimizar, cachear, vertical, réplicas, sharding)** **mostra pragmatismo.**`,
  summary: R`A camada de aplicação sem estado escala horizontalmente quase linearmente (7,2x com 8 processos); o estado é o problema. A ordem pragmática é consultas e índices, pool, cache, escala vertical, réplicas de leitura (com atraso de replicação e read-your-writes) e, por fim, particionamento por uma chave que distribua o volume, com partições lógicas numerosas, cuidado com hot shards e com consultas e transações entre partições. Os números do laboratório orientam: um banco de nó único saturou em cerca de 85 consultas/s de 25 ms de CPU (a consulta, não a escala, era o problema), o hash módulo move 90,8% das chaves e o anel com nós virtuais 8,9%. Réplicas, sharding e failover não foram executados.`,
  refs: [REF.pgReplication, REF.pgPartition, REF.karger, REF.tailAtScale],
  cards: [
    { q: 'O que as réplicas de leitura escalam?', a: 'Leituras, não escritas; trazem atraso de replicação e exigem read-your-writes onde necessário.' },
    { q: 'O que é uma chave de partição ruim?', a: 'Uma que concentra o volume ou os acessos numa partição (hot shard) ou obriga consultas entre partições.' },
    { q: 'Por que usar mais partições lógicas que nós físicos?', a: 'Para rebalancear movendo partições inteiras, sem remapear as chaves.' },
    { q: 'Qual é a primeira alavanca antes de escalar o banco?', a: 'Otimizar consultas, índices, pool e cache; escalar máquinas para uma consulta lenta é desperdício.' }
  ]
},
{
  id: 'scal-07', moduleId: 'm3', order: 7, minutes: 90, tags: ['alta disponibilidade', 'health check', 'failover', 'redundância', 'N+1', 'disponibilidade', 'SPOF', 'readiness'],
  title: 'Alta disponibilidade: redundância, verificações de saúde, retry e failover, com um servidor morto sob carga',
  objectives: ['Calcular a disponibilidade de componentes em série e em paralelo e identificar pontos únicos de falha', 'Medir o efeito de retry e de verificações de saúde ativas quando um servidor morre sob carga', 'Distinguir liveness, readiness e startup e projetar verificações de saúde corretas', 'Planejar failover, redundância em zonas, desligamento gracioso e testes de falha'],
  intro: R`**Alta disponibilidade é a capacidade de continuar servindo quando partes falham.** **Ela não é um recurso do produto: é redundância, detecção rápida e uma operação ensaiada.** **Aqui você mata um dos 3 servidores reais sob 200 req/s e mede: sem proteção, 12,8% das requisições falham; com retry, 0; e com verificação de saúde ativa o servidor morto é ejetado 210 ms depois da queda.**`,
  theory: R`### Disponibilidade e o que ela custa
**Disponibilidade = tempo em que o serviço atende ÷ tempo total.** **99,9% ("três noves") = 8,76 h/ano; 99,99% = 52,6 min/ano; 99,999% = 5,26 min/ano.** **Cada nove a mais custa muito mais** (**redundância, automação, processos**). **Escolha o alvo pelo valor do negócio** (**SLO, C8.3**) **e use o orçamento de erro.**
**Componentes em série multiplicam** (**três serviços de 99,9% em cadeia síncrona: 99,7%**); **em paralelo redundante, as indisponibilidades se multiplicam** (**dois de 99% independentes: 1 − 0,01² = 99,99%**), **desde que a falha de um seja independente da do outro** (**mesma zona, mesmo deploy, mesma configuração e o mesmo balanceador anulam o ganho**). **Pontos únicos de falha (*SPOF*) são a primeira coisa a caçar** (**um balanceador, um banco, uma fila, um DNS, uma credencial, uma pessoa**).

### O experimento
**3 servidores reais (processos Node) atrás de um balanceador em Node em rodízio; 200 req/s por 6 s; o servidor 2 é morto com SIGKILL aos 2 s e religado aos 4 s.**
| Configuração | Erros / enviadas | Erros por segundo (0 a 5 s) |
|---|---|---|
| **A) sem verificação de saúde e sem nova tentativa** | **148 / 1.158 (12,8%)** | **0, 0, 65, 65, 18, 0** |
| **B) nova tentativa em outro servidor (GET idempotente)** | **0 / 1.174** | **0, 0, 0, 0, 0, 0** |
| **C) verificação de saúde ativa (200 ms, 2 falhas) + nova tentativa** | **0 / 1.172** | **0, 0, 0, 0, 0, 0** (**servidor ejetado a 2.210 ms**) |
**Leituras:**
1. **(A) Um terço das requisições era enviado ao servidor morto: ≈ 65 erros por segundo durante a queda.** **Quando o servidor voltou (4 s, e ≈ 1 s para iniciar), os erros cessaram. O erro é proporcional à fração de tráfego enviada ao nó morto (1/3 de 200 req/s ≈ 67/s).**
2. **(B) A nova tentativa em outro servidor esconde a falha do cliente: 0 erros.** **Mas só é seguro para operações idempotentes** (**GET; POST apenas com chave de idempotência, C8.3**), **e cada requisição ao nó morto ainda gasta uma tentativa (latência extra: o tempo de falha da conexão) e carga extra: o laboratório NÃO mediu esse desperdício.** **Em uma falha lenta (timeout em vez de conexão recusada), o custo seria muito maior** (**C8.3**).
3. **(C) A verificação de saúde ativa ejetou o servidor 210 ms depois da morte** (**2 falhas × 200 ms: a janela de detecção**), **e a partir daí nenhuma requisição foi enviada a ele: sem desperdício.** **O servidor religado volta ao rodízio na primeira verificação bem-sucedida.**
**Combinação recomendada:** **verificação de saúde (ativa e passiva) para tirar nós ruins da rotação rapidamente + retry limitado para cobrir a janela de detecção + idempotência.** **O tempo de detecção é um parâmetro de projeto:** **intervalos curtos detectam mais rápido e sobrecarregam e geram falsos positivos; intervalos longos aumentam a janela de erros** (**erros durante a janela ≈ fração de tráfego × taxa × tempo de detecção**).

### Verificações de saúde: liveness, readiness, startup
- ***Liveness:*** **"o processo está vivo e não travou?" Falhar reinicia o processo** (**Kubernetes: reinicia o contêiner**). **Deve ser simples e sem dependências externas** (**ou uma falha do banco reinicia todas as instâncias em cascata**).
- ***Readiness:*** **"posso receber tráfego agora?" Falhar remove da rotação, sem reiniciar** (**partida a frio, cache aquecendo, dependência crítica indisponível, desligamento em curso**).
- ***Startup:*** **"já terminei de iniciar?"** (**evita reinícios de aplicações lentas**).
**Boas práticas:** **a verificação profunda** (**banco, filas**) **na *readiness* só se uma falha daquela dependência torna a instância inútil; cuidado com falha em massa por uma dependência compartilhada** (**todas as instâncias saem da rotação ao mesmo tempo: pior que degradar**). **Verificações baratas e com tempo limite curto; separe as de rotação das de reinício; uma verificação *passiva* (observar erros reais: *outlier detection*) pega falhas que a ativa não vê.**

### Redundância e failover
- **Instâncias** **N+1 ou N+2** (**capacidade para sobreviver à perda de uma ou duas: dimensionar com folga, C8.3**).
- **Zonas de disponibilidade:** **instâncias em ≥ 2 ou 3 zonas, e capacidade para uma zona perdida** (***static stability***: **o sistema continua com a capacidade já provisionada, sem depender de escalar durante a falha**).
- **Dados:** **replicação com failover.** **Primário com réplicas: detectar a falha, escolher a réplica mais atualizada, promover, redirecionar o tráfego** (**automação com consenso para evitar *split-brain*: dois primários**). **Perda possível de transações (replicação assíncrona): RPO > 0; tempo de recuperação: RTO.** **Quorum (maioria) para decisões: 3 ou 5 nós toleram 1 ou 2 falhas.**
- **Balanceadores:** **pares com IP virtual, ou serviços gerenciados.**
- **Regiões:** **multirregião ativa-passiva (mais simples, RTO maior) ou ativa-ativa (mais complexa, dados e consistência).**
- **Dependências externas:** **degradação graciosa e fallbacks** (**C8.3**).

### Desligamento gracioso e deploys
**Ao encerrar:** **marcar *readiness* como falha, esperar o balanceador retirar a instância, terminar as requisições em andamento, fechar conexões** (**SIGTERM, *drain*; C6**). **Sem isso, todo deploy gera erros** (**o experimento A mostra o efeito de enviar tráfego a um nó que parou**). **Estratégias de deploy:** **rolling, blue/green, canário** (**C6.2**).

### Testar a disponibilidade
**O que não se testa não funciona:** **matar instâncias** (**como neste laboratório**), **simular a perda de uma zona, derrubar o primário do banco, expirar certificados, e *game days*; automatize onde possível; meça RTO e RPO reais.** **Documente runbooks.** **Falhas parciais e lentas são mais difíceis que falhas totais.**

### Armadilhas
- **SPOFs ocultos** (**DNS, balanceador, segredos, uma única zona**).
- **Redundância correlacionada** (**mesma versão, mesma configuração, mesma zona**).
- **Verificação de saúde que depende de um banco compartilhado e derruba todas as instâncias juntas.**
- **Retry em operações não idempotentes ou sem limite.**
- **Failover nunca testado.**
- **Capacidade insuficiente para absorver a perda de um nó ou uma zona.**
- **Contar nove sem considerar as dependências em série.**

### Executado e não executado
**Executado:** **3 servidores reais e um balanceador em Node; morte e retorno de um servidor sob 200 req/s; três configurações (sem proteção, retry, verificação de saúde + retry).** **Não executado:** **verificações de readiness/liveness em Kubernetes, failover de banco, zonas e regiões, split-brain, desligamento gracioso, testes de caos em escala.**`,
  concepts: [
    { term: 'Disponibilidade', def: 'Fração do tempo em que o serviço atende corretamente.' },
    { term: 'SPOF', def: 'Ponto único de falha: componente cuja falha derruba o sistema.' },
    { term: 'Liveness', def: 'Verificação de que o processo está vivo; falhar leva a reiniciá-lo.' },
    { term: 'Readiness', def: 'Verificação de que a instância pode receber tráfego; falhar retira-a da rotação.' },
    { term: 'Failover', def: 'Troca para um componente redundante quando o principal falha.' },
    { term: 'RTO / RPO', def: 'Tempo máximo tolerado de recuperação e perda máxima tolerada de dados.' },
    { term: 'Split-brain', def: 'Situação em que dois nós se consideram primários ao mesmo tempo.' },
    { term: 'Static stability', def: 'Propriedade de continuar operando com a capacidade já provisionada durante uma falha, sem depender de escalar.' }
  ],
  examples: R`**Analogia:** **a ponte com três pistas.** **Se uma pista é interditada, o fiscal (health check) a fecha e os carros seguem pelas outras; sem fiscal, um terço dos carros bate no bloqueio até alguém avisar (12,8% de erros).** **Se os motoristas conseguem trocar de pista na hora (retry), poucos notam; mas se a ponte só tem capacidade para dois terços do tráfego, o congestionamento chega do mesmo jeito (N+1 sem folga).**

**Exemplo concreto (medido): um dos 3 servidores morto aos 2 s sob 200 req/s: sem proteção 148 erros em 1.158 (12,8%, ≈ 65 por segundo); com retry 0 erros; com verificação de saúde ativa e retry, 0 erros e o servidor foi ejetado 210 ms depois da morte.**`,
  code: [
    { title: 'Verificação de saúde ativa com ejeção após 2 falhas (ha.mjs, trecho)', lang: 'javascript', code: R`setInterval(async () => {
  for (let i = 0; i < servidores.length; i++) {
    try { await pede(servidores[i].porta, 150); falhas[i] = 0; saudavel[i] = true; }       // volta à rotação no 1º sucesso
    catch { if (++falhas[i] >= 2) saudavel[i] = false; }                                   // ejeta após 2 falhas
  }
}, 200);`, notes: [{ l: 3, t: 'Detecção: ≈ 2 × intervalo.' }] },
    { title: 'Disponibilidade em série e em paralelo', lang: 'javascript', code: R`const serie = (...d) => d.reduce((a, b) => a * b, 1);                     // serie(0.999, 0.999, 0.999) ≈ 0,997
const paralelo = (...d) => 1 - d.reduce((a, b) => a * (1 - b), 1);        // paralelo(0.99, 0.99) = 0,9999
const minutosDeIndisponibilidadePorAno = (d) => (1 - d) * 365 * 24 * 60;   // 0,999 → 525,6`, notes: [{ l: 2, t: 'Só vale se as falhas forem independentes.' }] }
  ],
  bestPractices: ['Elimine SPOFs e garanta redundância independente (zonas, versões, configurações).', 'Combine verificação de saúde ativa e passiva, retry limitado e idempotência.', 'Separe liveness, readiness e startup e evite dependências compartilhadas na liveness.', 'Dimensione a capacidade para N+1 ou para a perda de uma zona (static stability).', 'Faça desligamento gracioso e drenagem em todo deploy.', 'Teste falhas regularmente e meça RTO e RPO reais.', 'Escolha o alvo de disponibilidade pelo valor do negócio e pelo orçamento de erro.'],
  mistakes: ['Balanceador sem verificações de saúde.', 'Retry em operações não idempotentes.', 'Liveness que depende do banco e reinicia tudo.', 'Redundância na mesma zona e na mesma configuração.', 'Failover nunca testado.', 'Capacidade que não suporta a perda de um nó.', 'Deploys sem drenagem.'],
  market: R`**Alta disponibilidade e failover** **estão em toda conversa de arquitetura sênior;** **explicar a diferença entre liveness e readiness e calcular nove e série/paralelo** **é cobrado com frequência.**`,
  summary: R`Disponibilidade multiplica em série e cresce em paralelo apenas com falhas independentes; é preciso caçar pontos únicos de falha. Medido com 3 servidores reais e um balanceador, sob 200 req/s e com um servidor morto por 2 s: sem proteção 148 de 1.158 requisições falharam (12,8%, ≈ 65 por segundo); com retry em outro servidor, 0 erros (sem medir o desperdício de tentativas); com verificação de saúde ativa de 200 ms e 2 falhas mais retry, 0 erros e o servidor foi ejetado 210 ms depois da morte. Liveness, readiness e startup têm papéis diferentes; failover de dados, zonas e desligamento gracioso completam o desenho e devem ser testados. Kubernetes, failover de banco e testes de caos em escala não foram executados.`,
  refs: [REF.k8sProbes, REF.awsStatic, REF.sreHa, REF.pgReplication, REF.envoyLb],
  cards: [
    { q: 'Por que 12,8% das requisições falharam sem proteção?', a: 'O balanceador mandava 1/3 do tráfego ao servidor morto (≈ 65 erros por segundo) até ele voltar.' },
    { q: 'Qual a diferença entre liveness e readiness?', a: 'Liveness decide se reinicia o processo; readiness decide se a instância recebe tráfego (falhar a retira da rotação).' },
    { q: 'Quando a redundância não aumenta a disponibilidade?', a: 'Quando as falhas são correlacionadas (mesma zona, versão, configuração ou balanceador).' },
    { q: 'O que o retry esconde e o que custa?', a: 'Esconde falhas do cliente (0 erros), mas só é seguro para operações idempotentes e gasta tentativas e latência no nó morto.' }
  ]
}
];
