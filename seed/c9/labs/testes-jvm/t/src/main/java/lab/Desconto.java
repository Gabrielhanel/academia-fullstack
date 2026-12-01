package lab;
/** Regras de desconto: VIP 10%; subtotal a partir de R$ 100,00 mais 5%; teto de 15%. */
public final class Desconto {
    private Desconto() {}
    public static int percentual(long subtotalCentavos, boolean vip) {
        int p = 0;
        if (vip) p += 10;
        if (subtotalCentavos >= 10_000) p += 5;
        return Math.min(p, 15);
    }
    public static long aplicar(long subtotalCentavos, boolean vip) {
        return subtotalCentavos - subtotalCentavos * percentual(subtotalCentavos, vip) / 100;
    }
}
