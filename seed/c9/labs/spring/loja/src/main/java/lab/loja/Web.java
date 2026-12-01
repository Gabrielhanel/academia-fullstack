package lab.loja;

import lab.loja.Dominio.*;
import lab.loja.Repositorios.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;

@RestController
public class Web {
    final PedidoRepo pedidos;
    public Web(PedidoRepo p) { this.pedidos = p; }
    @GetMapping("/publico/ping") public Map<String, Object> ping() { return Map.of("ok", true, "thread", Thread.currentThread().toString()); }
    @GetMapping("/publico/espera") public Map<String, Object> espera(@RequestParam(defaultValue = "100") long ms) throws InterruptedException { Thread.sleep(ms); return Map.of("esperou", ms, "virtual", Thread.currentThread().isVirtual()); }
    @GetMapping("/api/pedidos/{id}") public PedidoResumo pedido(@PathVariable Long id) {
        return pedidos.resumos().stream().filter((r) -> r.id().equals(id)).findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
    @GetMapping("/admin/relatorio") @PreAuthorize("hasRole('ADMIN')") public Map<String, Object> relatorio() { return Map.of("pedidos", pedidos.count()); }
}
