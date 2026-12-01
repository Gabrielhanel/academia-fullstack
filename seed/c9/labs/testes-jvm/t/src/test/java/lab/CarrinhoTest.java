package lab;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.time.Duration;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.io.TempDir;

@DisplayName("Carrinho e descontos")
class CarrinhoTest {
    static final List<String> ordem = new ArrayList<>();
    Carrinho carrinho;

    @BeforeAll static void antesDeTodos() { ordem.add("beforeAll"); }
    @AfterAll static void depoisDeTodos() { ordem.add("afterAll"); System.out.println("CICLO DE VIDA: " + ordem); }
    @BeforeEach void antes() { ordem.add("beforeEach"); carrinho = new Carrinho(); }
    @AfterEach void depois() { ordem.add("afterEach"); }

    @Test void subtotalSomaQuantidadeVezesPreco() {
        carrinho.adicionar(new Item("A", 2, 1500)); carrinho.adicionar(new Item("B", 1, 700));
        assertEquals(3700, carrinho.subtotal());
    }

    @Test void quantidadeInvalidaLancaExcecaoComMensagem() {
        var e = assertThrows(IllegalArgumentException.class, () -> carrinho.adicionar(new Item("A", 0, 100)));
        assertEquals("quantidade deve ser positiva", e.getMessage());
    }

    @ParameterizedTest(name = "subtotal {0}, vip {1} -> {2}%")
    @CsvSource({"9999,false,0", "10000,false,5", "9999,true,10", "10000,true,15", "0,false,0", "1000000,true,15"})
    void percentualNasFronteiras(long subtotal, boolean vip, int esperado) {
        assertEquals(esperado, Desconto.percentual(subtotal, vip));
    }

    @ParameterizedTest @ValueSource(longs = {10_000, 20_000, 99_999})
    void totalComDescontoNuncaSuperaOSubtotal(long subtotal) {
        assertThat(Desconto.aplicar(subtotal, true)).isLessThan(subtotal).isPositive();
    }

    @Test void totalCompleto() {
        carrinho.adicionar(new Item("A", 4, 3000));
        assertAll("12000 com VIP",
            () -> assertEquals(12000, carrinho.subtotal()),
            () -> assertEquals(15, Desconto.percentual(carrinho.subtotal(), true)),
            () -> assertEquals(10200, carrinho.total(true)));
    }

    @Test void listaDeItensEImutavel() {
        carrinho.adicionar(new Item("A", 1, 100));
        assertThrows(UnsupportedOperationException.class, () -> carrinho.itens().add(new Item("B", 1, 1)));
    }

    @Test @Timeout(value = 1) void rapidoEmAssertTimeout() {
        assertTimeout(Duration.ofMillis(500), () -> { for (int i = 0; i < 1000; i++) carrinho.adicionar(new Item("X" + i, 1, 1)); });
    }

    @Test void arquivosTemporariosSaoLimpos(@TempDir Path dir) throws Exception {
        Path f = dir.resolve("pedido.txt"); Files.writeString(f, "12000");
        assertEquals("12000", Files.readString(f));
    }

    @Nested @DisplayName("quando está vazio") class Vazio {
        @Test void subtotalZero() { assertEquals(0, carrinho.subtotal()); }
        @Test void totalZero() { assertEquals(0, carrinho.total(true)); }
    }

    @Test @Disabled("exemplo de teste desabilitado: precisa de motivo e de dono") void pendente() { fail(); }
}
