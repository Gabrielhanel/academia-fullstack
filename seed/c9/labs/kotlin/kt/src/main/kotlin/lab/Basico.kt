package lab

import kotlin.system.measureNanoTime

data class Pedido(val id: Long, val cliente: String?, val itens: List<Int> = emptyList())

sealed interface Resultado<out T> {
    data class Ok<T>(val valor: T) : Resultado<T>
    data class Erro(val mensagem: String) : Resultado<Nothing>
}

fun <T> Resultado<T>.descrever(): String = when (this) {           // when exaustivo: sem else
    is Resultado.Ok -> "ok($valor)"
    is Resultado.Erro -> "erro($mensagem)"
}

fun String.slug(): String = lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')    // função de extensão

fun dividir(a: Int, b: Int): Resultado<Int> = if (b == 0) Resultado.Erro("divisão por zero") else Resultado.Ok(a / b)

class Config(val nome: String) { val pesado: String by lazy { println("  (calculando pesado uma vez)"); nome.uppercase() } }

fun main() {
    println("== Nulidade no sistema de tipos")
    val p = Pedido(1, null)
    println("  cliente?.length = ${p.cliente?.length} · com elvis: ${p.cliente?.length ?: -1}")
    val c: String? = p.cliente
    println("  código que não compila: val n: Int = c.length  (Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver)")
    try { c!!.length } catch (e: NullPointerException) { println("  c!! lança ${e::class.simpleName}") }
    println("== Interoperabilidade: tipos de plataforma (valores vindos de Java não têm garantia de nulidade)")
    try { val v: String = System.getenv("VARIAVEL_QUE_NAO_EXISTE"); println(v) } catch (e: NullPointerException) { println("  atribuir um null do Java a String lança ${e::class.simpleName} na ATRIBUIÇÃO: ${e.message?.take(60)}") }
    val seguro: String? = System.getenv("VARIAVEL_QUE_NAO_EXISTE"); println("  declarando String? o null é tratado: ${seguro ?: "ausente"}")
    println("== data class, copy e destructuring")
    val a = Pedido(1, "ana", listOf(1, 2)); val b = a.copy(cliente = "bia"); val (id, cli) = a
    println("  $a == ${a.copy()} ? ${a == a.copy()} · copy: $b · desestruturado: id=$id cliente=$cli · === ${a === a.copy()}")
    println("== sealed + when exaustivo")
    println("  ${dividir(10, 2).descrever()} · ${dividir(1, 0).descrever()}")
    println("== extensão e valores padrão: \"Olá, Mundo Kotlin!\".slug() = ${"Olá, Mundo Kotlin!".slug()}")
    println("== lazy"); val cfg = Config("x"); println("  antes"); println("  ${cfg.pesado} ${cfg.pesado}")
    println("== Coleções: List (ansioso) x Sequence (preguiçoso): os 3 primeiros pares ao quadrado de 1..N")
    try { (1..10_000_000).toList().map { it * it.toLong() }.take(3); println("  List com N = 10.000.000 coube no heap") } catch (e: OutOfMemoryError) { println("  List com N = 10.000.000: OutOfMemoryError com heap máximo de ${Runtime.getRuntime().maxMemory() shr 20} MB (cada etapa cria uma lista de objetos Long)") }
    println("  Sequence com N = 10.000.000: ${(1..10_000_000).asSequence().map { it * it.toLong() }.filter { it % 2 == 0L }.take(3).toList()} sem alocar listas intermediárias")
    val tl = DoubleArray(5); val ts = DoubleArray(5); var sink = 0L
    for (k in 0 until 5) {
        tl[k] = measureNanoTime { sink += (1..2_000_000).toList().map { it * it.toLong() }.filter { it % 2 == 0L }.take(3).sum() } / 1e6
        ts[k] = measureNanoTime { sink += (1..2_000_000).asSequence().map { it * it.toLong() }.filter { it % 2 == 0L }.take(3).sum() } / 1e6
    }
    tl.sort(); ts.sort(); println("  N = 2.000.000 (mediana de 5): List %.1f ms · Sequence %.3f ms (resultado %d)".format(tl[2], ts[2], sink % 100))
    println("== Imutabilidade: val x var, List x MutableList")
    val lista = listOf(1, 2, 3); val mutavel = lista.toMutableList().also { it.add(4) }
    println("  listOf é uma VISÃO somente leitura (o tipo List não expõe add): ${lista} · cópia mutável: $mutavel")
    println("== Kotlin e a JVM: a classe gerada")
    println("  Pedido é final por padrão em Kotlin: ${java.lang.reflect.Modifier.isFinal(Pedido::class.java.modifiers)} (proxies do Spring exigem open/allopen)")
}
