// C8.9 — Estudos de caso de System Design. Aulas 4 a 6 (feed de notícias, chat em tempo real, sistema de pagamentos).
import { REF } from './c89-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'cas-04', moduleId: 'm2', order: 4, minutes: 100, tags: ['feed', 'timeline', 'fan-out na escrita', 'fan-out na leitura', 'celebridades', 'híbrido', 'Redis', 'caso'],
  title: 'Caso 4 — Feed de notícias: fan-out na escrita, na leitura e híbrido, medidos com Redis real e uma celebridade de 5.000 seguidores',
  objectives: ['Desenhar um feed com requisitos, estimativas e modelo de dados', 'Comparar fan-out na escrita, na leitura e híbrido com medições de custo de postar e de ler', 'Entender o problema das celebridades e a solução híbrida', 'Discutir ranking, paginação, consistência e custo de armazenamento'],
  intro: R`**O feed é o caso clássico de leitura intensa com uma assimetria cruel: quem tem muitos seguidores torna cada escrita cara, quem segue muita gente torna cada leitura cara.** **Aqui você mede as duas estratégias em Redis real com 5.000 usuários e 5 celebridades de 4.999 seguidores: o fan-out na escrita faz a leitura custar 0,79 ms, mas postar uma celebridade custa 107 ms (9.998 comandos); o híbrido posta a celebridade em 1,29 ms e lê em 1,12 ms.**`,
  theory: R`### 1) Requisitos e escala
**Funcionais:** **publicar posts; seguir/deixar de seguir; ver o feed (posts das pessoas seguidas, do mais recente para o mais antigo ou ordenados por relevância), paginação infinita; curtidas e comentários (fora do escopo desta aula).**
**Não funcionais:** **leitura do feed rápida (p99 < 200 ms), publicação rápida, o feed aparece "quase" em tempo real (segundos), alta disponibilidade, escala** (**exemplo: 100 milhões de usuários ativos por dia, 10 leituras do feed por dia cada ⇒ ≈ 11.600 leituras/s em média (pico 5x ≈ 58.000/s); 5 milhões de posts por dia ⇒ ≈ 58 posts/s; cada usuário segue em média 200 pessoas e é seguido por 200, com uma cauda extrema de celebridades com milhões de seguidores**), **armazenamento** (**o feed é derivado, os posts são a fonte da verdade**).
**Leitura:escrita ≈ 200:1 ⇒ otimize a leitura.** **A cauda de seguidores (Zipf) decide o desenho.**

### 2) Modelo de dados
- **Posts** (**id ordenável por tempo, autor, conteúdo/referência de mídia, criado_em**): **banco particionado por autor ou id; mídia em armazenamento de objetos + CDN.**
- **Grafo social** (**segue: quem segue quem**): **tabela de arestas indexada nos dois sentidos (seguidores de X; seguidos por Y), particionada por usuário.**
- **Linhas do tempo (feeds) materializadas:** **conjunto ordenado por tempo de ids de posts por usuário, limitado (as últimas 200 a 800 entradas), em memória (Redis).** **Só ids: o conteúdo vem do cache/banco de posts (hidratação).**

### 3) As três estratégias (medições em Redis 8 real)
**Cenário:** **5.000 usuários; cada um segue 100 usuários comuns + 5 celebridades; as celebridades têm 4.999 seguidores, os usuários comuns ≈ 108; linhas do tempo de 200 itens; comandos §ZADD§ e §ZREMRANGEBYRANK§ em pipelines de 2.000; mediana de repetições; um cliente, loopback, contêiner.**
**A) Fan-out na escrita (*push*):** **ao postar, insere o id na linha do tempo de CADA seguidor.** **Ler = §ZREVRANGE§ de uma chave.**
**B) Fan-out na leitura (*pull*):** **ao postar, só guarda o post na lista do autor.** **Ler = buscar as últimas entradas de cada pessoa seguida e mesclar por tempo.**
**C) Híbrido:** **fan-out na escrita para usuários comuns; celebridades NÃO fazem fan-out (seus posts ficam na lista do autor) e são mescladas na leitura (poucas listas).**
| Estratégia | Postar (usuário comum) | Postar (celebridade) | Ler o feed | Memória (2.000 usuários ativos) |
|---|---|---|---|---|
| **A) escrita** | **4,4 ms** | **107,1 ms** (**9.998 comandos**) | **0,79 ms** | **+1,9 MB** |
| **B) leitura** | **1,54 ms** | **1,54 ms** | **2,50 ms** (**105 listas em pipeline + mescla**) | **+0,1 MB** |
| **C) híbrido** | **3,3 ms** | **1,29 ms** | **1,12 ms** (**1 linha do tempo + 5 listas**) | **+2,0 MB** |
**Leituras:**
1. **A leitura em A é a melhor (0,79 ms): o trabalho foi feito na escrita.** **Mas postar uma celebridade custa 107 ms (24x um usuário comum) e escala com os seguidores: com 10 milhões de seguidores seriam 10 milhões de inserções por post (minutos, com picos de carga e latência: o *problema da celebridade*).** **Mesmo com assíncrono (fila de fan-out), cada post gera 10 milhões de escritas.**
2. **B tem escrita barata (1,54 ms), mas cada leitura mescla 105 listas (2,50 ms aqui; 3x A) e escala com o número de seguidos** (**e a leitura é 200x mais frequente que a escrita: ≈ 58.000 leituras/s de pico seriam 6 milhões de listas por segundo**).
3. **O híbrido combina o melhor:** **postar celebridade 1,29 ms (83x mais barato que A), ler 1,12 ms (pouco acima de A), memória parecida com A.** **O custo: complexidade (dois caminhos de leitura, definição de "celebridade" por limiar de seguidores, p. ex. > 10.000, com migração quando alguém cruza o limiar).**
**A memória em A e C (+2 MB para 2.000 usuários ativos com 200 itens) escala linearmente com os usuários ativos × tamanho da linha do tempo: 100 milhões de usuários × 200 itens × ≈ 16 B de id e pontuação ≈ 320 GB: viável em um cluster, e só para os ativos (feeds de inativos são reconstruídos sob demanda).** **(Números do laboratório com uma instância e um cliente; produção usa clusters e fan-out assíncrono.)**

### 4) Arquitetura
§§§
POST: serviço de posts → armazena o post → evento (Kafka/fila) → workers de fan-out → linhas do tempo (Redis, por seguidor)
GET:  serviço de feed → linha do tempo do usuário (ids) + posts de celebridades seguidas → hidrata (cache de posts) → ranking → resposta
§§§
- **Fan-out assíncrono:** **o post é gravado e confirmado; um *worker* distribui para os seguidores (em lotes, por partição do grafo).** **A latência até o feed completo é de segundos (aceitável).**
- **Hidratação:** **os ids viram posts completos via cache (cache-aside, C8.6/02); posts populares ficam quentes.**
- **Paginação:** **por cursor (id/tempo do último item), nunca por *offset* (itens novos deslocam as páginas).**
- **Ranking:** **feed cronológico é simples; relevância (modelos de recomendação) reordena os candidatos (centenas) na leitura; o ranking é um estágio separado.**
- **Novos seguidores:** **ao seguir, inserir os posts recentes do seguido na linha do tempo (preenchimento retroativo); ao deixar de seguir, filtrar na leitura ou remover.**
- **Exclusão de post:** **remover da lista e filtrar na hidratação (tombamento) em vez de varrer todos os feeds.**

### 5) Consistência e falhas
**Consistência eventual:** **o post aparece nos feeds em segundos; o autor deve ver o próprio post imediatamente (*read-your-writes*: inserir na própria linha do tempo na escrita síncrona).** **O fan-out é "pelo menos uma vez": inserções em conjuntos ordenados são idempotentes (o mesmo id não duplica).** **Falha de um worker: a fila reentrega; o conjunto ordenado absorve duplicatas.** **Perda de uma linha do tempo (Redis reiniciado): reconstruir a partir do grafo e dos posts (job de *backfill*), com o híbrido o custo é limitado.**
**Cache frio e *thundering herd*:** **reconstruções simultâneas protegidas por single-flight/trava (C8.6/02).**

### 6) Escala
- **Particionar** **as linhas do tempo por usuário (hash consistente, C8.6/05); posts por id; grafo por usuário.**
- **Celebridades:** **limiar de seguidores e caminho de leitura próprio; cache dos posts recentes delas.**
- **Hot keys:** **posts virais: cache local + CDN.**
- **Armazenamento frio:** **feeds de usuários inativos há semanas não ficam em memória.**
- **Custos:** **memória do Redis é o item dominante; reduza com ids compactos, limite de itens e só ativos.**

### 7) Trade-offs e ADRs
- **ADR-1: híbrido (limiar de 10.000 seguidores) x escrita pura x leitura pura** (**custo de postar celebridade, custo de ler, complexidade**).
- **ADR-2: ranking cronológico agora, relevância depois (estágio separado).**
- **ADR-3: Redis para linhas do tempo (rápido, caro, reconstruível) com fonte da verdade em banco.**

### Executado e não executado
**Executado:** **as três estratégias em Redis 8.12.0 real (conjuntos ordenados), com 5.000 usuários e 5 celebridades de 4.999 seguidores.** **Não executado:** **fan-out assíncrono por fila, milhões de seguidores, ranking, hidratação com cache, paginação por cursor, backfill, cluster de Redis.**`,
  concepts: [
    { term: 'Fan-out na escrita (push)', def: 'Distribuição de cada novo post para a linha do tempo de todos os seguidores no momento da publicação.' },
    { term: 'Fan-out na leitura (pull)', def: 'Montagem do feed na hora da leitura, mesclando os posts de quem o usuário segue.' },
    { term: 'Problema da celebridade', def: 'Custo desproporcional de distribuir o post de um usuário com milhões de seguidores.' },
    { term: 'Feed híbrido', def: 'Combinação de fan-out na escrita para usuários comuns e na leitura para celebridades.' },
    { term: 'Hidratação', def: 'Transformação de ids de posts em posts completos consultando cache e banco.' },
    { term: 'Paginação por cursor', def: 'Paginação que usa a posição do último item visto em vez de um deslocamento numérico.' },
    { term: 'Backfill', def: 'Reconstrução em lote de dados derivados, como uma linha do tempo perdida.' },
    { term: 'Conjunto ordenado (sorted set)', def: 'Estrutura do Redis que mantém membros ordenados por uma pontuação.' }
  ],
  examples: R`**Analogia:** **o jornal que entrega.** **Fan-out na escrita é imprimir e entregar uma cópia em cada casa assim que a notícia sai (leitura instantânea, trabalho enorme se o autor tem milhões de leitores); fan-out na leitura é deixar os jornais na banca e cada um buscar e montar o seu (barato para publicar, trabalhoso para ler).** **O híbrido entrega em casa as notícias dos autores comuns e deixa as dos grandes colunistas na banca, que o leitor apanha ao abrir o jornal.**

**Exemplo concreto (medido):** **postar comum 4,4 ms e celebridade 107,1 ms (9.998 comandos) com fan-out na escrita; no híbrido, 1,29 ms para a celebridade e 1,12 ms para ler; fan-out na leitura: 2,50 ms por leitura (105 listas).**`,
  code: [
    { title: 'Fan-out na escrita e leitura da linha do tempo (feed.mjs)', lang: 'javascript', code: R`async function postar(autor, idPost) {
  const cmds = seguidores[autor].flatMap((s) => [['ZADD', 'tl:' + s, idPost, idPost], ['ZREMRANGEBYRANK', 'tl:' + s, 0, -201]]);   // mantém 200 itens
  for (let i = 0; i < cmds.length; i += 2000) await redis.pipeline(cmds.slice(i, i + 2000));
}
const ler = (usuario) => redis.cmd('ZREVRANGE', 'tl:' + usuario, 0, 19);       // os 20 mais recentes: 1 comando`, notes: [{ l: 2, t: 'Dois comandos por seguidor.' }, { l: 5, t: 'A leitura é uma consulta só.' }] },
    { title: 'Leitura híbrida: linha do tempo + celebridades', lang: 'javascript', code: R`async function lerHibrido(usuario) {
  const [tl, ...cel] = await redis.pipeline([['ZREVRANGE', 'tl:' + usuario, 0, 19, 'WITHSCORES'], ...celebridadesSeguidas(usuario).map((a) => ['ZREVRANGE', 'ap:' + a, 0, 19, 'WITHSCORES'])]);
  const itens = [tl, ...cel].flatMap((x) => pares(x));           // [id, pontuação]
  return itens.sort((a, b) => b.score - a.score).slice(0, 20);    // mescla por tempo
}`, notes: [{ l: 2, t: 'Poucas listas (só as celebridades seguidas).' }] }
  ],
  bestPractices: ['Estime a proporção leitura/escrita e a cauda de seguidores antes de escolher o fan-out.', 'Use fan-out na escrita para usuários comuns e leitura para celebridades (híbrido) com um limiar claro.', 'Faça o fan-out de forma assíncrona e idempotente.', 'Armazene só ids nas linhas do tempo e hidrate por cache.', 'Pagine por cursor e trate seguidores novos, exclusões e feeds perdidos (backfill).', 'Mantenha só os usuários ativos em memória.', 'Registre as decisões em ADRs.'],
  mistakes: ['Fan-out na escrita puro com celebridades.', 'Fan-out na leitura puro com muitos seguidos.', 'Fan-out síncrono na requisição de postar.', 'Paginação por offset.', 'Guardar posts completos em cada feed.', 'Sem plano de reconstrução dos feeds.', 'Ignorar a latência do próprio autor ver seu post.'],
  market: R`**O feed de notícias** **é o caso que expõe a assimetria entre leitura e escrita;** **mostrar o custo de 107 ms por post de celebridade e a solução híbrida** **é o centro da resposta esperada.**`,
  summary: R`O feed é lido ≈ 200 vezes mais do que é escrito, e a cauda de seguidores define o desenho. Medido em Redis real, com 5.000 usuários e celebridades de 4.999 seguidores: fan-out na escrita deixa a leitura em 0,79 ms mas posta uma celebridade em 107,1 ms (9.998 comandos; 24x um usuário comum de 4,4 ms); fan-out na leitura posta em 1,54 ms e lê em 2,50 ms mesclando 105 listas; o híbrido (comuns na escrita, celebridades mescladas na leitura) posta a celebridade em 1,29 ms e lê em 1,12 ms com memória parecida à da escrita. O desenho completo tem fan-out assíncrono e idempotente, linhas do tempo só com ids, hidratação por cache, paginação por cursor, backfill e feeds só dos ativos. Fan-out por fila, ranking e cluster de Redis não foram executados.`,
  refs: [REF.redisSortedSets, REF.ddia, REF.karger, REF.redisEviction],
  cards: [
    { q: 'Qual o problema do fan-out na escrita?', a: 'Postar de uma celebridade custa uma inserção por seguidor (107,1 ms e 9.998 comandos com 4.999 seguidores).' },
    { q: 'O que é o feed híbrido?', a: 'Fan-out na escrita para usuários comuns e mesclagem na leitura dos posts das celebridades seguidas.' },
    { q: 'Por que guardar só ids nas linhas do tempo?', a: 'Economiza memória e evita duplicar conteúdo; os posts são hidratados por cache.' },
    { q: 'Por que paginar por cursor?', a: 'Itens novos deslocam os offsets e causam repetições ou omissões; o cursor aponta a posição do último item visto.' }
  ]
},
{
  id: 'cas-05', moduleId: 'm3', order: 5, minutes: 100, tags: ['chat', 'WebSocket', 'tempo real', 'Pub/Sub', 'salas', 'presença', 'ordem', 'caso'],
  title: 'Caso 5 — Chat em tempo real: WebSocket, salas, vários servidores com Pub/Sub e a ordem das mensagens, medidos com 1.000 conexões',
  objectives: ['Desenhar um chat com conexões persistentes, salas, entrega e histórico', 'Medir latência, ordem e perda com 1.000 conexões WebSocket reais em um e em dois servidores', 'Explicar como mensagens cruzam servidores (Pub/Sub) e quais garantias isso dá', 'Discutir presença, reconexão, ordem, persistência e escala de conexões'],
  intro: R`**O chat inverte o modelo de requisição e resposta: conexões longas, o servidor empurra mensagens, e o estado (quem está conectado onde) importa.** **Aqui você sobe um servidor WebSocket real, abre 1.000 conexões em 10 salas de 100, e mede: a 10.000 entregas por segundo, 100% entregues, 0 fora de ordem, p50 de 39 ms; com 2 servidores ligados por Redis Pub/Sub, os mesmos números (p50 de 34 ms); e a 50.000 entregas por segundo, a saturação (p50 de 664 ms).**`,
  theory: R`### 1) Requisitos e escala
**Funcionais:** **mensagens 1:1 e em grupos/salas, entrega em tempo real, histórico persistente, indicadores (digitando, lida), presença (online/offline), notificação push quando offline, anexos.** **Fora do escopo: criptografia de ponta a ponta, chamadas de voz.**
**Não funcionais:** **latência de entrega < 200 ms (p99), ordem das mensagens dentro de uma conversa, nenhuma mensagem perdida (pelo menos uma vez, com deduplicação), disponibilidade, escala de conexões** (**exemplo: 10 milhões de conexões simultâneas; cada servidor aguenta ≈ 100 mil a 1 milhão de conexões ociosas, conforme a memória e o sistema operacional**), **escala de mensagens** (**100 mil mensagens/s com média de 5 destinatários ≈ 500 mil entregas/s**), **privacidade e retenção (LGPD).**

### 2) Protocolo e conexões
**WebSocket (RFC 6455):** **conexão TCP bidirecional estabelecida por um *upgrade* de HTTP; o servidor pode enviar a qualquer momento.** **Alternativas:** ***Server-Sent Events*** (**servidor → cliente apenas, sobre HTTP, mais simples, reconexão automática**), ***long polling*** (**fallback**), **MQTT** (**IoT**), **gRPC streaming.**
**Custos por conexão:** **memória** (**medido: um servidor Node vazio ≈ 62 MB e com 1.000 conexões ≈ 91 MB ⇒ ≈ 29 KB por conexão, incluindo buffers e o objeto do socket; extrapolando, 1 milhão de conexões ≈ 29 GB: pede vários servidores e ajuste do SO** (**descritores de arquivo, buffers de rede**)), **batimentos (*ping/pong*) para detectar conexões mortas (NATs fecham conexões ociosas em ≈ 30 a 120 s)**, **e reconexão com backoff e jitter (C8.3) para não derrubar o servidor ao se recuperar de uma falha.**
**Balanceamento:** **balanceador de camada 4/7 com suporte a WebSocket; conexões longas distribuem mal (C8.6/05: poucas conexões com muito tráfego): prefira menos conexões; desligamento gracioso com aviso de reconexão.**

### 3) Salas e entrega num servidor
**Uma estrutura sala → conjunto de conexões; ao receber uma mensagem, entrega a cada conexão da sala e registra.** **Medido (WebSocket real com a biblioteca §ws§; 1.000 conexões em 10 salas de 100; um remetente por sala envia 30 mensagens; latência do envio à chegada em cada membro; gerador de carga em um processo Node na mesma máquina):**
| Carga | Recebidas | Fora de ordem | Latência p50 / p99 |
|---|---|---|---|
| **1 servidor, 10.000 entregas/s (1 mensagem por sala a cada 100 ms)** | **30.000 de 30.000 (100%)** | **0** | **39 ms / 79 ms** |
| **1 servidor, 50.000 entregas/s (a cada 20 ms)** | **30.000 de 30.000 (100%)** | **0** | **664 ms / 1.430 ms** |
**A 10.000 entregas/s o servidor de um núcleo entrega tudo, em ordem, com latência baixa; a 50.000/s a latência explode (filas no servidor e no gerador de carga, que dividem a máquina): é a curva do taco de hóquei (C8.3/04).** **Um servidor Node (um núcleo) tem um teto de dezenas de milhares de entregas/s; para mais, escale horizontalmente.** **A *amplificação de saída* (1 mensagem → 100 entregas) é o custo central do chat em grupos grandes.**

### 4) Vários servidores: Pub/Sub entre eles
**Membros da mesma sala ficam em servidores diferentes.** **Solução:** **um barramento (Redis Pub/Sub, NATS, Kafka) onde cada servidor assina as salas que tem e publica as mensagens recebidas; os outros entregam aos seus membros locais (ignorando as publicadas por si mesmos).**
**Medido (2 servidores, 500 conexões em cada, mesmas salas de 100 membros divididos entre os dois; Redis Pub/Sub):**
| Carga | Recebidas | Fora de ordem | Latência p50 / p99 |
|---|---|---|---|
| **10.000 entregas/s** | **30.000 de 30.000 (100%)** | **0** | **34 ms / 83 ms** |
| **50.000 entregas/s** | **30.000 de 30.000 (100%)** | **0** | **267 ms / 655 ms** |
**A divisão em dois servidores manteve a entrega completa e em ordem e reduziu a latência sob carga alta (264 ms a menos de p50: o trabalho de entrega foi dividido), ao custo de um salto extra no Redis.** **Garantias do Pub/Sub do Redis:** **entrega *no máximo uma vez*, sem persistência: se um servidor estiver desconectado do Redis por um instante, perde mensagens (C8.4/05: 0 de 1.000 com o assinante offline).** **Por isso a fonte da verdade é o armazenamento de mensagens (banco/log); o tempo real é o caminho rápido, e o cliente, ao reconectar, pede o que perdeu pelo último id (sincronização por cursor).**
**Falha encontrada no laboratório:** **a primeira versão entregava só 50%: o servidor recebia do Redis o nome do canal como texto (§"3"§) e a sala era um número (§3§): a chave do §Map§ não casava.** **Bugs de serialização entre servidores são típicos: padronize o formato e teste a entrega entre servidores.**

### 5) Ordem e identidade das mensagens
**A ordem que importa é POR CONVERSA.** **Um servidor que recebe todas as mensagens de uma sala (ou uma partição Kafka por conversa) as ordena; ids monotônicos por conversa (sequência gerada no armazenamento da conversa) permitem ao cliente ordenar e detectar buracos.** **Com vários servidores e Pub/Sub, a ordem entre remetentes diferentes pode divergir entre os destinatários: o id sequencial atribuído por UM ponto (o dono da conversa) resolve; o medido (0 fora de ordem) vale para um remetente por sala.** **Idempotência:** **o cliente envia um id local (UUID) para deduplicar reenvios (C8.3/02).**
**Entrega e confirmações:** **enviada → entregue ao servidor → entregue ao dispositivo → lida; confirmações são mensagens também; o cliente reenvia até receber o ack do servidor.**

### 6) Persistência e histórico
**Cada mensagem é gravada ANTES (ou junto) de ser entregue para não perder; o armazenamento é particionado por conversa (chave = id da conversa, ordenado por id da mensagem: modelos tipo Cassandra/DynamoDB/Postgres particionado).** **O histórico é paginado por cursor.** **Mensagens para usuários offline: o servidor guarda e envia push (aula 3); ao reconectar, o cliente sincroniza desde o último id.** **Retenção e exclusão (LGPD, direito ao apagamento) devem ser consideradas.**

### 7) Presença
**Online/offline por heartbeats com TTL em armazenamento rápido (Redis: §SET presenca:usuario 1 EX 30§ renovado a cada 15 s).** **Publicar mudanças de presença para todos os contatos de cada usuário é uma amplificação enorme: limite a amigos próximos, agrupe e envie por assinatura apenas de quem está vendo a conversa.** **Presença é eventual e pode estar errada por alguns segundos: tudo bem.**

### 8) Escala, falhas e segurança
- **Escala de conexões:** **muitos servidores de conexão leves (*gateways*) e serviços de mensagens por trás; roteamento por usuário (hash consistente, C8.6/05) para saber em que gateway cada usuário está (registro em Redis).**
- **Falha de um gateway:** **os clientes reconectam em outro (backoff com jitter) e sincronizam o que perderam.**
- **Segurança:** **autenticação no *handshake* (token), autorização por sala, limites de tamanho e taxa por conexão (C8.6/04), proteção contra *flooding*, TLS (wss://), validação de origem, sanitização de conteúdo (XSS), e criptografia de ponta a ponta se exigida.**
- **Observabilidade:** **conexões ativas, mensagens/s, latência de entrega p50/p99, reconexões, atraso do Pub/Sub, tamanho das filas por conexão (clientes lentos: limite e desconexão para não encher a memória).**

### 9) Trade-offs e ADRs
- **ADR-1: WebSocket (bidirecional) x SSE + POST (simples), por requisito de tipos de evento.**
- **ADR-2: Redis Pub/Sub (rápido, sem persistência) x Kafka (persistente) entre gateways, com fonte da verdade no armazenamento de mensagens.**
- **ADR-3: gravar antes de entregar (durabilidade, +1 ida ao banco) x entregar e gravar em paralelo (latência, risco de perda).**

### Executado e não executado
**Executado:** **servidor WebSocket real (§ws§ 8.23.1) com 1.000 conexões (cliente WebSocket nativo do Node 26), 1 e 2 servidores com Redis 8.12.0 Pub/Sub, 2 cargas.** **Não executado:** **TLS, balanceador, milhões de conexões, reconexão e sincronização por cursor, presença, persistência, push offline, E2EE.**`,
  concepts: [
    { term: 'WebSocket', def: 'Protocolo de comunicação bidirecional sobre uma conexão TCP persistente estabelecida por upgrade de HTTP.' },
    { term: 'Server-Sent Events', def: 'Mecanismo HTTP em que o servidor envia eventos continuamente ao cliente em um só sentido.' },
    { term: 'Pub/Sub entre servidores', def: 'Barramento em que cada servidor publica mensagens recebidas e assina as salas de que tem membros conectados.' },
    { term: 'Amplificação de saída', def: 'Número de entregas geradas por uma única mensagem recebida.' },
    { term: 'Presença', def: 'Informação sobre se um usuário está online, mantida por heartbeats com expiração.' },
    { term: 'Sincronização por cursor', def: 'Recuperação das mensagens perdidas pedindo tudo após o último id recebido.' },
    { term: 'Gateway de conexões', def: 'Camada leve que mantém conexões de clientes e encaminha mensagens aos serviços.' },
    { term: 'Heartbeat (ping/pong)', def: 'Mensagem periódica para detectar conexões mortas e manter NATs abertos.' }
  ],
  examples: R`**Analogia:** **a rádio-táxi.** **A central (servidor) mantém o rádio aberto com cada táxi (conexão); quando um passageiro chama, ela repassa a todos da região (sala).** **Com duas centrais, cada uma repassa à outra o que recebe (Pub/Sub), e o caderno de ocorrências (banco) é a fonte da verdade se o rádio falhar: o táxi que volta ao ar pergunta "o que perdi desde a ocorrência 4.812?".**

**Exemplo concreto (medido):** **1.000 conexões WebSocket em 10 salas de 100: 100% das 30.000 entregas, 0 fora de ordem, p50 de 39 ms com 1 servidor e 34 ms com 2 servidores (Pub/Sub) a 10.000 entregas/s; a 50.000/s, p50 de 664 ms (1 servidor) e 267 ms (2); ≈ 29 KB de memória por conexão.**`,
  code: [
    { title: 'Servidor de chat com salas e Pub/Sub (chat-servidor.mjs, trecho)', lang: 'javascript', code: R`const salas = new Map();                                             // sala → conjunto de sockets locais
const entrega = (sala, texto) => { for (const s of salas.get(sala) || []) if (s.readyState === 1) s.send(texto); };
sub.onPush(([, canal, corpo]) => { const i = corpo.indexOf('|'); if (corpo.slice(0, i) !== ID) entrega(Number(canal.slice(5)), corpo.slice(i + 1)); });
wss.on('connection', (s) => s.on('message', (d) => { const texto = d.toString(); const m = JSON.parse(texto);
  if (m.tipo === 'msg') { entrega(m.sala, texto); pub.cmd('PUBLISH', 'sala:' + m.sala, ID + '|' + texto); } }));   // local + outros servidores`, notes: [{ l: 3, t: 'Ignora as mensagens que o próprio servidor publicou.' }, { l: 3, t: 'Number(): o canal chega como texto; a sala é numérica.' }] },
    { title: 'Detectar buracos e ordenar no cliente', lang: 'javascript', code: R`function receber(estado, msg) {                       // msg.seq é a sequência da conversa
  if (msg.seq <= estado.ultima) return 'duplicada';
  if (msg.seq > estado.ultima + 1) estado.pedirSincronizacao(estado.ultima + 1, msg.seq - 1);   // buraco: busca o que faltou
  estado.ultima = Math.max(estado.ultima, msg.seq); return 'ok';
}`, notes: [{ l: 3, t: 'Reentrega e perda do Pub/Sub exigem sincronização por cursor.' }] }
  ],
  bestPractices: ['Grave a mensagem antes de confirmar e trate o tempo real como caminho rápido, não como fonte da verdade.', 'Use ids de sequência por conversa e idempotência no cliente.', 'Implemente reconexão com backoff e jitter e sincronização por cursor.', 'Limite taxa, tamanho e buffer por conexão e use heartbeats.', 'Entre servidores, use Pub/Sub e meça a entrega entre eles; padronize os formatos.', 'Calcule memória por conexão e a amplificação de saída.', 'Considere presença como eventual e limite a fan-out de presença.'],
  mistakes: ['Confiar no Pub/Sub como armazenamento.', 'Sem sincronização após reconexão.', 'Ignorar o buffer de clientes lentos.', 'Ordenar por relógio do cliente.', 'Presença com fan-out para todos os contatos.', 'Bugs de formato entre servidores sem teste de entrega entre eles.', 'Reconexão em massa sem jitter.'],
  market: R`**O chat em tempo real** **é um dos casos mais completos: conexões longas, Pub/Sub, ordem, presença e escala;** **mostrar números de memória por conexão e a diferença de latência entre 10 mil e 50 mil entregas por segundo** **demonstra preparo prático.**`,
  summary: R`O chat usa conexões persistentes (WebSocket), salas, um barramento entre servidores e armazenamento durável como fonte da verdade. Medido com a biblioteca ws (1.000 conexões em 10 salas de 100; gerador de carga na mesma máquina): a 10.000 entregas/s, um servidor entregou 100% em ordem com p50 de 39 ms e p99 de 79 ms; a 50.000/s, p50 de 664 ms e p99 de 1.430 ms (saturação); com 2 servidores ligados por Redis Pub/Sub os números foram p50 de 34 ms e p99 de 83 ms (10.000/s) e p50 de 267 ms (50.000/s), sem perda nem inversão; ≈ 29 KB de RSS por conexão. O Pub/Sub é no máximo uma vez, então reconexão e sincronização por cursor são obrigatórias. Um bug de serialização entre servidores (50% de entregas) foi corrigido. TLS, milhões de conexões, presença e persistência não foram executados.`,
  refs: [REF.rfc6455, REF.wsLib, REF.mdnWs, REF.redisPubSub, REF.awsRetries],
  cards: [
    { q: 'Por que o Pub/Sub entre servidores não basta como armazenamento?', a: 'É no máximo uma vez e sem persistência: um servidor desconectado perde mensagens; a fonte da verdade é o armazenamento e o cliente sincroniza por cursor.' },
    { q: 'Quanto custou cada conexão em memória?', a: '≈ 29 KB (62 MB vazio → 91 MB com 1.000 conexões), cerca de 29 GB para 1 milhão.' },
    { q: 'O que aconteceu a 50.000 entregas por segundo?', a: 'Saturação: p50 de 664 ms com 1 servidor e 267 ms com 2; a 10.000/s eram 39 e 34 ms.' },
    { q: 'Como garantir a ordem em uma conversa?', a: 'Um ponto atribui ids de sequência por conversa; o cliente ordena e detecta buracos.' }
  ]
},
{
  id: 'cas-06', moduleId: 'm3', order: 6, minutes: 100, tags: ['pagamentos', 'ledger', 'partidas dobradas', 'idempotência', 'concorrência', 'deadlock', 'reconciliação', 'PostgreSQL', 'caso'],
  title: 'Caso 6 — Sistema de pagamentos: razão de partidas dobradas, concorrência, deadlocks e idempotência, medidos com PostgreSQL real',
  objectives: ['Desenhar um sistema de pagamentos com ledger de partidas dobradas, idempotência e reconciliação', 'Medir a corrida de saques (atualizações perdidas) e as três formas de corrigi-la', 'Medir deadlocks em transferências cruzadas e a correção por ordem de bloqueio', 'Explicar os limites: provedores externos, estados, estornos, conformidade e auditoria'],
  intro: R`**Em pagamentos, "quase certo" é errado: cada centavo precisa ser contado exatamente uma vez.** **Aqui você mede, num PostgreSQL 17 real, o que acontece sem os cuidados: 200 saques simultâneos de 10 numa conta de 1.000 são todos aprovados (esperado 100) e o saldo termina em 740 por atualizações perdidas; transferências cruzadas geram 394 deadlocks em 400 e levam 89 segundos; e uma chave de idempotência transforma 300 requisições em exatamente 100 efeitos.**`,
  theory: R`### 1) Requisitos
**Funcionais:** **criar uma cobrança, autorizar e capturar, transferir entre contas, estornar, consultar saldo e extrato, webhooks de eventos.** **Fora do escopo: antifraude, câmbio, split de pagamentos.**
**Não funcionais:** **corretude absoluta (nenhum dinheiro criado ou perdido), durabilidade (não perder uma transação confirmada), idempotência (retentativas não cobram duas vezes), auditabilidade (trilha imutável), disponibilidade e latência (p99 < 1 s na autorização), segurança e conformidade** (**PCI DSS: nunca guarde o número do cartão ou o CVV; use tokens do provedor; LGPD: dados pessoais mínimos; as leis e regras do setor variam: conteúdo técnico, não aconselhamento jurídico**).
**Escala (exemplo):** **10 milhões de transações por dia ≈ 116/s em média (pico 10x ≈ 1.160/s): um banco relacional bem desenhado aguenta, o desafio é a corretude, não a vazão.**

### 2) Modelo: contas, lançamentos e partidas dobradas
**Um *ledger* (razão) de partidas dobradas: cada transferência gera lançamentos (créditos e débitos) que somam ZERO.** **Saldo = soma dos lançamentos da conta** (**ou um saldo mantido e reconciliado**). **Tabelas:**
- **§contas(id, saldo, ...)§** **com §CHECK (saldo >= 0)§ quando não permite saldo negativo.**
- **§lancamentos(id, transferencia, conta, valor)§**: **imutável (só inserções), uma transferência = pelo menos 2 linhas com soma 0.**
- **§idem(chave PRIMARY KEY, transferencia)§** **para idempotência.**
**Invariantes:** **a soma de todos os lançamentos é 0; o saldo de cada conta = soma dos seus lançamentos; nenhum dado é apagado ou alterado (correções são novos lançamentos).** **Valores em inteiros (centavos), nunca em ponto flutuante.**

### 3) A corrida de saques (medida)
**Conta com saldo 1.000; 200 saques simultâneos de 10 (só 100 devem ser aprovados); restrição §CHECK (saldo >= 0)§ no banco:**
| Implementação | Aprovados (esperado 100) | Saldo final (esperado 0) | Erros |
|---|---|---|---|
| **ler o saldo, comparar e gravar (§SELECT§ depois §UPDATE saldo = s − 10§)** | **200** | **740** | **0** |
| **§UPDATE contas SET saldo = saldo − 10 WHERE id = 1 AND saldo >= 10§ (atômico)** | **100** | **0** | **0** |
| **transação com §SELECT ... FOR UPDATE§** | **100** | **0** | **0** |
**A versão ingênua aprovou os 200 saques e deixou o saldo em 740: todas as requisições leram um saldo antigo (≥ 10), aprovaram e gravaram "saldo lido − 10", sobrescrevendo umas às outras (*lost updates*): 260 (1.000 − 740) saíram da conta, mas 2.000 foram "aprovados": o sistema prometeu dinheiro que não existe.** **A restrição §CHECK§ não detecta porque nenhum valor gravado era negativo.** **As correções:**
1. **Atualização condicional atômica** (**a condição e a mudança na mesma instrução: a mais simples e rápida**).
2. **Bloqueio pessimista (§FOR UPDATE§) em transação:** **lê com bloqueio da linha, decide e atualiza; flexível para regras maiores.**
3. **Controle otimista** (**coluna de versão: §UPDATE ... WHERE versao = ?§ com nova tentativa**) **ou isolamento §SERIALIZABLE§ com retentativas (o banco detecta o conflito e aborta uma transação; o código reexecuta).**
**Regra:** **nunca decida no aplicativo com base em um valor lido fora de uma operação atômica.**

### 4) Transferências e deadlocks (medidos)
**Uma transferência bloqueia as duas contas (§FOR UPDATE§), move o valor e confirma.** **Com 200 transferências A→B e 200 B→A simultâneas:**
| Ordem de bloqueio | Resultado | Tempo |
|---|---|---|
| **na ordem de/para (cada uma bloqueia primeiro a sua origem)** | **394 deadlocks e 6 sucessos** | **89,4 s** |
| **sempre em ordem crescente de id** | **400 sucessos** | **3,9 s** |
**Deadlock:** **A→B bloqueia A e espera B; B→A bloqueia B e espera A; o PostgreSQL detecta o ciclo (após o §deadlock_timeout§, 1 s por padrão) e aborta uma das transações com o erro §40P01§.** **Com a ordem inconsistente quase tudo falhou (394 de 400) e o sistema levou 89 s, porque cada deadlock espera 1 s.** **Com a ordem determinística de bloqueio (menor id primeiro), nenhum deadlock e 23 vezes mais rápido.** **A soma dos saldos foi preservada nos dois casos (200.000): o banco abortou, não corrompeu.** **Regras:** **bloqueie sempre na mesma ordem; mantenha transações curtas (sem chamadas externas dentro); trate §40P01§ e §40001§ com nova tentativa limitada e com *jitter*.**

### 5) Idempotência (medida) e razão
**A chave de idempotência (§INSERT INTO idem(chave, ...) ON CONFLICT DO NOTHING RETURNING§) na MESMA transação que aplica o efeito:** **se a inserção não retornou linha, já foi aplicada: recusa ou devolve o resultado gravado (C8.3/02).** **Medido: 300 requisições com 100 chaves distintas (duplicatas simultâneas), valor 7 cada: 100 aplicadas e 200 repetidas; saldos 99.300 e 700 (esperado); soma dos lançamentos 0; 0 contas divergentes na reconciliação.** **A atomicidade (a chave e o efeito num §COMMIT§ só) é o que garante que uma queda no meio não deixa "chave gravada sem efeito" ou "efeito sem chave".**

### 6) Pagamentos com provedores externos
**O cartão e o provedor (adquirente, gateway) são sistemas externos: a rede falha, a resposta se perde, o provedor demora.** **Padrões:**
- **Máquina de estados do pagamento:** **criado → autorizado → capturado → liquidado | falhou | estornado**; **cada transição grava um lançamento/evento imutável.**
- **Idempotência no provedor:** **repasse a chave (Stripe e outros aceitam §Idempotency-Key§): uma retentativa interna não cobra duas vezes.**
- **Estado desconhecido (timeout):** **NÃO assuma falha nem sucesso: consulte o provedor (§GET /pagamentos/{id}§) ou espere o webhook; marque como "pendente" e reconcilie.**
- ***Webhooks:*** **receber de forma idempotente, validar a assinatura, responder rápido, reprocessar; podem chegar fora de ordem e duplicados (C8.5/04: guarda de versão).**
- ***Outbox* (C8.2)** **para publicar eventos de pagamento sem perdê-los ou duplicá-los.**
- ***Saga* (C8.1)** **entre serviços (pedido, estoque, pagamento) com compensações (estorno, cancelamento).**
- **Tokenização:** **o número do cartão fica com o provedor; o sistema guarda só o token.**

### 7) Reconciliação e auditoria
**Compare periodicamente: (a) a soma dos lançamentos com os saldos (medido: 0 divergências), (b) o ledger interno com os extratos do provedor e do banco (arquivos diários de liquidação), (c) pagamentos pendentes antigos.** **Divergências viram tickets e ajustes (novos lançamentos, jamais edição).** **Trilha de auditoria imutável** (**quem, quando, o quê; tabelas só de inserção, *hashes* encadeados se exigido**). **Relatórios financeiros usam o ledger.**

### 8) Escala, disponibilidade e consistência
- **Um banco relacional bem indexado aguenta ≈ 1.000 transações/s por nó em hardware modesto (o commit custa ≈ 1 ms com fsync: C8.8/01).** **Escale com réplicas de leitura (extratos) e particionamento por conta (transferências entre partições exigem 2PC ou sagas com contas de trânsito).**
- **Consistência forte para o ledger (C8.8/04); leituras de extrato podem usar réplicas com atraso.**
- **Durabilidade:** **replicação síncrona para o ledger (RPO = 0: C8.8/03), com o custo em latência; backups e *point-in-time recovery*.**
- **Disponibilidade:** **failover testado; se o ledger está indisponível, o sistema deve recusar pagamentos (fail-closed), não "fingir" que processou.**
- **Limites de taxa e antifraude** (**C8.6/04**).

### 9) Trade-offs e ADRs
- **ADR-1: ledger de partidas dobradas imutável + saldo derivado x apenas saldo mutável (auditabilidade e reconciliação x simplicidade).**
- **ADR-2: atualização condicional atômica x §FOR UPDATE§ x §SERIALIZABLE§ com retentativas.**
- **ADR-3: replicação síncrona do ledger (RPO 0, +latência) x assíncrona.**

### Executado e não executado
**Executado:** **PostgreSQL 17.12 real: corrida de saques, bloqueio, transferências cruzadas, idempotência com §ON CONFLICT§, ledger com reconciliação.** **Não executado:** **provedores externos, webhooks, máquina de estados, estornos, antifraude, particionamento, §SERIALIZABLE§, replicação síncrona, PCI DSS.**`,
  concepts: [
    { term: 'Ledger de partidas dobradas', def: 'Razão em que cada transferência gera lançamentos de débito e crédito que somam zero.' },
    { term: 'Lost update', def: 'Atualização perdida: duas transações leem o mesmo valor e a última a gravar sobrescreve a outra.' },
    { term: 'SELECT ... FOR UPDATE', def: 'Leitura que bloqueia as linhas selecionadas até o fim da transação.' },
    { term: 'Deadlock', def: 'Impasse em que transações esperam umas pelas outras em ciclo; o banco aborta uma delas.' },
    { term: 'Ordem de bloqueio', def: 'Convenção de adquirir bloqueios sempre na mesma ordem para evitar deadlocks.' },
    { term: 'Reconciliação', def: 'Comparação entre registros internos e externos (ou entre agregados e detalhes) para achar divergências.' },
    { term: 'Estado desconhecido', def: 'Situação em que não se sabe se uma operação externa foi concluída, exigindo consulta posterior.' },
    { term: 'Tokenização', def: 'Substituição de dados sensíveis do cartão por um token sem valor fora do provedor.' }
  ],
  examples: R`**Analogia:** **o livro-caixa da loja.** **Cada venda gera duas anotações (entrada no caixa e saída do estoque) que se compensam; ninguém apaga uma linha: corrige-se com uma nova linha.** **Dois caixas anotando "saldo lido − 10" ao mesmo tempo é como duas pessoas copiando o saldo da mesma página e escrevendo o novo valor: uma sobrescreve a outra e o livro não fecha.** **E se dois funcionários pegam a chave de duas gavetas em ordens opostas, ficam um esperando o outro para sempre (deadlock) até o gerente intervir.**

**Exemplo concreto (medido):** **200 saques de 10 sobre 1.000: 200 aprovados e saldo 740 sem atomicidade; 100 aprovados e saldo 0 com UPDATE condicional ou FOR UPDATE; transferências cruzadas: 394 deadlocks (89,4 s) contra 400 sucessos (3,9 s) com ordem de bloqueio; idempotência: 100 aplicadas e 200 repetidas, reconciliação com 0 divergências.**`,
  code: [
    { title: 'Saque atômico e transferência com ordem de bloqueio (pagamentos.mjs)', lang: 'javascript', code: R`// saque: condição e mudança na MESMA instrução
const saque = async (c, id, v) => (await c.query('update contas set saldo = saldo - $2 where id = $1 and saldo >= $2', [id, v])).rowCount === 1;
// transferência: bloqueia as contas em ordem crescente de id
async function transfere(c, de, para, v) {
  await c.query('begin');
  for (const id of [de, para].sort((a, b) => a - b)) await c.query('select 1 from contas where id = $1 for update', [id]);
  const ok = await saque(c, de, v); if (!ok) { await c.query('rollback'); return false; }
  await c.query('update contas set saldo = saldo + $2 where id = $1', [para, v]);
  await c.query('insert into lancamentos(transferencia, conta, valor) values ($1, $2, $4), ($1, $3, $5)', [crypto.randomUUID(), de, para, -v, v]);
  await c.query('commit'); return true;
}`, notes: [{ l: 2, t: 'Sem janela de corrida entre verificar e debitar.' }, { l: 6, t: 'Mesma ordem para todos: sem deadlock.' }] },
    { title: 'Idempotência e reconciliação', lang: 'javascript', code: R`async function aplicar(c, chave, fn) {
  await c.query('begin');
  const r = await c.query('insert into idem(chave, transferencia) values ($1, $2) on conflict do nothing returning chave', [chave, 'T-' + chave]);
  if (r.rowCount === 0) { await c.query('rollback'); return 'repetida'; }       // já aplicada
  await fn(c); await c.query('commit'); return 'aplicada';                        // chave e efeito no mesmo COMMIT
}
// reconciliação: soma dos lançamentos deve ser 0 e cada saldo deve igualar a soma dos seus lançamentos
const somaZero = "select coalesce(sum(valor), 0) = 0 as ok from lancamentos";`, notes: [{ l: 3, t: 'ON CONFLICT DO NOTHING RETURNING é atômico.' }, { l: 4, t: 'A chave só fica gravada se o efeito também ficar.' }] }
  ],
  bestPractices: ['Use um ledger imutável de partidas dobradas com valores inteiros e reconcilie-o.', 'Decida de forma atômica no banco (UPDATE condicional, FOR UPDATE ou SERIALIZABLE com retentativas).', 'Bloqueie sempre na mesma ordem, mantenha transações curtas e trate deadlocks com retentativas limitadas.', 'Use chaves de idempotência na mesma transação do efeito e repasse-as ao provedor.', 'Trate o estado desconhecido consultando o provedor e reconcilie com os arquivos de liquidação.', 'Não guarde dados de cartão: use tokens e atenda às regras de conformidade.', 'Recuse pagamentos (fail-closed) quando o ledger está indisponível.'],
  mistakes: ['Ler, decidir no aplicativo e gravar.', 'Ponto flutuante para dinheiro.', 'Editar ou apagar lançamentos.', 'Bloqueios em ordem arbitrária.', 'Chamar o provedor dentro de uma transação aberta.', 'Assumir falha em timeout do provedor.', 'Sem reconciliação.'],
  market: R`**Pagamentos** **é o caso em que corretude, idempotência e concorrência pesam mais que escala;** **mostrar os números da corrida (200 aprovados, saldo 740) e do deadlock (394 de 400)** **é o que sustenta uma resposta de nível sênior.**`,
  summary: R`Um sistema de pagamentos exige um ledger imutável de partidas dobradas (soma zero, valores inteiros), decisões atômicas no banco, idempotência e reconciliação. Medido no PostgreSQL 17 real: 200 saques simultâneos de 10 sobre 1.000, ler-comparar-gravar aprovou 200 e deixou o saldo em 740 (atualizações perdidas), enquanto o UPDATE condicional e o SELECT FOR UPDATE aprovaram 100 e deixaram 0; 400 transferências cruzadas bloqueando em ordem arbitrária deram 394 deadlocks e 6 sucessos em 89,4 s, e com bloqueio em ordem crescente de id, 400 sucessos em 3,9 s, com a soma dos saldos preservada; 300 requisições com 100 chaves de idempotência geraram 100 efeitos e 0 divergências na reconciliação. Provedores externos, webhooks, estornos, antifraude e replicação síncrona não foram executados.`,
  refs: [REF.pgLocking, REF.pgInsert, REF.pgMvcc, REF.stripeIdem, REF.ddia],
  cards: [
    { q: 'Por que o saque ingênuo aprovou 200 saques com saldo final 740?', a: 'Todas as requisições leram um saldo antigo e gravaram "saldo lido − 10": atualizações perdidas; ler, decidir e gravar fora de uma operação atômica é inseguro.' },
    { q: 'Como evitar deadlocks em transferências?', a: 'Bloqueando as contas sempre na mesma ordem (id crescente): 400 sucessos em 3,9 s contra 394 deadlocks em 89,4 s.' },
    { q: 'O que torna a idempotência segura?', a: 'Gravar a chave (ON CONFLICT DO NOTHING) e o efeito na mesma transação: 300 requisições com 100 chaves geraram 100 efeitos.' },
    { q: 'O que fazer num timeout do provedor de pagamento?', a: 'Tratar como estado desconhecido: consultar o provedor ou esperar o webhook e reconciliar; nunca assumir falha ou sucesso.' }
  ]
}
];
