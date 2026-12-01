package lab.academia.android

import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flow

sealed interface Resultado<out T> { data class Ok<T>(val valor: T) : Resultado<T>; data class Falha(val motivo: String) : Resultado<Nothing> }

interface PedidosRepositorio { suspend fun listar(): Resultado<List<String>> }

class RepositorioFalso(private val respostas: ArrayDeque<Resultado<List<String>>>, val atrasoMs: Long = 0) : PedidosRepositorio {
    var chamadas = 0
    override suspend fun listar(): Resultado<List<String>> { chamadas++; if (atrasoMs > 0) delay(atrasoMs); return respostas.removeFirstOrNull() ?: Resultado.Falha("sem resposta") }
}

/** Estado de UI imutável e selado (UDF). */
sealed interface PedidosUi {
    data object Carregando : PedidosUi
    data class Dados(val itens: List<String>) : PedidosUi
    data class Erro(val mensagem: String) : PedidosUi
}

fun contador(ate: Int): Flow<Int> = flow { for (i in 1..ate) { delay(1); emit(i) } }
