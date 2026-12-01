import java.util.*;

public class Sintaxe {
    sealed interface Forma permits Circulo, Retangulo, Triangulo {}
    record Circulo(double raio) implements Forma {}
    record Retangulo(double largura, double altura) implements Forma {}
    record Triangulo(double base, double altura) implements Forma {}

    static double area(Forma f) {
        return switch (f) {                       // switch exaustivo sobre tipo selado: sem default
            case Circulo c -> Math.PI * c.raio() * c.raio();
            case Retangulo r -> r.largura() * r.altura();
            case Triangulo t -> t.base() * t.altura() / 2;
        };
    }

    static String descrever(Object o) {
        return switch (o) {
            case null -> "nulo";
            case Integer i when i > 100 -> "inteiro grande " + i;
            case Integer i -> "inteiro " + i;
            case String s -> "texto de " + s.length() + " caracteres";
            case int[] v -> "vetor de " + v.length;
            default -> "outro: " + o.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        List<Forma> formas = List.of(new Circulo(1), new Retangulo(2, 3), new Triangulo(4, 5));
        for (Forma f : formas) System.out.printf("%s -> área %.2f%n", f, area(f));
        for (Object o : new Object[]{null, 7, 700, "olá", new int[3], 2.5}) System.out.println(descrever(o));
        var texto = """
            Bloco de texto:
              preserva a indentação relativa
            """;
        System.out.print(texto);
        Retangulo a = new Retangulo(2, 3), b = new Retangulo(2, 3);
        System.out.println("record equals: " + a.equals(b) + ", hashCode igual: " + (a.hashCode() == b.hashCode()));
        String s1 = "java", s2 = "ja" + "va", s3 = new String("java");
        System.out.println("== literais: " + (s1 == s2) + ", == new String: " + (s1 == s3) + ", equals: " + s1.equals(s3));
        Integer x = 127, y = 127, p = 128, q = 128;
        System.out.println("Integer cache 127: " + (x == y) + ", 128: " + (p == q));
        int estouro = Integer.MAX_VALUE + 1;
        System.out.println("MAX_VALUE + 1 = " + estouro + " ; Math.addExact lança: " + tenta(() -> Math.addExact(Integer.MAX_VALUE, 1)));
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2) + " ; BigDecimal: " + new java.math.BigDecimal("0.1").add(new java.math.BigDecimal("0.2")));
    }

    static String tenta(Runnable r) { try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); } }
}
