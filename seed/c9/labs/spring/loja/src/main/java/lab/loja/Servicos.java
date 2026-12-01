package lab.loja;

import lab.loja.Dominio.*;
import lab.loja.Repositorios.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Servicos {
    final PedidoRepo pedidos;
    public Servicos(PedidoRepo p) { this.pedidos = p; }
    @Transactional public void aumentar(Long id, long centavos) { Pedido p = pedidos.findById(id).orElseThrow(); p.totalCentavos += centavos; }
    @Transactional public void gravarComFalha(Long id) { aumentar(id, 100); throw new IllegalStateException("falha depois de alterar"); }
    // Armadilha: chamada interna (this.) não passa pelo proxy; @Transactional do método chamado é ignorado.
    public void chamadaInterna(Long id) { this.aumentarComTx(id); }
    @Transactional public void aumentarComTx(Long id) { aumentar(id, 1); }
}
