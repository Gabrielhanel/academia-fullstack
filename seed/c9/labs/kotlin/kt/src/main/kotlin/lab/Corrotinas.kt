package lab

import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.util.concurrent.atomic.AtomicInteger
import kotlin.system.measureTimeMillis

fun heapMB() = (Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory()) / (1024 * 1024)

fun main() = runBlocking {
    println("== Corrotinas que suspendem 100 ms (delay), ${Runtime.getRuntime().availableProcessors()} núcleos")
    for (n in listOf(10_000, 100_000, 1_000_000)) {
        System.gc(); val antes = heapMB(); var durante = 0L
        val t = measureTimeMillis { coroutineScope { repeat(n) { launch { delay(100); if (it == 0) durante = heapMB() } } } }
        println("  %,9d corrotinas: %6d ms · heap ao final ≈ %d MB (antes %d MB)".format(n, t, heapMB(), antes))
    }
    println("== Bloquear (Thread.sleep 100 ms) em 200 corrotinas: depende do dispatcher")
    suspend fun bloqueantes(d: CoroutineDispatcher) = measureTimeMillis { coroutineScope { repeat(200) { launch(d) { Thread.sleep(100) } } } }
    println("  Dispatchers.Default (${Runtime.getRuntime().availableProcessors()} threads): ${bloqueantes(Dispatchers.Default)} ms · Dispatchers.IO (até 64): ${bloqueantes(Dispatchers.IO)} ms · limitedParallelism(200): ${bloqueantes(Dispatchers.IO.limitedParallelism(200))} ms · delay() no lugar de sleep: ${measureTimeMillis { coroutineScope { repeat(200) { launch { delay(100) } } } }} ms")
    println("== Concorrência estruturada e cancelamento")
    val eventos = mutableListOf<String>()
    try { coroutineScope { launch { try { delay(1000); eventos += "irmã terminou" } catch (e: CancellationException) { eventos += "irmã cancelada"; throw e } }; launch { delay(50); throw IllegalStateException("falha do filho") } } } catch (e: Exception) { eventos += "scope lançou ${e::class.simpleName}" }
    println("  coroutineScope (falha de um filho cancela os irmãos): $eventos")
    val ev2 = mutableListOf<String>()
    supervisorScope { val f = launch(CoroutineExceptionHandler { _, e -> ev2 += "tratada ${e::class.simpleName}" }) { delay(50); throw IllegalStateException("x") }; launch { delay(200); ev2 += "irmã sobreviveu" }; f.join() }
    println("  supervisorScope (filhos independentes): $ev2")
    println("== withTimeout e backpressure com Flow")
    val r = withTimeoutOrNull(100) { delay(1000); "terminou" }
    println("  withTimeoutOrNull(100) em tarefa de 1 s: $r")
    suspend fun rodar(nome: String, f: Flow<Int>) { var lidos = 0; val t = measureTimeMillis { f.collect { delay(10); lidos++ } }; println("  %-34s produtor 100 itens a cada 1 ms, consumidor 10 ms: %5d ms · itens processados %d".format(nome, t, lidos)) }
    val fonte = flow { for (i in 1..100) { emit(i); delay(1) } }
    rodar("sem buffer (sequencial)", fonte); rodar("buffer()", fonte.buffer()); rodar("conflate() (descarta os intermediários)", fonte.conflate())
    println("== Estado compartilhado: 100 corrotinas × 10.000 incrementos em Dispatchers.Default")
    var simples = 0; val mutex = Mutex(); var comMutex = 0; val atomico = AtomicInteger()
    val t2 = measureTimeMillis { coroutineScope { repeat(100) { launch(Dispatchers.Default) { repeat(10_000) { simples++ } } } } }
    val t3 = measureTimeMillis { coroutineScope { repeat(100) { launch(Dispatchers.Default) { repeat(10_000) { mutex.withLock { comMutex++ } } } } } }
    val t4 = measureTimeMillis { coroutineScope { repeat(100) { launch(Dispatchers.Default) { repeat(10_000) { atomico.incrementAndGet() } } } } }
    println("  var sem proteção: $simples de 1000000 (${t2} ms) · Mutex: $comMutex (${t3} ms) · AtomicInteger: ${atomico.get()} (${t4} ms)")
    val c1 = java.util.concurrent.atomic.AtomicLong(); val job = launch(Dispatchers.Default) { while (true) { c1.incrementAndGet() } }          // laço sem ponto de suspensão: não coopera
    delay(100); job.cancel(); delay(100); val antes = c1.get(); delay(300); val depois = c1.get()
    println("  laço sem ponto de suspensão após cancel(): estado do Job isActive = ${job.isActive}, mas o contador ainda avançou ${depois - antes} em 300 ms (a thread continua gastando CPU)")
    val c2 = java.util.concurrent.atomic.AtomicLong(); val job2 = launch(Dispatchers.Default) { while (isActive) { c2.incrementAndGet() } }      // coopera verificando isActive
    delay(100); job2.cancel(); delay(100); val a2 = c2.get(); delay(300); println("  o mesmo laço verificando isActive: o contador avançou ${c2.get() - a2} em 300 ms depois do cancel (parou)")
    System.exit(0)
}
