package lab

import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

/** Domínio compartilhado: roda igual na JVM (Android/backend) e em JavaScript (e, com macOS, em iOS). */
@kotlin.jvm.JvmInline value class Dinheiro(val centavos: Long) {
    init { require(centavos >= 0) { "dinheiro negativo" } }
    operator fun plus(o: Dinheiro) = Dinheiro(centavos + o.centavos)
    override fun toString() = "R$ ${centavos / 100}.${(centavos % 100).toString().padStart(2, '0')}"
}
data class Item(val sku: String, val quantidade: Int, val preco: Dinheiro)
sealed interface Resultado<out T> { data class Ok<T>(val valor: T) : Resultado<T>; data class Falha(val motivo: String) : Resultado<Nothing> }
fun total(itens: List<Item>): Resultado<Dinheiro> {
    if (itens.isEmpty()) return Resultado.Falha("pedido sem itens")
    if (itens.any { it.quantidade <= 0 }) return Resultado.Falha("quantidade deve ser positiva")
    return Resultado.Ok(itens.fold(Dinheiro(0)) { s, i -> s + Dinheiro(i.preco.centavos * i.quantidade) })
}
fun percentualDesconto(subtotal: Long, vip: Boolean): Int = minOf((if (vip) 10 else 0) + (if (subtotal >= 10_000) 5 else 0), 15)
fun contador(ate: Int): Flow<Int> = flow { for (i in 1..ate) { delay(1); emit(i) } }
expect fun plataforma(): String
