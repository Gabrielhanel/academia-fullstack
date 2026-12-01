package lab;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PrecoServicoTest {
    @Mock Cotacao cotacao;
    @Mock Auditoria auditoria;

    private Carrinho carrinhoDe(long centavos) { var c = new Carrinho(); c.adicionar(new Item("A", 1, centavos)); return c; }

    @Test void convertePelaCotacaoEAudita() throws Exception {
        when(cotacao.taxa("USD")).thenReturn(5.0);
        long r = new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(5000), false, "USD");
        assertEquals(1000, r);
        verify(auditoria).registrar("total-USD", 1000);
        verifyNoMoreInteractions(auditoria);
    }

    @Test void brlNaoConsultaACotacao() {
        long r = new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(5000), false, "BRL");
        assertEquals(5000, r);
        verifyNoInteractions(cotacao);
    }

    @Test void tentaDeNovoUmaVezEDepoisConverte() throws Exception {
        when(cotacao.taxa("EUR")).thenThrow(new Cotacao.CotacaoIndisponivel("fora")).thenReturn(6.0);
        long r = new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(6000), false, "EUR");
        assertEquals(1000, r);
        verify(cotacao, times(2)).taxa("EUR");
    }

    @Test void falhaDuasVezesLancaEAudita() throws Exception {
        when(cotacao.taxa("EUR")).thenThrow(new Cotacao.CotacaoIndisponivel("fora"));
        var e = assertThrows(IllegalStateException.class, () -> new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(6000), false, "EUR"));
        assertEquals("cotação indisponível para EUR", e.getMessage());
        assertInstanceOf(Cotacao.CotacaoIndisponivel.class, e.getCause());
        verify(auditoria).registrar("falha-cotacao", 0);
    }

    @Test void capturaOArgumentoAuditado() throws Exception {
        when(cotacao.taxa("USD")).thenReturn(4.0);
        new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(4000), true, "USD");   // 4000 - 10% = 3600 / 4 = 900
        ArgumentCaptor<Long> valor = ArgumentCaptor.forClass(Long.class);
        verify(auditoria).registrar(eq("total-USD"), valor.capture());
        assertEquals(900L, valor.getValue());
    }

    @Test void spyEmObjetoReal() {
        var real = new java.util.ArrayList<String>();
        var espiao = spy(real);
        espiao.add("x");
        verify(espiao).add("x");
        assertEquals(1, espiao.size());
    }
}
