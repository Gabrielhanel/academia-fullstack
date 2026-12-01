package lab;
/** Converte o total do carrinho para outra moeda, com uma nova tentativa e auditoria. */
public class PrecoServico {
    private final Cotacao cotacao; private final Auditoria auditoria;
    public PrecoServico(Cotacao cotacao, Auditoria auditoria) { this.cotacao = cotacao; this.auditoria = auditoria; }
    public long totalEm(Carrinho c, boolean vip, String moeda) {
        long total = c.total(vip);
        if (moeda.equals("BRL")) { auditoria.registrar("total-brl", total); return total; }
        Cotacao.CotacaoIndisponivel ultimo = null;
        for (int tentativa = 0; tentativa < 2; tentativa++) {
            try {
                long convertido = Math.round(total / cotacao.taxa(moeda));
                auditoria.registrar("total-" + moeda, convertido);
                return convertido;
            } catch (Cotacao.CotacaoIndisponivel e) { ultimo = e; }
        }
        auditoria.registrar("falha-cotacao", 0);
        throw new IllegalStateException("cotação indisponível para " + moeda, ultimo);
    }
}
