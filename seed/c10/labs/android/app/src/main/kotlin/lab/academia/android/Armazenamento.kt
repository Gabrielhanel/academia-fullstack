package lab.academia.android

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class Preferencias(private val store: DataStore<Preferences>) {
    private val tema = stringPreferencesKey("tema"); private val vezes = intPreferencesKey("vezes")
    val temaFlow: Flow<String> = store.data.map { it[tema] ?: "claro" }
    suspend fun definirTema(t: String) { store.edit { it[tema] = t } }
    suspend fun incrementar(): Int { var novo = 0; store.edit { novo = (it[vezes] ?: 0) + 1; it[vezes] = novo }; return novo }
}
