package lab;
import java.util.ArrayList;
import java.util.List;
public class Carrinho {
    private final List<Item> itens = new ArrayList<>();
    public void adicionar(Item item) {
        if (item.quantidade() <= 0) throw new IllegalArgumentException("quantidade deve ser positiva");
        itens.add(item);
    }
    public List<Item> itens() { return List.copyOf(itens); }
    public long subtotal() { return itens.stream().mapToLong(i -> i.quantidade() * i.precoCentavos()).sum(); }
    public long total(boolean vip) { return Desconto.aplicar(subtotal(), vip); }
}
