import java.util.*;

public class Genericos {
    static double soma(Collection<? extends Number> origem) { double s = 0; for (Number n : origem) s += n.doubleValue(); return s; }    // produtor: extends
    static void preencher(Collection<? super Integer> destino, int n) { for (int i = 0; i < n; i++) destino.add(i); }                    // consumidor: super
    static <T extends Comparable<T>> T maior(List<T> l) { T m = l.get(0); for (T x : l) if (x.compareTo(m) > 0) m = x; return m; }
    record Par<A, B>(A primeiro, B segundo) {}

    @SuppressWarnings({"unchecked", "rawtypes"})
    public static void main(String[] args) {
        List<String> ls = new ArrayList<>(); List<Integer> li = new ArrayList<>();
        System.out.println("Apagamento: List<String>.class == List<Integer>.class ? " + (ls.getClass() == li.getClass()));
        List bruta = ls; bruta.add(42);                                         // poluição do heap: o compilador só avisa
        try { String s = ls.get(0); System.out.println(s); } catch (ClassCastException e) { System.out.println("ClassCastException na LEITURA, não na escrita: " + e.getMessage().substring(0, 40) + "..."); }
        List<Number> nums = new ArrayList<>(); preencher(nums, 3); nums.add(2.5);
        System.out.println("soma(extends) = " + soma(nums) + " ; soma(List.of(1, 2, 3)) = " + soma(List.of(1, 2, 3)));
        System.out.println("maior = " + maior(List.of(3, 9, 4)) + " / " + maior(List.of("b", "z", "a")));
        Par<String, Integer> p = new Par<>("a", 1); System.out.println(p);
        Object[] arr = new String[1]; try { arr[0] = 1; } catch (ArrayStoreException e) { System.out.println("Arrays são covariantes e verificam em execução: ArrayStoreException"); }
        // List<Number> n2 = new ArrayList<Integer>();   // não compila: genéricos são invariantes
        System.out.println("Reificação: new T[] não compila; Class<T> e fábricas contornam: " + criar(String.class, 2).length);
    }
    @SuppressWarnings("unchecked") static <T> T[] criar(Class<T> c, int n) { return (T[]) java.lang.reflect.Array.newInstance(c, n); }
}
