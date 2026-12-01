package lab;
public interface Cotacao { double taxa(String moeda) throws CotacaoIndisponivel;
    class CotacaoIndisponivel extends Exception { public CotacaoIndisponivel(String m) { super(m); } } }
