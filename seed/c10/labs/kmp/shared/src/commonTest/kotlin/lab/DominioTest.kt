package lab

import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class DominioTest {
    @Test fun totalDoPedido() {
        val r = total(listOf(Item("A", 2, Dinheiro(1500)), Item("B", 1, Dinheiro(700)))) as Resultado.Ok
        println("RESULTADO KMP em ${plataforma()}: total=${r.valor}; desconto(10000,vip)=${percentualDesconto(10_000, true)}%; vazio=${(total(emptyList()) as Resultado.Falha).motivo}")
        assertEquals(3700, r.valor.centavos)
    }
    @Test fun fronteirasDeDesconto() { assertEquals(0, percentualDesconto(9_999, false)); assertEquals(5, percentualDesconto(10_000, false)); assertEquals(10, percentualDesconto(9_999, true)); assertEquals(15, percentualDesconto(10_000, true)) }
    @Test fun dinheiroNegativoFalha() { var erro: String? = null; try { Dinheiro(-1) } catch (e: IllegalArgumentException) { erro = e.message }; assertEquals("dinheiro negativo", erro) }
    @Test fun flowComTempoVirtual() = runTest { val itens = contador(1000).toList(); println("RESULTADO KMP Flow em ${plataforma()}: ${itens.size} itens, tempo virtual ${testScheduler.currentTime} ms"); assertTrue(itens.size == 1000) }
}
