import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Threads {
    static int simples; static int sincronizado; static volatile int volatil;
    static final AtomicInteger atomico = new AtomicInteger(); static final LongAdder somador = new LongAdder();
    static final Object trava = new Object();
    static double ms(long t0) { return (System.nanoTime() - t0) / 1e6; }

    static double rodar(String nome, Runnable tarefa, int threads) throws Exception {
        Thread[] ts = new Thread[threads]; long t0 = System.nanoTime();
        for (int i = 0; i < threads; i++) { ts[i] = new Thread(tarefa); ts[i].start(); }
        for (Thread t : ts) t.join(); return ms(t0);
    }
    public static void main(String[] args) throws Exception {
        int T = 8, N = 2_000_000; long esperado = (long) T * N;
        System.out.println("== " + T + " threads × " + N + " incrementos (esperado " + esperado + "); mediana de 5; núcleos " + Runtime.getRuntime().availableProcessors());
        String[] nomes = {"int sem proteção", "volatile int (não é atômico)", "synchronized", "AtomicInteger", "LongAdder"};
        double[][] t = new double[5][5]; long[] resultado = new long[5]; int[] certas = new int[5]; long[] minimo = {Long.MAX_VALUE, Long.MAX_VALUE, Long.MAX_VALUE, Long.MAX_VALUE, Long.MAX_VALUE};
        for (int k = 0; k < 5; k++) {
            simples = 0; volatil = 0; sincronizado = 0; atomico.set(0); somador.reset();
            t[0][k] = rodar(nomes[0], () -> { for (int i = 0; i < N; i++) simples++; }, T);
            t[1][k] = rodar(nomes[1], () -> { for (int i = 0; i < N; i++) volatil++; }, T);
            t[2][k] = rodar(nomes[2], () -> { for (int i = 0; i < N; i++) synchronized (trava) { sincronizado++; } }, T);
            t[3][k] = rodar(nomes[3], () -> { for (int i = 0; i < N; i++) atomico.incrementAndGet(); }, T);
            t[4][k] = rodar(nomes[4], () -> { for (int i = 0; i < N; i++) somador.increment(); }, T);
            resultado = new long[]{simples, volatil, sincronizado, atomico.get(), somador.sum()}; for (int j = 0; j < 5; j++) { if (resultado[j] == esperado) certas[j]++; minimo[j] = Math.min(minimo[j], resultado[j]); }
        }
        for (int j = 0; j < 5; j++) { java.util.Arrays.sort(t[j]); System.out.printf("  %-30s correto em %d de 5 execuções · menor resultado %,d (perdeu até %,d) · %8.1f ms%n", nomes[j], certas[j], minimo[j], esperado - minimo[j], t[j][2]); }
        System.out.println("== Visibilidade: sem volatile, o laço pode nunca ver a mudança (tempo limite de 2 s)");
        for (boolean usaVolatile : new boolean[]{false, true}) {
            Visibilidade v = new Visibilidade(usaVolatile); Thread w = new Thread(v::esperar); w.setDaemon(true); w.start(); Thread.sleep(200); v.parar(); w.join(2000);
            System.out.println("  " + (usaVolatile ? "com volatile   " : "sem volatile   ") + "-> o laço terminou? " + !w.isAlive());
        }
        System.out.println("== Deadlock detectado pela JVM (dois locks em ordem oposta)");
        Object a = new Object(), b = new Object();
        Thread t1 = new Thread(() -> { synchronized (a) { dorme(100); synchronized (b) { } } }, "T1"), t2 = new Thread(() -> { synchronized (b) { dorme(100); synchronized (a) { } } }, "T2");
        t1.setDaemon(true); t2.setDaemon(true); t1.start(); t2.start(); Thread.sleep(500);
        long[] ids = java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads();
        System.out.println("  threads em deadlock: " + (ids == null ? 0 : ids.length) + " (T1: " + t1.getState() + ", T2: " + t2.getState() + ")");
    }
    static void dorme(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { } }
    static class Visibilidade {
        boolean rodando = true; volatile boolean rodandoV = true; final boolean usaVolatile;
        Visibilidade(boolean u) { usaVolatile = u; }
        void esperar() { if (usaVolatile) { while (rodandoV) { } } else { while (rodando) { } } }
        void parar() { rodando = false; rodandoV = false; }
    }
}
