package lab;
import static org.junit.jupiter.api.Assertions.*;
import java.sql.SQLException;
import org.junit.jupiter.api.*;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** Teste de integração com PostgreSQL 17 real via Testcontainers. Rodado só com -Dit=true (precisa do socket do Docker). */
@org.junit.jupiter.api.condition.EnabledIfSystemProperty(named = "it", matches = "true")
class PedidoDaoIT {
    static PostgreSQLContainer pg;
    static PedidoDao dao;

    @BeforeAll static void sobe() throws Exception {
        long t0 = System.nanoTime();
        pg = new PostgreSQLContainer("postgres:17");
        pg.start();
        System.out.println("TESTCONTAINERS: contêiner pronto em " + (System.nanoTime() - t0) / 1_000_000 + " ms (" + pg.getJdbcUrl() + ")");
        dao = new PedidoDao(pg.getJdbcUrl(), pg.getUsername(), pg.getPassword());
        dao.criarEsquema();
    }
    @AfterAll static void desce() { pg.stop(); }

    @Test void insereEConsulta() throws Exception {
        dao.inserir("ana", 1200); dao.inserir("ana", 3400); dao.inserir("bia", 99);
        assertEquals(java.util.List.of(1200L, 3400L), dao.totaisDoCliente("ana"));
        assertEquals(java.util.List.of(99L), dao.totaisDoCliente("bia"));
    }
    @Test void restricaoDoBancoRejeitaTotalNegativo() {
        var e = assertThrows(SQLException.class, () -> dao.inserir("caio", -1));
        assertEquals("23514", e.getSQLState());   // check_violation: só o banco real garante isso
    }
    @Test void clienteNulo() {
        var e = assertThrows(SQLException.class, () -> dao.inserir(null, 10));
        assertEquals("23502", e.getSQLState());   // not_null_violation
    }
    @Test void bancoRealEmUsa17() throws Exception {
        try (var c = java.sql.DriverManager.getConnection(pg.getJdbcUrl(), pg.getUsername(), pg.getPassword()); var rs = c.createStatement().executeQuery("show server_version")) {
            rs.next(); assertTrue(rs.getString(1).startsWith("17"), rs.getString(1));
        }
    }
}
