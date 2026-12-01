import java.util.*;

public class Colecoes {
    static class ChaveRuim {                       // hashCode constante: todas colidem; sem Comparable, o bucket não vira árvore
        final int id; ChaveRuim(int id) { this.id = id; }
        @Override public int hashCode() { return 42; }
        @Override public boolean equals(Object o) { return o instanceof ChaveRuim c && c.id == id; }
    }
    static class ChaveBoa {
        final int id; ChaveBoa(int id) { this.id = id; }
        @Override public int hashCode() { return Integer.hashCode(id); }
        @Override public boolean equals(Object o) { return o instanceof ChaveBoa c && c.id == id; }
    }
    static double ms(long t0) { return (System.nanoTime() - t0) / 1e6; }
    static long sink;

    public static void main(String[] args) {
        int n = 20_000; Random r = new Random(1);
        System.out.println("== ArrayList x LinkedList (n = " + n + "; mediana de 5)");
        for (var tipo : List.of("ArrayList", "LinkedList")) {
            double[] acesso = new double[5], inserirNoInicio = new double[5];
            for (int k = 0; k < 5; k++) {
                List<Integer> l = tipo.equals("ArrayList") ? new ArrayList<>() : new LinkedList<>();
                for (int i = 0; i < n; i++) l.add(i);
                long t0 = System.nanoTime(); long s = 0; for (int i = 0; i < n; i++) s += l.get(r.nextInt(n)); acesso[k] = ms(t0); sink += s;
                t0 = System.nanoTime(); for (int i = 0; i < n; i++) l.add(0, i); inserirNoInicio[k] = ms(t0);
            }
            Arrays.sort(acesso); Arrays.sort(inserirNoInicio);
            System.out.printf("  %-10s get(i) aleatório: %8.2f ms · add(0, x): %8.2f ms%n", tipo, acesso[2], inserirNoInicio[2]);
        }
        System.out.println("== HashMap com hashCode bom x constante (20.000 chaves; 20.000 buscas)");
        for (int k = 0; k < 2; k++) {
            Map<Object, Integer> m = new HashMap<>(); long t0 = System.nanoTime();
            for (int i = 0; i < 20_000; i++) m.put(k == 0 ? new ChaveBoa(i) : new ChaveRuim(i), i);
            double ins = ms(t0); t0 = System.nanoTime(); long s = 0;
            for (int i = 0; i < 20_000; i++) s += m.get(k == 0 ? new ChaveBoa(i) : new ChaveRuim(i));
            sink += s; System.out.printf("  %-18s inserir: %9.2f ms · buscar: %9.2f ms%n", k == 0 ? "hashCode bom" : "hashCode constante", ins, ms(t0));
        }
        System.out.println("== HashMap x TreeMap x LinkedHashMap (200.000 inteiros)");
        for (var mapa : List.<Map<Integer, Integer>>of(new HashMap<>(), new TreeMap<>(), new LinkedHashMap<>())) {
            long t0 = System.nanoTime(); for (int i = 0; i < 200_000; i++) mapa.put((int) ((i * 2654435761L) % 1_000_003), i);
            double ins = ms(t0); t0 = System.nanoTime(); long s = 0; for (int v : mapa.keySet()) s += v; sink += s;
            System.out.printf("  %-14s put: %8.2f ms · iterar: %7.2f ms · primeira chave: %d%n", mapa.getClass().getSimpleName(), ins, ms(t0), mapa.keySet().iterator().next());
        }
        System.out.println("== Imutabilidade e fail-fast");
        try { List.of(1, 2).add(3); } catch (UnsupportedOperationException e) { System.out.println("  List.of(...).add -> " + e.getClass().getSimpleName()); }
        for (int alvo : new int[]{1, 2, 3}) {
            try { List<Integer> l = new ArrayList<>(List.of(1, 2, 3)); for (Integer x : l) if (x == alvo) l.remove(x); System.out.println("  remover " + alvo + " durante a iteração de [1, 2, 3] -> sem exceção (resultado " + l + ")"); }
            catch (ConcurrentModificationException e) { System.out.println("  remover " + alvo + " durante a iteração de [1, 2, 3] -> " + e.getClass().getSimpleName()); }
        }
        List<Integer> l2 = new ArrayList<>(List.of(1, 2, 3, 4)); l2.removeIf(x -> x % 2 == 0); System.out.println("  removeIf -> " + l2);
        System.out.println("  (sink " + (sink % 10) + ")");
    }
}
