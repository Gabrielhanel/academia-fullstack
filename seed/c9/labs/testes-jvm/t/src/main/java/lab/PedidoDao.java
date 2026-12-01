package lab;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
public class PedidoDao {
    private final String url, user, senha;
    public PedidoDao(String url, String user, String senha) { this.url = url; this.user = user; this.senha = senha; }
    private Connection con() throws SQLException { return DriverManager.getConnection(url, user, senha); }
    public void criarEsquema() throws SQLException {
        try (var c = con(); var st = c.createStatement()) {
            st.execute("create table if not exists pedido (id serial primary key, cliente text not null, total bigint not null check (total >= 0))");
        }
    }
    public int inserir(String cliente, long total) throws SQLException {
        try (var c = con(); var ps = c.prepareStatement("insert into pedido(cliente,total) values (?,?) returning id")) {
            ps.setString(1, cliente); ps.setLong(2, total);
            try (var rs = ps.executeQuery()) { rs.next(); return rs.getInt(1); }
        }
    }
    public List<Long> totaisDoCliente(String cliente) throws SQLException {
        List<Long> r = new ArrayList<>();
        try (var c = con(); var ps = c.prepareStatement("select total from pedido where cliente = ? order by id")) {
            ps.setString(1, cliente);
            try (var rs = ps.executeQuery()) { while (rs.next()) r.add(rs.getLong(1)); }
        }
        return r;
    }
}
