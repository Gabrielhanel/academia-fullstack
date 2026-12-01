package lab.academia.android

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class PedidosViewModel(private val repo: PedidosRepositorio) : ViewModel() {
    private val _ui = MutableStateFlow<PedidosUi>(PedidosUi.Carregando)
    val ui: StateFlow<PedidosUi> = _ui.asStateFlow()
    fun carregar() {
        _ui.value = PedidosUi.Carregando
        viewModelScope.launch {
            _ui.value = when (val r = repo.listar()) { is Resultado.Ok -> PedidosUi.Dados(r.valor); is Resultado.Falha -> PedidosUi.Erro(r.motivo) }
        }
    }
}
