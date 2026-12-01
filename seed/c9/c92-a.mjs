// C9.2 — Spring. Aulas 1 a 4 (Spring Boot, Data/JPA/Hibernate, Security, arquitetura de aplicações Spring).
import { REF as J } from './c91-a.mjs';
const R = String.raw;

export const REF = {
  ...J,
  boot: { title: 'Spring Boot — Reference Documentation', url: 'https://docs.spring.io/spring-boot/index.html', kind: 'doc' },
  bootVt: { title: 'Spring Boot — Virtual threads', url: 'https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html', kind: 'doc' },
  framework: { title: 'Spring Framework — Reference Documentation', url: 'https://docs.spring.io/spring-framework/reference/index.html', kind: 'doc' },
  tx: { title: 'Spring Framework — Transaction Management (declarative, proxies)', url: 'https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html', kind: 'doc' },
  data: { title: 'Spring Data JPA — Reference', url: 'https://docs.spring.io/spring-data/jpa/reference/index.html', kind: 'doc' },
  hibernate: { title: 'Hibernate ORM — Documentation', url: 'https://hibernate.org/orm/documentation/', kind: 'doc' },
  jpaSpec: { title: 'Jakarta Persistence (JPA) — Specification', url: 'https://jakarta.ee/specifications/persistence/', kind: 'especificação' },
  security: { title: 'Spring Security — Reference', url: 'https://docs.spring.io/spring-security/reference/index.html', kind: 'doc' },
  owaspPassword: { title: 'OWASP — Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', kind: 'guia' },
  actuator: { title: 'Spring Boot — Actuator', url: 'https://docs.spring.io/spring-boot/reference/actuator/index.html', kind: 'doc' },
  mavenCentral: { title: 'Maven Central — spring-boot-starter-parent', url: 'https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-starter-parent/', kind: 'doc' },
  springGuides: { title: 'Spring — Guides', url: 'https://spring.io/guides', kind: 'guia' },
  modulith: { title: 'Spring Modulith — Reference', url: 'https://docs.spring.io/spring-modulith/reference/index.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'spr-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['Spring Boot', 'injeção de dependência', 'autoconfiguração', 'starters', 'Actuator', 'threads virtuais', 'Tomcat'],
  title: 'Spring Boot: injeção de dependência, autoconfiguração, starters, perfis e o Tomcat com threads virtuais, executados',
  objectives: ['Explicar inversão de controle, injeção de dependência e o ciclo de vida dos beans', 'Entender starters, autoconfiguração e como inspecioná-las', 'Configurar a aplicação (properties, perfis) e usar o Actuator e os estados de disponibilidade', 'Medir o efeito de threads virtuais no Tomcat embutido em um endpoint bloqueante'],
  intro: R`**Spring Boot é a forma dominante de construir serviços Java: você declara dependências, escreve classes e o framework monta a aplicação.** **Aqui o projeto foi compilado e executado de verdade (Spring Boot 4.2.0, JDK 21, em contêiner): 423 beans e 189 autoconfigurações aplicadas num app que você quase não configurou; e um Tomcat de 200 threads limitado a 182 req/s num endpoint de 1 s, contra 414 req/s com threads virtuais.**`,
  theory: R`### Inversão de controle e injeção de dependência
**Num programa tradicional, cada objeto cria suas dependências (§new RepositorioPedidos()§). No Spring, um *contêiner* (o §ApplicationContext§) cria e liga os objetos, chamados *beans*, e os entrega a quem precisa: isso é a *inversão de controle* (IoC), realizada por *injeção de dependência* (DI).**
**Injeção por construtor** (**preferida: dependências obrigatórias, imutáveis e testáveis sem Spring**):
§§§
@RestController
public class Web {
    final PedidoRepo pedidos;
    public Web(PedidoRepo p) { this.pedidos = p; }          // o Spring injeta o bean do tipo PedidoRepo
}
§§§
**Estereótipos que registram beans:** §@Component§, §@Service§, §@Repository§, §@Controller§/§@RestController§, §@Configuration§ com métodos §@Bean§.** **Escopos:** §singleton§ (padrão: uma instância no contexto; **não guarde estado mutável por requisição nele**), §prototype§, §request§, §session§.** **Evite a injeção em campo (§@Autowired§ em atributo): esconde dependências e dificulta testes.**
**Ciclo de vida:** **instancia → injeta → §@PostConstruct§ → pronto → §@PreDestroy§ no encerramento.** **Proxies:** **o Spring envolve alguns beans em *proxies* (CGLIB) para acrescentar comportamento (transações, segurança, cache, §@Async§): medido, o §Servicos§ injetado era §Servicos$$SpringCGLIB$$0§.**

### Spring Boot: starters e autoconfiguração
**Um *starter* é uma dependência "guarda-chuva" (§spring-boot-starter-webmvc§, §-data-jpa§, §-security§, §-validation§, §-actuator§) que traz as bibliotecas compatíveis; o §spring-boot-starter-parent§ gerencia as versões (BOM).** **A *autoconfiguração* (§@SpringBootApplication§ inclui §@EnableAutoConfiguration§) cria beans por condições: *"se a classe X está no classpath e não há um bean Y, crie Z"* (§@ConditionalOnClass§, §@ConditionalOnMissingBean§, §@ConditionalOnProperty§).** **Medido (aplicação com web, JPA, Security, Actuator e PostgreSQL): **423 beans** e **189 autoconfigurações aplicadas de 312 avaliadas** (§ConditionEvaluationReport§).** **Para ver o que foi decidido: §--debug§ (relatório de condições), §/actuator/conditions§, §/actuator/beans§.** **Seus beans sempre têm precedência: defina um §DataSource§ ou §ObjectMapper§ e a autoconfiguração recua.**
**Versões (Boot 4):** **Spring Framework 7, Hibernate 7, Spring Security 7, Jakarta EE 11 (§jakarta.*§); starters modularizados (ex.: §spring-boot-starter-webmvc§).** **Fixe o Java (21) e use a BOM do Boot; não misture versões de bibliotecas Spring manualmente.**

### Configuração externa e perfis
**§application.properties§/§.yaml§, variáveis de ambiente (§SPRING_DATASOURCE_URL§), argumentos de linha de comando (§--server.port=28500§) e Config Server, com ordem de precedência definida.** **Medido: §--spring.threads.virtual.enabled=true§ e §--spring.jpa.properties.hibernate.default_batch_fetch_size=50§ pela linha de comando mudaram o comportamento sem recompilar.** **§@ConfigurationProperties§ liga propriedades a um *record* tipado e validado (§@Validated§).** **Perfis (§spring.profiles.active=exp§): ativam beans (§@Profile§) e arquivos §application-exp.properties§.** **Segredos: nunca no repositório; use variáveis de ambiente, Vault ou segredos do orquestrador (C7).**

### Web: controladores
§@RestController§ com §@GetMapping§/§@PostMapping§; §@PathVariable§, §@RequestParam§, §@RequestBody§ (**JSON via Jackson**); **validação Bean Validation (§@Valid§, §@NotBlank§, §@Positive§) devolve §400§; tratamento centralizado de erros com §@RestControllerAdvice§ e §ProblemDetail§ (RFC 9457); §ResponseStatusException§ (medido: pedido inexistente → §404§).** **Mantenha controladores finos: validam, delegam ao serviço e convertem para HTTP.**

### Actuator e a disponibilidade
**O Actuator expõe §/actuator/health§, §info§, §metrics§ (Micrometer), §prometheus§, §conditions§, §beans§...** **Exponha só o necessário e proteja (medido: §/actuator/metrics§ sem credencial → §401§).** **A saúde tem grupos *liveness* e *readiness* (C8.6/07): durante a inicialização (e durante o experimento rodando num §CommandLineRunner§) o estado de disponibilidade é "recusando tráfego" e §/actuator/health§ respondeu **§503 OUT_OF_SERVICE§** até a aplicação ficar pronta.** **Em Kubernetes: sondas de liveness e readiness apontam para esses endpoints; desligamento gracioso (§server.shutdown=graceful§) drena as requisições.**

### Tomcat e threads virtuais (medido)
**O Spring MVC usa o Tomcat embutido com um pool de até 200 threads por padrão: cada requisição ocupa uma thread enquanto bloqueia.** **Com §spring.threads.virtual.enabled=true§ (Boot 3.2+), cada requisição roda numa thread virtual (aula Java 7).** **Experimento (endpoint §/publico/espera§ que bloqueia 1 s; 8 s por degrau; o gerador roda na mesma máquina; contêiner de 1 GB):**
| Clientes simultâneos | Threads de plataforma (≤ 200) | Threads virtuais |
|---|---|---|
| **100** | **91 req/s** | **91 req/s** |
| **200** | **168 req/s** | **180 req/s** |
| **400** | **182 req/s** | **347 req/s** |
| **1.000** | **182 req/s (p50 4.440 ms)** | **414 req/s (p50 1.906 ms)** |
**O pool de 200 threads limitou a vazão a ≈ 182 req/s (200 ÷ 1 s, menos overhead): o excesso de clientes só esperou na fila; com threads virtuais a vazão subiu para 414 req/s (limitada, aqui, pela CPU da máquina e pelo gerador), com memória de 518 MB contra 492 MB.** **Com um bloqueio de 100 ms (execução anterior) as duas configurações empataram em ≈ 800 a 950 req/s: o teto era CPU, não threads. Lição: threads virtuais ajudam quando o gargalo é o número de threads bloqueadas em E/S; não aceleram CPU.** **Cuidados: pools de conexão (Hikari: padrão 10) e dependências externas passam a ser o limite: use §Semaphore§/limites; evite §synchronized§ em torno de E/S (*pinning*).**
**Partida:** **§Started Loja in 23,7 a 42,3 s§ no contêiner de 1 GB com a máquina carregada e JVM fria: lenta. Reduza com AppCDS, menos autoconfiguração, *lazy initialization* (§spring.main.lazy-initialization=true§), ou imagens nativas (GraalVM; não executado).**

### Empacotamento e execução
**§mvn package§ gera um *fat jar* executável (§java -jar§) com o Tomcat embutido; imagens de contêiner com §spring-boot:build-image§ (Buildpacks) ou Dockerfile em camadas.** **Configure memória pela JVM do contêiner (§MaxRAMPercentage§: aula Java 9).**

### Executado e não executado
**Executado:** **Spring Boot 4.2.0 com web, JPA, Security, Actuator e PostgreSQL; contagem de beans e autoconfigurações; perfis e propriedades por linha de comando; Tomcat com e sem threads virtuais; readiness durante a inicialização.** **Não executado:** **WebFlux, Config Server, imagens nativas, buildpacks, AppCDS, Micrometer/Prometheus, métricas de latência por endpoint.**`,
  concepts: [
    { term: 'Inversão de controle', def: 'Princípio em que um contêiner, e não o próprio código, cria e conecta os objetos.' },
    { term: 'Injeção de dependência', def: 'Entrega das dependências de um objeto por construtor, setter ou campo.' },
    { term: 'Bean', def: 'Objeto criado e gerenciado pelo contêiner do Spring.' },
    { term: 'Starter', def: 'Dependência que agrupa as bibliotecas necessárias para uma funcionalidade no Spring Boot.' },
    { term: 'Autoconfiguração', def: 'Criação automática de beans condicionada ao classpath, às propriedades e aos beans existentes.' },
    { term: 'Proxy', def: 'Objeto que envolve um bean para acrescentar comportamento como transações e segurança.' },
    { term: 'Perfil', def: 'Conjunto de configurações e beans ativado por nome.' },
    { term: 'Readiness', def: 'Estado em que a aplicação pode receber tráfego, exposto pelo Actuator.' }
  ],
  examples: R`**Analogia:** **um restaurante com maître.** **O cozinheiro (seu serviço) não vai ao mercado: o maître (contêiner) entrega os ingredientes certos (injeção).** **O cardápio-padrão de uma cozinha moderna (autoconfiguração) já vem montado com base no que há na despensa (classpath); se você traz seu próprio fogão (bean), o maître não instala outro.**

**Exemplo concreto (executado):** **423 beans e 189 autoconfigurações aplicadas; o serviço injetado era um proxy CGLIB; Tomcat com 200 threads a 182 req/s e com threads virtuais a 414 req/s num endpoint que bloqueia 1 s; §/actuator/health§ → 503 durante a inicialização.**`,
  code: [
    { title: 'Injeção por construtor e controlador fino (Web.java)', lang: 'java', code: R`@RestController
public class Web {
    final PedidoRepo pedidos;
    public Web(PedidoRepo p) { this.pedidos = p; }                         // injeção por construtor
    @GetMapping("/publico/espera")
    public Map<String, Object> espera(@RequestParam(defaultValue = "100") long ms) throws InterruptedException {
        Thread.sleep(ms); return Map.of("esperou", ms, "virtual", Thread.currentThread().isVirtual());
    }
}`, notes: [{ l: 4, t: 'Dependência obrigatória e imutável.' }, { l: 7, t: 'A thread virtual aparece com spring.threads.virtual.enabled=true.' }] },
    { title: 'Propriedades tipadas e perfis', lang: 'java', code: R`@ConfigurationProperties(prefix = "loja")
@Validated
public record LojaProps(@NotBlank String nome, @Positive int limitePedidos) {}
// application-exp.properties:  loja.nome=Lab  ·  loja.limite-pedidos=100
// java -jar app.jar --spring.profiles.active=exp --loja.limite-pedidos=50`, notes: [{ l: 3, t: 'Falha na partida se a configuração for inválida.' }] }
  ],
  bestPractices: ['Use injeção por construtor e mantenha beans sem estado mutável por requisição.', 'Fixe a versão do Boot (BOM) e do Java e não misture versões manualmente.', 'Externalize a configuração e os segredos; use @ConfigurationProperties validadas.', 'Controladores finos, validação com Bean Validation e erros centralizados (ProblemDetail).', 'Exponha o mínimo do Actuator e proteja-o; configure liveness e readiness.', 'Habilite threads virtuais quando o gargalo for E/S bloqueante e limite as dependências a jusante.', 'Meça a partida e o consumo de memória no contêiner real.'],
  mistakes: ['Injeção em campo e dependências circulares.', 'Estado mutável em beans singleton.', 'Segredos no repositório.', 'Actuator exposto sem autenticação.', 'Ignorar a readiness (tráfego antes de pronto).', 'Esperar que threads virtuais acelerem CPU.', 'Sobrescrever a autoconfiguração sem entender as condições.'],
  market: R`**Spring Boot é o padrão de mercado do backend Java;** **saber explicar DI, autoconfiguração e o efeito de threads virtuais com números** **é pergunta frequente em entrevistas.**`,
  summary: R`Spring Boot monta a aplicação a partir de um contêiner de beans (inversão de controle e injeção de dependência por construtor), starters e autoconfiguração condicional. A aplicação do laboratório (Boot 4.2.0, JDK 21, contêiner de 1 GB) tinha 423 beans e 189 autoconfigurações aplicadas de 312 avaliadas; o serviço injetado era um proxy CGLIB; o Actuator respondeu 503 OUT_OF_SERVICE enquanto a aplicação ainda não estava pronta. Num endpoint que bloqueia 1 s, o Tomcat de 200 threads parou em 182 req/s (1.000 clientes) e com threads virtuais chegou a 414 req/s; com bloqueio de 100 ms não houve diferença (teto de CPU). A partida levou de 24 a 42 s a frio. WebFlux, imagens nativas e Micrometer não foram executados.`,
  refs: [REF.boot, REF.framework, REF.bootVt, REF.actuator, REF.springGuides, REF.mavenCentral],
  cards: [
    { q: 'Por que preferir injeção por construtor?', a: 'Torna as dependências obrigatórias e imutáveis e permite testar sem o Spring.' },
    { q: 'O que é a autoconfiguração?', a: 'Criação de beans condicionada ao classpath, às propriedades e à ausência de um bean seu (189 aplicadas de 312 avaliadas no laboratório).' },
    { q: 'Quando threads virtuais ajudam no Spring MVC?', a: 'Quando o gargalo é o número de threads bloqueadas em E/S: 182 contra 414 req/s com bloqueio de 1 s; não aceleram CPU.' },
    { q: 'Por que /actuator/health deu 503 no experimento?', a: 'O app ainda estava inicializando (readiness: recusando tráfego) enquanto o executor rodava.' }
  ]
},
{
  id: 'spr-02', moduleId: 'm1', order: 2, minutes: 100, tags: ['Spring Data', 'JPA', 'Hibernate', 'N+1', 'lazy', 'transações', '@Transactional', 'optimistic locking'],
  title: 'Spring Data, JPA e Hibernate: N+1, lazy loading, @Transactional e bloqueio otimista, com contagem de consultas',
  objectives: ['Mapear entidades JPA e escrever repositórios Spring Data', 'Detectar e corrigir o problema N+1 medindo consultas', 'Entender o escopo da transação e a armadilha da chamada interna com proxies', 'Usar @Version para controle otimista e tratar LazyInitializationException'],
  intro: R`**O JPA esconde SQL atrás de objetos, e o preço dessa comodidade é o SQL que você não vê.** **Aqui você conta as consultas: listar 1.000 pedidos e tocar no cliente e nos itens gerou **1.201 consultas e 4,3 segundos**; um §@EntityGraph§ resolveu com **1 consulta em 353 ms**; e apenas habilitar §default_batch_fetch_size=50§ reduziu para 25 consultas sem mudar o código. Também: uma chamada interna a um método §@Transactional§ perdeu a alteração em silêncio.**`,
  theory: R`### Mapeamento
**Entidade JPA (§@Entity§): classe com §@Id§, mapeada a uma tabela.** **Relacionamentos:** §@ManyToOne§, §@OneToMany(mappedBy=...)§, §@ManyToMany§, §@OneToOne§.** **No laboratório:** **§Cliente§ ← §Pedido§ (§@ManyToOne(fetch = LAZY)§) → §Item§ (§@OneToMany(cascade = ALL)§), com §@Version§ no pedido.** **Chaves por sequência com §allocationSize§ = 100 permitem inserções em lote (medido: 5.000 itens e 1.000 pedidos em ≈ 3,6 s com 68 instruções preparadas, em lotes JDBC de 100).**
**Regras práticas:** **§FetchType.LAZY§ em todas as associações (o padrão de §@ManyToOne§ é EAGER: troque); §equals/hashCode§ de entidades com cuidado (por id de negócio ou por id gerado com tratamento de nulos); não exponha entidades na API (use DTOs/records); tipos de dinheiro como inteiros ou §BigDecimal§.**

### Spring Data JPA
**Repositórios por interface:** §interface PedidoRepo extends JpaRepository<Pedido, Long>§ **ganha §save§, §findById§, §findAll§, §count§...** **Consultas derivadas do nome (§findByClienteId§), §@Query§ (JPQL) e projeções (interfaces, records, §select new ...§).** **Paginação (§Pageable§, §Page§, §Slice§) e ordenação.** **Observação do laboratório:** **interfaces de repositório *aninhadas* em outra classe não são detectadas por padrão: precisa de §@EnableJpaRepositories(considerNestedRepositories = true)§ (o app falhou na partida com "required a bean of type ClienteRepo that could not be found"); e entidades aninhadas precisaram de §@Entity(name = "Pedido")§ para o JPQL achá-las.**

### O contexto de persistência e o lazy loading
**Dentro de uma transação, o §EntityManager§ mantém um *contexto de persistência* (cache de primeiro nível): entidades carregadas são "gerenciadas" e alterações são gravadas no *flush*/commit (*dirty checking*).** **Associações LAZY são *proxies*: o SQL só roda quando você as acessa.** **Duas consequências medidas:**
- **Fora de uma transação (§spring.jpa.open-in-view=false§), acessar a coleção lazy lança §LazyInitializationException: Cannot lazily initialize collection of role '...Pedido.itens'§.** **(O *open-in-view* padrão mascara isso mantendo a sessão aberta durante a requisição, mas segura a conexão do pool e esconde N+1: desligue.)**
- **Ler o CAMPO público de um proxy lazy (§x.cliente.nome§) devolve §null§** (**o proxy não tem o campo; o valor está no objeto alvo**): **sempre use métodos de acesso.** **A primeira versão do laboratório quebrou com §NullPointerException§ por isso.**

### O problema N+1 (medido)
**Listar §N§ pedidos (1 consulta) e, para cada um, acessar uma associação lazy dispara §N§ consultas extras.** **Cenário: 1.000 pedidos, 200 clientes, 5.000 itens; o código acessa §cliente.nome()§ e §itens.size()§ de cada pedido; segunda rodada (JVM aquecida); PostgreSQL 17 em contêiner:**
| Estratégia | Consultas | Tempo |
|---|---|---|
| **§findAll()§ + navegação lazy (N+1)** | **1.201** | **4.316 ms** |
| **§join fetch§ cliente + itens (§distinct§)** | **1** | **435 ms** |
| **§@EntityGraph(attributePaths = {"cliente", "itens"})§** | **1** | **353 ms** |
| **§join fetch§ só do cliente (itens lazy)** | **1.001** | **3.081 ms** |
| **projeção em DTO com §size(itens)§** | **1** | **1.386 ms** |
| **N+1 com §default_batch_fetch_size=50§** | **25** | **1.043 ms** |
**Leituras:**
1. **Cada consulta extra custou ≈ 3,6 ms (rede do contêiner, planejamento, mapeamento): 1.200 consultas somam 4 s.** **Em produção, com a latência de rede ao banco, é pior.**
2. **§join fetch§ e §@EntityGraph§ resolvem com uma consulta, mas fazem um *produto cartesiano* entre pedido e itens (linhas duplicadas; §distinct§ no JPQL) e **não combinam com paginação de coleções** (o Hibernate avisa e pagina em memória). Prefira buscar a página de ids e depois carregar com fetch, ou usar *batch fetching*.**
3. **A mudança de UMA propriedade (§hibernate.default_batch_fetch_size=50§) tirou 1.176 consultas sem mexer no código** (as associações lazy são carregadas em lotes de 50 ids com §where id in (...)§): **ótima rede de segurança global.**
4. **A projeção em DTO com uma subconsulta §size()§ NÃO foi a mais rápida (1.386 ms: uma subconsulta correlacionada por linha).** **Projeções poupam memória e acoplamento, mas o plano de execução importa: meça (§EXPLAIN ANALYZE§, C3).**
**Como achar N+1:** **ligar §hibernate.generate_statistics§ (como aqui) ou o log de SQL em desenvolvimento; testes que afirmam o número máximo de consultas; APM; extensão *datasource-proxy*.**

### Transações com @Transactional
**§@Transactional§ abre a transação no início do método e confirma (commit) ao sair, ou desfaz (rollback) em exceções *unchecked* (por padrão; para checked use §rollbackFor§).** **Funciona por *proxy* (AOP): **só chamadas que passam pelo proxy** (de outro bean) têm transação. Medido:**
| Cenário | Total do pedido |
|---|---|
| **antes** | **15.041** |
| **§servicos.aumentarComTx(id)§ (via proxy, +1)** | **15.042** |
| **§servicos.chamadaInterna(id)§ → §this.aumentarComTx(id)§ (+1 esperado)** | **15.042: ALTERAÇÃO PERDIDA** |
| **§servicos.gravarComFalha(id)§ (+100 e exceção)** | **15.042 (rollback desfez os +100)** |
**A chamada interna (§this.§) não passa pelo proxy: nenhum método rodou numa transação, a entidade ficou desanexada e a alteração nunca foi gravada, sem erro algum.** **Soluções:** **mova o método para outro bean (injetado), anote o método de entrada, ou use §TransactionTemplate§.** **Outras regras: métodos §@Transactional§ devem ser §public§ e não §final§ (proxy CGLIB); a propagação padrão é §REQUIRED§; use §readOnly = true§ em consultas; transações curtas, sem chamadas HTTP dentro (C8.9/06); cuidado com exceções engolidas (o commit ocorre).**

### Concorrência otimista (@Version) (medida)
**Com §@Version§, o Hibernate acrescenta §where version = ?§ ao §UPDATE§ e incrementa a versão; se outra transação alterou o registro, o §UPDATE§ afeta 0 linhas e lança §OptimisticLockException§ (Spring: §ObjectOptimisticLockingFailureException§).** **Medido: duas transações leram o mesmo pedido e as duas alteraram; a primeira confirmou; a segunda falhou com §RollbackException (OptimisticLockException)§.** **Trate com nova tentativa ou devolva §409§ ao cliente.** **Alternativas: bloqueio pessimista (§@Lock(PESSIMISTIC_WRITE)§, §SELECT ... FOR UPDATE§), atualizações condicionais atômicas (C8.9/06).**

### Esquema, migrações e desempenho
**§ddl-auto=create§ só para laboratório; em produção use migrações versionadas (Flyway ou Liquibase; não executado).** **Índices nas chaves estrangeiras e nos filtros (o JPA não cria os de FK no PostgreSQL).** **Cache de segundo nível e de consultas: com cuidado.** **Lotes de inserção (§batch_size§, §order_inserts§, sequências com §allocationSize§: a estratégia §IDENTITY§ desabilita o batching).** **Pool Hikari: tamanho dimensionado pelo banco (C8.6/03).**

### Executado e não executado
**Executado:** **N+1 e quatro soluções, batch fetching, lazy fora da transação, proxy lazy e campo nulo, @Version, @Transactional com chamada interna e rollback, inserções em lote.** **Não executado:** **paginação com fetch, bloqueio pessimista, cache de segundo nível, Flyway/Liquibase, Spring Data JDBC, auditoria (Envers).**`,
  concepts: [
    { term: 'Contexto de persistência', def: 'Cache de entidades gerenciadas de um EntityManager, com detecção de alterações.' },
    { term: 'Lazy loading', def: 'Carregamento de uma associação somente quando ela é acessada.' },
    { term: 'Problema N+1', def: 'Uma consulta que carrega N entidades seguida de N consultas para suas associações.' },
    { term: 'join fetch / EntityGraph', def: 'Mecanismos para carregar associações na mesma consulta.' },
    { term: 'Batch fetching', def: 'Carregamento de associações lazy em lotes de ids para reduzir o número de consultas.' },
    { term: 'LazyInitializationException', def: 'Erro ao acessar uma associação lazy fora de uma sessão aberta.' },
    { term: 'Proxy transacional', def: 'Objeto que abre e confirma a transação em volta das chamadas externas ao bean.' },
    { term: 'Bloqueio otimista', def: 'Controle de concorrência por versão que detecta atualizações conflitantes na gravação.' }
  ],
  examples: R`**Analogia:** **um atendente de biblioteca preguiçoso.** **Você pede a lista de 1.000 livros e para cada um pergunta "quem é o autor?" e "quantas edições?": ele vai à estante a cada pergunta (N+1: 1.201 idas). Com uma lista de pedido completa de uma só vez (join fetch/EntityGraph), ou buscando 50 por vez (batch), as idas despencam.** **E se você pedir ao atendente "anote isto" por um bilhete interno que não passa pelo guichê (this.), ninguém registra nada.**

**Exemplo concreto (executado):** **1.201 consultas e 4.316 ms (N+1) contra 1 consulta e 353 ms (EntityGraph) e 25 consultas com batch fetch 50; a chamada interna a um método transacional perdeu a alteração (15.042 → 15.042); a segunda transação concorrente falhou com OptimisticLockException.**`,
  code: [
    { title: 'Repositório com join fetch, EntityGraph e DTO (Repositorios.java)', lang: 'java', code: R`public interface PedidoRepo extends JpaRepository<Pedido, Long> {
    @Query("select distinct p from Pedido p join fetch p.cliente join fetch p.itens") List<Pedido> comTudo();
    @EntityGraph(attributePaths = {"cliente", "itens"}) @Query("select p from Pedido p") List<Pedido> comGrafo();
    @Query("select new lab.loja.Dominio$PedidoResumo(p.id, c.nome, size(p.itens), p.totalCentavos) from Pedido p join p.cliente c")
    List<PedidoResumo> resumos();
}`, notes: [{ l: 2, t: 'Uma consulta, com produto cartesiano (distinct).' }, { l: 3, t: 'Mesmo efeito, declarado fora do JPQL.' }] },
    { title: 'A armadilha da chamada interna (Servicos.java)', lang: 'java', code: R`@Service
public class Servicos {
    @Transactional public void aumentar(Long id, long c) { var p = pedidos.findById(id).orElseThrow(); p.totalCentavos += c; }
    public void chamadaInterna(Long id) { this.aumentarComTx(id); }          // não passa pelo proxy: SEM transação
    @Transactional public void aumentarComTx(Long id) { aumentar(id, 1); }     // ignorado quando chamado por this.
}`, notes: [{ l: 4, t: 'Alteração perdida em silêncio.' }, { l: 5, t: 'Chame de outro bean ou use TransactionTemplate.' }] }
  ],
  bestPractices: ['Associações LAZY por padrão, DTOs na API e acessores (nunca campos) em proxies.', 'Meça o número de consultas por caso de uso e escreva testes que o limitam.', 'Combine join fetch/EntityGraph para casos conhecidos e batch fetch como rede de segurança.', 'Desligue open-in-view e mantenha transações curtas e nos serviços.', 'Não chame métodos transacionais por this.; use outro bean.', 'Use @Version em entidades com concorrência e trate OptimisticLockException.', 'Use migrações versionadas e índices em chaves estrangeiras.'],
  mistakes: ['N+1 sem monitoramento.', 'EAGER por padrão.', 'open-in-view ligado escondendo N+1.', 'Ler campos de proxies lazy.', 'Chamada interna a métodos @Transactional.', 'Expor entidades na API.', 'join fetch de coleção com paginação.'],
  market: R`**N+1 e transações com proxies são as duas fontes de incidentes mais comuns com JPA;** **mostrar a contagem de consultas e o teste da chamada interna** **é o diferencial em entrevistas e revisões.**`,
  summary: R`O JPA mapeia entidades e o Spring Data gera repositórios, mas esconde o SQL. Num PostgreSQL 17 real, listar 1.000 pedidos e tocar em cliente e itens fez 1.201 consultas em 4.316 ms (N+1); join fetch (435 ms) e EntityGraph (353 ms) usaram 1 consulta; default_batch_fetch_size=50 reduziu o N+1 para 25 consultas (1.043 ms) sem mudar o código; a projeção em DTO com size() levou 1.386 ms. Fora de uma transação a coleção lazy lançou LazyInitializationException e o campo público de um proxy lazy devolveu null. @Transactional funciona por proxy: a chamada interna this. perdeu a alteração sem erro e a exceção desfez a gravação; @Version fez a segunda transação concorrente falhar com OptimisticLockException. Paginação com fetch, bloqueio pessimista e Flyway não foram executados.`,
  refs: [REF.data, REF.hibernate, REF.tx, REF.jpaSpec, REF.framework],
  cards: [
    { q: 'Como reduzir o N+1 sem mudar o código?', a: 'Com hibernate.default_batch_fetch_size (1.201 → 25 consultas com 50).' },
    { q: 'Por que a chamada this.metodoTransacional() perde a transação?', a: '@Transactional funciona por proxy; a chamada interna não passa por ele e o método roda sem transação.' },
    { q: 'O que o @Version faz?', a: 'Detecta atualizações conflitantes: a segunda transação a gravar falha com OptimisticLockException.' },
    { q: 'Por que cliente.nome deu null?', a: 'O proxy lazy não tem o campo; use o método de acesso.' }
  ]
},
{
  id: 'spr-03', moduleId: 'm2', order: 3, minutes: 95, tags: ['Spring Security', 'autenticação', 'autorização', 'BCrypt', 'HTTP Basic', 'CSRF', 'method security', 'filtros'],
  title: 'Spring Security: cadeia de filtros, autenticação, autorização por URL e por método, BCrypt medido e armadilhas',
  objectives: ['Explicar a cadeia de filtros de segurança e a diferença entre autenticação e autorização', 'Configurar uma SecurityFilterChain com regras por URL e segurança por método', 'Armazenar senhas com BCrypt e escolher o custo medindo o tempo', 'Reconhecer quando desabilitar CSRF é seguro e o que mais configurar (CORS, cabeçalhos, sessões)'],
  intro: R`**Segurança em Spring é uma cadeia de filtros que roda antes dos seus controladores, e a maior parte dos incidentes vem de configurar errado essa cadeia, não de falhas no framework.** **Aqui você vê, em requisições reais, o comportamento: sem credencial §401§, usuário comum em área de admin §403§, senha errada §401§; e mede o BCrypt: custo 10 leva ≈ 592 ms (hash + verificação) e cada ponto a mais dobra o tempo (custo 14: 9,5 s).**`,
  theory: R`### Autenticação x autorização
- ***Autenticação:*** **quem é você?** **(usuário e senha, token, certificado).** **Resultado: um §Authentication§ com identidade e *authorities* (papéis/permissões) no §SecurityContext§.**
- ***Autorização:*** **o que você pode fazer?** **Regras por URL, por método, por objeto.**
**Códigos HTTP (medido):** **§401 Unauthorized§: não autenticado (ou credencial inválida); §403 Forbidden§: autenticado, sem permissão.** **Medido:** **§/api/pedidos/1§ sem credencial → §401§; com §ana§ → §200§; com senha errada → §401§; §/admin/relatorio§ com §ana§ (papel USER) → §403§; com §admin§ → §200§; §/publico/ping§ → §200§ sem credencial.**

### A cadeia de filtros
**O Spring Security instala uma §SecurityFilterChain§ (um conjunto ordenado de filtros do Servlet: contexto de segurança, CSRF, logout, autenticação básica/formulário/JWT, tratamento de exceções, autorização) antes do §DispatcherServlet§.** **Em Boot, uma §@Bean SecurityFilterChain§ substitui a configuração padrão (que protege tudo com HTTP Basic/formulário e uma senha aleatória no log).** **Configuração do laboratório:**
§§§
http.csrf(c -> c.disable())
    .authorizeHttpRequests(a -> a.requestMatchers("/publico/**", "/actuator/health").permitAll()
        .requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
    .httpBasic(Customizer.withDefaults());
§§§
**A ordem importa: as regras são avaliadas de cima para baixo e a primeira que casa vence; termine com §anyRequest().authenticated()§ (**negue por padrão**).** **Multiplas cadeias podem coexistir por prefixo (§securityMatcher§), por exemplo uma para a API e outra para o site.**

### Usuários, senhas e BCrypt (medido)
**§UserDetailsService§ carrega o usuário (em memória, JDBC, JPA, LDAP, IdP externo); §PasswordEncoder§ verifica a senha.** **NUNCA guarde senhas em texto ou com hash rápido (MD5, SHA-256): use um algoritmo adaptativo com sal (BCrypt, Argon2, scrypt, PBKDF2).** **O §DelegatingPasswordEncoder§ (padrão) prefixa o algoritmo ({bcrypt}) e permite migrar.** **O custo do BCrypt é a "dureza" (2ᶜᵘˢᵗᵒ iterações).** **Medido (hash + verificação, mediana de 5; JVM em contêiner):**
| Custo | Tempo |
|---|---|
| **4** | **10,8 ms** |
| **8** | **150,4 ms** |
| **10** | **591,9 ms** |
| **12** | **2.362,9 ms** |
| **14** | **9.471,2 ms** |
**Cada ponto dobra o tempo (≈ 4x por dois pontos).** **Escolha o maior custo que o login tolera (o OWASP recomenda alvos de ≈ 250 a 500 ms por verificação em hardware de produção; no laboratório, o custo 10 levou ≈ 300 ms por operação na máquina carregada; **meça no seu ambiente**).** **Atenção:** **logins são uma operação cara por design: proteja contra DoS com limite de taxa (C8.6/04) e não use BCrypt em tokens de API de alta frequência (use hash rápido com segredos de alta entropia).** **Limite de 72 bytes do BCrypt: senhas longas são truncadas (pré-hash ou Argon2).**

### Autorização por URL e por método
- **§hasRole('ADMIN')§** (**prefixo §ROLE_§ automático**), §hasAuthority('pedido:escrever')§, §authenticated()§, §permitAll()§.**
- **§@EnableMethodSecurity§ + §@PreAuthorize("hasRole('ADMIN')")§** **no serviço ou controlador: regras próximas ao código, com expressões (§@PreAuthorize("#id == authentication.principal.id")§ e §@PostAuthorize§).** **Medido: §/admin/relatorio§ protegido por URL e por §@PreAuthorize§.** **A autorização por método também usa proxies: a mesma armadilha da chamada interna vale (C9.2/02).**
- **Autorização de dados:** **IDOR/BOLA: verificar que o recurso pertence ao usuário (C7); filtrar por dono nas consultas.**

### CSRF, CORS, sessões e cabeçalhos
- **CSRF:** **ataque que faz o navegador enviar uma requisição autenticada por cookies automáticos.** **Desabilitar é aceitável em APIs *stateless* que autenticam por cabeçalho (§Authorization§) e não usam cookies de sessão (como aqui, HTTP Basic); NÃO desabilite se usa sessão/cookie.** **(Em C7: o CSRF cross-site funcionou na app vulnerável; desabilite só com o entendimento do porquê.)**
- **CORS:** **liberar origens específicas, nunca §*§ com credenciais; configurado na cadeia (§.cors(...)§).**
- **Sessões:** **§SessionCreationPolicy.STATELESS§ para APIs com token; fixação de sessão, cookies §HttpOnly§/§Secure§/§SameSite§.**
- **Cabeçalhos:** **o Spring Security envia por padrão cabeçalhos de proteção (§X-Content-Type-Options§, §Cache-Control§, §X-Frame-Options§); acrescente CSP e HSTS quando aplicável.**

### Tokens e provedores externos
**JWT em APIs:** **§oauth2ResourceServer(jwt)§ valida tokens de um provedor (Keycloak, Auth0, Entra ID...) por chave pública; **não** invente o formato; valide emissor, audiência, expiração; tokens curtos + refresh; sem segredos no payload (C7).** **OAuth2/OIDC para login (§oauth2Login§).** **HTTP Basic é para demonstração e M2M interno com TLS.** **(Não executados: JWT, OAuth2, formulário, sessão.)**

### Teste e observabilidade de segurança
**Testes com §@WithMockUser§ e §spring-security-test§ (C9.4); registrar eventos de autenticação (sucesso e falha) sem vazar dados; alertar sobre falhas em massa; limitar tentativas de login; atualizar dependências (CVEs).**

### Armadilhas
- **Actuator, H2 console, Swagger ou endpoints de administração expostos sem proteção (medido: §/actuator/metrics§ → 401 porque está sob §anyRequest().authenticated()§).**
- **§permitAll§ amplo e regras fora de ordem.**
- **Confiar em esconder botões na interface como autorização.**
- **CSRF desabilitado com cookies de sessão.**
- **Senhas com hash fraco ou custo baixo.**
- **Mensagens de erro de login que revelam se o usuário existe.**
- **Segredos e usuários de teste em produção.**

### Executado e não executado
**Executado:** **HTTP Basic, regras por URL e por método com papéis, BCrypt em 5 custos, códigos 200/401/403.** **Não executado:** **JWT/OAuth2/OIDC, formulário e sessão, CSRF com token, CORS, limite de tentativas, Argon2, testes de segurança.**`,
  concepts: [
    { term: 'SecurityFilterChain', def: 'Conjunto ordenado de filtros que protege as requisições HTTP antes dos controladores.' },
    { term: 'Authentication', def: 'Objeto que representa a identidade autenticada e suas autoridades.' },
    { term: 'Role / Authority', def: 'Papel ou permissão atribuída a um usuário e usada nas regras de autorização.' },
    { term: 'PasswordEncoder', def: 'Componente que gera e verifica o hash de senhas.' },
    { term: 'Custo do BCrypt', def: 'Parâmetro logarítmico que define quantas iterações o hash executa.' },
    { term: 'Method security', def: 'Autorização por anotações em métodos, como @PreAuthorize.' },
    { term: 'CSRF', def: 'Ataque que induz o navegador a enviar requisição autenticada por cookies a outro site.' },
    { term: 'Stateless', def: 'Aplicação que não guarda sessão no servidor e autentica cada requisição.' }
  ],
  examples: R`**Analogia:** **o condomínio com portaria.** **A portaria (cadeia de filtros) confere o documento (autenticação) e consulta a lista de quem pode subir a cada andar (autorização).** **Sem documento: barrado (401); com documento de morador tentando a cobertura do síndico: barrado (403).** **A fechadura do cofre (BCrypt) é propositalmente lenta: cada tentativa de forçar custa tempo.**

**Exemplo concreto (executado):** **sem credencial 401; ana em /admin 403; admin 200; BCrypt custo 10 ≈ 592 ms e custo 14 ≈ 9,5 s (hash + verificação).**`,
  code: [
    { title: 'Cadeia de segurança e codificador (Seguranca.java)', lang: 'java', code: R`@Configuration @EnableMethodSecurity
public class Seguranca {
    @Bean SecurityFilterChain cadeia(HttpSecurity http) throws Exception {
        return http.csrf((c) -> c.disable())      // API sem sessão e sem cookies de autenticação
            .authorizeHttpRequests((a) -> a.requestMatchers("/publico/**", "/actuator/health").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults()).build();
    }
    @Bean PasswordEncoder codificador() { return new BCryptPasswordEncoder(10); }
}`, notes: [{ l: 6, t: 'Negue por padrão: anyRequest().authenticated() por último.' }] },
    { title: 'Autorização por método', lang: 'java', code: R`@GetMapping("/admin/relatorio") @PreAuthorize("hasRole('ADMIN')")
public Map<String, Object> relatorio() { return Map.of("pedidos", pedidos.count()); }

@PreAuthorize("#clienteId == authentication.principal.id or hasRole('ADMIN')")
public List<Pedido> doCliente(Long clienteId) { return pedidos.findByClienteId(clienteId); }   // evita IDOR`, notes: [{ l: 4, t: 'Só o dono (ou admin) acessa os pedidos.' }] }
  ],
  bestPractices: ['Negue por padrão e ordene as regras do mais específico para o mais geral.', 'Use BCrypt/Argon2 com custo medido e limite de tentativas de login.', 'Não desabilite CSRF se usa cookies de sessão.', 'Proteja o Actuator e endpoints de administração.', 'Combine autorização por URL e por método e verifique a posse dos recursos.', 'Use um provedor de identidade para tokens e valide emissor, audiência e expiração.', 'Registre eventos de autenticação e teste a segurança.'],
  mistakes: ['permitAll amplo e regras fora de ordem.', 'Hash de senha rápido ou sem sal.', 'CSRF desabilitado com sessão.', 'Actuator exposto.', 'Confiar na interface para autorizar.', 'Mensagens de login que revelam usuários.', 'Chamadas internas que ignoram @PreAuthorize.'],
  market: R`**Spring Security é obrigatório em qualquer vaga Java de backend;** **saber explicar 401 x 403, o custo do BCrypt e quando desabilitar CSRF** **é pergunta recorrente.**`,
  summary: R`O Spring Security aplica uma cadeia de filtros antes dos controladores: a autenticação identifica e a autorização decide. Em requisições reais: sem credencial 401; ana (USER) em /admin 403; admin 200; senha errada 401; /publico 200 sem credencial; /actuator/metrics 401 sob anyRequest().authenticated(). O BCrypt dobra o tempo a cada ponto de custo: 10,8 ms (custo 4), 150 (8), 592 (10), 2.363 (12) e 9.471 ms (14). Regras por URL e @PreAuthorize por método (que também usa proxies) se complementam; CSRF só pode ser desabilitado em APIs sem cookies de sessão. JWT, OAuth2, sessões e limite de tentativas não foram executados.`,
  refs: [REF.security, REF.owaspPassword, REF.boot, REF.framework],
  cards: [
    { q: 'Qual a diferença entre 401 e 403?', a: '401: não autenticado ou credencial inválida; 403: autenticado, mas sem permissão.' },
    { q: 'Como escolher o custo do BCrypt?', a: 'Medindo: o maior custo que o login tolera (custo 10 ≈ 592 ms por hash e verificação no laboratório; cada ponto dobra o tempo).' },
    { q: 'Quando posso desabilitar o CSRF?', a: 'Em APIs stateless que autenticam por cabeçalho e não usam cookies de sessão.' },
    { q: 'Por que terminar as regras com anyRequest().authenticated()?', a: 'Para negar por padrão o que não foi liberado explicitamente.' }
  ]
},
{
  id: 'spr-04', moduleId: 'm2', order: 4, minutes: 90, tags: ['arquitetura', 'camadas', 'hexagonal', 'módulos', 'DTO', 'tratamento de erros', 'Spring Modulith', 'testabilidade'],
  title: 'Arquitetura de aplicações Spring: camadas, fronteiras, DTOs, erros, transações e módulos',
  objectives: ['Organizar uma aplicação Spring em camadas e módulos com dependências na direção certa', 'Definir fronteiras transacionais, de erro e de DTO', 'Aplicar portas e adaptadores sem excesso de cerimônia', 'Avaliar o monolito modular (Spring Modulith) como passo antes dos microsserviços'],
  intro: R`**Frameworks facilitam tanto que é fácil construir uma "bola de lama" com controladores que falam com repositórios que devolvem entidades diretamente ao JSON.** **Esta aula costura o que o curso mostrou (injeção, JPA, transações, segurança) em uma arquitetura: onde ficam as transações, os DTOs, os erros e as fronteiras entre módulos, e o que os experimentos (N+1, chamada interna, readiness) pedem do desenho.**`,
  theory: R`### Camadas e a regra de dependência
**Estrutura típica:**
§§§
web (controladores, DTOs de entrada/saída, tratamento de erros)  →  aplicação/serviço (casos de uso, transações)  →  domínio (regras, entidades, portas)  ←  infraestrutura (repositórios JPA, clientes HTTP, mensageria)
§§§
**Regras:**
1. **A web não conhece o JPA:** **controladores falam com serviços e trocam DTOs; entidades JPA não saem do serviço (evita *lazy* na serialização, vazamento de campos e acoplamento do contrato HTTP ao esquema do banco; **medido: acessar uma coleção lazy fora da transação, com §open-in-view§ desligado, lança §LazyInitializationException§; a serialização JSON de uma entidade faz exatamente esses acessos**).**
2. **A transação começa no serviço (caso de uso), não no controlador nem no repositório:** **um método de serviço = uma transação curta (§@Transactional§) e chamada vinda de outro bean (proxy).**
3. **O domínio não depende de Spring:** **regras em classes simples (testáveis sem contexto, C9.4); Spring entra na borda.**
4. **Dependências para dentro:** **a infraestrutura implementa interfaces ("portas") definidas na aplicação/domínio (arquitetura hexagonal/limpa: C8.1).** **Em apps pequenas, o próprio §JpaRepository§ serve como porta; extraia uma interface quando houver mais de uma implementação ou necessidade de isolar.**
**Evite:** **"camada de serviço anêmica" que só repassa para o repositório, DTOs duplicados em excesso, interfaces para tudo (cerimônia sem benefício), lógica de negócio em controladores ou §@Query§s gigantes.**

### DTOs, mapeamento e contratos
**Use *records* para DTOs (imutáveis, concisos; Jackson os serializa).** **Mapeamento manual ou com MapStruct (geração em compilação); evite reflexão em caminhos quentes.** **Versionamento da API (§/v1/§, cabeçalhos ou negociação de conteúdo), campos opcionais para evolução compatível (C8.6, C8.8).** **Validação na borda com Bean Validation (§@Valid§) e invariantes no domínio.** **Paginação por *cursor* para grandes volumes.**

### Erros e respostas
**Um §@RestControllerAdvice§ traduz exceções em respostas padronizadas (§ProblemDetail§, RFC 9457):** **§400§ validação, §401/403§ segurança, §404§ não encontrado (medido: §ResponseStatusException§ → 404), §409§ conflito (**§OptimisticLockException§ → 409, C9.2/02**), §422§, §429§ limite, §5xx§ falhas.** **Não vaze *stack traces* nem mensagens do banco; inclua um identificador de correlação para os logs.** **Erros de negócio esperados podem ser exceções específicas ou tipos de resultado (§sealed§: C9.1/01).**

### Transações, consistência e integração
- **Uma transação por caso de uso; chamadas HTTP e mensageria *fora* da transação do banco (ou com *outbox*, C8.2).**
- **Eventos de domínio:** **§ApplicationEventPublisher§ e §@TransactionalEventListener(AFTER_COMMIT)§ disparam efeitos só após o commit.**
- **Idempotência em operações que o cliente pode repetir (C8.3/02).**
- **Concorrência:** **@Version para conflitos (medido), atualizações condicionais para contadores e saldos (C8.9/06).**
- **Clientes HTTP:** **§RestClient§/§WebClient§, §HttpExchange§ interfaces declarativas, timeouts obrigatórios, resiliência (circuit breaker com Resilience4j: C8.3).**

### Desempenho e operação como requisito de projeto
- **N+1:** **teste de número máximo de consultas por endpoint; §default_batch_fetch_size§ (medido: 1.201 → 25 consultas); DTOs/projeções para leituras.**
- **Pool de conexões Hikari dimensionado por Little (C8.6/03);** **threads virtuais para E/S (C9.2/01: 182 → 414 req/s) com limites para dependências.**
- **Cache (§@Cacheable§ com Caffeine/Redis; invalidação: C8.6/02).**
- **Observabilidade:** **Actuator, Micrometer (métricas), logs estruturados com *trace id*, tracing (OpenTelemetry).**
- **Disponibilidade:** **sondas de liveness e readiness (medido: 503 enquanto não pronto), desligamento gracioso, configuração externa e segredos fora do código.**

### Monolito modular e Spring Modulith
**Dividir por *módulos de negócio* (§pedidos§, §clientes§, §pagamentos§) em pacotes, com API pública em cada pacote raiz e *internals* privados, antes de pensar em microsserviços (C8.1: o custo da rede foi ≈ 2.000x).** **O *Spring Modulith* verifica as fronteiras entre módulos em testes, documenta dependências (diagramas) e oferece eventos entre módulos com publicação transacional.** **Passo a passo:** **módulos com eventos → extração de um módulo quando a escala ou a equipe exigirem.** **(Não executado aqui.)**
**Estrutura de pacotes por módulo (*package by feature*) em vez de por camada (§controller§, §service§, §repository§ globais):** **a coesão sobe e as fronteiras ficam visíveis.**

### Testabilidade (preview de C9.4)
**Domínio puro: testes unitários rápidos (JUnit); fatias do Spring (§@WebMvcTest§, §@DataJpaTest§); testes de integração com Testcontainers (PostgreSQL real, como o laboratório fez com §lab-pg§); testes de contrato.** **Injeção por construtor torna tudo mais fácil.**

### Um checklist de revisão
- **Os controladores só validam, delegam e convertem?**
- **A transação está no serviço e é curta? Há chamadas internas que ignoram o proxy?**
- **Entidades vazam para a API?**
- **O número de consultas por endpoint é conhecido?**
- **Há timeouts, limites e tratamento de erro padronizado?**
- **Segurança por padrão (negar), e a posse dos recursos é verificada?**
- **Configuração externa, readiness e logs com correlação?**
- **Os módulos têm API pública explícita e dependências sem ciclos?**

### Executado e não executado
**Executado:** **os comportamentos que fundamentam as regras: lazy fora da transação, N+1 e correções, proxy transacional, @Version, readiness, 401/403, Tomcat com threads virtuais.** **Não executado:** **Spring Modulith, @TransactionalEventListener, MapStruct, RestClient/HttpExchange, Resilience4j, Micrometer, tracing, @WebMvcTest e @DataJpaTest.**`,
  concepts: [
    { term: 'Arquitetura em camadas', def: 'Organização em camadas (web, serviço, domínio, infraestrutura) com dependências em uma direção.' },
    { term: 'Porta e adaptador', def: 'Interface definida pelo núcleo (porta) implementada por componentes de infraestrutura (adaptadores).' },
    { term: 'DTO', def: 'Objeto de transferência de dados que define o contrato entre camadas ou com clientes.' },
    { term: 'ProblemDetail', def: 'Formato padronizado de resposta de erro HTTP (RFC 9457).' },
    { term: 'Fronteira transacional', def: 'Ponto em que uma transação começa e termina, normalmente um caso de uso no serviço.' },
    { term: 'Monolito modular', def: 'Aplicação única dividida em módulos de negócio com fronteiras explícitas.' },
    { term: 'Package by feature', def: 'Organização de pacotes por funcionalidade de negócio em vez de por camada técnica.' },
    { term: 'Spring Modulith', def: 'Projeto do Spring que verifica e documenta as fronteiras de módulos em um monolito.' }
  ],
  examples: R`**Analogia:** **um hospital.** **A recepção (web) recebe e traduz o pedido do paciente, o médico responsável (serviço) conduz o atendimento inteiro (transação) usando os laboratórios e a farmácia (infraestrutura), e o prontuário (entidade) fica na sala do arquivo: não é entregue ao paciente (DTO é o relatório).** **Cada ala (módulo) tem a porta pública para pedidos de outras alas e as salas internas fechadas.**

**Exemplo concreto (executado):** **a mesma lista de pedidos custou 1.201 consultas no desenho ingênuo e 1 com EntityGraph; a alteração chamada internamente se perdeu; o endpoint de saúde dava 503 durante a inicialização: três requisitos que o desenho deve prever.**`,
  code: [
    { title: 'Controlador fino, serviço transacional e DTO', lang: 'java', code: R`public record PedidoResumo(Long id, String cliente, int itens, long total) {}

@RestController @RequestMapping("/api/pedidos")
class PedidoController {
    private final PedidoService servico;
    PedidoController(PedidoService s) { this.servico = s; }
    @GetMapping("/{id}") PedidoResumo obter(@PathVariable Long id) { return servico.resumo(id); }    // entidade JPA não sai do serviço
}

@Service
class PedidoService {
    private final PedidoRepo repo; PedidoService(PedidoRepo r) { this.repo = r; }
    @Transactional(readOnly = true) PedidoResumo resumo(Long id) { return repo.resumoPorId(id).orElseThrow(() -> new PedidoNaoEncontrado(id)); }
}`, notes: [{ l: 14, t: 'Uma transação por caso de uso; o controlador só delega.' }] },
    { title: 'Tratamento centralizado de erros (RFC 9457)', lang: 'java', code: R`@RestControllerAdvice
class Erros {
    @ExceptionHandler(PedidoNaoEncontrado.class) ProblemDetail naoEncontrado(PedidoNaoEncontrado e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "pedido " + e.id() + " não existe"); }
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class) ProblemDetail conflito() { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "o pedido foi alterado por outra operação"); }
}`, notes: [{ l: 4, t: 'Conflito de versão vira 409, não 500.' }] }
  ],
  bestPractices: ['Mantenha controladores finos e transações nos serviços, curtas e chamadas por outros beans.', 'Não exponha entidades: use records como DTOs e valide na borda.', 'Padronize erros com ProblemDetail e traduza conflitos de versão em 409.', 'Mantenha o domínio livre de Spring e dependências apontando para dentro.', 'Organize por módulo de negócio e verifique as fronteiras (Modulith).', 'Defina o número de consultas, timeouts, limites e readiness como requisitos.', 'Teste por fatias e com Testcontainers.'],
  mistakes: ['Entidades JPA na resposta JSON.', 'Lógica de negócio nos controladores.', 'Transações longas com chamadas externas.', 'Interfaces e DTOs para tudo.', 'Pacotes por camada que escondem os módulos.', 'Erros 500 para conflitos esperados.', 'Microsserviços sem módulos bem definidos antes.'],
  market: R`**Arquitetura de aplicações Spring é a conversa de nível sênior;** **conectar cada regra a um comportamento medido (N+1, proxy, readiness)** **torna as respostas muito mais convincentes.**`,
  summary: R`Uma aplicação Spring saudável tem controladores finos, serviços que definem a transação (curta, via proxy), domínio sem dependência do framework, DTOs como contrato (entidades não saem do serviço), erros padronizados (ProblemDetail, 409 para OptimisticLockException) e módulos de negócio com fronteiras explícitas (Spring Modulith). O desenho deve prever o que os experimentos mostraram: N+1 (1.201 consultas contra 1 com EntityGraph), a chamada interna que perde a transação, readiness (503 durante a inicialização), 401/403 e threads virtuais para E/S (182 → 414 req/s). Spring Modulith, eventos transacionais, MapStruct e testes por fatias não foram executados.`,
  refs: [REF.modulith, REF.framework, REF.boot, REF.data, REF.security],
  cards: [
    { q: 'Onde deve começar a transação?', a: 'No serviço, um método por caso de uso, chamado de outro bean para passar pelo proxy.' },
    { q: 'Por que não devolver entidades JPA nos controladores?', a: 'Acopla o contrato ao esquema, vaza campos e pode lançar LazyInitializationException na serialização.' },
    { q: 'Como um conflito de @Version deve ser respondido?', a: 'Com 409 Conflict (ProblemDetail), permitindo nova tentativa pelo cliente.' },
    { q: 'O que é package by feature?', a: 'Organizar os pacotes por módulo de negócio, tornando as fronteiras visíveis e verificáveis.' }
  ]
}
];
