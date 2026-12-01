package lab.loja;

import jakarta.persistence.*;
import lab.loja.Dominio.*;
import lab.loja.Repositorios.*;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionEvaluationReport;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpHeaders;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.function.Supplier;

@Component @Profile("exp")
public class Experimentos implements CommandLineRunner {
    final ConfigurableApplicationContext ctx; final EntityManagerFactory emf; final TransactionTemplate tx;
    final ClienteRepo clientes; final PedidoRepo pedidos; final Servicos servicos;
    public Experimentos(ConfigurableApplicationContext ctx, EntityManagerFactory emf, TransactionTemplate tx, ClienteRepo c, PedidoRepo p, Servicos s) { this.ctx = ctx; this.emf = emf; this.tx = tx; this.clientes = c; this.pedidos = p; this.servicos = s; }
    static void p(String s) { System.out.println(s); }
    Statistics st() { return emf.unwrap(SessionFactory.class).getStatistics(); }

    record Medida(String nome, long consultas, double ms, long extra) {}
    Medida medir(String nome, Supplier<Long> corpo) {
        st().clear(); long t0 = System.nanoTime(); long extra = corpo.get(); double ms = (System.nanoTime() - t0) / 1e6;
        return new Medida(nome, st().getPrepareStatementCount(), ms, extra);
    }
    void imprimir(Medida m) { p(String.format("  %-62s %5d consultas · %8.1f ms · resultado %d", m.nome(), m.consultas(), m.ms(), m.extra())); }

