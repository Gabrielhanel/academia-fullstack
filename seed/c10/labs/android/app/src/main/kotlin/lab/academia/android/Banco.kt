package lab.academia.android

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "pedido") data class PedidoEntidade(@PrimaryKey(autoGenerate = true) val id: Long = 0, val cliente: String, val total: Long)

@Dao interface PedidoDao {
    @Insert suspend fun inserir(p: PedidoEntidade): Long
    @Insert suspend fun inserirTodos(ps: List<PedidoEntidade>)
    @Query("SELECT * FROM pedido WHERE cliente = :cliente ORDER BY id") fun porCliente(cliente: String): Flow<List<PedidoEntidade>>
    @Query("SELECT COUNT(*) FROM pedido") suspend fun contar(): Int
    @Transaction suspend fun substituir(cliente: String, ps: List<PedidoEntidade>) { apagar(cliente); inserirTodos(ps) }
    @Query("DELETE FROM pedido WHERE cliente = :cliente") suspend fun apagar(cliente: String)
}

@Database(entities = [PedidoEntidade::class], version = 1, exportSchema = false) abstract class Banco : RoomDatabase() { abstract fun pedidos(): PedidoDao }
