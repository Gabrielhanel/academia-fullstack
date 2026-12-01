// C9.1 — Java. Aulas 6 a 9 (multithreading, java.util.concurrent, JVM e GC, tuning).
import { REF } from './c91-a.mjs';
const R = String.raw;

export const lessonsB = [
{
  id: 'jv-06', moduleId: 'm2', order: 6, minutes: 95, tags: ['threads', 'condição de corrida', 'synchronized', 'volatile', 'atomic', 'LongAdder', 'modelo de memória', 'deadlock'],
  title: 'Multithreading: corridas de dados, synchronized, volatile, atômicos e deadlock, medidos no JDK 21',
  objectives: ['Explicar condições de corrida, visibilidade e atomicidade com experimentos', 'Comparar int simples, volatile, synchronized, AtomicInteger e LongAdder em corretude e custo', 'Reconhecer deadlocks e detectá-los com a JVM', 'Aplicar imutabilidade e confinamento antes de travar'],
  intro: R`**Threads dão paralelismo e, com ele, os bugs mais difíceis de reproduzir.** **Aqui você mede no JDK 21 com 8 threads incrementando 2 milhões de vezes cada: um §int§ sem proteção perdeu até 13,2 milhões de incrementos (mas ficou correto em 2 de 5 execuções, o que é pior que sempre falhar); §volatile int§ falhou em todas as 5; §synchronized§ e os atômicos acertaram, com tempos de 721 ms, 1.821 ms e 125 ms.**`,
  theory: R`### Threads em Java
**Uma *thread* é um fluxo de execução; threads de um processo compartilham o heap.** **Criação: §new Thread(runnable).start()§ (**não §run()§, que executa na thread atual**), ou, preferencialmente, executores (aula 7).** **§join()§ espera o término.** **O que complica é o **estado compartilhado mutável**.**

### Condição de corrida
**§contador++§ NÃO é atômico: é ler, somar e escrever.** **Duas threads podem ler o mesmo valor e uma atualização se perde.** **Medido (8 threads × 2.000.000 de incrementos; esperado 16.000.000; mediana de 5; 8 núcleos):**
| Implementação | Corretas em 5 execuções | Menor resultado | Tempo |
|---|---|---|---|
| **§int§ sem proteção** | **2 de 5** | **2.831.484 (perdeu 13,2 milhões)** | **3,8 ms** |
| **§volatile int§** | **0 de 5** | **3.204.688 (perdeu 12,8 milhões)** | **1.405 ms** |
| **§synchronized§** | **5 de 5** | **16.000.000** | **721 ms** |
| **§AtomicInteger§** | **5 de 5** | **16.000.000** | **1.821 ms** |
| **§LongAdder§** | **5 de 5** | **16.000.000** | **125 ms** |
**Três lições:**
1. **O código errado "funcionou" em 2 de 5 execuções:** **a JIT fundiu o laço em algumas rodadas (cada thread somou de uma vez) e escondeu a corrida. **Testes que passam não provam ausência de corrida;** use análise, revisão e ferramentas (jcstress, ThreadSanitizer em outras linguagens).**
2. **§volatile§ NÃO torna §++§ atômico** (**garante visibilidade e ordem, não exclusão mútua**): **0 de 5 corretas, e ainda lento (cada escrita é uma barreira de memória).**
3. **O custo de correção varia 15x:** **§LongAdder§ (125 ms) divide a contenção em células e soma no fim (ótimo para contadores e métricas); §AtomicInteger§ disputa uma só variável por CAS (1.821 ms com 8 threads); §synchronized§ (721 ms) usa monitor.** **A melhor solução é evitar o compartilhamento (medir e agregar por thread).**

### O modelo de memória do Java (JMM)
**Sem sincronização, uma thread pode **não ver** as escritas de outra (cache de CPU, registradores, reordenações do compilador e da CPU).** **A regra *happens-before* define quando uma escrita é garantidamente visível:** **§synchronized§ (liberar o monitor → adquirir o mesmo), escrita e leitura de §volatile§, §Thread.start§/§join§, libertação e aquisição de locks, §final§ em construtores corretos.** **Medido (visibilidade):** **uma thread com §while (rodando) { }§ sobre um campo comum NÃO terminou em 2 s depois que outra mudou o campo (a JIT içou a leitura para fora do laço); com §volatile§ terminou.** **Regras:** **todo dado compartilhado mutável precisa de sincronização consistente (mesmo lock) em TODOS os acessos, leitura e escrita; use §volatile§ para flags e publicação segura de referências imutáveis.**

### Mecanismos
- **§synchronized§ (método ou bloco):** **exclusão mútua e visibilidade; reentrante; trava no objeto (§this§, classe ou um objeto privado de lock: **prefira um lock privado**).**
- **§java.util.concurrent.locks.ReentrantLock§:** **§tryLock§, tempo limite, interrompível, condições; sempre §try/finally§ com §unlock§.**
- **Atômicos** (§AtomicInteger§, §AtomicReference§, §LongAdder§, §LongAccumulator§): **CAS (*compare-and-swap*) sem bloqueio.**
- **Imutabilidade, confinamento a uma thread (§ThreadLocal§ com cuidado) e passagem de mensagens (filas: aula 7) eliminam trava.**
- **§wait/notify§: baixo nível; prefira §BlockingQueue§, §CountDownLatch§, §Condition§.**

### Deadlock
**Duas threads seguram um lock cada e esperam o do outro.** **Medido:** **T1 trava §a§ e depois §b§; T2 trava §b§ e depois §a§; após 500 ms a JVM (§ThreadMXBean.findDeadlockedThreads§) achou **2 threads** em deadlock, ambas §BLOCKED§.** **Prevenção:** **ordem global de aquisição (como em C8.9: contas em ordem crescente), locks com tempo limite (§tryLock§), menos locks e seções críticas curtas, não chamar código desconhecido (callbacks) com lock.** **Diagnóstico: §jstack§/§jcmd Thread.print§ mostram "Found one Java-level deadlock".** **Outros problemas:** ***livelock*** (**threads ocupadas sem progresso**), ***starvation*** (**uma thread nunca recebe o lock**), ***inversão de prioridade***.

### Interrupção e ciclo de vida
**§interrupt()§ pede (não força) que a thread pare; métodos bloqueantes (§sleep§, §wait§, §BlockingQueue.take§) lançam §InterruptedException§ e **limpam** a flag (medido: após o catch, §isInterrupted()§ = false): restaure com §Thread.currentThread().interrupt()§ se não puder tratar.** **Não use §Thread.stop§.** **Threads *daemon* não impedem a JVM de encerrar.**

### Segurança em threads na prática
- **Classes imutáveis (§record§, §String§, §List.copyOf§) são seguras.**
- **Coleções: use as concorrentes (aula 7) ou proteja o acesso.**
- **Publicação segura:** **construa o objeto completamente antes de compartilhar a referência (campo §volatile§, §final§, ou via executor).**
- **Não vaze §this§ do construtor.**
- **Documente a segurança de threads das classes (§@ThreadSafe§, §@GuardedBy§).**

### Executado e não executado
**Executado:** **incrementos concorrentes com cinco técnicas, visibilidade com e sem §volatile§, deadlock detectado, interrupção.** **Não executado:** **jcstress, ReentrantLock e Condition, ThreadLocal, StampedLock, VarHandle, perfis de contenção.**`,
  concepts: [
    { term: 'Condição de corrida', def: 'Defeito em que o resultado depende da ordem não controlada de acessos concorrentes a um dado compartilhado.' },
    { term: 'Atomicidade', def: 'Propriedade de uma operação que ocorre de forma indivisível para as demais threads.' },
    { term: 'volatile', def: 'Modificador que garante visibilidade e ordenação dos acessos a uma variável, sem exclusão mútua.' },
    { term: 'happens-before', def: 'Relação do modelo de memória que garante a visibilidade de uma escrita para uma leitura posterior.' },
    { term: 'CAS', def: 'Compare-and-swap: operação atômica que troca um valor só se ele ainda for o esperado.' },
    { term: 'Deadlock', def: 'Impasse em que threads esperam locks umas das outras em ciclo.' },
    { term: 'LongAdder', def: 'Contador que divide a contenção em várias células e as soma ao ler.' },
    { term: 'Confinamento', def: 'Técnica de manter um dado acessível a uma única thread, eliminando a necessidade de sincronização.' }
  ],
  examples: R`**Analogia:** **oito pessoas anotando no mesmo caderno o total de visitantes.** **Cada uma lê "1.000", soma 1 e escreve "1.001": várias escrevem o mesmo número e visitantes se perdem (corrida).** **Com um só caneta passando de mão em mão (synchronized) ninguém se perde, mas todos esperam; com um caderno por pessoa somado no fim (LongAdder) ninguém espera.** **E se a pessoa A espera a caneta de B enquanto B espera o caderno de A, ficam parados para sempre (deadlock).**

**Exemplo concreto (medido):** **8 × 2.000.000 incrementos: §int§ simples correto em 2 de 5 execuções e perdeu até 13,2 milhões; §volatile§ 0 de 5; §synchronized§ 721 ms; §AtomicInteger§ 1.821 ms; §LongAdder§ 125 ms; deadlock com 2 threads §BLOCKED§.**`,
  code: [
    { title: 'Contador correto e rápido (Threads.java)', lang: 'java', code: R`static final LongAdder somador = new LongAdder();
Runnable tarefa = () -> { for (int i = 0; i < 2_000_000; i++) somador.increment(); };
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(tarefa); ts[i].start(); }
for (Thread t : ts) t.join();
System.out.println(somador.sum());       // 16000000`, notes: [{ l: 1, t: 'Contenção distribuída em células.' }] },
    { title: 'Detectar deadlock pela JVM', lang: 'java', code: R`long[] ids = java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads();
System.out.println("threads em deadlock: " + (ids == null ? 0 : ids.length));
// prevenção: sempre adquirir os locks na mesma ordem
Object primeiro = System.identityHashCode(a) < System.identityHashCode(b) ? a : b, segundo = primeiro == a ? b : a;
synchronized (primeiro) { synchronized (segundo) { /* ... */ } }`, notes: [{ l: 4, t: 'Ordem global elimina o ciclo (use um id estável quando existir).' }] }
  ],
  bestPractices: ['Evite estado compartilhado mutável: prefira imutabilidade, confinamento e filas.', 'Sincronize TODOS os acessos ao dado compartilhado com o mesmo lock.', 'Use volatile só para flags e publicação segura, nunca para operações compostas como ++.', 'Use LongAdder para contadores e métricas muito disputadas.', 'Adquira locks em ordem global e com tempo limite; seções críticas curtas.', 'Não confie em testes que passam: use revisão e ferramentas de verificação.', 'Restaure a flag de interrupção se não puder tratá-la.'],
  mistakes: ['Achar que ++ é atômico ou que volatile o torna atômico.', 'Concluir que não há corrida porque o teste passou.', 'Sincronizar só a escrita.', 'Lock em objeto público ou em String interna.', 'Chamar código externo com lock.', 'Engolir InterruptedException.', 'Usar wait/notify sem laço de condição.'],
  market: R`**Concorrência segura é diferencial em Java sênior;** **explicar por que volatile não resolve o contador e por que o teste que passa não prova nada** **mostra experiência.**`,
  summary: R`Threads compartilham o heap, e contador++ não é atômico. Com 8 threads de 2 milhões de incrementos, o int sem proteção foi correto em apenas 2 de 5 execuções e perdeu até 13,2 milhões (a JIT às vezes esconde a corrida), volatile int falhou em 5 de 5 (1.405 ms), e synchronized (721 ms), AtomicInteger (1.821 ms) e LongAdder (125 ms) acertaram. Sem volatile, um laço de espera nunca viu a mudança em 2 s; com volatile terminou. Dois locks em ordem oposta travaram 2 threads, detectadas por findDeadlockedThreads. O modelo de memória (happens-before), a ordem de locks, a imutabilidade e a interrupção completam o tema. jcstress, ReentrantLock, ThreadLocal e StampedLock não foram executados.`,
  refs: [REF.concurrencyTutorial, REF.jmm, REF.jcip, REF.javaApi],
  cards: [
    { q: 'Por que volatile não torna count++ seguro?', a: 'Garante visibilidade, não atomicidade: ler, somar e escrever continuam três passos (0 de 5 execuções corretas).' },
    { q: 'Por que um teste de concorrência que passa não prova nada?', a: 'A corrida é probabilística e a JIT pode escondê-la: o int sem proteção acertou em 2 de 5 execuções.' },
    { q: 'Quando preferir LongAdder a AtomicInteger?', a: 'Em contadores muito disputados por várias threads: 125 ms contra 1.821 ms no experimento.' },
    { q: 'Como evitar deadlocks?', a: 'Ordem global de aquisição, tryLock com tempo limite, seções críticas curtas e nenhum código externo com lock.' }
  ]
},
{
  id: 'jv-07', moduleId: 'm2', order: 7, minutes: 95, tags: ['java.util.concurrent', 'ExecutorService', 'CompletableFuture', 'threads virtuais', 'ConcurrentHashMap', 'Semaphore', 'pools'],
  title: 'java.util.concurrent: executores, tamanho de pool, CompletableFuture, ConcurrentHashMap e threads virtuais, medidos',
  objectives: ['Usar ExecutorService, Future e CompletableFuture em vez de threads manuais', 'Dimensionar pools para tarefas de CPU e de E/S com medições', 'Entender o ganho das threads virtuais (Java 21) em E/S bloqueante', 'Usar ConcurrentHashMap, Semaphore e CountDownLatch corretamente'],
  intro: R`**Criar threads à mão não escala: o pacote §java.util.concurrent§ oferece pools, futuros e coleções seguras.** **Aqui o experimento central: 10.000 tarefas que bloqueiam 100 ms. Um pool de 8 threads leva 125 segundos; de 200 threads, 5,1 s; de 1.000, 1,4 s; e §threads virtuais§ do Java 21 terminam em 455 ms, mesmo com 100.000 tarefas em 2,5 s.**`,
  theory: R`### Executores
**§ExecutorService§ separa "o que fazer" (§Runnable§/§Callable§) de "como e onde rodar".** **Fábricas em §Executors§:** **§newFixedThreadPool(n)§, §newCachedThreadPool()§, §newSingleThreadExecutor()§, §newScheduledThreadPool§, §newVirtualThreadPerTaskExecutor()§ (Java 21).** **§submit§ devolve um §Future<T>§ (§get§ bloqueia; §cancel§).** **Desde o Java 19, §ExecutorService§ é §AutoCloseable§: o §try-with-resources§ espera as tarefas terminarem.** **Em produção, configure um §ThreadPoolExecutor§ explícito** (**fila LIMITADA, política de rejeição, nomes de threads**: §newFixedThreadPool§ usa fila ilimitada e esconde o *backpressure*, C8.3/C8.4).

### Dimensionando pools (medido; 8 núcleos)
**Tarefas de CPU (64 × 4 milhões de iterações de hash):**
| Pool | Tempo |
|---|---|
| **1 thread** | **1.913 ms** |
| **4** | **446 ms** |
| **8** | **294 ms** |
| **32** | **272 ms** |
| **128** | **285 ms** |
**O ganho para em ≈ o número de núcleos (8): mais threads não ajudam e acrescentam troca de contexto.** **Regra para CPU: pool ≈ núcleos (ou núcleos + 1).**
**Tarefas de E/S (10.000 tarefas que bloqueiam 100 ms; ideal = tarefas ÷ pool × 100 ms):**
| Executor | Tempo |
|---|---|
| **pool de 8 threads** | **125.294 ms (ideal 125.000)** |
| **pool de 200** | **5.122 ms** |
| **pool de 1.000** | **1.430 ms** |
| **threads virtuais, uma por tarefa** | **455 ms** |
| **threads virtuais, 100.000 tarefas** | **2.496 ms** |
**Para E/S bloqueante, a vazão é pool ÷ latência (Little, C8.3/04): para 10.000 tarefas de 100 ms em 8 threads, 125 s.** **Threads de plataforma custam ≈ 1 MB de pilha e são do SO (centenas ou poucos milhares no máximo).** **Pools grandes de threads de plataforma funcionam, mas não escalam a dezenas de milhares.**

### Threads virtuais (Java 21, JEP 444)
**Uma *thread virtual* é uma thread leve gerenciada pela JVM e multiplexada sobre poucas threads de plataforma (*carriers*); ao bloquear em E/S ou §sleep§, ela é desmontada e libera a carrier.** **O código continua simples e bloqueante (um thread por requisição), com escala de milhões.** **Medido: 10.000 tarefas de 100 ms em 455 ms (≈ o ideal de 100 ms mais a criação) e 100.000 em 2,5 s.** **Regras:**
- **Crie uma por tarefa (§Executors.newVirtualThreadPerTaskExecutor()§); **não faça *pool* delas**; limite a concorrência com §Semaphore§ quando um recurso for limitado (conexões de banco: C8.6/03).**
- **Úteis para E/S bloqueante; **não** aceleram CPU (medido: o gargalo de CPU continua em ≈ núcleos).**
- **Cuidado com *pinning*: bloqueio dentro de §synchronized§ (Java 21) ou métodos nativos prende a carrier; prefira §ReentrantLock§.**
- **§ThreadLocal§ em milhões de threads custa memória; a concorrência estruturada (§StructuredTaskScope§) ainda é prévia.**
- **Spring Boot 3.2+ permite habilitar threads virtuais no servidor (curso de Spring).**

### CompletableFuture
**Composição assíncrona sem bloquear:** §supplyAsync§, §thenApply§ (**transforma**), §thenCompose§ (**encadeia futuros**), §thenCombine§ (**junta dois**), §allOf§/§anyOf§, §exceptionally§/§handle§, §orTimeout§/§completeOnTimeout§.
**Medido:** **duas chamadas de 200 ms: em paralelo (§thenCombine§) 211 ms; em sequência (§thenApply§) 402 ms; §exceptionally§ devolveu -1 e §anyOf§ retornou o mais rápido (§"rápido"§); §orTimeout(10 ms)§ numa tarefa de 500 ms lançou §CompletionException§ (causa §TimeoutException§).** **Cuidados:** **o executor padrão (§ForkJoinPool.commonPool§) não deve receber tarefas bloqueantes: passe um executor próprio (§supplyAsync(fn, executor)§); trate erros (um §CompletableFuture§ que falha esconde a exceção até o §join§/§get§); evite §get§/§join§ no meio da cadeia.**

### Coleções concorrentes
**§ConcurrentHashMap§ (travas finas/CAS; §merge§, §compute§, §computeIfAbsent§ atômicos), §CopyOnWriteArrayList§ (leituras frequentes, escritas raras), §ConcurrentLinkedQueue§, §BlockingQueue§ (§ArrayBlockingQueue§, §LinkedBlockingQueue§: produtor/consumidor com *backpressure*), §ConcurrentSkipListMap§.**
**Medido: 8 threads fazendo §merge§ 1.000.000 de vezes em 100 chaves:** **§ConcurrentHashMap§ 188 ms (soma 1.000.000); §Collections.synchronizedMap(HashMap)§ 351 ms (soma 1.000.000).** **Ambos corretos; o concorrente é ≈ 1,9x mais rápido por travar por *bucket*.** **Operações compostas no mapa ("se não existe, insere") precisam das atômicas (§computeIfAbsent§), não de §get§ seguido de §put§.**

### Sincronizadores
- **§Semaphore(n)§:** **limita o acesso simultâneo (medido: 20 tarefas, §Semaphore(3)§, pico de **3** simultâneas).**
- **§CountDownLatch§:** **espera N eventos (uso único); §CyclicBarrier§ reutilizável; §Phaser§.**
- **§Exchanger§, §BlockingQueue§** **para passar dados entre threads.**
- **Tempo e cancelamento:** **§Future.cancel(true)§ interrompe; as tarefas devem tratar a interrupção.**

### Boas práticas
- **Não crie threads soltas; use executores com nomes e limites.**
- **CPU ≈ núcleos; E/S: threads virtuais (ou pools dimensionados por Little e pelo limite do recurso).**
- **Filas limitadas e política de rejeição (§CallerRunsPolicy§ aplica backpressure).**
- **Desligue executores (§shutdown§, §awaitTermination§ ou §close§).**
- **Capture e registre exceções das tarefas (§Future.get§ ou §UncaughtExceptionHandler§).**
- **Meça: o tamanho ideal depende do trabalho (mix de CPU e espera: núcleos × (1 + espera/computação)).**

### Executado e não executado
**Executado:** **pools de 8, 200 e 1.000 threads e threads virtuais em 10.000 e 100.000 tarefas bloqueantes; pools de CPU de 1 a 128; CompletableFuture; ConcurrentHashMap x synchronizedMap; Semaphore; interrupção.** **Não executado:** **ThreadPoolExecutor com fila limitada e rejeição, ScheduledExecutor, StructuredTaskScope, ForkJoinPool recursivo, pinning de threads virtuais.**`,
  concepts: [
    { term: 'ExecutorService', def: 'Abstração que executa tarefas em threads gerenciadas, separando a submissão da execução.' },
    { term: 'Future', def: 'Representa o resultado futuro de uma tarefa, com get bloqueante e cancel.' },
    { term: 'CompletableFuture', def: 'Futuro composável que permite encadear e combinar etapas assíncronas.' },
    { term: 'Thread virtual', def: 'Thread leve gerenciada pela JVM e multiplexada sobre poucas threads de plataforma.' },
    { term: 'Pinning', def: 'Situação em que uma thread virtual fica presa à thread carrier, por exemplo dentro de synchronized.' },
    { term: 'ConcurrentHashMap', def: 'Mapa seguro para uso concorrente com operações atômicas como merge e compute.' },
    { term: 'Semaphore', def: 'Sincronizador que limita quantas threads acessam um recurso ao mesmo tempo.' },
    { term: 'BlockingQueue', def: 'Fila que bloqueia produtores ou consumidores quando cheia ou vazia, aplicando backpressure.' }
  ],
  examples: R`**Analogia:** **o salão de cabeleireiros.** **Com 8 cadeiras e clientes que ficam 100 ms "no secador" (E/S), 10.000 clientes levam 125 s porque cada cadeira fica ocupada esperando; se o cliente puder esperar numa poltrona leve (thread virtual) enquanto o cabeleireiro atende outro, o mesmo salão atende todos em meio segundo.** **Mas cortar cabelo (CPU) continua exigindo uma tesoura por mão: mais clientes não aceleram.**

**Exemplo concreto (medido):** **10.000 tarefas de 100 ms: 125.294 ms (8 threads), 5.122 ms (200), 1.430 ms (1.000), 455 ms (virtuais); 100.000 virtuais em 2.496 ms; CPU: 1.913 ms (1 thread) a 294 ms (8) e 272 ms (32).**`,
  code: [
    { title: 'Threads virtuais com try-with-resources (Concorrencia.java)', lang: 'java', code: R`try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    List<Future<Integer>> fs = new ArrayList<>();
    for (int i = 0; i < 10_000; i++) { int n = i; fs.add(ex.submit(() -> { Thread.sleep(100); return n; })); }
    for (Future<Integer> f : fs) f.get();                 // ≈ 455 ms para 10.000 tarefas de 100 ms
}`, notes: [{ l: 1, t: 'O close() espera as tarefas terminarem.' }] },
    { title: 'CompletableFuture: paralelo, erro e timeout', lang: 'java', code: R`var a = CompletableFuture.supplyAsync(() -> chamar("pedidos"), executor);
var b = CompletableFuture.supplyAsync(() -> chamar("estoque"), executor);
int total = a.thenCombine(b, Integer::sum).orTimeout(2, TimeUnit.SECONDS).exceptionally(e -> -1).join();`, notes: [{ l: 3, t: 'Combina, limita o tempo e define o valor em caso de falha.' }] }
  ],
  bestPractices: ['Use executores com nomes, filas limitadas e política de rejeição; desligue-os.', 'Para CPU, pool ≈ núcleos; para E/S bloqueante, threads virtuais ou pools dimensionados por Little.', 'Não faça pool de threads virtuais; limite recursos com Semaphore.', 'Passe executores próprios ao CompletableFuture para tarefas bloqueantes.', 'Use as operações atômicas de ConcurrentHashMap.', 'Trate exceções e interrupções das tarefas.', 'Meça antes de dimensionar.'],
  mistakes: ['newFixedThreadPool com fila ilimitada em produção.', 'Tarefas bloqueantes no commonPool.', 'get/join dentro de cadeias.', 'get seguido de put em mapas concorrentes.', 'Pool gigante para tarefas de CPU.', 'Esquecer shutdown.', 'Bloquear dentro de synchronized em threads virtuais.'],
  market: R`**Threads virtuais e CompletableFuture** **são o assunto de concorrência mais cobrado em Java 21;** **explicar pool ≈ núcleos para CPU e a lei de Little para E/S** **mostra visão de dimensionamento.**`,
  summary: R`O pacote java.util.concurrent oferece executores, futuros e coleções seguras. Medido (8 núcleos): para 10.000 tarefas que bloqueiam 100 ms, 8 threads levaram 125.294 ms, 200 threads 5.122 ms, 1.000 threads 1.430 ms e threads virtuais 455 ms (100.000 tarefas em 2.496 ms); para CPU, o ganho parou em ≈ 8 threads (1.913 ms com 1, 294 ms com 8, 285 ms com 128). CompletableFuture em paralelo levou 211 ms contra 402 ms em sequência, com exceptionally, anyOf e orTimeout; ConcurrentHashMap.merge levou 188 ms contra 351 ms do synchronizedMap; Semaphore(3) limitou o pico a 3. ThreadPoolExecutor com fila limitada, StructuredTaskScope e pinning não foram executados.`,
  refs: [REF.jep444, REF.virtualThreadsGuide, REF.concurrencyTutorial, REF.jcip, REF.javaApi],
  cards: [
    { q: 'Qual o tamanho ideal de pool para tarefas de CPU?', a: 'Aproximadamente o número de núcleos (o ganho parou em 8 no experimento).' },
    { q: 'Por que threads virtuais ajudam em E/S?', a: 'Ao bloquear, liberam a thread carrier: 10.000 tarefas de 100 ms levaram 455 ms contra 125 s em um pool de 8.' },
    { q: 'Threads virtuais aceleram CPU?', a: 'Não: o gargalo de CPU continua em torno do número de núcleos.' },
    { q: 'Por que não usar get e put em um ConcurrentHashMap?', a: 'A composição não é atômica; use merge, compute ou computeIfAbsent.' }
  ]
},
{
  id: 'jv-08', moduleId: 'm3', order: 8, minutes: 95, tags: ['JVM', 'garbage collection', 'heap', 'G1', 'ZGC', 'Parallel', 'Serial', 'ergonomia', 'contêiner'],
  title: 'A JVM e o garbage collector: heap, gerações, coletores (Serial, Parallel, G1, ZGC) e ergonomia em contêineres, medidos',
  objectives: ['Descrever a arquitetura da JVM: classloader, JIT, áreas de memória e coleta de lixo', 'Comparar Serial, Parallel, G1 e ZGC em tempo total, número de coletas e pausas observadas', 'Explicar como a JVM escolhe coletor e heap em um contêiner', 'Interpretar OutOfMemoryError e a sobrecarga de GC'],
  intro: R`**A JVM gerencia a memória por você, mas a coleta de lixo tem custos que aparecem como latência e vazão.** **Aqui você roda a mesma carga (conjunto vivo de 200 MB + lixo de vida curta, 60 milhões de operações) com quatro coletores no JDK 21, descobre que num contêiner de 1 GB a JVM escolhe sozinha o §SerialGC§ com heap máximo de 256 MB, e vê o §G1§ gastar 85% do tempo em GC quando o heap fica em 256 MB.**`,
  theory: R`### Arquitetura da JVM
- ***Class loader*:** **carrega as classes (do JDK, do aplicativo, de bibliotecas) sob demanda.**
- ***Interpretador + JIT:*** **o bytecode começa interpretado; os métodos "quentes" são compilados para código nativo (C1 rápido, C2 otimizado, com *inlining*, análise de escape, eliminação de código morto: C8.7/02 mediu 0 coletas para objetos que não escapam).** **Consequência: o desempenho CRESCE nos primeiros segundos (*warm-up*): benchmarks precisam de aquecimento.**
- **Áreas de memória:** **heap (objetos; gerenciado pelo GC), pilhas das threads (frames; fora do heap), *metaspace* (metadados de classes), código compilado (*code cache*), memória direta (§ByteBuffer.allocateDirect§) e nativa.**
- **Ferramentas:** §jcmd§, §jstat§, §jmap§, §jfr§ (Java Flight Recorder), §-Xlog:gc*§, JMX (§ManagementFactory§).

### O heap e as gerações
**A maioria dos objetos morre jovem (hipótese geracional).** **O heap tem *geração jovem* (Eden + sobreviventes; coletas frequentes e rápidas, *young GC*/*minor GC*) e *velha* (objetos que sobreviveram várias coletas; coletas mais raras e caras).** **Objetos novos nascem no Eden; os que sobrevivem são copiados entre sobreviventes e promovidos.** **O G1 divide o heap em *regiões* (1 a 32 MB) e coleta as mais "valiosas" primeiro (*garbage first*), com meta de pausa (§-XX:MaxGCPauseMillis=200§ padrão).** **Coletas *stop-the-world* (STW) pausam a aplicação; coletores concorrentes fazem parte do trabalho com a aplicação rodando.**

### Os coletores (JDK 21)
| Coletor | Característica | Quando |
|---|---|---|
| **Serial** | **uma thread, STW, menor consumo** | **heaps pequenos, 1 CPU, contêineres minúsculos** |
| **Parallel** | **várias threads, STW, máxima vazão** | **lotes (*batch*), vazão acima de latência** |
| **G1** (padrão em máquinas "server") | **regiões, pausas-alvo, concorrente em parte** | **uso geral: heaps de poucos a dezenas de GB** |
| **ZGC** (geracional no 21: §-XX:+ZGenerational§) | **pausas de poucos ms independentes do heap, quase tudo concorrente** | **latência baixa, heaps grandes** |
| **Shenandoah** | **pausas curtas, concorrente** | **similar ao ZGC (não nos builds da Oracle; está no Temurin)** |

### O experimento (contêiner de 1 GB e 4 CPUs; -Xmx512m; uma execução por coletor)
**Carga:** **conjunto vivo de 200 MB (blocos de 1 KB), 1 em cada 16 operações substitui um bloco (promove/envelhece objetos), todas as operações alocam lixo de vida curta; 60 milhões de operações; latência de lotes de 1.000 operações.**
| Coletor | Tempo total | Coletas | Tempo de GC | Lote p99 | Pior lote |
|---|---|---|---|---|---|
| **Serial** | **9.829 ms** | **64** | **9.132 ms** | **83,7 µs** | **405 ms** |
| **Parallel** | **6.667 ms** | **92** | **4.830 ms** | **279,4 µs** | **213 ms** |
| **G1** | **6.930 ms** | **136** | **4.126 ms** | **163,0 µs** | **218 ms** |
| **ZGC geracional** | **10.200 ms** | **303** | **17.528 ms** (**fases concorrentes somadas**) | **170,5 µs** | **184 ms** |
**Leituras (com cuidado: uma execução por coletor, heap apertado: o conjunto vivo é 40% do heap):**
1. **Parallel e G1 foram os mais rápidos no total (≈ 6,7 a 6,9 s); o Serial gastou 93% do tempo em GC (9,1 s de 9,8 s), pois coleta com uma só thread.**
2. **O pior lote (a pausa observada pela aplicação) ficou entre 184 e 405 ms para todos: o heap é pequeno para o conjunto vivo, então até o G1 e o ZGC tiveram pausas altas. O ZGC não mostrou sua vantagem de latência porque precisa de folga de heap (e CPU para as fases concorrentes) que este teste não deu.**
3. **O "tempo de GC" do ZGC (17,5 s) soma threads concorrentes que rodam em paralelo com a aplicação: não é pausa.**
**Não leia como ranking:** **a escolha depende da carga, do tamanho do heap e das metas de latência; meça com a SUA aplicação (§-Xlog:gc*§, JFR).**

### Ergonomia em contêineres (medida)
**A JVM escolhe coletor e heap pelos recursos que vê (cgroups):**
| Contêiner | Coletor escolhido | MaxHeapSize |
|---|---|---|
| **1 GB de memória, 4 CPUs** | **SerialGC (§UseG1GC=false§)** | **256 MB (§MaxRAMPercentage=25%§)** |
| **256 MB, 1 CPU** | **SerialGC** | **126 MB** |
**A JVM só escolhe G1 por padrão em máquinas "server class" (pelo menos 2 CPUs e ≈ 1.792 MB); abaixo disso usa Serial.** **E o heap máximo padrão é só 25% da memória do contêiner.** **Ajustes comuns:** **§-XX:MaxRAMPercentage=75§ (heap como fração da memória), §-XX:+UseG1GC§ explícito, §-XX:ActiveProcessorCount§.** **Esquecer isso gera dois erros típicos: heap pequeno demais (GC excessivo) ou o heap + metaspace + pilhas + memória direta excedendo o limite do contêiner (o kernel mata o processo: OOMKilled, sem OutOfMemoryError).**

### OutOfMemoryError e sobrecarga de GC
**Medido: com §-Xmx200m§ e 200 MB de conjunto vivo, o programa lançou §java.lang.OutOfMemoryError: Java heap space§.** **Variantes:** §GC overhead limit exceeded§ (**>98% do tempo em GC recuperando <2% do heap**), §Metaspace§, §unable to create native thread§, §Direct buffer memory§.** **Diagnóstico:** §-XX:+HeapDumpOnOutOfMemoryError§ **gera um *heap dump* para análise (Eclipse MAT, VisualVM); tendência do heap após GC (C8.7/02); vazamentos típicos: caches sem limite, listeners, ThreadLocal, classloaders.**

### Referências fortes, fracas e finalização
**§WeakReference§/§SoftReference§ e §WeakHashMap§ permitem que o GC colete objetos; §finalize()§ está obsoleto (use §Cleaner§/§try-with-resources§).** **Objetos "vivos" são os alcançáveis das raízes (pilhas, estáticos, JNI); um objeto inalcançável é coletado, mesmo que tenha ciclos.**

### Boas práticas
- **Meça com §-Xlog:gc*§ e JFR antes de mexer; mude uma coisa por vez.**
- **Defina o heap para o contêiner explicitamente (§-Xms§ = §-Xmx§ ou §MaxRAMPercentage§).**
- **Reduza alocação nos caminhos quentes e evite caches sem limite.**
- **Escolha o coletor pela meta (vazão: Parallel; geral: G1; latência: ZGC).**
- **Aqueça antes de medir.**
- **Monitore o heap após GC, pausas e a taxa de alocação.**

### Executado e não executado
**Executado:** **quatro coletores com a mesma carga, ergonomia em dois tamanhos de contêiner, OutOfMemoryError.** **Não executado:** **JFR, heap dump e MAT, Shenandoah, logs §-Xlog:gc*§ detalhados, metaspace, memória direta, GraalVM.**`,
  concepts: [
    { term: 'JIT', def: 'Compilador em tempo de execução que transforma o bytecode quente em código nativo otimizado.' },
    { term: 'Heap', def: 'Área de memória onde os objetos são alocados e coletados.' },
    { term: 'Geração jovem / velha', def: 'Divisão do heap entre objetos recém-criados e sobreviventes de várias coletas.' },
    { term: 'Stop-the-world', def: 'Pausa da aplicação enquanto o coletor executa uma fase.' },
    { term: 'G1', def: 'Coletor por regiões que mira pausas previsíveis e é o padrão em máquinas server.' },
    { term: 'ZGC', def: 'Coletor concorrente de pausas muito curtas e independentes do tamanho do heap.' },
    { term: 'Metaspace', def: 'Memória nativa em que a JVM guarda metadados das classes.' },
    { term: 'OOMKilled', def: 'Encerramento do processo pelo kernel ao exceder o limite de memória do contêiner.' }
  ],
  examples: R`**Analogia:** **a faxina de um escritório.** **O Serial é um faxineiro só que tranca o prédio para limpar (pausa), o Parallel traz uma equipe que limpa mais rápido trancando tudo, o G1 limpa uma sala por vez com metas de tempo, e o ZGC limpa quase sempre com o escritório aberto, mas precisa de espaço folgado para as pessoas continuarem trabalhando.** **E se o escritório é do tamanho do móvel que nunca sai (conjunto vivo), a faxina vira o dia inteiro.**

**Exemplo concreto (medido):** **mesma carga: Serial 9.829 ms (93% em GC), Parallel 6.667 ms, G1 6.930 ms, ZGC 10.200 ms; contêiner de 1 GB e 4 CPUs: SerialGC e heap de 256 MB; §-Xmx200m§ com 200 MB vivos: §OutOfMemoryError§.**`,
  code: [
    { title: 'Medir coletas com MXBeans (Alocacao.java)', lang: 'java', code: R`long gcN = 0, gcMs = 0;
for (GarbageCollectorMXBean b : ManagementFactory.getGarbageCollectorMXBeans()) { gcN += b.getCollectionCount(); gcMs += b.getCollectionTime(); }
System.out.printf("heap máx %d MB · coletas %d (%d ms)%n", Runtime.getRuntime().maxMemory() >> 20, gcN, gcMs);`, notes: [{ l: 2, t: 'Contagem e tempo acumulados por coletor.' }] },
    { title: 'Escolher coletor e heap (linha de comando)', lang: 'bash', code: R`java -Xmx512m -XX:+UseG1GC -Xlog:gc* -jar app.jar                       # G1 com log de GC
java -XX:MaxRAMPercentage=75 -XX:+UseZGC -XX:+ZGenerational -jar app.jar  # heap = 75% do contêiner; ZGC geracional
java -XX:+PrintFlagsFinal -version | grep -E "MaxHeapSize|UseG1GC|UseSerialGC"   # ver o que a ergonomia escolheu`, notes: [{ l: 3, t: 'Sempre confira as escolhas da ergonomia no ambiente real.' }] }
  ],
  bestPractices: ['Defina o heap explicitamente para o contêiner (MaxRAMPercentage ou Xmx) e deixe folga para metaspace, pilhas e memória direta.', 'Confira com PrintFlagsFinal qual coletor a JVM escolheu no ambiente real.', 'Meça com -Xlog:gc* e JFR antes de ajustar e mude uma coisa por vez.', 'Escolha o coletor pela meta de vazão ou latência.', 'Dê folga ao heap (conjunto vivo bem abaixo do máximo).', 'Evite caches sem limite e alocações desnecessárias em caminhos quentes.', 'Habilite HeapDumpOnOutOfMemoryError em produção.'],
  mistakes: ['Assumir que a JVM em contêiner usa G1 e a memória toda.', 'Heap apertado em relação ao conjunto vivo.', 'Comparar coletores com uma única execução e concluir um ranking.', 'Ignorar memória fora do heap.', 'Ajustar flags sem medir.', 'Usar finalize.', 'Benchmark sem aquecimento.'],
  market: R`**Entender GC e ergonomia de contêiner** **é o que separa quem resolve OOMKilled e pausas longas de quem aumenta memória por tentativa e erro;** **muito cobrado em vagas de backend Java sênior.**`,
  summary: R`A JVM carrega classes, interpreta e compila com JIT, e gerencia o heap em gerações com coletores Serial, Parallel, G1 e ZGC. Com a mesma carga (conjunto vivo de 200 MB, -Xmx512m, contêiner de 1 GB e 4 CPUs), Serial levou 9.829 ms (93% em GC), Parallel 6.667 ms, G1 6.930 ms e ZGC 10.200 ms, com piores lotes de 184 a 405 ms: heap apertado e uma execução por coletor não permitem um ranking. Em contêiner de 1 GB e 4 CPUs a JVM escolheu SerialGC e heap máximo de 256 MB (25%); com 256 MB e 1 CPU, 126 MB. Com -Xmx200m e 200 MB vivos houve OutOfMemoryError. JFR, heap dump, Shenandoah e metaspace não foram executados.`,
  refs: [REF.gcTuning, REF.jep439, REF.javaCmd, REF.jvms, REF.temurin],
  cards: [
    { q: 'Que coletor e heap a JVM escolheu num contêiner de 1 GB e 4 CPUs?', a: 'SerialGC e MaxHeapSize de 256 MB (25% da memória).' },
    { q: 'O que significa "tempo de GC" alto no ZGC?', a: 'Soma de fases concorrentes (17,5 s) que rodam junto com a aplicação; não é pausa.' },
    { q: 'Por que não dá para concluir um ranking de coletores com o experimento?', a: 'Uma execução por coletor, heap apertado e uma só carga; o resultado depende da aplicação e da meta de latência.' },
    { q: 'O que causa OOMKilled sem OutOfMemoryError?', a: 'Heap mais metaspace, pilhas e memória direta excedendo o limite do contêiner: o kernel encerra o processo.' }
  ]
},
{
  id: 'jv-09', moduleId: 'm3', order: 9, minutes: 90, tags: ['tuning da JVM', 'tamanho do heap', 'sobrecarga de GC', 'flags', 'JFR', 'diagnóstico', 'OutOfMemoryError', 'metodologia'],
  title: 'Tuning da JVM: metodologia, tamanho do heap pela evidência e flags que valem a pena',
  objectives: ['Aplicar uma metodologia de tuning guiada por metas e medições', 'Medir o efeito do tamanho do heap no tempo total, nas coletas e na sobrecarga de GC', 'Escolher flags úteis e evitar o "tuning de culto"', 'Diagnosticar com logs de GC, JFR e jcmd'],
  intro: R`**Tuning da JVM não é uma lista de flags mágicas: é medir, mudar uma coisa e medir de novo.** **O experimento que mais ensina é o do tamanho do heap: com o mesmo programa e conjunto vivo de 200 MB, §-Xmx256m§ levou 20,6 s com 528 coletas (85% do tempo em GC); 320m, 11,0 s; 512m, 6,9 s; 1g, 7,3 s com 73 coletas. Dar folga ao heap vale mais que qualquer flag exótica.**`,
  theory: R`### Metodologia
1. **Defina a meta:** **latência (p99 < X ms), vazão (req/s), consumo de memória, custo.** **Sem meta não há "melhor".**
2. **Meça a linha de base** **sob carga realista e aquecida:** **tempo de resposta por percentil, vazão, CPU, memória, e log de GC** (§-Xlog:gc*:file=gc.log§).
3. **Identifique o gargalo:** **CPU? GC? E/S? bloqueio?** **Em muitos serviços o GC não é o problema; o código (consultas, serialização) é: perfile primeiro (C8.7).**
4. **Mude UMA coisa** **(heap, coletor, tamanho de pool).**
5. **Meça de novo e compare** **(mesma carga; repetições; variabilidade).**
6. **Registre** **a flag, o motivo e a evidência; revise quando o Java ou a carga mudar.**
**Evite o *tuning de culto*:** **copiar uma lista de flags de um blog para outra versão ou carga costuma piorar. As configurações padrão do JDK 21 são boas; ajuste o mínimo.**

### O tamanho do heap (medido; G1, conjunto vivo 200 MB, 60 milhões de operações, contêiner de 1 GB e 4 CPUs)
| -Xmx | Tempo total | Coletas | Tempo de GC | Pior lote |
|---|---|---|---|---|
| **256 MB** | **20.605 ms** | **528** | **17.543 ms (85%)** | **284 ms** |
| **320 MB** | **10.997 ms** | **250** | **8.243 ms (75%)** | **201 ms** |
| **512 MB** | **6.942 ms** | **135** | **4.127 ms (59%)** | **227 ms** |
| **1 GB** | **7.337 ms** | **73** | **3.942 ms (54%)** | **1.043 ms** |
| **200 MB (= conjunto vivo)** | **—** | **—** | **—** | **OutOfMemoryError** |
**Leituras:**
1. **Com o heap só 28% maior que o conjunto vivo (256 MB), o GC consumiu 85% do tempo: cada coleta recupera pouco e roda de novo logo em seguida (*thrashing*).** **Dobrar para 512 MB deu 3x de velocidade.**
2. **Os retornos decrescem:** **de 512 MB para 1 GB o tempo total não melhorou (6,9 s → 7,3 s): menos coletas (135 → 73), mas cada uma mais longa (o pior lote subiu para 1,04 s: heap grande acumula mais lixo e as coletas de regiões antigas demoram).**
3. **Regra de bolso: o heap deve ser 2 a 4 vezes o conjunto vivo** (**medido: ponto de equilíbrio em ≈ 2,5x**) **e o conjunto vivo é o heap APÓS uma coleta completa em regime estável.**

### Flags que valem a pena (e quando)
| Flag | Para quê |
|---|---|
| **§-Xms§ = §-Xmx§** | **evita redimensionar o heap (pausas e comportamento previsível) em serviços de latência** |
| **§-XX:MaxRAMPercentage=75§** | **heap proporcional ao contêiner (padrão: 25%)** |
| **§-XX:+UseG1GC§ / §UseParallelGC§ / §UseZGC -XX:+ZGenerational§** | **escolher o coletor pela meta** |
| **§-XX:MaxGCPauseMillis=N§** | **meta de pausa do G1 (não é garantia)** |
| **§-Xlog:gc*:file=gc.log:time,uptime§** | **logs de GC com tempo (sempre ligado em produção)** |
| **§-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=§** | **heap dump para análise post mortem** |
| **§-XX:+ExitOnOutOfMemoryError§** | **reiniciar o contêiner em vez de seguir em estado inconsistente** |
| **§-XX:ActiveProcessorCount=N§** | **forçar a contagem de CPUs vista pela JVM** |
| **§-XX:MaxMetaspaceSize§, §-Xss§, §-XX:MaxDirectMemorySize§** | **limitar áreas fora do heap** |
| **§-XX:+AlwaysPreTouch§** | **toca a memória na partida (previsibilidade, custo de inicialização)** |
**Flags que raramente ajudam:** **dezenas de parâmetros do G1 (§-XX:G1NewSizePercent§ etc.) sem evidência; §-XX:+UseStringDeduplication§ sem medir; desligar coletas explícitas sem entender o motivo.** **Meça sempre.**

### Tuning para contêineres e serviços
- **Defina requests/limits de memória e deixe folga: heap ≈ 50 a 75% do limite (o resto: metaspace, pilhas × threads, memória direta, código compilado, nativo).**
- **CPU: com limite menor que 1 CPU a ergonomia pode escolher Serial; ajuste conscientemente.**
- **Aquecimento: a JIT leva segundos; em *autoscaling*, instâncias novas começam lentas (CDS/AppCDS, GraalVM native image, CRaC reduzem a partida: não executado).**
- **Threads: número de threads de plataforma × 1 MB de pilha conta na memória.**

### Diagnóstico
- **Logs de GC** (§-Xlog:gc*§): **frequência, pausas, tamanho antes/depois (heap após GC cresce com o tempo? vazamento).**
- **JFR** (§java -XX:+FlightRecorder§ ou §jcmd <pid> JFR.start§): **eventos de GC, alocação, bloqueio, CPU, E/S com custo baixo; abrir no JDK Mission Control.**
- **§jcmd <pid> GC.heap_info§, §GC.class_histogram§, §Thread.print§, §VM.flags§.**
- **§jstat -gcutil <pid> 1s§: ocupação por geração e contadores.**
- **Heap dump + Eclipse MAT: o que retém a memória (caches, listas).**
- **Do lado da aplicação: taxa de alocação (MB/s), heap após GC, pausas, tempo de resposta p99.**

### Antipadrões
- **Aumentar o heap para "resolver" um vazamento (só adia).**
- **Ajustar GC quando o problema é uma consulta lenta.**
- **Heap enorme sem necessidade (pausas longas, custo).**
- **Copiar flags de versões antigas (CMS foi removido; PermGen virou metaspace).**
- **Nenhuma observabilidade de GC em produção.**

### Executado e não executado
**Executado:** **o efeito de -Xmx (256m a 1g e 200m) na mesma carga; ergonomia em contêineres; OOM.** **Não executado:** **JFR, jcmd/jstat/MAT, AppCDS/CRaC/native image, flags de G1 e ZGC em detalhe, ajuste de metaspace.**`,
  concepts: [
    { term: 'Tuning', def: 'Ajuste de parâmetros guiado por metas e medições para melhorar o desempenho.' },
    { term: 'Thrashing de GC', def: 'Situação em que o coletor roda quase continuamente recuperando pouca memória.' },
    { term: 'Conjunto vivo', def: 'Quantidade de memória ocupada por objetos alcançáveis após uma coleta completa.' },
    { term: 'JFR', def: 'Java Flight Recorder: gravador de eventos da JVM de baixo custo para diagnóstico.' },
    { term: 'Heap dump', def: 'Fotografia dos objetos do heap usada para achar retentores e vazamentos.' },
    { term: 'MaxRAMPercentage', def: 'Flag que define o heap máximo como porcentagem da memória disponível.' },
    { term: 'Warm-up', def: 'Período inicial em que o desempenho é menor até a JIT compilar o código quente.' },
    { term: 'AppCDS', def: 'Compartilhamento de dados de classes da aplicação para acelerar a partida da JVM.' }
  ],
  examples: R`**Analogia:** **o tamanho do armário.** **Se o armário só é um pouco maior que as roupas que você sempre usa (conjunto vivo), toda vez que precisa de espaço você arruma tudo de novo (thrashing); com o dobro do espaço você arruma pouco; com um armário gigante a arrumação ocorre menos vezes, mas dura uma tarde inteira (pausa longa).** **E comprar um armário maior não adianta se a causa é uma pilha de roupas que nunca sai (vazamento).**

**Exemplo concreto (medido):** **mesma carga e conjunto vivo de 200 MB: -Xmx256m 20.605 ms (528 coletas, 85% em GC), 320m 10.997 ms, 512m 6.942 ms, 1g 7.337 ms (73 coletas, pior lote 1,04 s); 200m: OutOfMemoryError.**`,
  code: [
    { title: 'Experimento de heap (gc.sh, trecho)', lang: 'bash', code: R`for x in 256m 320m 512m 1g; do
  JVM_OPTS="-Xmx$x -XX:+UseG1GC" DOCKER_OPTS="--memory 1g --cpus 4" ./rodar.sh Alocacao 200 60000000
done`, notes: [{ l: 2, t: 'Mesma carga, uma variável por vez.' }] },
    { title: 'Configuração enxuta para um serviço em contêiner', lang: 'bash', code: R`JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseG1GC \
  -Xlog:gc*:file=/var/log/gc.log:time,uptime -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp -XX:+ExitOnOutOfMemoryError"`, notes: [{ l: 1, t: 'Poucas flags, todas com motivo e observabilidade.' }] }
  ],
  bestPractices: ['Defina a meta e meça a linha de base antes de ajustar.', 'Mude uma coisa por vez e registre a evidência.', 'Dê ao heap 2 a 4 vezes o conjunto vivo e deixe folga ao contêiner.', 'Habilite logs de GC, heap dump em OOM e ExitOnOutOfMemoryError.', 'Prefira os padrões do JDK e ajuste o mínimo.', 'Perfile o código antes de culpar o GC.', 'Revise as flags a cada atualização de Java.'],
  mistakes: ['Copiar flags sem medir.', 'Aumentar o heap para esconder um vazamento.', 'Heap apertado que causa thrashing de GC.', 'Heap gigante e pausas longas.', 'Sem logs de GC em produção.', 'Ignorar memória fora do heap.', 'Ajustar GC quando o gargalo é o código.'],
  market: R`**Tuning guiado por evidência** **é o que se espera de um engenheiro Java sênior;** **mostrar a curva do tamanho do heap (85% de GC com 256 MB)** **é a melhor resposta à pergunta "como você ajustaria a JVM?".**`,
  summary: R`Tuning da JVM é uma metodologia: meta, linha de base, identificar o gargalo, mudar uma coisa, medir de novo e registrar. O experimento do tamanho do heap (G1, conjunto vivo de 200 MB, 60 milhões de operações) mostrou 20.605 ms e 85% do tempo em GC com -Xmx256m, 10.997 ms com 320m, 6.942 ms com 512m e 7.337 ms com 1g (73 coletas, pior lote de 1,04 s), e OutOfMemoryError com 200m: folga de 2 a 4 vezes o conjunto vivo vale mais que flags exóticas. Flags úteis: Xms=Xmx, MaxRAMPercentage, escolha do coletor, logs de GC, heap dump em OOM e ExitOnOutOfMemoryError. JFR, jcmd, MAT, AppCDS e native image não foram executados.`,
  refs: [REF.gcTuning, REF.javaCmd, REF.jep439, REF.javaApi],
  cards: [
    { q: 'Qual a regra de bolso para o tamanho do heap?', a: '2 a 4 vezes o conjunto vivo (medido: 256 MB para 200 MB vivos deu 85% do tempo em GC).' },
    { q: 'Por que o heap de 1 GB não foi mais rápido que o de 512 MB?', a: 'Menos coletas (73 contra 135), porém mais longas (pior lote de 1,04 s): retornos decrescentes.' },
    { q: 'Que flags de diagnóstico ligar em produção?', a: '-Xlog:gc*, HeapDumpOnOutOfMemoryError e ExitOnOutOfMemoryError.' },
    { q: 'O que é tuning de culto?', a: 'Copiar listas de flags sem medir, o que costuma piorar o desempenho em outra versão ou carga.' }
  ]
}
];
