package lab.academia.android

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class RoomTest {
    @Test fun `room em memoria com Flow e transacao`() = runBlocking {
        val ctx = ApplicationProvider.getApplicationContext<Context>()
        val banco = Room.inMemoryDatabaseBuilder(ctx, Banco::class.java).allowMainThreadQueries().build()
        val dao = banco.pedidos()
        dao.inserir(PedidoEntidade(cliente = "ana", total = 1200)); dao.inserir(PedidoEntidade(cliente = "bia", total = 99))
        val antes = dao.porCliente("ana").first()
        dao.substituir("ana", listOf(PedidoEntidade(cliente = "ana", total = 1), PedidoEntidade(cliente = "ana", total = 2)))
        val depois = dao.porCliente("ana").first()
        val t0 = System.nanoTime(); dao.inserirTodos(List(1000) { PedidoEntidade(cliente = "x", total = it.toLong()) }); val ms = (System.nanoTime() - t0) / 1_000_000
        println("RESULTADO Room (JVM/Robolectric): ana antes=${antes.map { it.total }} depois da transação=${depois.map { it.total }}; total de linhas=${dao.contar()}; inserirTodos(1000) em ≈ $ms ms (uma transação implícita)")
        assertEquals(listOf(1L, 2L), depois.map { it.total }); banco.close()
    }
}
