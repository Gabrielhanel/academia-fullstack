package lab.academia.android

import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.test.core.app.ActivityScenario
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class CicloEDadosTest {
    @Test fun `ciclo de vida da Activity e recriacao`() {
        val log = mutableListOf<String>()
        val sc = ActivityScenario.launch(MainActivity::class.java)
        sc.onActivity { a -> a.lifecycle.addObserver(LifecycleEventObserver { _, e -> log += e.name.removePrefix("ON_") }) }
        sc.moveToState(Lifecycle.State.STARTED); sc.moveToState(Lifecycle.State.RESUMED)
        var antes = 0; var depois = 0
        sc.onActivity { antes = System.identityHashCode(it) }
        sc.recreate()
        sc.onActivity { depois = System.identityHashCode(it) }
        sc.moveToState(Lifecycle.State.DESTROYED)
        println("RESULTADO ciclo de vida (Robolectric): eventos observados após registrar = $log; recreate() criou outra instância da Activity = ${antes != depois}")
    }

    @Test fun `DataStore grava, le e serializa atualizacoes concorrentes`() = runBlocking {
        val arq = File.createTempFile("prefs", ".preferences_pb").also { it.delete() }
        val p = Preferencias(PreferenceDataStoreFactory.create { arq })
        val padrao = p.temaFlow.first(); p.definirTema("escuro"); val novo = p.temaFlow.first()
        val resultados = (1..100).map { async { p.incrementar() } }.awaitAll().sorted()
        println("RESULTADO DataStore: tema padrão=$padrao → depois de gravar=$novo; 100 incrementos concorrentes → último=${resultados.last()} (sem perda: ${resultados == (1..100).toList()}); arquivo existe=${arq.exists()}")
        assertEquals("escuro", novo); arq.delete(); Unit
    }
}
