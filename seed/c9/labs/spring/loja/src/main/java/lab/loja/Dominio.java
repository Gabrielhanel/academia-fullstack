package lab.loja;

import jakarta.persistence.*;
import java.util.*;

public class Dominio {
    @Entity(name = "Cliente") public static class Cliente {
        @Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cliente_seq") @SequenceGenerator(name = "cliente_seq", allocationSize = 100) public Long id;
        public String nome;
        public String nome() { return nome; }                 // acessor: o campo público de um proxy lazy do Hibernate é null
        protected Cliente() {}
        public Cliente(String nome) { this.nome = nome; }
    }
    @Entity(name = "Pedido") @Table(name = "pedido") public static class Pedido {
        @Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "pedido_seq") @SequenceGenerator(name = "pedido_seq", allocationSize = 100) public Long id;
        @ManyToOne(fetch = FetchType.LAZY) public Cliente cliente;
        @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL) public List<Item> itens = new ArrayList<>();
        public long totalCentavos;
        @Version public long versao;
        protected Pedido() {}
        public Pedido(Cliente c) { this.cliente = c; }
        public void adicionar(String produto, int qtd, long centavos) { itens.add(new Item(this, produto, qtd)); totalCentavos += qtd * centavos; }
    }
    @Entity(name = "Item") @Table(name = "item") public static class Item {
        @Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "item_seq") @SequenceGenerator(name = "item_seq", allocationSize = 100) public Long id;
        @ManyToOne(fetch = FetchType.LAZY) public Pedido pedido;
        public String produto; public int qtd;
        protected Item() {}
        public Item(Pedido p, String produto, int qtd) { this.pedido = p; this.produto = produto; this.qtd = qtd; }
    }
    public record PedidoResumo(Long id, String cliente, int itens, long total) {}
}
