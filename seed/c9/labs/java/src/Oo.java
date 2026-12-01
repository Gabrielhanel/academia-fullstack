import java.util.*;

public class Oo {
    static abstract class Conta {
        protected double saldo; private static int criadas;
        static { System.out.println("  [init estático de Conta]"); }
        { System.out.println("  [bloco de instância de Conta]"); }
        Conta(double s) { saldo = s; criadas++; System.out.println("  [construtor de Conta] chama taxa() = " + taxa()); }
        abstract double taxa();
        void sacar(double v) { if (v + taxa() > saldo) throw new IllegalStateException("saldo insuficiente"); saldo -= v + taxa(); }
        static int criadas() { return criadas; }
    }
    static class Corrente extends Conta {
        private double taxaFixa = 1.5;                       // ainda não inicializado quando o construtor da superclasse roda
        Corrente(double s) { super(s); System.out.println("  [construtor de Corrente] taxa() = " + taxa()); }
        @Override double taxa() { return taxaFixa; }
    }
    interface Auditavel { default String trilha() { return "auditoria:" + getClass().getSimpleName(); } }
    static class Poupanca extends Conta implements Auditavel { Poupanca(double s) { super(s); } @Override double taxa() { return 0; } }

    static String sobrecarga(Object o) { return "Object"; }
    static String sobrecarga(String s) { return "String"; }
    static class Pessoa {
        final String cpf; Pessoa(String c) { cpf = c; }
        @Override public boolean equals(Object o) { return o instanceof Pessoa p && p.cpf.equals(cpf); }       // equals sem hashCode: contrato quebrado
    }
    static class PessoaOk extends Pessoa { PessoaOk(String c) { super(c); } @Override public int hashCode() { return cpf.hashCode(); } }
    static class Pilha<T> { private final Deque<T> d = new ArrayDeque<>(); void empilha(T t) { d.push(t); } T topo() { return d.peek(); } }   // composição em vez de herdar de ArrayDeque

    public static void main(String[] args) {
        System.out.println("== Ordem de inicialização ao criar new Corrente(100)");
        Conta c = new Corrente(100);
        System.out.println("  taxa() depois de construída: " + c.taxa() + " (a superclasse viu 0.0 durante a construção)");
        c.sacar(10); System.out.println("  saldo após sacar 10: " + c.saldo + " ; criadas: " + Conta.criadas());
        try { c.sacar(1000); } catch (IllegalStateException e) { System.out.println("  " + e.getMessage()); }
        System.out.println("== Polimorfismo: despacho dinâmico (override) x estático (overload)");
        Object o = "texto"; System.out.println("  sobrecarga(Object o = \"texto\") escolhe: " + sobrecarga(o) + " ; sobrecarga(\"texto\"): " + sobrecarga("texto"));
        Conta p = new Poupanca(50); System.out.println("  " + ((Auditavel) p).trilha());
        System.out.println("== equals sem hashCode");
        Set<Pessoa> s1 = new HashSet<>(List.of(new Pessoa("1"))); Set<Pessoa> s2 = new HashSet<>(List.of(new PessoaOk("1")));
        System.out.println("  Pessoa (só equals): contém outra com o mesmo CPF? " + s1.contains(new Pessoa("1")) + " ; com hashCode: " + s2.contains(new PessoaOk("1")));
        System.out.println("== Imutabilidade e cópia defensiva");
        record Periodo(List<String> dias) { Periodo { dias = List.copyOf(dias); } }
        var lista = new ArrayList<>(List.of("seg")); var per = new Periodo(lista); lista.add("ter"); System.out.println("  record com cópia defensiva: " + per.dias());
        var pilha = new Pilha<Integer>(); pilha.empilha(3); System.out.println("  composição: topo = " + pilha.topo());
    }
}
