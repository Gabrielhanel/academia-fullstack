// C8.5 — Resiliência em mensageria. Aulas 3 e 4 (circuit breaker no consumidor e consistência eventual). Kafka (Confluent 7.7.7, KRaft) real em Docker, um nó, loopback, Node 26.13.1.
const R = String.raw;
import { REF } from './c85-a.mjs';

export const lessonsB = [
{
  id: 'mre-03', moduleId: 'm2', order: 3, minutes: 90, tags: ['circuit breaker', 'pausar consumo', 'backpressure', 'dependência fora', 'Kafka', 'DLT', 'lag'],
  title: 'Circuit breaker no consumidor: quando a dependência cai, pare de consumir',
  objectives: ['Explicar os estados do circuit breaker (fechado, aberto, meio-aberto) e seus parâmetros', 'Combinar breaker e pausa do consumo para não gastar tentativas nem encher a DLQ durante uma queda', 'Medir a diferença entre "retentativas e DLT" e "breaker e pausa" numa dependência indisponível por 3 s', 'Entender o papel do lag como amortecedor e os seus limites (retenção, SLA)'],
  intro: R`Na aula 1 a DLQ recebeu mensagens que nunca dariam certo. Mas o que acontece com mensagens perfeitamente boas quando a dependência que elas chamam cai por alguns segundos? Com retentativas curtas e DLQ, elas esgotam as tentativas e vão para a DLQ sem culpa. Aqui você mede isso no Kafka real e vê o circuit breaker, junto com a pausa do consumo, evitar o desperdício.`,
  theory: R`### O circuit breaker, de novo
O circuit breaker (C8.3) tem três estados:
- **Fechado:** as chamadas passam; falhas são contadas.
- **Aberto:** depois de N falhas seguidas (ou de uma taxa de erro acima do limiar), as chamadas são **recusadas sem sequer tentar**, por um tempo de abertura.
- **Meio-aberto:** passado o tempo, o breaker deixa passar uma ou poucas chamadas de **sonda**; se derem certo, fecha; se falharem, reabre.
Em um serviço de requisição e resposta, o breaker devolve um erro rápido ao cliente (ou um *fallback*). **Em um consumidor de mensagens a pergunta é outra: o que fazer com a mensagem que não pôde ser processada porque o breaker está aberto?**

### Três respostas possíveis
1. **Falhar a mensagem** (nack, DLQ): errado para uma queda curta; encheria a DLQ de mensagens boas.
2. **Dormir dentro do consumidor** até o breaker fechar: segura a partição ou o prefetch, mas sem liberar o consumidor para outras tarefas, e arrisca estourar o tempo de sessão do grupo.
3. **Pausar o consumo:** enquanto o breaker estiver aberto, o consumidor **para de buscar mensagens**, que ficam esperando no broker (o lag cresce, como num amortecedor); ao passar o tempo de abertura, retoma e a primeira mensagem faz de sonda. É o *backpressure* usado como resposta de resiliência.
No Kafka, o cliente oferece §consumer.pause([{ topic }])§ e §resume§; o consumidor continua participando do grupo (com heartbeats) sem buscar registros. No RabbitMQ, o equivalente é parar o consumo (§cancel§) ou reduzir o prefetch a 0 em novo canal; o broker retém as mensagens na fila.

### Medido: dependência HTTP indisponível por 3 s (Kafka real)
3.000 mensagens boas numa partição; a dependência (servidor local) responde 503 entre 0,5 s e 3,5 s depois do início do consumo, e o resto do tempo em ≈ 1 ms:
| | A) 3 tentativas imediatas e DLT | B) breaker (5 falhas, abertura 500 ms) e pausa do consumo |
|---|---|---|
| Concluídas | 3.000 de 3.000 em 4.332 ms | 3.000 de 3.000 em 4.126 ms |
| Chamadas à dependência no total | **3.140** | **3.006** |
| Chamadas durante a queda de 3 s | **209** | **6** |
| Aplicadas com sucesso | **2.931** | **3.000** |
| Enviadas ao DLT | **69** | **0** |
| Pausas do consumo | 0 | 6 |
| Lag máximo observado | 3.001 | 3.001 |
Em A, 69 mensagens **boas** foram para o DLT porque esgotaram as 3 tentativas durante a queda; é trabalho a redriver e, se ninguém olhar, perda de negócio. Em B, a dependência recebeu 6 chamadas (as sondas) durante a queda em vez de 209, **nenhuma mensagem foi perdida** e o tempo total foi equivalente. O lag foi o mesmo porque a partição já nasceu cheia; o ganho está nas chamadas inúteis e na DLT vazia.

### Parâmetros e armadilhas
- **Limiar de abertura:** poucas falhas demais e o breaker oscila com ruído; muitas demais e demora a proteger. Prefira taxa de erro numa janela com volume mínimo.
- **Tempo de abertura:** curto = sondas frequentes numa dependência ainda doente; longo = recuperação demorada. Com **backoff** crescente (e jitter) para reabertura.
- **Granularidade:** um breaker **por dependência** (e por destino), não um global, ou uma queda isola tudo.
- **Quais erros contam:** timeouts e 5xx contam; um 400 por mensagem inválida **não** é falha da dependência e deve ir à DLQ (aula 1), nunca abrir o breaker.
- **Pausa e o grupo do Kafka:** manter os heartbeats e chamar §poll§ (no cliente Java; no kafkajs, o laço interno cuida) em intervalo menor que §max.poll.interval.ms§; uma pausa longa demais, sem fazer isso, expulsa o consumidor do grupo e provoca rebalanceamento.
- **Vários consumidores:** cada instância tem seu breaker; num cenário grande, todas sondam ao mesmo tempo, então some jitter ao tempo de abertura.

### O lag é um amortecedor, não um cofre
Pausar o consumo transfere o problema para o broker: o lag cresce e as mensagens ficam esperando. Isso é saudável **dentro de limites**: a retenção do tópico (se o lag passar da retenção, as mensagens são apagadas antes de lidas), o SLA de latência ponta a ponta e o espaço em disco. Por isso: alarme de lag, retenção maior que a pior queda esperada mais o tempo de recuperação, e um plano para a recuperação, porque após a queda o consumidor volta com um **pico** (muito lag, processando o mais rápido possível): limite a taxa de retomada para não derrubar a dependência de novo (*rampa*).

### Resiliência é um conjunto
Os mecanismos se complementam: classificação de erros e DLQ (aula 1) para as mensagens que não terão sucesso; retentativas com atraso e jitter (aula 2) para falhas curtas; breaker e pausa (esta aula) para falhas de dependência; idempotência para tudo que se repete; e métricas (lag, taxa de erro, profundidade da DLQ, estado do breaker) para saber o que está acontecendo.

### Executado e não executado
Executado: dependência HTTP local com queda programada, consumidor kafkajs real com e sem breaker (classe de breaker do laboratório de resiliência da C8.3). Não executado: breakers de bibliotecas (Resilience4j, Polly, opossum), pausa no cliente Java, rebalanceamento por estouro de §max.poll.interval.ms§, rampa de retomada, vários consumidores e breakers. A queda foi simulada por um servidor local, não uma falha real de rede ou de nó.`,
  concepts: [
    { term: 'Circuit breaker', def: 'Mecanismo que recusa chamadas a uma dependência após falhas repetidas e a testa por sondas até a recuperação.' },
    { term: 'Meio-aberto', def: 'Estado do breaker em que algumas chamadas de sonda decidem entre fechar e reabrir.' },
    { term: 'Pausa do consumo', def: 'Parar de buscar mensagens do broker, mantendo a participação no grupo, enquanto a dependência está fora.' },
    { term: 'Backpressure', def: 'Propagação da pressão de volta à origem, fazendo o trabalho esperar em vez de ser descartado.' },
    { term: 'Lag', def: 'Diferença entre a última mensagem do tópico e a confirmada pelo grupo.' },
    { term: 'Sonda', def: 'Chamada de teste feita pelo breaker meio-aberto para verificar se a dependência voltou.' }
  ],
  examples: R`**Analogia:** o disjuntor da casa e a fila do guichê. Se o sistema de pagamento do guichê cair, o atendente não fica tentando e rasgando as fichas dos clientes: ele avisa que vai parar o atendimento, a fila cresce em silêncio e, a cada poucos minutos, ele testa o sistema com uma ficha; quando funciona, volta a atender.

**Exemplo concreto (medido):** com a dependência fora por 3 s, 3 tentativas imediatas fizeram 209 chamadas durante a queda e mandaram 69 mensagens boas ao DLT; com breaker e pausa foram 6 chamadas, 0 no DLT e as 3.000 aplicadas.`,
  code: [
    { title: 'Esboço: breaker e pausa do consumo no kafkajs', lang: 'javascript', code: R`const breaker = new CircuitBreaker({ limiteFalhas: 5, aberturaMs: 500 });
await consumidor.run({ autoCommit: false, eachMessage: async ({ topic, partition, message }) => {
  while (true) {
    if (!breaker.permite()) {                                   // aberto
      consumidor.pause([{ topic }]);
      setTimeout(() => consumidor.resume([{ topic }]), breaker.restanteMs());
      throw new Error('breaker aberto');                          // a mensagem será relida do offset
    }
    try { await chamarDependencia(message); breaker.sucesso(); break; }
    catch (e) { if (e.permanente) return enviarDlt(message, e); breaker.falha(); }
  }
} });`, notes: [{ l: 5, t: 'Pausar o tópico e agendar a retomada.' }, { l: 6, t: 'Lançar para NÃO avançar o offset: a mensagem é lida de novo.' }, { l: 9, t: 'Erro permanente vai à DLT e não conta para o breaker.' }] },
    { title: 'Modelo mínimo do breaker', lang: 'javascript', code: R`class CircuitBreaker {
  constructor({ limiteFalhas, aberturaMs }) { Object.assign(this, { limiteFalhas, aberturaMs, falhas: 0, abertoAte: 0 }); }
  permite(agora = Date.now()) { return agora >= this.abertoAte; }          // meio-aberto: passa uma sonda
  sucesso() { this.falhas = 0; }
  falha(agora = Date.now()) { if (++this.falhas >= this.limiteFalhas) { this.abertoAte = agora + this.aberturaMs; this.falhas = this.limiteFalhas - 1; } }
}`, notes: [{ l: 3, t: 'Passado o tempo, a próxima chamada é a sonda.' }, { l: 5, t: 'Uma única falha na sonda reabre o breaker.' }] }
  ],
  bestPractices: ['Um breaker por dependência e destino.', 'Só falhas da dependência (timeout, 5xx) contam; erros de mensagem vão à DLQ.', 'Em queda de dependência, pause o consumo em vez de gastar tentativas e encher a DLQ.', 'Mantenha o consumidor vivo no grupo durante a pausa (heartbeats, poll dentro do limite).', 'Retenção do tópico maior que a pior queda mais a recuperação; alarme de lag.', 'Retome com rampa e jitter, não de uma vez.', 'Exponha o estado do breaker, o lag e a profundidade da DLQ como métricas.'],
  mistakes: ['Esgotar as tentativas durante a queda e mandar mensagens boas à DLQ.', 'Contar mensagens inválidas como falha da dependência e abrir o breaker.', 'Um breaker global para todas as dependências.', 'Pausar tanto que o consumidor é expulso do grupo.', 'Deixar o lag passar da retenção do tópico.', 'Retomar sem limite e derrubar de novo a dependência recém-recuperada.'],
  market: R`Perguntar "o que acontece com as mensagens quando a API do parceiro cai por uma hora?" é comum em entrevistas de arquitetura. A resposta forte combina breaker, pausa, lag como amortecedor com retenção dimensionada, rampa de retomada e métricas, como nesta aula.`,
  summary: R`Num consumidor, o circuit breaker deve vir acompanhado de uma decisão sobre a mensagem: falhá-la enche a DLQ de mensagens boas; pausar o consumo deixa o trabalho esperando no broker. Medido no Kafka real com a dependência fora por 3 s: 3 tentativas e DLT geraram 209 chamadas durante a queda, 69 mensagens boas no DLT e 2.931 aplicações; breaker com pausa gerou 6 chamadas, 0 no DLT e 3.000 aplicações, em tempo equivalente. O lag funciona como amortecedor dentro dos limites de retenção e SLA, e a retomada precisa de rampa.`,
  refs: [REF.msBreaker, REF.fowlerBreaker, REF.kafkajs, REF.kafkaConsumer, REF.awsBackoff],
  cards: [
    { q: 'Por que não mandar à DLQ as mensagens que falham com o breaker aberto?', a: 'Elas são boas; a falha é da dependência. Medido: 69 mensagens boas foram ao DLT na estratégia sem breaker.' },
    { q: 'O que faz a pausa do consumo?', a: 'Para de buscar mensagens, mantendo o consumidor no grupo; o trabalho espera no broker e o lag cresce como amortecedor.' },
    { q: 'Que erros devem abrir o breaker?', a: 'Os da dependência (timeouts, 5xx); mensagens inválidas vão à DLQ e não contam.' },
    { q: 'Quais os limites do lag como amortecedor?', a: 'A retenção do tópico, o SLA de latência e o disco; além deles, mensagens são apagadas antes de lidas.' }
  ]
},
{
  id: 'mre-04', moduleId: 'm2', order: 4, minutes: 95, tags: ['consistência eventual', 'ordem', 'guarda de versão', 'idempotência', 'partição', 'reordenação', 'duplicatas'],
  title: 'Consistência eventual: reordenação e duplicatas sem corromper o estado',
  objectives: ['Explicar consistência eventual e por que reordenação e duplicatas são normais em mensageria', 'Medir como eventos da mesma entidade em partições diferentes corrompem o estado final de um consumidor ingênuo', 'Aplicar guarda de versão e chave por entidade, sozinhas e combinadas', 'Projetar consumidores que convergem para o estado correto e saber o que a eventualidade exige da interface'],
  intro: R`Num sistema com filas, o estado de um serviço reflete os eventos que ele já processou, não os que já aconteceram. Entre os dois há um intervalo, e dentro dele eventos chegam repetidos ou fora de ordem. Aqui você mede, num Kafka real, 5.000 mensagens publicadas duas vezes e consumidas em paralelo, e compara quatro estratégias de consumidor pelo estado final.`,
  theory: R`### O que é consistência eventual
Em um sistema de consistência eventual, se não houver novas atualizações, todas as réplicas e visões **convergem** para o mesmo valor. Entre as atualizações e a convergência há janelas de inconsistência: o serviço de pedidos já registrou o pagamento, mas o de entregas ainda não sabe. Werner Vogels descreveu o modelo para sistemas distribuídos que escolhem disponibilidade e tolerância a partições. Em mensageria, a eventualidade vem de três fontes: **atraso** (mensagem na fila), **duplicatas** (entrega pelo menos uma vez, aula 2 e C8.4) e **reordenação** (partições e retentativas).

### A reordenação por partições
No Kafka a ordem é garantida **por partição**. Se os eventos de uma mesma entidade caem em partições diferentes (mensagens sem chave são distribuídas), consumidores em paralelo as processam em ordens independentes. O consumidor ingênuo, que aplica "o último que chegar", pode sobrescrever a versão 5 com a versão 3: uma **regressão de versão** silenciosa.

### Medido: quatro estratégias (Kafka real, tópico de 3 partições, 3 consumidores)
500 entidades × 5 versões, cada evento publicado **duas vezes** (5.000 mensagens), atraso aleatório de 0 a 3 ms por mensagem em cada consumidor. Estado final correto = versão 5 em todas as entidades:
| Estratégia | Aplicadas | Descartadas pela guarda | Regressões de versão | Estados finais ERRADOS |
|---|---|---|---|---|
| **A) sem chave, aplicar o que chegar** | 5.000 | 0 | **1.142** | **161 de 500** |
| **B) sem chave + guarda de versão** | 1.909 | 3.091 | 0 | **0 de 500** |
| **C) chave = entidade, aplicar o que chegar** | 5.000 | 0 | 0 | **0 de 500** |
| **D) chave = entidade + guarda de versão** | 2.491 | 2.509 | 0 | **0 de 500** |
Leituras:
- **A** corrompeu 32% das entidades (161 de 500). A causa foi a reordenação entre partições e as duplicatas: 1.142 vezes uma versão antiga sobrescreveu uma mais nova.
- **B** funciona sem depender de ordem: a **guarda de versão** (só aplica se a versão for maior que a atual) torna o consumidor imune à reordenação **e** às duplicatas. Descartou 3.091 mensagens.
- **C** terminou correta: a ordem dentro da partição impede a regressão, e as duplicatas reaplicam o mesmo valor (5.000 aplicações, sem regressão). Isso só é inofensivo porque os eventos do laboratório são de **estado completo**; se fossem efeitos acumulativos (somar saldo), a duplicata corromperia o estado mesmo em ordem. Chave dá ordem; não dá idempotência.
- **D** combina as duas proteções: a ordem por chave reduz a quantidade de eventos descartados de 3.091 para 2.509 e a guarda garante correção mesmo se a ordem falhar (rebalanceamento, retentativas, mudança no número de partições).
Resultado inesperado desta bateria: o laboratório emitiu um aviso do Node (TimeoutNegativeWarning) em um dos temporizadores internos e continuou; as quatro contagens fecharam em 5.000 de 5.000 processadas, sem impacto nos números reportados.

### A guarda de versão não é de graça
Exige uma **versão monotônica por entidade** produzida na origem (um contador por agregado, não um relógio de parede; relógios de máquinas diferentes discordam). Exige armazenar a versão atual junto do estado, e que a comparação e a gravação sejam **atômicas** (§UPDATE ... WHERE versao < ?§, ou compare-and-set). Eventos com **versão faltante** (chegou a 5 sem a 4) são um problema separado: se o estado depende de todos os eventos, não basta descartar o antigo; é preciso guardar o adiantado até a lacuna fechar, ou usar eventos de estado completo ("o pedido agora é este") em vez de deltas.

### Eventos de estado x eventos de delta
- **Estado completo** ("pedido 7 v5: pago, total 100"): a guarda por versão basta. Mais tolerante.
- **Delta** ("somar 10"): qualquer duplicata ou perda corrompe; exige idempotência por id de evento (tabela de eventos processados, C8.2) além da ordem.

### Consistência eventual na interface e no negócio
A eventualidade chega ao usuário: a tela "pedido criado" pode ainda não mostrar o pagamento. Técnicas: **ler as próprias escritas** (a UI mostra o estado devolvido pela escrita), estados intermediários explícitos ("processando"), correlação por id e consultas ao serviço dono do dado. Para regras que **não toleram** a janela (saldo, estoque limitado), use transação local ou uma saga com compensação (C8.1), não leitura eventual.

### Convergência é uma propriedade testável
Teste o consumidor com sequências embaralhadas e duplicadas dos mesmos eventos: o estado final deve ser idêntico. Esse tipo de teste de propriedade (*shuffle and duplicate*) é barato e pega a regressão de versão antes da produção.

### Executado e não executado
Executado: 5.000 mensagens em Kafka real com 3 partições e 3 consumidores, quatro estratégias (código em §seed/c8/labs/msg-resiliencia/consistencia.mjs§, saída em §saida-consistencia.txt§). Não executado: eventos com lacuna de versão, deltas, vários serviços, CRDTs, relógios lógicos, bancos reais. As contagens de regressões variam entre execuções (atrasos aleatórios); a conclusão estrutural (A erra, B/C/D acertam) não.`,
  concepts: [
    { term: 'Consistência eventual', def: 'Propriedade segundo a qual, sem novas atualizações, todas as visões convergem para o mesmo valor.' },
    { term: 'Guarda de versão', def: 'Regra do consumidor de aplicar um evento só se a versão for maior que a atual da entidade.' },
    { term: 'Regressão de versão', def: 'Sobrescrita de um estado mais novo por um evento mais antigo.' },
    { term: 'Evento de estado completo', def: 'Evento que carrega o estado inteiro da entidade, tolerando perdas e duplicatas com guarda de versão.' },
    { term: 'Evento de delta', def: 'Evento que carrega uma variação (somar, subtrair) e exige idempotência por id e ordem.' },
    { term: 'Leitura das próprias escritas', def: 'Garantia de que o autor de uma escrita enxerga o efeito dela nas leituras seguintes.' }
  ],
  examples: R`**Analogia:** a agenda compartilhada em que três pessoas anotam mudanças de horário de uma reunião por recados soltos. Quem aplica "o último recado que leu" pode voltar o horário para um valor já superado. Numerar os recados (versão) e ignorar os mais antigos que o atual garante que todos terminem com o mesmo horário, mesmo lendo os recados repetidos ou fora de ordem.

**Exemplo concreto (medido):** 500 entidades × 5 versões, cada evento duas vezes, 3 partições: sem chave e sem guarda, 161 de 500 entidades terminaram com estado errado (1.142 regressões); com guarda de versão, chave ou ambas, 0 de 500.`,
  code: [
    { title: 'Aplicar com guarda de versão atômica (SQL)', lang: 'javascript', code: R`async function aplicar(db, ev) {
  const r = await db.run('UPDATE pedido SET estado = ?, versao = ? WHERE id = ? AND versao < ?', [ev.estado, ev.versao, ev.id, ev.versao]);
  if (r.changes === 0) metricas.descartadosPorVersao++;            // duplicata ou evento antigo
}`, notes: [{ l: 2, t: 'Comparação e gravação em um só comando: atômico.' }, { l: 3, t: 'Contar os descartes ajuda a detectar problemas de ordem.' }] },
    { title: 'Teste de convergência: embaralhar e duplicar', lang: 'javascript', code: R`function embaralha(a, semente) { let s = semente; return a.map((x) => [((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); }
const eventos = [1, 2, 3, 4, 5].map((v) => ({ id: 'p1', versao: v, estado: 'v' + v }));
for (let semente = 1; semente <= 100; semente++) {
  const estado = reduzir(embaralha([...eventos, ...eventos], semente));   // cada evento duas vezes
  console.assert(estado.p1.versao === 5, 'não convergiu, semente ' + semente);
}`, notes: [{ l: 3, t: '100 permutações reprodutíveis.' }, { l: 5, t: 'O estado final tem de ser o mesmo, qualquer que seja a ordem.' }] }
  ],
  bestPractices: ['Assuma duplicatas e reordenação como normais.', 'Use chave por entidade para manter a ordem e guarda de versão para ser imune a ela.', 'Produza a versão por agregado na origem (contador), não por relógio de parede.', 'Guarda e gravação atômicas (UPDATE condicional, compare-and-set).', 'Prefira eventos de estado completo quando as perdas forem toleráveis; em deltas, use id de evento processado.', 'Teste a convergência com sequências embaralhadas e duplicadas.', 'Desenhe a interface para a eventualidade (estados intermediários, leitura das próprias escritas).'],
  mistakes: ['Aplicar o último evento que chegar.', 'Achar que chave por entidade dispensa idempotência.', 'Versionar por timestamp de máquinas diferentes.', 'Comparar a versão e gravar em passos separados (corrida).', 'Usar deltas sem id de evento processado.', 'Aplicar consistência eventual a regras que exigem a invariante imediata (saldo, estoque limitado).'],
  market: R`Consistência eventual é tema obrigatório em entrevistas de sistemas distribuídos. Saber demonstrar, com testes de embaralhamento e guarda de versão, por que o estado converge é mais convincente do que repetir a sigla CAP.`,
  summary: R`Mensageria entrega atraso, duplicatas e reordenação, e o estado só converge se o consumidor for projetado para isso. Medido no Kafka real (500 entidades × 5 versões, cada evento duas vezes, 3 partições): aplicar o que chegar corrompeu 161 de 500 entidades (1.142 regressões); guarda de versão, chave por entidade ou as duas deram 0 de 500, e a combinação descartou menos (2.509 contra 3.091). Chave dá ordem, não idempotência; deltas exigem id de evento; invariantes fortes exigem transação local ou saga. Teste a convergência embaralhando e duplicando eventos.`,
  refs: [REF.vogels, REF.kafkaDesign, REF.kafkaConsumer, REF.eipDlc],
  cards: [
    { q: 'Por que o consumidor ingênuo corrompe o estado?', a: 'Eventos da mesma entidade em partições diferentes chegam em ordens independentes e duplicatas reaplicam; medido: 161 de 500 entidades erradas.' },
    { q: 'O que a guarda de versão garante?', a: 'Imunidade a reordenação e duplicatas: só aplica se a versão for maior que a atual; medido, 0 de 500 errados mesmo sem chave.' },
    { q: 'Chave por entidade dispensa idempotência?', a: 'Não: dá ordem, mas duplicatas reaplicam efeitos; em deltas isso corrompe o estado.' },
    { q: 'Como testar a convergência?', a: 'Embaralhar e duplicar os eventos de muitas formas reprodutíveis e verificar que o estado final é sempre o mesmo.' }
  ]
}
];
