package lab;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
/** API mínima com o servidor HTTP do JDK: /saude e /carrinhos/total?subtotal=..&vip=.. */
public class ApiServidor {
    private final HttpServer server;
    public ApiServidor(int porta) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", porta), 0);
        server.createContext("/saude", ex -> resp(ex, 200, "{\"status\":\"UP\"}"));
        server.createContext("/carrinhos/total", ex -> {
            Map<String, String> q = new HashMap<>();
            String raw = ex.getRequestURI().getRawQuery();
            if (raw != null) for (String kv : raw.split("&")) { String[] p = kv.split("=", 2); q.put(p[0], p.length > 1 ? p[1] : ""); }
            try {
                long subtotal = Long.parseLong(q.getOrDefault("subtotal", ""));
                if (subtotal < 0) throw new NumberFormatException();
                boolean vip = Boolean.parseBoolean(q.getOrDefault("vip", "false"));
                resp(ex, 200, "{\"subtotal\":" + subtotal + ",\"percentual\":" + Desconto.percentual(subtotal, vip) + ",\"total\":" + Desconto.aplicar(subtotal, vip) + "}");
            } catch (NumberFormatException e) { resp(ex, 400, "{\"erro\":\"subtotal inválido\"}"); }
        });
    }
    private static void resp(com.sun.net.httpserver.HttpExchange ex, int status, String corpo) throws IOException {
        byte[] b = corpo.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(status, b.length);
        try (var os = ex.getResponseBody()) { os.write(b); }
    }
    public void iniciar() { server.start(); }
    public void parar() { server.stop(0); }
    public int porta() { return server.getAddress().getPort(); }
}
