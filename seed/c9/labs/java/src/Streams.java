import java.util.*;
import java.util.stream.*;

public class Streams {
    static double ms(long t0) { return (System.nanoTime() - t0) / 1e6; }
    static boolean primo(int n) { if (n < 2) return false; for (int i = 2; (long) i * i <= n; i++) if (n % i == 0) return false; return true; }
    static long sink;
    static double mediana(double[] v) { Arrays.sort(v); return v[v.length / 2]; }

    public static void main(String[] args) {
        System.out.println("== Laziness: nada executa sem operação terminal; curto-circuito");
        var vistos = new ArrayList<String>();
        Stream.of(5, 3, 8, 1, 9).peek(x -> vistos.add("f" + x)).filter(x -> x > 2).peek(x -> vistos.add("m" + x)).findFirst();
        System.out.println("  elementos processados até achar o primeiro: " + vistos);
        System.out.println("== Boxing: soma de 1..20.000.000 (mediana de 5)");
        double[] a = new double[5], b = new double[5], c = new double[5];
        for (int k = 0; k < 5; k++) {
            long t0 = System.nanoTime(); sink += Stream.iterate(1, x -> x + 1).limit(20_000_000).mapToLong(Integer::longValue).sum(); a[k] = ms(t0);
            t0 = System.nanoTime(); sink += IntStream.rangeClosed(1, 20_000_000).asLongStream().sum(); b[k] = ms(t0);
            t0 = System.nanoTime(); long s = 0; for (int i = 1; i <= 20_000_000; i++) s += i; sink += s; c[k] = ms(t0);
        }
        System.out.printf("  Stream<Integer> (boxing): %8.1f ms · IntStream: %7.1f ms · laço for: %6.1f ms%n", mediana(a), mediana(b), mediana(c));
        System.out.println("== Paralelo x sequencial");
        double[] sp = new double[5], pp = new double[5], ss = new double[5], ps = new double[5];
        for (int k = 0; k < 5; k++) {
            long t0 = System.nanoTime(); sink += IntStream.range(0, 3_000_000).filter(Streams::primo).count(); sp[k] = ms(t0);
            t0 = System.nanoTime(); sink += IntStream.range(0, 3_000_000).parallel().filter(Streams::primo).count(); pp[k] = ms(t0);
            t0 = System.nanoTime(); sink += IntStream.range(0, 1_000).sum(); ss[k] = ms(t0);
            t0 = System.nanoTime(); sink += IntStream.range(0, 1_000).parallel().sum(); ps[k] = ms(t0);
        }
        System.out.printf("  contar primos < 3 milhões (CPU): sequencial %8.1f ms · paralelo %8.1f ms (núcleos: %d)%n", mediana(sp), mediana(pp), Runtime.getRuntime().availableProcessors());
        System.out.printf("  somar 1.000 números (trivial): sequencial %8.4f ms · paralelo %8.4f ms%n", mediana(ss), mediana(ps));
        System.out.println("== Collectors");
        record Venda(String cliente, String produto, int valor) {}
        var vendas = List.of(new Venda("ana", "A", 10), new Venda("bia", "B", 20), new Venda("ana", "B", 5), new Venda("caio", "A", 7), new Venda("bia", "A", 3));
        System.out.println("  total por cliente: " + new TreeMap<>(vendas.stream().collect(Collectors.groupingBy(Venda::cliente, Collectors.summingInt(Venda::valor)))));
        System.out.println("  produtos por cliente: " + new TreeMap<>(vendas.stream().collect(Collectors.groupingBy(Venda::cliente, Collectors.mapping(Venda::produto, Collectors.toCollection(TreeSet::new))))));
        System.out.println("  particionado (valor >= 7): " + vendas.stream().collect(Collectors.partitioningBy(v -> v.valor() >= 7, Collectors.counting())));
        System.out.println("  (sink " + (sink % 10) + ")");
    }
}
