package lab.loja;

import lab.loja.Dominio.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;

public class Repositorios {
    public interface ClienteRepo extends JpaRepository<Cliente, Long> {}
    public interface PedidoRepo extends JpaRepository<Pedido, Long> {
        @Query("select distinct p from Pedido p join fetch p.cliente join fetch p.itens") List<Pedido> comTudo();
        @EntityGraph(attributePaths = {"cliente", "itens"}) @Query("select p from Pedido p") List<Pedido> comGrafo();
        @Query("select new lab.loja.Dominio$PedidoResumo(p.id, c.nome, size(p.itens), p.totalCentavos) from Pedido p join p.cliente c") List<PedidoResumo> resumos();
        @Query("select p from Pedido p join fetch p.cliente") List<Pedido> comCliente();
        List<Pedido> findByClienteId(@Param("id") Long id);
    }
}
