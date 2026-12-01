# Laboratório C9.4 — Testes na JVM

**Executado em 2026-11-30** em contêineres oficiais: `maven:3.9-eclipse-temurin-21` (OpenJDK Temurin 21, Maven 3.9, cache no volume `lab-m2`); PostgreSQL 17 via Testcontainers (imagem `postgres:17` preexistente). Máquina de 8 núcleos, Docker 29.9.3.

## Versões
JUnit Jupiter 6.1.3 · Mockito 5.25.0 (+ mockito-junit-jupiter) · AssertJ 3.27.7 · REST Assured 7.0.0 (+ `json-path-gpath`) · Testcontainers 2.0.5 (`testcontainers-postgresql`) · PostgreSQL JDBC 42.7.15 · Surefire 3.6.1 · JaCoCo 0.8.16.

## Estrutura
- `t/src/main/java/lab`: `Item`, `Carrinho`, `Desconto` (regras: VIP 10 %, subtotal ≥ 10.000 centavos +5 %, teto 15 %), `PrecoServico` (conversão de moeda com uma nova tentativa e auditoria; depende de `Cotacao` e `Auditoria`), `ApiServidor` (servidor HTTP do JDK: `/saude`, `/carrinhos/total`), `PedidoDao` (JDBC/PostgreSQL).
- `t/src/test/java/lab`: `CarrinhoTest` (JUnit 5: ciclo de vida, `@ParameterizedTest`, `@Nested`, `assertAll`, `assertThrows`, `@TempDir`, `@Timeout`, `@Disabled`), `PrecoServicoTest` (Mockito: `@Mock`, stubbing, `verify`, `ArgumentCaptor`, `spy`, stubbing consecutivo, `verifyNoInteractions`), `ApiTest` (REST Assured contra o servidor real em porta aleatória), `PedidoDaoIT` (Testcontainers com PostgreSQL 17), `FracoTest` (cobre 100 % sem afirmar nada), `FlakyTest` (instável de propósito).
- `mvn.sh` (Maven em contêiner), `mvn-docker.sh` (Maven + socket do Docker **só durante a execução**, `--network host`, `TESTCONTAINERS_RYUK_DISABLED=true`, `TESTCONTAINERS_HOST_OVERRIDE=localhost`), `mutacao.sh` (mutação manual).

## Comandos
```bash
./mvn.sh test                                   # unitários + REST Assured + JaCoCo
./mvn.sh test -Dtest=FlakyTest -Dflaky=true     # 50 repetições do teste instável
./mvn-docker.sh test -Dtest=PedidoDaoIT -Dit=true   # Testcontainers (PostgreSQL 17)
./mutacao.sh                                    # 4 mutantes x (FracoTest | suíte inteira)
```

## Resultados (saídas em `saida-*.txt`)
- **Suíte padrão: 31 testes, 0 falhas, 2 ignorados** (1 `@Disabled`, 1 `FlakyTest` condicional); ~10–12 s no total, dominado por Maven e JVM (CarrinhoTest 0,73 s, PrecoServicoTest 2,19 s — a primeira criação de mocks paga a geração de classes pelo Byte Buddy —, ApiTest 3,09 s com a inicialização do REST Assured/Groovy, FracoTest 0,1 s).
- **Ciclo de vida** observado: `beforeAll`, depois `beforeEach`/`afterEach` por teste (instância nova por teste), `afterAll` ao final.
- **REST Assured 7**: falhou na primeira execução (`IllegalStateException`: nenhum mecanismo de JSON path no classpath). A versão 7 separou o mecanismo; foi preciso adicionar `json-path-gpath`.
- **Mockito**: aviso da JVM 21 sobre agente carregado dinamicamente (`WARNING: A Java agent has been loaded dynamically`); o Mockito avisa que o autoanexo deixará de funcionar em versões futuras do JDK — a configuração recomendada é declará-lo como `-javaagent` no Surefire (não aplicada aqui).
- **Cobertura ≠ qualidade**: `FracoTest` sozinho (1 teste, sem nenhuma asserção) obtém **100 % das linhas** de `Desconto` (5/5) e `Carrinho` (8/8) e 100 % dos ramos (JaCoCo). Mutação manual: M1 (`>=` → `>`), M2 (10 → 11) e M4 (`<= 0` → `< 0`) **sobrevivem ao `FracoTest`** e são **mortos pela suíte inteira** (2, 2 e 1 teste falham). M3 (teto 15 → 16) sobrevive a tudo: é um **mutante equivalente** (o máximo possível já é 15).
- **Teste instável**: `FlakyTest` (contador sem sincronização, 4 threads × 1.000 incrementos, 50 repetições) falhou **1 vez em 50**, nas três execuções (provavelmente a primeira repetição, a frio; não investigado qual). Mostra que um teste de concorrência pode passar na maior parte das vezes e ainda estar errado.
- **Testcontainers**: contêiner PostgreSQL 17 pronto em **3.652 ms**; 4 testes de integração passaram (consulta, `check_violation` 23514, `not_null_violation` 23502 e `server_version` 17.x). Execução total 8,8 s. Nenhum contêiner restou (`pg.stop()`); o contêiner `lab-pg` e os demais preexistentes não foram tocados.

## Não executado / limitações
Spring Boot test slices (`@WebMvcTest`, `@DataJpaTest`, `@SpringBootTest`), MockK e `runTest` (Kotlin), PIT (mutação automatizada: a mutação aqui é manual), Pact/contratos, testes de carga como testes (C8), WireMock, ArchUnit, JUnit `@TestFactory`/extensões próprias, execução em paralelo (`junit.jupiter.execution.parallel`), relatórios do Surefire em CI. O servidor da API é o do JDK, não o Spring do C9.2; o REST Assured é demonstrado contra ele. O socket do Docker montado no contêiner do Maven dá ao teste controle total do Docker do host: só em máquinas de desenvolvimento/CI controladas.
