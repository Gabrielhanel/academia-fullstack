# Laboratório C9.1 — Java

Executado em 2026-11-30. **Não há JDK no host**: todo código foi compilado e executado no contêiner oficial `eclipse-temurin:21-jdk` (OpenJDK Temurin 21.0.13.1 LTS, imagem baixada pela onda; `docker run --rm`, código montado somente leitura, sem tocar em recursos preexistentes). Máquina de 8 núcleos sob carga variável; os testes de GC usaram `--memory 1g --cpus 4`. Cada programa em `src/` é executado com `./rodar.sh <Classe> [args]` (opções: `JVM_OPTS`, `DOCKER_OPTS`); `gc.sh` roda a comparação de coletores. Medições simples com `System.nanoTime` e mediana de repetições; **não é JMH**: servem para ordens de grandeza e comportamentos, não para microbenchmarks precisos. Dados sintéticos.

## Resultados

### Sintaxe e Java moderno (`Sintaxe.java`)
Records, interface selada com `switch` exaustivo (sem `default`) e padrões com guarda (`case Integer i when i > 100`), blocos de texto, `equals`/`hashCode` de records, `==` em strings (literais iguais, `new String` diferente), cache de `Integer` (127 → `true`, 128 → `false`), estouro silencioso de `int` (`MAX_VALUE + 1 = -2147483648`; `Math.addExact` lança `ArithmeticException`), `0.1 + 0.2 = 0.30000000000000004` x `BigDecimal` 0.3.

### Orientação a objetos (`Oo.java`)
Ordem de inicialização: bloco estático → bloco de instância → construtor da superclasse; **o método sobrescrito chamado no construtor da superclasse viu `taxa() = 0.0` (campo da subclasse ainda não inicializado) e depois 1.5**. Sobrecarga é resolvida pelo tipo estático (`Object o = "texto"` escolhe `Object`); método `default` de interface; **`equals` sem `hashCode`: `HashSet.contains` deu `false` para o mesmo CPF; com `hashCode`, `true`**; record com cópia defensiva.

### Coleções (`Colecoes.java`, n = 20.000, mediana de 5)
`ArrayList`: `get(i)` aleatório 4,05 ms, `add(0, x)` 217,21 ms; `LinkedList`: 726,55 ms e 0,98 ms. **`HashMap` com `hashCode` constante (sem `Comparable`): inserir 20.000 chaves 10.597 ms e buscar 10.801 ms, contra 25 e 15 ms com `hashCode` bom.** `HashMap`/`TreeMap`/`LinkedHashMap` (200.000 inteiros): put 163/193/400 ms. `List.of(...).add` → `UnsupportedOperationException`; remover durante o `for-each` de `[1, 2, 3]`: removendo 1 → `ConcurrentModificationException`, **removendo 2 (penúltimo) → sem exceção** (resultado `[1, 3]`), removendo 3 → exceção.

### Genéricos (`Genericos.java`)
Apagamento: `List<String>.class == List<Integer>.class` é `true`; poluição do heap por tipo bruto causa `ClassCastException` **na leitura**, não na escrita; PECS (`? extends` produtor, `? super` consumidor); arrays são covariantes (`ArrayStoreException`), genéricos invariantes.

### Streams (`Streams.java`, mediana de 5)
Laziness: `findFirst` processou só `[f5, m5]`. **Soma de 1..20.000.000: `Stream<Integer>` com boxing 1.238 ms, `IntStream` 26 ms, laço `for` 52 ms** (o laço ficou acima do `IntStream`: ruído de JIT, não um resultado a generalizar). **Paralelo x sequencial: contar primos < 3 milhões (CPU) 5.332 ms x 1.245 ms (8 núcleos); somar 1.000 números 0,13 ms x 0,56 ms (paralelo mais lento).** `groupingBy`, `mapping`, `partitioningBy`.

### Multithreading (`Threads.java`, 8 threads × 2.000.000 incrementos)
`int` sem proteção: **correto em apenas 2 das 5 execuções** (a JIT pode fundir o laço e esconder a corrida em algumas execuções; menor resultado 2.831.484, perdeu até 13,2 milhões); `volatile int` (não é atômico): 0 de 5 corretas, perdeu até 12,8 milhões, 1.405 ms; `synchronized` 721 ms (correto); `AtomicInteger` 1.821 ms (correto); **`LongAdder` 125 ms (correto)**. Visibilidade: sem `volatile` o laço de espera não terminou em 2 s; com `volatile` terminou. Deadlock (dois locks em ordem oposta): `findDeadlockedThreads` achou 2 threads (ambas `BLOCKED`).

### Concorrência (`Concorrencia.java`)
10.000 tarefas que bloqueiam 100 ms: pool de 8 threads 125.294 ms; de 200: 5.122 ms; de 1.000: 1.430 ms; **threads virtuais (uma por tarefa): 455 ms; 100.000 tarefas: 2.496 ms**. Tarefas de CPU (64 × 4 milhões de iterações): pool de 1: 1.913 ms; 4: 446; 8: 294; 32: 272; 128: 285 (o ganho para em ≈ núcleos). `CompletableFuture`: paralelo 211 ms x sequência 402 ms; `exceptionally`, `anyOf`, `orTimeout` (`CompletionException`). `ConcurrentHashMap.merge` 188 ms x `synchronizedMap` 351 ms (soma correta 1.000.000). `Semaphore(3)`: pico simultâneo 3; a interrupção limpa a flag ao lançar `InterruptedException`.

### JVM, GC e tuning (`Alocacao.java`, `gc.sh`; contêiner de 1 GB e 4 CPUs; **uma execução por configuração**)
Carga: conjunto vivo de 200 MB renovado aos poucos + lixo de vida curta, 60 milhões de operações. **Coletores com `-Xmx512m`:** Serial 9.829 ms, 64 coletas (9.132 ms), lote p99 83,7 µs, máx 405 ms; Parallel 6.667 ms, 92 coletas, máx 213 ms; **G1 6.930 ms, 136 coletas (4.126 ms), máx 218 ms**; ZGC geracional 10.200 ms, 303 ciclos (17.528 ms somando fases concorrentes), máx 184 ms. **Tamanho do heap (G1):** `-Xmx256m` 20.605 ms e 528 coletas (17.543 ms de GC: ≈ 85% do tempo); 320m 10.997 ms e 250 coletas; 512m 6.942 ms e 135; 1g 7.337 ms e 73 coletas (máx 1.043 ms). **`-Xmx200m` com 200 MB vivos: `OutOfMemoryError: Java heap space`.** **Ergonomia em contêiner:** com `--memory 1g --cpus 4` a JVM escolheu **SerialGC** e `MaxHeapSize` de 256 MB (`MaxRAMPercentage` 25%); com 256 MB e 1 CPU, SerialGC e heap máximo de 126 MB.
Observação de método: a primeira versão dos scripts passou os argumentos na ordem errada e falhou com `ClassNotFoundException: 200`; corrigida. As pausas máximas variam entre execuções: tratam-se de ordens de grandeza (100–400 ms nesta carga e heap), não de ranking de coletores.

## Não executado
JMH, JFR e perfilamento com `async-profiler`, `jcmd`/`jmap`/heap dumps, Shenandoah, Epsilon, GraalVM/native image, Project Loom estruturado (`StructuredTaskScope`, em prévia), Java Flight Recorder em produção, JPMS (módulos), JNI, tuning de JIT.

## Limitações
Contêiner com CPU e memória limitados e máquina sob carga; uma execução por configuração nos testes de GC; sem aquecimento controlado fora do descarte de 200 lotes; `System.nanoTime` mede o relógio do contêiner.
