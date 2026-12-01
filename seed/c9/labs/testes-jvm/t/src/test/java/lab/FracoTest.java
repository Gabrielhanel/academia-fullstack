package lab;
import org.junit.jupiter.api.Test;
/** Cobre 100% das linhas de Desconto e Carrinho, mas SEM afirmar nada: o exemplo do teste que passa sempre. */
class FracoTest {
    @Test void executaTudoSemVerificar() {
        var c = new Carrinho();
        c.adicionar(new Item("A", 2, 6000));
        c.total(true); c.total(false); c.subtotal(); c.itens();
        try { c.adicionar(new Item("B", 0, 1)); } catch (IllegalArgumentException e) { /* ignora */ }
        Desconto.percentual(10_000, true); Desconto.percentual(9_999, false);
    }
}
