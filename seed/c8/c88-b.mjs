// C8.8 — Fundamentos de System Design. Aulas 4 a 6 (consistência, CAP e PACELC; filas, cache e CDN; trade-offs e decisões).
import { REF } from './c88-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'sdf-04', moduleId: 'm2', order: 4, minutes: 100, tags: ['consistência', 'CAP', 'PACELC', 'linearizabilidade', 'consistência eventual', 'partição de rede', 'latência', 'quórum'],
  title: 'Consistência, CAP e PACELC: o que se escolhe numa partição e o que se paga sem ela',
  objectives: ['Distinguir linearizabilidade, consistência sequencial, causal e eventual com exemplos', 'Explicar o teorema CAP com precisão e suas limitações como rótulo de produtos', 'Aplicar o PACELC: latência x consistência mesmo sem partição, com números', 'Escolher o modelo de consistência por operação em um design'],
  intro: R`**"CAP" virou slogan: "escolha duas de três". A versão útil é mais precisa e mais interessante: quando a rede particiona, você escolhe entre disponibilidade e consistência; e, mesmo sem partição, trocar latência por consistência é o dia a dia.** **Aqui você vê as duas escolhas em modelos: durante uma partição, o sistema CP recusa as 1.000 escritas da minoria e o AP as aceita todas e deixa a maioria lendo dado velho 1.000 vezes; e sem partição, esperar uma réplica em outra região custa 70 ms contra 0,3 ms.**`,
  theory: R`### Modelos de consistência (do mais forte ao mais fraco)
- **Linearizabilidade (consistência forte):** **o sistema se comporta como se houvesse uma única cópia e cada operação ocorresse atomicamente em um instante entre sua chamada e sua resposta; depois que uma escrita termina, toda leitura vê o novo valor.** **Útil para travas, saldos, unicidade, eleição de líder; custa coordenação.**
- **Consistência sequencial:** **todos veem as operações na mesma ordem, que respeita a ordem de cada cliente, mas não necessariamente o tempo real.**
- **Consistência causal:** **operações relacionadas por causa e efeito (uma resposta depois da pergunta) são vistas na ordem; as independentes podem divergir.** **Boa relação custo/benefício.**
- **Garantias de sessão:** ***read-your-writes*** (**vê o que você escreveu**), ***monotonic reads*** (**não volta no tempo**), ***monotonic writes***, ***writes-follow-reads***.
- **Consistência eventual:** **na ausência de novas escritas, todas as réplicas convergem; no meio do caminho, qualquer coisa.** **Barata e escalável; exige consumidores e interfaces que tolerem isso** (**C8.5/04**).
**ACID x CAP:** **o "C" do ACID (invariantes de integridade) é diferente do "C" do CAP (linearizabilidade).** **Isolamento de transações (serializable, snapshot) é outro eixo (C3).**
**Referência:** **o mapa de modelos de consistência do Jepsen e o livro DDIA organizam as garantias e os casos de falha.**

### O teorema CAP, com precisão
**Brewer propôs e Gilbert e Lynch provaram:** **em um sistema distribuído sujeito a partições de rede, não é possível garantir ao mesmo tempo linearizabilidade (*C*) e disponibilidade total (*A*: toda requisição a um nó não falho recebe resposta).** **Partições (*P*) acontecem (cabos, zonas, falhas de software): P não é uma opção; a escolha ocorre QUANDO há partição: C ou A.**
**Modelo (partição entre {A, B} e {C}; 1.000 escritas no lado da minoria e depois 1.000 leituras no lado da maioria):**
| Política na partição | Escritas aceitas no lado minoritário | Escritas recusadas | Leituras desatualizadas no lado da maioria |
|---|---|---|---|
| **CP (quórum de maioria)** | **0** | **1.000** | **0** |
| **AP (aceita em qualquer lado)** | **1.000** | **0** | **1.000** |
**CP:** **o lado sem quórum recusa (indisponível para essas operações) mas ninguém lê dado velho.** **AP:** **todos respondem, e depois é preciso reconciliar as divergências** (**conflitos, *last-write-wins*, CRDTs, merge**). **(É um modelo determinístico simples, não um protocolo real.)**
**Limitações do CAP como rótulo:**
- **Produtos não são "CP" ou "AP" de forma fixa:** **dependem da configuração por operação** (**níveis de consistência, quóruns**). **Martin Kleppmann: *"Please stop calling databases CP or AP"*.**
- **CAP trata só da partição:** **ignora latência, falhas parciais e operação normal** (**PACELC corrige**).
- **"Disponibilidade" no CAP é total (toda requisição a nó vivo responde)** **e difere da disponibilidade de um SLO** (**99,9%**).
- **Em um sistema CP bem desenhado, o lado com maioria continua disponível:** **só a minoria isolada fica indisponível.**

### PACELC: o que se paga SEM partição
**Daniel Abadi: ***se há Partição (P), escolha entre Disponibilidade (A) e Consistência (C); senão (Else), escolha entre Latência (L) e Consistência (C).*** **Mesmo sem partição, para ser consistente é preciso coordenar réplicas, o que custa tempo.**
**Modelo de latência de escrita (RTT assumido: mesma zona 0,5 ms; outra zona 2 ms; outra região 70 ms; escrita local 0,3 ms):**
| Estratégia | Latência de escrita |
|---|---|
| **assíncrona (confirma no líder)** | **≈ 0,3 ms** |
| **síncrona em 1 réplica da mesma zona** | **≈ 0,8 ms** |
| **síncrona em 1 réplica de outra zona** | **≈ 2,3 ms** |
| **quórum de 2 de 3 (zonas diferentes)** | **≈ 2,3 ms** |
| **síncrona em outra região** | **≈ 70,3 ms** |
**Consistência forte entre regiões custa ≈ 230 vezes a latência da escrita local (70,3 x 0,3).** **Os RTT de zona e região são valores de referência assumidos, não medições feitas aqui; o que o experimento mostra é a forma da troca.** **Classificações PACELC comuns:** **PA/EL** (**Dynamo, Cassandra: disponíveis na partição e rápidos sem ela, consistência eventual ajustável**), **PC/EC** (**sistemas de consenso e bancos ACID de nó único/replicados síncronos: consistentes sempre**), **PC/EL** (**PNUTS: consistente na partição, baixa latência sem ela), **PA/EC** (**raro**). **Rótulos são simplificações.**

### Consistência por operação (como escolher)
**Não use uma única garantia para o sistema todo; escolha por operação e por risco:**
| Operação | Consistência típica | Por quê |
|---|---|---|
| **saldo, estoque final, pagamento, unicidade (e-mail, username)** | **forte (linearizável) ou transação com restrições** | **o erro tem custo alto** |
| **feed, contadores de curtidas, recomendações** | **eventual** | **tolera atraso e pequenos desvios** |
| **leitura do que o usuário acabou de escrever** | **read-your-writes** | **evita a percepção de perda** |
| **mensagens de chat** | **causal/ordem por conversa** | **uma resposta não pode preceder a pergunta** |
| **catálogo, perfil público** | **eventual com cache** | **muita leitura, pouca escrita** |
**Padrões:** **ler do líder para dados críticos e de réplicas para o resto; *saga* e compensações em vez de transações distribuídas (C8.1/C8.2); *idempotência* (C8.3); *CRDTs* para dados mesclados; *versões e guardas* (C8.5/04); reconciliação (C8.5/04).** **Transações distribuídas (2PC) dão consistência forte com baixa disponibilidade e latência alta: use-as só dentro de um sistema que já as oferece (um banco).**

### Falhas, relógios e a ordem
**Relógios de máquinas divergem; "último a escrever vence" com relógios físicos perde dados.** **Relógios lógicos (Lamport), vetoriais (detectam concorrência) e híbridos (HLC) dão ordem sem sincronização perfeita; o Spanner usa relógios com incerteza limitada (TrueTime) para ordenar globalmente.** **Consenso (Raft) ordena operações por um log replicado com líder por mandato (*term*).** **Sistemas reais precisam suportar nós lentos, mensagens duplicadas, reordenadas e perdidas.**

### Como testar
**Testes de falha com injeção de partições e atrasos; Jepsen verifica linearizabilidade e outras garantias contra bancos reais; testes de propriedade; *chaos engineering* (C8.3).** **Não confie na documentação do produto sem testes sob falha.** **(Não executado aqui.)**

### Armadilhas
- **Usar "CAP" como slogan ("escolha duas").**
- **Rotular produtos como CP ou AP sem ver a configuração.**
- **Ignorar o custo de latência da consistência forte sem partição.**
- **Aceitar consistência eventual onde o negócio exige invariantes.**
- **Exigir consistência forte para tudo.**
- **Confiar em relógios físicos para ordenar.**
- **Esquecer a UX da consistência eventual** (**C8.5/04**).

### Executado e não executado
**Executado:** **modelos determinísticos de partição (CP x AP) e de latência de escrita (PACELC), com RTT assumidos.** **Não executado:** **partições reais de rede, Raft/Paxos, Jepsen, CRDTs, relógios vetoriais e híbridos, bancos distribuídos.**`,
  concepts: [
    { term: 'Linearizabilidade', def: 'Garantia de que o sistema se comporta como uma única cópia, com operações atômicas respeitando o tempo real.' },
    { term: 'Consistência eventual', def: 'Garantia de que, sem novas escritas, as réplicas acabam convergindo.' },
    { term: 'Teorema CAP', def: 'Numa partição de rede, é impossível garantir ao mesmo tempo linearizabilidade e disponibilidade total.' },
    { term: 'PACELC', def: 'Extensão do CAP: na partição, escolhe-se A ou C; sem partição, escolhe-se latência ou consistência.' },
    { term: 'Consistência causal', def: 'Garantia de que operações com relação de causa e efeito sejam vistas na mesma ordem por todos.' },
    { term: 'Read-your-writes', def: 'Garantia de que quem escreveu vê o próprio resultado nas leituras seguintes.' },
    { term: 'Relógio lógico', def: 'Contador que ordena eventos por causalidade sem depender de sincronização do relógio físico.' },
    { term: 'CRDT', def: 'Tipo de dado replicado que converge automaticamente sem coordenação, por operações comutativas.' }
  ],
  examples: R`**Analogia:** **duas agências de banco que perdem a linha entre si.** **Se continuam atendendo (AP), cada uma pode deixar sacar o mesmo saldo e depois precisam acertar as contas; se uma recusa saques até a linha voltar (CP), ninguém saca duas vezes, mas há clientes sem atendimento.** **E mesmo com a linha em ordem, exigir que cada saque seja confirmado em uma agência de outro país (consistência forte entre regiões) deixa cada operação 230 vezes mais lenta.**

**Exemplo concreto (modelo):** **partição com 1.000 escritas no lado minoritário: CP recusa 1.000 e não gera leitura velha; AP aceita 1.000 e o lado maior lê dado desatualizado 1.000 vezes; sem partição, confirmar em outra região eleva a escrita de ≈ 0,3 ms para ≈ 70,3 ms.**`,
  code: [
    { title: 'Escolher a consistência por operação', lang: 'javascript', code: R`const consistencia = { saldo: 'forte', unicidadeEmail: 'forte', feed: 'eventual', curtidas: 'eventual', mensagem: 'causal', perfilPublico: 'eventual' };
async function ler(operacao, id, { sessao }) {
  switch (consistencia[operacao]) {
    case 'forte': return lider.ler(id);                                   // linearizável: sempre do líder (ou quórum)
    case 'causal': return replica.ler(id, { depoisDe: sessao.ultimaVersao });   // espera a réplica alcançar a versão vista
    default: return replica.ler(id);                                      // eventual
  }
}`, notes: [{ l: 4, t: 'Forte custa latência e disponibilidade.' }, { l: 5, t: 'Causal exige carregar a versão da sessão.' }] },
    { title: 'Latência de escrita e quórum', lang: 'javascript', code: R`const latenciaEscrita = (localMs, rtts, quorum) => localMs + [...rtts].sort((a, b) => a - b)[quorum - 1];   // espera o k-ésimo mais rápido
latenciaEscrita(0.3, [2, 2], 1);   // quórum de 2 de 3 (o líder conta 1): espera 1 RTT = 2,3 ms
latenciaEscrita(0.3, [70], 1);     // síncrona em outra região = 70,3 ms`, notes: [{ l: 2, t: 'Com 3 réplicas, o líder + 1 seguidor formam a maioria.' }] }
  ],
  bestPractices: ['Escolha a consistência por operação e justifique pelo custo do erro.', 'Trate CAP como a escolha durante a partição e PACELC como a escolha do dia a dia.', 'Não classifique produtos como CP ou AP sem ver a configuração.', 'Use read-your-writes e garantias de sessão onde o usuário percebe o atraso.', 'Evite relógios físicos para ordenação; use versões, relógios lógicos ou consenso.', 'Teste o comportamento sob partições e atrasos.', 'Documente as garantias e o que acontece em falha.'],
  mistakes: ['Recitar "escolha duas de três".', 'Rótulos fixos de CP/AP para produtos.', 'Exigir linearizabilidade para tudo.', 'Aceitar consistência eventual onde há invariantes.', 'Last-write-wins com relógios físicos.', 'Ignorar o custo de latência da coordenação.', 'Não testar sob partição.'],
  market: R`**CAP e PACELC** **aparecem em toda entrevista de sistemas distribuídos;** **responder com a escolha na partição, o custo de latência sem partição e a consistência por operação** **é a resposta de nível sênior.**`,
  summary: R`Consistência vai da linearizabilidade (uma só cópia lógica, cara) à eventual (barata, exige tolerância), passando por sequencial, causal e garantias de sessão. O CAP diz que, havendo partição, escolhe-se entre consistência linearizável e disponibilidade total, e não deve ser usado para rotular produtos; o PACELC acrescenta que sem partição se troca latência por consistência. Em modelos, a partição com 1.000 escritas na minoria: CP as recusa todas e não gera leitura velha, AP as aceita e a maioria lê dado desatualizado 1.000 vezes; sem partição, a escrita sobe de ≈ 0,3 ms (assíncrona) para ≈ 2,3 ms (quórum entre zonas) e ≈ 70,3 ms (síncrona entre regiões, com RTT assumidos). Escolha a consistência por operação. Partições reais, Raft e Jepsen não foram executados.`,
  refs: [REF.kleppmannCap, REF.pacelc, REF.jepsen, REF.ddia, REF.raft],
  cards: [
    { q: 'O que o CAP afirma, com precisão?', a: 'Numa partição de rede não se garante ao mesmo tempo linearizabilidade e disponibilidade total: escolhe-se uma das duas durante a partição.' },
    { q: 'O que o PACELC acrescenta?', a: 'Sem partição também se troca latência por consistência (confirmar entre regiões custa ≈ 70 ms contra ≈ 0,3 ms).' },
    { q: 'O que é read-your-writes?', a: 'Garantia de que quem escreveu vê o próprio resultado nas leituras seguintes.' },
    { q: 'Por que não usar a mesma consistência para tudo?', a: 'Saldo e unicidade exigem forte; feed e curtidas toleram eventual; o custo e a disponibilidade mudam.' }
  ]
},
{
  id: 'sdf-05', moduleId: 'm3', order: 5, minutes: 95, tags: ['fila', 'cache', 'CDN', 'write-through', 'write-behind', 'write-around', 'amortecedor', 'arquitetura'],
  title: 'Filas, cache e CDN em arquitetura: onde cada um entra, políticas de escrita e dimensionamento',
  objectives: ['Escolher onde usar fila, cache e CDN no desenho e o problema que cada um resolve', 'Comparar cache-aside, write-through, write-behind e write-around por simulação', 'Dimensionar uma fila como amortecedor de picos (acúmulo e drenagem)', 'Calcular o efeito de uma CDN na carga da origem'],
  intro: R`**Fila, cache e CDN são as três ferramentas que quase todo design de alta escala combina.** **Elas resolvem problemas diferentes: o cache evita trabalho repetido, a fila desacopla ritmos e absorve picos, a CDN leva o conteúdo para perto do usuário.** **Aqui você simula quatro políticas de escrita de cache (write-behind reduz as escritas ao banco para 40 de 2.000, com risco), dimensiona um pico de 30.000 mensagens em uma fila e calcula como uma CDN com 99% de acerto derruba a saída da origem de 16.000 para 160 Mbit/s.**`,
  theory: R`### O que cada peça resolve
| Peça | Problema que resolve | Custo/risco |
|---|---|---|
| **Cache** | **leituras repetidas caras ou lentas** | **dados velhos, invalidação, debandada, cache frio** |
| **Fila / log** | **picos, ritmos diferentes, falhas do consumidor, processamento assíncrono** | **consistência eventual, duplicatas, ordem, operação** |
| **CDN** | **latência geográfica e carga de conteúdo estático/cacheável na origem** | **invalidação, conteúdo personalizado, custo** |
**Detalhes de cada uma estão em cursos anteriores (cache e CDN: C8.6/02; filas e brokers: C8.4 e C8.5);** **aqui você as compõe em arquitetura e dimensiona.**

### Onde cada um entra na requisição
§§§
usuário → CDN (borda) → balanceador → serviço → cache (Redis) → banco
                                         └→ fila → consumidores (e-mail, relatórios, índices)
§§§
- **Leitura de conteúdo público:** **CDN → (miss) origem → cache → banco.**
- **Leitura de dados dinâmicos:** **cache de aplicação (cache-aside) → banco.**
- **Escrita com efeitos secundários:** **grava o essencial de forma síncrona e coloca o restante em uma fila** (**e-mail, notificação, atualização de índices e agregados: C8.2 outbox**).
- **Picos de escrita:** **a fila absorve; o consumidor drena no seu ritmo.**

### Políticas de cache para escritas (simulação)
**10.000 operações (80% leituras, 20% escritas) sobre 1.000 chaves Zipf, LRU de 200 entradas:**
| Política | Hit | Leituras ao banco | Escritas ao banco | Leituras velhas | Escritas só no cache (risco) |
|---|---|---|---|---|---|
| **cache-aside (invalida na escrita)** | **58,6%** | **3.294** | **2.035** | **0** | **0** |
| **write-through (grava no cache e no banco)** | **69,9%** | **2.395** | **2.035** | **0** | **0** |
| **write-behind (grava no cache; banco em lote de 50)** | **69,9%** | **2.395** | **40** | **0** | **até 50** |
| **write-around (grava só no banco)** | **69,8%** | **2.409** | **2.035** | **4.340** | **0** |
**Leituras:**
- **Cache-aside** (**invalidação**): **simples e seguro, mas a primeira leitura após a escrita sempre vai ao banco (hit menor: 58,6%).**
- **Write-through:** **mantém o cache quente após escritas (hit 69,9%) e consistente, com a mesma carga de escrita no banco.**
- **Write-behind (write-back):** **reduz as escritas ao banco de 2.035 para 40 (lotes), ótimo para contadores e telemetria; o RISCO é perder até 50 escritas confirmadas se o cache cair antes do lote, e a ordem e a consistência com o banco ficam complicadas.** **Só para dados que toleram perda ou com cache durável (log).**
- **Write-around:** **evita poluir o cache com dados escritos e raramente lidos; aqui o cache ficou VELHO em 4.340 leituras porque não foi invalidado: precisa invalidação ou TTL curto.**
**(É uma simulação; as proporções dependem do padrão de acesso.)**

### A fila como amortecedor (dimensionamento)
**Cenário:** **pico de 5.000 req/s por 10 s; consumidor de 2.000 req/s; chegada base de 500 req/s.**
- **Acúmulo no pico:** **(5.000 − 2.000) × 10 s = 30.000 mensagens;** **simulado: pico da fila de 30.000 aos 10 s.**
- **Atraso máximo da última mensagem:** **30.000 ÷ 2.000 = 15 s.**
- **Drenagem:** **30.000 ÷ (2.000 − 500) = 20 s depois do pico; simulado: a fila esvazia aos 30 s.**
- **Sem fila (acoplado):** **60% das requisições do pico (3.000 de 5.000 por segundo) seriam recusadas ou expirariam.**
**Regras de dimensionamento:** **a capacidade do consumidor precisa exceder a chegada média (senão a fila cresce sem limite: C8.3/04), o atraso máximo aceitável define o tamanho tolerável da fila (atraso = fila ÷ consumo), e é preciso limitar a fila** (**retenção/tamanho: rejeitar ou descartar além do limite; *load shedding*, C8.3/03**), **alertar pelo *atraso estimado* (C8.5/03) e dimensionar o armazenamento do broker (30.000 × tamanho da mensagem).** **O que NÃO pode esperar (pagamento autorizado, login) não deve ir para uma fila com atraso de 15 s.**
**Fila ou log?** **Log (Kafka) para múltiplos consumidores, replay e altíssima vazão; fila (RabbitMQ/SQS) para tarefas com ack individual, prioridade e atraso; stream leve (Redis) para volumes moderados (C8.4/06).**

### CDN: números
**10.000 req/s de objetos de 200 KB:**
| Taxa de acerto | Origem recebe | Saída da origem |
|---|---|---|
| **0% (sem CDN)** | **10.000 req/s** | **16.000 Mbit/s** |
| **50%** | **5.000 req/s** | **8.000 Mbit/s** |
| **90%** | **1.000 req/s** | **1.600 Mbit/s** |
| **99%** | **100 req/s** | **160 Mbit/s** |
**Uma CDN com 99% de acerto reduz a carga da origem em 100x.** **Taxas de acerto altas exigem:** **chaves de cache estáveis (sem parâmetros aleatórios na URL), cabeçalhos §Cache-Control§ corretos, conteúdo versionado por URL (§app.3f9a.js§ com expiração longa), *tiered caching* (cache regional antes da origem), invalidação por URL ou etiqueta, e evitar cookies em recursos estáticos.** **Conteúdo personalizado:** **não cacheie em cache compartilhado sem variar pela identidade (risco de vazar dados: C7); use *edge computing*, tokens e rotas separadas.** **A CDN também ajuda em segurança** (**DDoS, WAF**) **e disponibilidade (*stale-if-error*).**

### Compondo: um exemplo
**Loja online com picos de campanha:** **CDN para imagens e JS/CSS; cache-aside (Redis) para catálogo e preços, com invalidação por eventos; fila para e-mails, notas fiscais e atualização de estoque no ERP; log (Kafka) de eventos de pedido para vários consumidores (C8.2); pagamentos síncronos com idempotência (C8.3); limites por cliente (C8.6/04).** **Cada peça tem um motivo, uma métrica, um modo de falha e um plano para o dia em que falha** (**cache frio, fila cheia, CDN indisponível: o site cai ou degrada?**).

### Armadilhas
- **Cache em todo lugar sem dono da invalidação.**
- **Write-behind em dados que não podem se perder.**
- **Fila sem limite e sem alerta de atraso.**
- **Consumidor mais lento que a chegada média.**
- **CDN com cookies e parâmetros que destroem o acerto.**
- **Cachear dados personalizados em cache compartilhado.**
- **Usar fila para o que precisa de resposta imediata.**

### Executado e não executado
**Executado:** **simulação das quatro políticas de cache, simulação e cálculo da fila, cálculo da CDN; Redis real e cache-aside em C8.6.** **Não executado:** **CDN real, write-behind persistente, filas em produção, tiered caching.**`,
  concepts: [
    { term: 'Write-through', def: 'Política em que a escrita grava no cache e na fonte ao mesmo tempo.' },
    { term: 'Write-behind (write-back)', def: 'Política em que a escrita grava no cache e a fonte é atualizada depois, em lote.' },
    { term: 'Write-around', def: 'Política em que a escrita vai direto à fonte, sem passar pelo cache.' },
    { term: 'Amortecedor (buffer)', def: 'Componente que absorve diferenças de ritmo entre produtor e consumidor.' },
    { term: 'Acúmulo da fila', def: 'Diferença entre a taxa de chegada e a de consumo, vezes a duração do excesso.' },
    { term: 'Taxa de acerto da CDN', def: 'Fração das requisições atendidas pelo cache da borda sem ir à origem.' },
    { term: 'Tiered caching', def: 'Camadas de cache da CDN (borda e regional) antes da origem.' },
    { term: 'Stale-if-error', def: 'Uso de conteúdo velho do cache quando a origem está com erro.' }
  ],
  examples: R`**Analogia:** **o restaurante.** **O cache é o prato pronto na bancada para os pedidos mais comuns; a fila é a comanda que a cozinha vai atendendo quando chega uma excursão; a CDN são as filiais que servem o cardápio básico perto do cliente sem ir à cozinha central.** **Servir direto do balcão e anotar depois (write-behind) é rápido e arriscado: se o caixa pegar fogo, as anotações se perdem.**

**Exemplo concreto (simulação e cálculo):** **write-behind: 40 escritas ao banco em vez de 2.035, com risco de perder até 50; fila: 30.000 mensagens acumuladas (15 s de atraso máximo) e drenadas em 20 s; CDN com 99% de acerto: origem de 16.000 para 160 Mbit/s.**`,
  code: [
    { title: 'Dimensionar uma fila amortecedora', lang: 'javascript', code: R`function fila(chegada, consumo, duracaoPico, basePosPico) {
  const acumulo = Math.max(0, (chegada - consumo) * duracaoPico);
  const atrasoMaxSeg = acumulo / consumo;
  const drenagemSeg = consumo > basePosPico ? acumulo / (consumo - basePosPico) : Infinity;
  return { acumulo, atrasoMaxSeg, drenagemSeg };
}
fila(5000, 2000, 10, 500);   // { acumulo: 30000, atrasoMaxSeg: 15, drenagemSeg: 20 }`, notes: [{ l: 4, t: 'Se a chegada média superar o consumo, a fila nunca esvazia.' }] },
    { title: 'Carga na origem com CDN', lang: 'javascript', code: R`const origem = (reqPorSeg, acerto, bytes) => ({ reqPorSeg: reqPorSeg * (1 - acerto), mbitPorSeg: reqPorSeg * (1 - acerto) * bytes * 8 / 1e6 });
origem(10000, 0.99, 200 * 1024 / 1.024);   // ≈ 100 req/s, ≈ 160 Mbit/s com objetos de 200 KB (200.000 bytes)`, notes: [{ l: 1, t: 'Cada ponto percentual de acerto reduz a carga da origem.' }] }
  ],
  bestPractices: ['Dê a cada peça (cache, fila, CDN) um motivo, uma métrica e um plano de falha.', 'Escolha a política de escrita do cache pelo custo de perder ou de ler dado velho.', 'Dimensione a fila por acúmulo, atraso máximo e drenagem, e limite o tamanho.', 'Mantenha o consumo médio acima da chegada média e alerte pelo atraso.', 'Versione os arquivos estáticos e use cabeçalhos corretos para maximizar o acerto da CDN.', 'Nunca cacheie dados personalizados em cache compartilhado sem variar pela identidade.', 'Teste o cache frio, a fila cheia e a CDN indisponível.'],
  mistakes: ['Cache sem estratégia de invalidação.', 'Write-behind para dados críticos.', 'Fila sem limite.', 'Consumidor subdimensionado.', 'CDN com parâmetros e cookies que impedem o cache.', 'Vazamento de dados por cache compartilhado.', 'Usar fila onde a resposta é imediata.'],
  market: R`**Compor cache, fila e CDN com números** **é o núcleo de qualquer design de alta escala em entrevista e na prática.**`,
  summary: R`Cache evita trabalho repetido, fila desacopla ritmos e absorve picos, CDN leva conteúdo à borda. Em simulação (10.000 operações, 20% escritas, LRU de 200): cache-aside teve hit de 58,6% e 2.035 escritas ao banco; write-through 69,9%; write-behind reduziu as escritas ao banco a 40 com risco de perder até 50; write-around deixou 4.340 leituras velhas sem invalidação. Uma fila para um pico de 5.000 req/s por 10 s sobre um consumidor de 2.000 req/s acumula 30.000 mensagens (atraso máximo de 15 s) e drena em 20 s com 500 req/s de base; sem fila, 60% do pico seria recusado. Uma CDN com 99% de acerto reduz a origem de 16.000 para 160 Mbit/s. CDN real e write-behind persistente não foram executados.`,
  refs: [REF.awsCaching, REF.mdnCache, REF.rfc9111, REF.msCompeting, REF.ddia],
  cards: [
    { q: 'O que o write-behind reduz e qual o risco?', a: 'Reduz as escritas ao banco (40 em vez de 2.035 na simulação); o risco é perder as escritas só no cache se ele cair antes do lote.' },
    { q: 'Como se dimensiona o acúmulo de uma fila?', a: '(chegada − consumo) × duração do pico; o atraso máximo é acúmulo ÷ consumo e a drenagem, acúmulo ÷ (consumo − chegada base).' },
    { q: 'O que mais afeta a taxa de acerto de uma CDN?', a: 'Chaves de cache estáveis, cabeçalhos Cache-Control corretos, URLs versionadas e ausência de cookies e parâmetros aleatórios.' },
    { q: 'O que pode dar errado com write-around?', a: 'O cache fica velho se não houver invalidação ou TTL curto (4.340 leituras velhas na simulação).' }
  ]
},
{
  id: 'sdf-06', moduleId: 'm3', order: 6, minutes: 90, tags: ['trade-offs', 'ADR', 'decisões de arquitetura', 'documentação', 'matriz de decisão', 'RFC', 'custo', 'design doc'],
  title: 'Trade-offs e documentação de decisões: ADRs, matrizes ponderadas, design docs e a entrevista de design',
  objectives: ['Tornar explícitos os trade-offs de uma decisão e quantificá-los', 'Escrever um ADR completo e um design doc enxuto', 'Usar uma matriz de decisão ponderada e entender seus limites', 'Conduzir e apresentar um design com números, premissas, riscos e alternativas'],
  intro: R`**Toda decisão de arquitetura é uma troca: ganha-se algo e abre-se mão de outra coisa.** **O trabalho do arquiteto é torná-la explícita, quantificá-la quando possível e registrá-la de forma que outra pessoa entenda, daqui a dois anos, por que foi assim.** **Aqui você fecha o curso com o método: premissas, números, alternativas, critérios, decisão, consequências e o que mudaria a decisão, e usa os números dos laboratórios anteriores como evidência.**`,
  theory: R`### Toda decisão é uma troca
**Eixos que se repetem:** **latência x consistência (aula 4), disponibilidade x consistência (CAP), custo x durabilidade (replicação síncrona), simplicidade x escala, tempo de entrega x qualidade, flexibilidade x desempenho, acoplamento x autonomia (C8.1), controle x esforço operacional** (**gerenciado x auto-hospedado**), **leitura x escrita (cache, índices, desnormalização).**
**Como explicitar:** **"Escolhemos X porque Y, aceitando Z"** **e quantificar quando der** (**"+2 ms de latência, −99% de carga na origem, +1 serviço para operar"**). **Sem o "aceitando Z" não há decisão, só preferência.** **Mostre também o que a decisão NÃO resolve.**

### ADR: registro de decisão de arquitetura
**Um ADR (Michael Nygard) é um documento curto, versionado junto ao código, sobre UMA decisão.** **Estrutura:**
- **Título e número** (**ADR-012: usar Kafka para eventos de pedido**).
- **Status:** **proposto, aceito, substituído por ADR-xx, rejeitado.**
- **Contexto:** **a situação, as forças em jogo, as premissas e as restrições** (**requisitos, números estimados**).
- **Decisão:** **o que será feito, em voz ativa.**
- **Alternativas consideradas:** **cada uma com prós, contras e por que não foi escolhida.**
- **Consequências:** **positivas, negativas e riscos; o que fica mais fácil e o que fica mais difícil; custos; **o que revisitar e quando** (**gatilhos de revisão**).
- **Evidências e referências:** **medições, testes, prova de conceito, documentos.**
**Boas práticas:** **uma decisão por ADR; escreva quando a decisão é cara de reverter ou afeta várias equipes; não reescreva o histórico (substitua com um novo ADR); curto e específico; revisado por quem será afetado.**

### Matriz de decisão ponderada
**Critérios com pesos, notas por alternativa, soma ponderada:**
| Critério (peso) | Kafka | RabbitMQ | Redis Streams |
|---|---|---|---|
| **replay e retenção (3)** | **5** | **1** | **3** |
| **roteamento flexível (2)** | **2** | **5** | **1** |
| **simplicidade operacional (2)** | **2** | **3** | **5** |
| **vazão (2)** | **5** | **3** | **4** |
| **Total (peso × nota)** | **15+4+4+10 = 33** | **3+10+6+6 = 25** | **9+2+10+8 = 29** |
**(Notas ilustrativas para um caso com replay e alto volume; mudando os pesos, muda o vencedor.)** **Limites da matriz:** **pesos e notas são subjetivos; a soma esconde critérios eliminatórios** (**um requisito indispensável que uma alternativa não atende**); **use para estruturar a discussão e testar a sensibilidade** (**o que acontece se o peso do replay cair de 3 para 1?**), **não como oráculo.** **Registre os pesos e o porquê.** **Medições** (**C8.4: ≈ 64 mil, ≈ 55 mil e ≈ 20 mil msg/s num nó, com clientes e configurações diferentes**) **entram como evidência com seus limites, nunca como ranking absoluto.**

### Documento de design (design doc / RFC)
**Para mudanças maiores: contexto e objetivos, não objetivos, requisitos e estimativas, design de alto nível (diagrama), API e modelo de dados, alternativas, trade-offs, segurança e privacidade, observabilidade, plano de testes e de implantação, riscos e mitigações, questões em aberto, cronograma.** **Revisão por pares antes de implementar.** **Mantenha-o curto; diagramas simples** (**C4: contexto, contêineres**).

### Custos
**Inclua custo de infraestrutura** (**instâncias, armazenamento, saída de rede, serviços gerenciados**), **de operação** (**pessoas, plantão**) **e de oportunidade.** **Uma estimativa tosca já ajuda:** **ex.: 3 TB em 5 anos × preço de armazenamento; 16 Mbit/s de saída; N instâncias × horas.** **O custo de uma peça complexa (um cluster Kafka) pode superar o benefício em escala pequena: "a solução mais simples que atende aos requisitos com folga".**

### A entrevista de System Design (e a vida real)
**Estrutura que funciona nos dois contextos (30 a 45 minutos):**
1. **Esclarecer o problema** (**5 min**: **requisitos, escopo, escala, premissas**).
2. **Estimar** (**5 min**: **QPS, dados, banda**).
3. **API e modelo de dados** (**5 min**).
4. **Design de alto nível** (**10 min**: **diagrama, fluxos de leitura e escrita**).
5. **Aprofundar 1 ou 2 pontos** (**10 a 15 min**: **gargalo, consistência, falhas**).
6. **Trade-offs, evolução e o que faltou** (**5 min**).
**Comportamentos valorizados:** **perguntar, registrar premissas, começar simples e evoluir pelos números, nomear os trade-offs, falar sobre falhas e operação, aceitar correções, medir (ou dizer como mediria).** **Evite:** **decorar arquiteturas, jargão sem justificativa, começar por tecnologias, ignorar requisitos, 20 componentes para 40 req/s.**

### Evidência: medir e declarar
**Em todo este curso e na C8, cada afirmação numérica vem de uma medição com condições declaradas (ou é um cálculo com premissas explícitas), o que não foi executado fica registrado e os erros de método são corrigidos às claras.** **Faça o mesmo nos seus documentos:** **"medido em X, com Y, em Z; não testado em W".**

### Armadilhas
- **Decisões sem registro** (**a equipe esquece o porquê**).
- **ADR que só justifica a escolha e esconde as alternativas e os custos.**
- **Matriz de decisão manipulada para chegar ao resultado desejado.**
- **Design doc de 40 páginas que ninguém lê.**
- **Otimizar para um requisito imaginado.**
- **Ignorar custo e operação.**
- **Não revisar decisões quando o contexto muda.**

### Executado e não executado
**Executado:** **o método usa números medidos nos laboratórios do curso (C8.4, C8.6, C8.8).** **Não executado:** **revisão de ADRs de uma equipe real, ferramentas (adr-tools, Log4brains), diagramas C4 automatizados.**`,
  concepts: [
    { term: 'Trade-off', def: 'Troca em que se ganha uma propriedade ao custo de outra.' },
    { term: 'ADR', def: 'Registro de uma decisão de arquitetura com contexto, alternativas e consequências.' },
    { term: 'Design doc / RFC', def: 'Documento de design submetido à revisão antes da implementação.' },
    { term: 'Matriz de decisão ponderada', def: 'Tabela que pontua alternativas por critérios com pesos para estruturar uma escolha.' },
    { term: 'Critério eliminatório', def: 'Requisito indispensável que descarta uma alternativa que não o atenda, independentemente da nota.' },
    { term: 'Gatilho de revisão', def: 'Condição mensurável que indica que uma decisão deve ser revista.' },
    { term: 'Não objetivo', def: 'Item explicitamente fora do escopo de um design.' },
    { term: 'Modelo C4', def: 'Conjunto de diagramas de arquitetura em níveis (contexto, contêineres, componentes, código).' }
  ],
  examples: R`**Analogia:** **o diário de bordo do navio.** **Cada vez que o capitão muda o rumo, anota por quê, que alternativas havia e o que esperava encontrar; quando o vento muda, a tripulação lê o diário e sabe se é hora de mudar de novo.** **Sem o diário, só resta "sempre foi assim".**

**Exemplo concreto:** **um ADR "usar Kafka para eventos de pedido" registra: contexto (30 mil eventos/s de pico, vários consumidores, replay), decisão, alternativas (RabbitMQ, Redis Streams com seus números), consequências (operar um cluster; ordem só por partição; consumidores idempotentes) e o gatilho de revisão (se o volume cair abaixo de 2 mil eventos/s por 6 meses).**`,
  code: [
    { title: 'Modelo de ADR (Markdown)', lang: 'markdown', code: R`# ADR-012: Usar Kafka para eventos de pedido
- Status: aceito (2026-11-30)
## Contexto
Pico estimado de 30.000 eventos/s, 4 consumidores independentes, necessidade de replay para reconstruir projeções. Time de 6 pessoas, já opera PostgreSQL e Redis.
## Decisão
Publicar os eventos de pedido em Kafka (chave = id do pedido), com outbox no produtor e consumidores idempotentes.
## Alternativas
RabbitMQ (roteamento rico, sem replay); Redis Streams (simples, volume limitado pela memória e durabilidade padrão fraca).
## Consequências
+ Replay, ordem por pedido, vazão alta. − Cluster para operar; ordem só por partição; reprocessamento duplica efeitos.
## Revisão
Rever se o volume ficar abaixo de 2.000 eventos/s por 6 meses ou se o time não conseguir operar o cluster.`, notes: [{ l: 8, t: 'Cada alternativa com seus motivos.' }, { l: 12, t: 'O gatilho de revisão torna a decisão revisitável.' }] },
    { title: 'Matriz de decisão ponderada e sensibilidade', lang: 'javascript', code: R`function pontuar(criterios, notas) { return Object.fromEntries(Object.entries(notas).map(([alt, n]) => [alt, criterios.reduce((s, c) => s + c.peso * n[c.nome], 0)])); }
const criterios = [{ nome: 'replay', peso: 3 }, { nome: 'roteamento', peso: 2 }, { nome: 'simplicidade', peso: 2 }, { nome: 'vazao', peso: 2 }];
const notas = { kafka: { replay: 5, roteamento: 2, simplicidade: 2, vazao: 5 }, rabbit: { replay: 1, roteamento: 5, simplicidade: 3, vazao: 3 } };
pontuar(criterios, notas);    // { kafka: 33, rabbit: 25 }
pontuar(criterios.map((c) => (c.nome === 'replay' ? { ...c, peso: 0 } : c)), notas);   // sensibilidade: sem o replay, kafka 18, rabbit 22`, notes: [{ l: 5, t: 'Sensibilidade: o vencedor depende do peso do replay.' }] }
  ],
  bestPractices: ['Torne cada trade-off explícito e quantifique quando possível.', 'Escreva ADRs curtos para decisões caras de reverter, com alternativas e gatilhos de revisão.', 'Use matrizes ponderadas para estruturar a discussão, com análise de sensibilidade e critérios eliminatórios.', 'Mantenha o design doc enxuto e revisado por pares.', 'Inclua custo e operação nas decisões.', 'Comece simples e evolua pelos números.', 'Declare o que foi medido, o que foi calculado e o que não foi testado.'],
  mistakes: ['Decisões sem registro.', 'ADR que esconde alternativas e custos.', 'Matriz ponderada usada como oráculo.', 'Design docs gigantes.', 'Ignorar custo e operação.', 'Nunca revisar decisões.', 'Começar por tecnologias em vez de requisitos.'],
  market: R`**Documentar decisões e explicitar trade-offs** **é o que distingue arquitetos de implementadores;** **ADRs e design docs aparecem em processos de equipes maduras, e a entrevista de System Design avalia exatamente isso.**`,
  summary: R`Toda decisão de arquitetura é uma troca (latência x consistência, custo x durabilidade, simplicidade x escala) que deve ser explícita e quantificada. Um ADR registra contexto, decisão, alternativas, consequências e gatilhos de revisão; uma matriz de decisão ponderada estrutura a discussão, mas é subjetiva e exige análise de sensibilidade e critérios eliminatórios; o design doc detalha mudanças maiores e é revisado por pares. A entrevista de System Design segue o mesmo método: esclarecer, estimar, API e dados, alto nível, aprofundar, trade-offs. As evidências devem declarar o que foi medido, o que foi calculado e o que não foi testado. Ferramentas de ADR e revisão de equipes reais não foram executadas.`,
  refs: [REF.adr, REF.nygardAdr, REF.ddia, REF.awsWaf, REF.sreSlo],
  cards: [
    { q: 'O que um ADR registra?', a: 'O contexto, a decisão, as alternativas, as consequências (positivas e negativas) e os gatilhos de revisão de UMA decisão.' },
    { q: 'Qual o limite da matriz de decisão ponderada?', a: 'Pesos e notas são subjetivos e a soma esconde critérios eliminatórios; use para estruturar e testar a sensibilidade.' },
    { q: 'Por que registrar o gatilho de revisão?', a: 'Torna a decisão revisitável quando o contexto mudar (volume, equipe, custo).' },
    { q: 'Como estruturar um design em entrevista?', a: 'Esclarecer requisitos, estimar, API e dados, desenho de alto nível, aprofundar gargalos e falhas, discutir trade-offs e evolução.' }
  ]
}
];
