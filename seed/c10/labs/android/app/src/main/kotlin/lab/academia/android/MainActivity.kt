package lab.academia.android

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme { Contador() } }
    }
}

@Composable
fun Contador(inicial: Int = 0) {
    var n by rememberSaveable { mutableIntStateOf(inicial) }
    Column(Modifier.padding(16.dp)) {
        Text("Cliques: $n", modifier = Modifier.testTag("n"))
        Button(onClick = { n++ }, modifier = Modifier.testTag("somar")) { Text("Somar") }
    }
}

@Composable
fun TelaPedidos(vm: PedidosViewModel) {
    val ui by vm.ui.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { vm.carregar() }
    when (val s = ui) {
        PedidosUi.Carregando -> Text("Carregando", Modifier.testTag("estado"))
        is PedidosUi.Dados -> Column { s.itens.forEach { Text(it) } }
        is PedidosUi.Erro -> Text("Erro: ${s.mensagem}", Modifier.testTag("estado"))
    }
}
