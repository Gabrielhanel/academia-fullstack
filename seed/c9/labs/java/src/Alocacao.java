import java.lang.management.*;
import java.util.*;

/** Carga sintética: mantém um conjunto vivo (liveMB) que é renovado aos poucos e aloca muito lixo de vida curta. Mede a latência de lotes de operações. */
public class Alocacao {
    static byte[][] vivo; static long sink;
    public static void main(String[] args) throws Exception {
        int liveMB = Integer.parseInt(args[0]); long ops = Long.parseLong(args[1]);
        int blocos = liveMB * 1024; vivo = new byte[blocos][];                       // blocos de 1 KB
        Random r = new Random(7); for (int i = 0; i < blocos; i++) vivo[i] = new byte[1024];
        long[] lat = new long[(int) (ops / 1000)]; long inicio = System.nanoTime();
        for (long op = 0; op < ops; op++) {
            byte[] lixo = new byte[512 + (int) (op & 255)]; lixo[0] = (byte) op; sink += lixo[0];            // lixo de vida curta
            if ((op & 15) == 0) vivo[r.nextInt(blocos)] = new byte[1024];                                       // renova 1/16 das operações: envelhece e promove objetos
            if ((op + 1) % 1000 == 0) { long t = System.nanoTime(); lat[(int) (op / 1000)] = t; }
        }
        long total = System.nanoTime() - inicio;
        long[] lotes = new long[lat.length]; long ant = inicio; for (int i = 0; i < lat.length; i++) { lotes[i] = lat[i] - ant; ant = lat[i]; }
        int posMax = 0; for (int i = 1; i < lotes.length; i++) if (lotes[i] > lotes[posMax]) posMax = i; long[] aq = Arrays.copyOfRange(lotes, 200, lotes.length); Arrays.sort(aq); long[] lotesTodos = lotes; lotes = aq;     // descarta 200 lotes de aquecimento (JIT)
        long gcN = 0, gcMs = 0; for (GarbageCollectorMXBean b : ManagementFactory.getGarbageCollectorMXBeans()) { gcN += b.getCollectionCount(); gcMs += b.getCollectionTime(); }
        System.out.printf("heap máx %4d MB · conjunto vivo %4d MB · tempo %6.0f ms · coletas %5d (%5d ms no total) · lote de 1.000 ops: p50 %7.1f µs · p99 %8.1f µs · máx %9.1f µs (máx incluindo o aquecimento: %.1f µs, lote %d)%n",
            Runtime.getRuntime().maxMemory() >> 20, liveMB, total / 1e6, gcN, gcMs, lotes[lotes.length / 2] / 1e3, lotes[(int) (lotes.length * 0.99)] / 1e3, lotes[lotes.length - 1] / 1e3, lotesTodos[posMax] / 1e3, posMax);
    }
}
