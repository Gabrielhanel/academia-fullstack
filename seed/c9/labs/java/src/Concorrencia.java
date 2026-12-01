import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Concorrencia {
    static double ms(long t0) { return (System.nanoTime() - t0) / 1e6; }
    static void dorme(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { throw new RuntimeException(e); } }

    static double bloqueantes(ExecutorService ex, int tarefas, int esperaMs) throws Exception {
        long t0 = System.nanoTime(); List<Future<Integer>> fs = new ArrayList<>();
        for (int i = 0; i < tarefas; i++) { int n = i; fs.add(ex.submit(() -> { dorme(esperaMs); return n; })); }
        for (Future<Integer> f : fs) f.get(); return ms(t0);
    }
    public static void main(String[] args) throws Exception {
        System.out.println("== 10.000 tarefas que bloqueiam 100 ms cada (E/S simulada), 8 núcleos");
        for (int pool : new int[]{8, 200, 1000}) { try (var ex = Executors.newFixedThreadPool(pool)) { System.out.printf("  pool de %4d threads de plataforma: %8.0f ms (ideal ≈ %d ms)%n", pool, bloqueantes(ex, 10_000, 100), 10_000 / pool * 100); } }
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { System.out.printf("  threads virtuais (uma por tarefa):    %8.0f ms%n", bloqueantes(ex, 10_000, 100)); }
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { System.out.printf("  threads virtuais, 100.000 tarefas:    %8.0f ms%n", bloqueantes(ex, 100_000, 100)); }
        System.out.println("== Tarefas de CPU: o pool deve ter ≈ núcleos (4 milhões de iterações de hash × 64 tarefas)");
        for (int pool : new int[]{1, 4, 8, 32, 128}) {
            try (var ex = Executors.newFixedThreadPool(pool)) { long t0 = System.nanoTime(); List<Future<Long>> fs = new ArrayList<>();
                for (int i = 0; i < 64; i++) fs.add(ex.submit(() -> { long h = 7; for (int k = 0; k < 4_000_000; k++) h = h * 31 + k ^ (h >>> 7); return h; }));
                long s = 0; for (var f : fs) s += f.get(); System.out.printf("  pool de %3d threads: %7.0f ms%s%n", pool, ms(t0), s == 1 ? "!" : ""); }
        }
        System.out.println("== CompletableFuture: duas chamadas de 200 ms em sequência x em paralelo, com tratamento de erro");
        long t0 = System.nanoTime();
        var a = CompletableFuture.supplyAsync(() -> { dorme(200); return 20; }); var b = CompletableFuture.supplyAsync(() -> { dorme(200); return 22; });
        System.out.printf("  em paralelo: %d em %.0f ms%n", a.thenCombine(b, Integer::sum).get(), ms(t0));
        t0 = System.nanoTime(); int x = CompletableFuture.supplyAsync(() -> { dorme(200); return 20; }).thenApply(v -> { dorme(200); return v + 22; }).get();
        System.out.printf("  em sequência: %d em %.0f ms%n", x, ms(t0));
        var falha = CompletableFuture.<Integer>supplyAsync(() -> { throw new IllegalStateException("dependência fora"); }).exceptionally(e -> -1);
        System.out.println("  exceptionally devolve " + falha.get() + " (causa: " + "IllegalStateException" + ")");
        var rapido = CompletableFuture.supplyAsync(() -> { dorme(50); return "rápido"; }); var lento = CompletableFuture.supplyAsync(() -> { dorme(500); return "lento"; });
        System.out.println("  anyOf devolve: " + CompletableFuture.anyOf(rapido, lento).get() + " · orTimeout lança: " + tenta(() -> lento.orTimeout(10, TimeUnit.MILLISECONDS).join()));
        System.out.println("== ConcurrentHashMap.merge: 8 threads contando 1.000.000 de palavras (100 chaves)");
        var m = new ConcurrentHashMap<Integer, Integer>(); var hm = Collections.synchronizedMap(new HashMap<Integer, Integer>()); long[] tm = new long[2];
        for (int k = 0; k < 2; k++) { Map<Integer, Integer> alvo = k == 0 ? m : hm; t0 = System.nanoTime(); Thread[] ts = new Thread[8];
            for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int j = 0; j < 125_000; j++) alvo.merge(j % 100, 1, Integer::sum); }); ts[i].start(); } for (Thread t : ts) t.join(); tm[k] = (long) ms(t0); }
        System.out.printf("  ConcurrentHashMap: soma %d em %d ms · synchronizedMap(HashMap): soma %d em %d ms%n", m.values().stream().mapToInt(Integer::intValue).sum(), tm[0], hm.values().stream().mapToInt(Integer::intValue).sum(), tm[1]);
        System.out.println("== Semaphore, CountDownLatch e interrupção");
        var sem = new Semaphore(3); var emUso = new AtomicInteger(); var pico = new AtomicInteger(); var fim = new CountDownLatch(20);
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 20; i++) ex.submit(() -> { try { sem.acquire(); int n = emUso.incrementAndGet(); pico.accumulateAndGet(n, Math::max); dorme(20); emUso.decrementAndGet(); sem.release(); } catch (InterruptedException e) { } fim.countDown(); }); }
        fim.await(); System.out.println("  20 tarefas, Semaphore(3): pico simultâneo = " + pico.get());
        Thread dorminhoco = new Thread(() -> { try { Thread.sleep(10_000); } catch (InterruptedException e) { System.out.println("  interrompida: flag após o catch = " + Thread.currentThread().isInterrupted()); } }); dorminhoco.start(); Thread.sleep(50); dorminhoco.interrupt(); dorminhoco.join();
    }
    static String tenta(Callable<?> c) { try { c.call(); return "ok"; } catch (Exception e) { return e.getClass().getSimpleName(); } }
}
