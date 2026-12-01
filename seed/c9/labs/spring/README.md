# Laboratório C9.2 — Spring

Executado em 2026-11-30 (data do sistema na máquina do laboratório). **Sem JDK/Maven no host**: compilação com `maven:3.9-eclipse-temurin-21` (cache de dependências no volume `lab-m2`, criado pela onda) e execução com `eclipse-temurin:21-jdk` (OpenJDK Temurin 21), ambos com rede do host; PostgreSQL 17.12 no contêiner `lab-pg` (imagem `postgres:17` preexistente). **Spring Boot 4.2.0** (Spring Framework 7, Hibernate 7, Spring Security 7, Tomcat embutido; versão GA mais recente no Maven Central em 2026-11-19). Dados sintéticos, usuários e senhas de laboratório. Máquina de 8 núcleos sob carga variável; contêiner de 1 GB.

## Estrutura
`loja/` (projeto Maven): `Dominio.java` (Cliente, Pedido com `@Version`, Item; `PedidoResumo`), `Repositorios.java` (Spring Data JPA com `join fetch`, `@EntityGraph`, projeção em DTO), `Servicos.java` (`@Transactional`, a armadilha da chamada interna), `Web.java` (endpoints públicos, autenticados e de administração), `Seguranca.java` (HTTP Basic, BCrypt custo 10, `@EnableMethodSecurity`), `Experimentos.java` (executor do perfil `exp`). Scripts: `mvn.sh`, `rodar-app.sh`, `web.mjs`.

## Resultados

### Inicialização (perfil `exp`, contêiner frio de 1 GB)
423 beans definidos; 189 classes de autoconfiguração aplicadas de 312 avaliadas; a JVM levou ≈ 26,8 s do início até o executor de experimentos (inclui a criação do esquema pelo Hibernate). `Started Loja in` 23,7 a 42,3 s nas execuções web (partida a frio, máquina carregada: não representa uma aplicação ajustada).

### JPA e o problema N+1 (1.000 pedidos × 5 itens, 200 clientes; segunda rodada, JVM aquecida)
| Estratégia | Consultas | Tempo |
|---|---|---|
| `findAll()` + navegação lazy (N+1) | **1.201** | **4.316 ms** |
| `join fetch` cliente e itens (`distinct`) | 1 | 435 ms |
| `@EntityGraph(cliente, itens)` | 1 | 353 ms |
| `join fetch` só do cliente (itens lazy) | 1.001 | 3.081 ms |
| projeção em DTO com `size(itens)` | 1 | 1.386 ms |
Com `hibernate.default_batch_fetch_size=50` (sem alterar o código): N+1 → **25 consultas, 1.043 ms**; `join fetch` parcial → 21 consultas, 408 ms; `join fetch` completo 592 ms; `@EntityGraph` 434 ms; DTO 978 ms. Cada consulta extra custou ≈ 3,6 ms (loopback + contêiner + Hibernate). **Achado:** a projeção em DTO com subconsulta `size()` não foi a mais rápida. **Armadilha reproduzida:** ler o campo público `cliente.nome` de um proxy lazy devolve `null` (o proxy não tem o campo); é preciso usar um acessor (`nome()`). Carga: 5.000 itens e 1.000 pedidos em ≈ 3,6 s com lotes JDBC (68 instruções preparadas). Sem transação (open-in-view desligado): `LazyInitializationException`. `@Version`: a segunda de duas transações concorrentes falhou com `OptimisticLockException`.

### `@Transactional`
Via proxy (`Servicos$$SpringCGLIB$$0`): +1 gravado (15.041 → 15.042); **chamada interna `this.aumentarComTx(...)`: alteração PERDIDA (sem transação, 15.042 → 15.042)**; exceção após alterar: `+100` desfeito (rollback), 15.042.

### BCrypt (hash + verificação, mediana de 5; JVM no contêiner)
custo 4: 10,8 ms; 8: 150,4 ms; 10: 591,9 ms; 12: 2.362,9 ms; 14: 9.471,2 ms (cada +1 de custo dobra o tempo).

### Segurança HTTP (servidor embutido)
`/publico/ping` sem credencial → 200; `/api/pedidos/1` sem credencial → 401, com `ana` → 200, com senha errada → 401; `/admin/relatorio` com `ana` (só `USER`) → 403, com `admin` → 200; `/actuator/metrics` sem credencial → 401. **`/actuator/health` → 503 `OUT_OF_SERVICE`**: o executor de experimentos roda antes de a aplicação ficar pronta (estado de disponibilidade "recusando tráfego"; liveness/readiness).

### Tomcat: threads de plataforma x threads virtuais (endpoint que bloqueia 1 s; gerador Node na mesma máquina; 8 s por degrau)
Threads de plataforma (padrão, até 200): 100 clientes 91 req/s; 200 → 168; 400 → **182**; 1.000 → **182** req/s (p50 4.440 ms). Threads virtuais: 100 → 91; 200 → 180; 400 → **347**; 1.000 → **414** req/s (p50 1.906 ms). **Com 100 ms de bloqueio** (execução anterior, `saida-web-100ms.txt`) as duas configurações ficaram em ≈ 800–950 req/s e não diferiram: o teto era a CPU da aplicação e do gerador, não o número de threads.

## Não executado
Spring WebFlux, Spring Data JDBC, Flyway/Liquibase, OAuth2/OIDC e JWT, CSRF com sessão e formulário, Spring Cloud, testes automatizados da aplicação (C9.4), imagens com buildpacks e GraalVM native, observabilidade com Micrometer/OpenTelemetry, cache de segundo nível, `@Async` e agendamento.

## Limitações
Carga e aplicação na mesma máquina; contêiner de 1 GB e partida a frio; uma execução por configuração nos testes web; os tempos de BCrypt e de consultas incluem JIT e a latência do contêiner do PostgreSQL.
