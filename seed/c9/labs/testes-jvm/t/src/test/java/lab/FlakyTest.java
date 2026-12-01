package lab;
import static org.junit.jupiter.api.Assertions.assertEquals;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;

/** Teste instável de propósito: contador sem sincronização. Executado 50 vezes com @RepeatedTest. Desabilitado por padrão (-Dflaky=true). */
@EnabledIfSystemProperty(named = "flaky", matches = "true")
class FlakyTest {
    static int falhas = 0; static int total = 0;
    static class Contador { int v; void inc() { v++; } }
    @RepeatedTest(50) void contadorInseguro() throws Exception {
        var c = new Contador(); var pool = Executors.newFixedThreadPool(4); var tarefas = new java.util.ArrayList<Callable<Void>>();
        for (int t = 0; t < 4; t++) tarefas.add(() -> { for (int i = 0; i < 1000; i++) c.inc(); return null; });
        pool.invokeAll(tarefas); pool.shutdown(); total++;
        try { assertEquals(4000, c.v); } catch (AssertionError e) { falhas++; throw e; }
    }
    @AfterAll static void resumo() { System.out.println("FLAKY: " + falhas + " falhas em " + total + " execuções"); }
}