    @Override public void run(String... args) throws Exception {
        p("== 1) Inicialização do Spring Boot");
        var rel = ConditionEvaluationReport.get(ctx.getBeanFactory());
        long positivas = rel.getConditionAndOutcomesBySource().values().stream().filter((c) -> c.isFullMatch()).count();
        p("  beans definidos: " + ctx.getBeanDefinitionCount() + " · classes de autoconfiguração aplicadas: " + positivas + " · de " + rel.getConditionAndOutcomesBySource().size() + " avaliadas · perfis: " + Arrays.toString(ctx.getEnvironment().getActiveProfiles()));
        p("  JVM em execução há " + (System.currentTimeMillis() - java.lang.management.ManagementFactory.getRuntimeMXBean().getStartTime()) + " ms · threads virtuais habilitadas: " + ctx.getEnvironment().getProperty("spring.threads.virtual.enabled", "false"));

        p("== 2) Carga sintética: 200 clientes, 1.000 pedidos de 5 itens (lotes JDBC de 100)");
        long t0 = System.nanoTime();
        tx.executeWithoutResult((s) -> {
            List<Cliente> cs = new ArrayList<>(); for (int i = 0; i < 200; i++) cs.add(new Cliente("cliente-" + i)); clientes.saveAll(cs);
            List<Pedido> ps = new ArrayList<>(); for (int i = 0; i < 1000; i++) { Pedido p = new Pedido(cs.get(i % 200)); for (int k = 0; k < 5; k++) p.adicionar("prod-" + k, 1 + k, 1000L + k); ps.add(p); } pedidos.saveAll(ps);
        });
        p(String.format("  carga em %.0f ms · INSERTs preparados: %d (itens: %d)", (System.nanoTime() - t0) / 1e6, st().getPrepareStatementCount(), pedidos.count() * 5));

        p("== 3) O problema N+1 e suas soluções (1.000 pedidos; acessa cliente.nome e itens.size de cada pedido)");
        boolean lote = ctx.getEnvironment().getProperty("hibernate.batch", "false").equals("true");
        p("  default_batch_fetch_size = " + ctx.getEnvironment().getProperty("spring.jpa.properties.hibernate.default_batch_fetch_size", "(não definido)"));
        for (int rodada = 1; rodada <= 2; rodada++) {
            if (rodada == 2) p("  (segunda rodada, com a JVM aquecida)");
                    if (rodada == 2) imprimir(medir("findAll() e navegação lazy (N+1)", () -> tx.execute((s) -> { long a = 0; for (Pedido x : pedidos.findAll()) a += x.cliente.nome().length() + x.itens.size(); return a; })));
                    if (rodada == 2) imprimir(medir("join fetch cliente + join fetch itens (distinct)", () -> tx.execute((s) -> { long a = 0; for (Pedido x : pedidos.comTudo()) a += x.cliente.nome().length() + x.itens.size(); return a; })));
                    if (rodada == 2) imprimir(medir("@EntityGraph(cliente, itens)", () -> tx.execute((s) -> { long a = 0; for (Pedido x : pedidos.comGrafo()) a += x.cliente.nome().length() + x.itens.size(); return a; })));
                    if (rodada == 2) imprimir(medir("join fetch só o cliente; itens lazy (1+N parcial)", () -> tx.execute((s) -> { long a = 0; for (Pedido x : pedidos.comCliente()) a += x.cliente.nome().length() + x.itens.size(); return a; })));
                    if (rodada == 2) imprimir(medir("projeção em DTO (record) com size(itens)", () -> tx.execute((s) -> { long a = 0; for (PedidoResumo r : pedidos.resumos()) a += r.cliente().length() + r.itens(); return a; })));
        }
        p("== 4) Lazy fora da transação (open-in-view desligado)");
        try { Pedido x = pedidos.findAll().get(0); x.itens.size(); p("  sem exceção (inesperado)"); } catch (Exception e) { p("  " + e.getClass().getSimpleName() + ": " + e.getMessage().substring(0, 70) + "..."); }

        p("== 5) Concorrência otimista (@Version): duas transações alteram o mesmo pedido");
        Long id = pedidos.findAll().get(0).id;
        EntityManager a = emf.createEntityManager(), b = emf.createEntityManager();
        a.getTransaction().begin(); b.getTransaction().begin();
        Pedido pa = a.find(Pedido.class, id), pb = b.find(Pedido.class, id); pa.totalCentavos += 1; pb.totalCentavos += 2;
        a.getTransaction().commit();
        try { b.getTransaction().commit(); p("  segunda gravação aceita (inesperado)"); } catch (RuntimeException e) { p("  segunda transação: " + e.getClass().getSimpleName() + (e.getCause() != null ? " (" + e.getCause().getClass().getSimpleName() + ")" : "")); if (b.getTransaction().isActive()) b.getTransaction().rollback(); }
        a.close(); b.close();

        p("== 6) @Transactional: proxy, rollback e a armadilha da chamada interna");
        long antes = pedidos.findById(id).get().totalCentavos;
        servicos.aumentarComTx(id); long depoisOk = pedidos.findById(id).get().totalCentavos;
        servicos.chamadaInterna(id); long depoisInterna = pedidos.findById(id).get().totalCentavos;
        try { servicos.gravarComFalha(id); } catch (IllegalStateException e) { }
        long depoisFalha = pedidos.findById(id).get().totalCentavos;
        p("  total antes " + antes + " · via proxy (+1): " + depoisOk + " · chamada interna this.aumentarComTx (+1 esperado): " + depoisInterna + " (" + (depoisInterna == depoisOk ? "ALTERAÇÃO PERDIDA: sem transação" : "gravou") + ") · após exceção (+100 desfeito): " + depoisFalha);
        p("  servico é um proxy? " + servicos.getClass().getSimpleName());

        p("== 7) BCrypt: custo x tempo (hash + verificação, mediana de 5)");
        for (int custo : new int[]{4, 8, 10, 12, 14}) {
            var enc = new BCryptPasswordEncoder(custo); double[] t = new double[5]; String h = null;
            for (int i = 0; i < 5; i++) { long s = System.nanoTime(); h = enc.encode("senha-de-teste"); enc.matches("senha-de-teste", h); t[i] = (System.nanoTime() - s) / 1e6; }
            Arrays.sort(t); p(String.format("  custo %2d: %9.1f ms (hash + verificação)", custo, t[2]));
        }

        p("== 8) Segurança HTTP (servidor embutido em :28500)");
        var http = HttpClient.newHttpClient();
        String[][] casos = {{"/publico/ping", null}, {"/api/pedidos/" + id, null}, {"/api/pedidos/" + id, "ana:senha-ana"}, {"/api/pedidos/" + id, "ana:errada"}, {"/admin/relatorio", "ana:senha-ana"}, {"/admin/relatorio", "admin:senha-admin"}, {"/actuator/health", null}, {"/actuator/metrics", null}};
        for (String[] c : casos) {
            var rb = HttpRequest.newBuilder(URI.create("http://127.0.0.1:28500" + c[0])); if (c[1] != null) rb.header(HttpHeaders.AUTHORIZATION, "Basic " + Base64.getEncoder().encodeToString(c[1].getBytes()));
            var r = http.send(rb.build(), HttpResponse.BodyHandlers.ofString()); p(String.format("  GET %-24s %-18s -> HTTP %d %s", c[0], c[1] == null ? "(sem credencial)" : c[1].split(":")[0] + (c[1].endsWith("errada") ? " (senha errada)" : ""), r.statusCode(), c[0].contains("health") ? r.body() : ""));
        }
        if (ctx.getEnvironment().getProperty("exp.sair", "true").equals("true")) System.exit(0);
    }
}
