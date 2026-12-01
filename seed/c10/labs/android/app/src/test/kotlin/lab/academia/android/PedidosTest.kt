package lab.academia.android

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class PedidosTest {
    private val dispatcher = StandardTestDispatcher()
    @Before fun antes() { Dispatchers.setMain(dispatcher) }
    @After fun depois() { Dispatchers.resetMain() }

    @Test fun `ViewModel emite Carregando e depois Dados`() = runTest(dispatcher) {
        val repo = RepositorioFalso(ArrayDeque(listOf(Resultado.Ok(listOf("a", "b")))), atrasoMs = 100)
        val vm = PedidosViewModel(repo)
        val estados = mutableListOf<PedidosUi>()
        val job = launch { vm.ui.collect { estados += it } }
        advanceUntilIdle(); vm.carregar(); advanceTimeBy(50); val meio = vm.ui.value; advanceUntilIdle()
        println("RESULTADO ViewModel: estado aos 50 ms=$meio; final=${vm.ui.value}; estados observados=${estados.map { it::class.simpleName }}; chamadas ao repositório=${repo.chamadas}")
        assertEquals(PedidosUi.Dados(listOf("a", "b")), vm.ui.value); job.cancel()
    }

    @Test fun `falha do repositório vira estado de erro`() = runTest(dispatcher) {
        val vm = PedidosViewModel(RepositorioFalso(ArrayDeque(listOf(Resultado.Falha("sem rede")))))
        vm.carregar(); advanceUntilIdle()
        println("RESULTADO falha: ${vm.ui.value}")
        assertEquals(PedidosUi.Erro("sem rede"), vm.ui.value)
    }

    @Test fun `tempo virtual dos testes de coroutines`() = runTest {
        val t0 = System.nanoTime()
        val itens = contador(1000).toList()
        val real = (System.nanoTime() - t0) / 1_000_000
        println("RESULTADO runTest: Flow de 1.000 itens com delay(1) cada = ${itens.size} itens; tempo virtual ${testScheduler.currentTime} ms; tempo real ≈ $real ms")
        assertEquals(1000, itens.size)
    }
}
