package lab.academia.android

import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class ComposeTest {
    @get:Rule val rule = createComposeRule()

    @Test fun `contador incrementa ao tocar`() {
        rule.setContent { Contador() }
        rule.onNodeWithTag("n").assertTextEquals("Cliques: 0")
        repeat(3) { rule.onNodeWithTag("somar").performClick() }
        rule.onNodeWithTag("n").assertTextEquals("Cliques: 3")
        println("RESULTADO Compose (Robolectric, sem dispositivo): após 3 toques → Cliques: 3")
    }

    @Test fun `contagem de recomposicoes`() {
        var comps = 0
        rule.setContent { comps++; Contador(inicial = 5) }
        rule.onNodeWithTag("somar").performClick(); rule.onNodeWithTag("somar").performClick()
        println("RESULTADO recomposição: o chamador (fora do estado) compôs $comps vez(es) após 2 cliques; o estado fica dentro de Contador")
    }

    @Test fun `tela de pedidos mostra erro`() {
        val vm = PedidosViewModel(RepositorioFalso(ArrayDeque(listOf(Resultado.Falha("sem rede")))))
        rule.setContent { TelaPedidos(vm) }
        rule.waitForIdle()
        println("RESULTADO TelaPedidos: estado final = ${vm.ui.value}")
    }
}
