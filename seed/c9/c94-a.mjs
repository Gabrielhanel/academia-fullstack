// C9.4 — Testes na JVM. Aulas 1 a 4 (JUnit 5, Mockito, RestAssured, Testcontainers).
import { REF as K } from './c93-a.mjs';
const R = String.raw;

export const REF = {
  ...K,
  junitGuide: { title: 'JUnit — User Guide', url: 'https://docs.junit.org/current/user-guide/', kind: 'guia' },
  junitHome: { title: 'JUnit (repositório oficial)', url: 'https://github.com/junit-team/junit-framework', kind: 'doc' },
  assertj: { title: 'AssertJ — Fluent assertions for Java', url: 'https://assertj.github.io/doc/', kind: 'doc' },
  mockito: { title: 'Mockito — Javadoc (org.mockito.Mockito)', url: 'https://javadoc.io/doc/org.mockito/mockito-core/latest/org.mockito/org/mockito/Mockito.html', kind: 'doc' },
  mockitoSite: { title: 'Mockito (site oficial)', url: 'https://site.mockito.org/', kind: 'doc' },
  restAssured: { title: 'REST Assured — Usage', url: 'https://github.com/rest-assured/rest-assured/wiki/Usage', kind: 'doc' },
  restAssuredSite: { title: 'REST Assured (site oficial)', url: 'https://rest-assured.io/', kind: 'doc' },
  testcontainers: { title: 'Testcontainers for Java — Documentation', url: 'https://java.testcontainers.org/', kind: 'doc' },
  tcPostgres: { title: 'Testcontainers — PostgreSQL module', url: 'https://java.testcontainers.org/modules/databases/postgres/', kind: 'doc' },
  jacoco: { title: 'JaCoCo — Java Code Coverage Library', url: 'https://www.jacoco.org/jacoco/trunk/doc/', kind: 'doc' },
  pitest: { title: 'PIT — Mutation testing for Java', url: 'https://pitest.org/', kind: 'doc' },
  surefire: { title: 'Maven Surefire Plugin', url: 'https://maven.apache.org/surefire/maven-surefire-plugin/', kind: 'doc' },
  springTest: { title: 'Spring Boot — Testing', url: 'https://docs.spring.io/spring-boot/reference/testing/index.html', kind: 'doc' }
};

export const lessonsA = [
{
  id: 'tj-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['JUnit 5', 'Jupiter', 'asserções', 'testes parametrizados', 'ciclo de vida', 'cobertura', 'mutação', 'testes instáveis'],
  title: 'JUnit 5: ciclo de vida, asserções, parametrizados, aninhados e a diferença entre cobertura e qualidade, medidos',
  objectives: ['Escrever testes JUnit Jupiter com ciclo de vida, asserções, exceções e parametrização', 'Organizar testes por comportamento (Nested, DisplayName, TempDir, Timeout)', 'Medir cobertura com JaCoCo e entender por que ela não prova qualidade (mutação manual)', 'Reconhecer e tratar testes instáveis (flaky)'],
  intro: R`**Um teste automatizado só vale pelo que ele afirma.** **No laboratório um único teste sem nenhuma asserção cobriu 100% das linhas e dos ramos do código, e três de quatro alterações propositais no código (mutantes) passaram despercebidas por ele, mas foram pegas pela suíte de verdade; um quarto mutante sobreviveu a tudo por ser equivalente.** **E um teste de concorrência errado passou 49 de 50 vezes.**`,
  theory: R`### JUnit hoje: Jupiter e a plataforma
**JUnit é a base dos testes na JVM.** **A arquitetura (desde o JUnit 5): *Platform* (inicia e descobre testes), *Jupiter* (modelo de programação e extensões) e *Vintage* (executa testes JUnit 3/4).** **No laboratório usamos o JUnit Jupiter 6.1.3** (**a linha 6 mantém a API do Jupiter 5: §org.junit.jupiter.api§; requer Java 17+**); **neste curso "JUnit 5" designa a API Jupiter.** **O Maven executa os testes pelo *Surefire* (3.6.1), que considera por padrão classes §*Test§, §Test*§ e §*Tests§; classes §*IT§ ficam para o Failsafe ou para a execução explícita (§-Dtest=PedidoDaoIT§).**

### Anatomia de um teste
§§§
@Test void quantidadeInvalidaLancaExcecaoComMensagem() {
    var e = assertThrows(IllegalArgumentException.class, () -> carrinho.adicionar(new Item("A", 0, 100)));
    assertEquals("quantidade deve ser positiva", e.getMessage());
}
§§§
**Organização AAA: *Arrange* (montar), *Act* (executar), *Assert* (verificar).** **Um teste verifica um comportamento e tem um nome que o descreve (§@DisplayName§ ajuda).**

### Ciclo de vida (medido)
**Por padrão o JUnit cria UMA INSTÂNCIA NOVA da classe para cada teste (§@TestInstance(PER_METHOD)§).** **Ordem observada com 2 testes:** **§beforeAll§ (estático) → §beforeEach§ → teste → §afterEach§ → (repete) → §afterAll§.** **Isso isola estado entre testes; compartilhe só o que é caro e imutável (§@BeforeAll§).** **A ordem dos métodos não é garantida: testes que dependem da ordem são frágeis.**

### Asserções
- **§assertEquals(esperado, atual)§ (atenção à ordem dos argumentos), §assertTrue/False§, §assertNull/NotNull§, §assertSame§, §assertArrayEquals§, §assertIterableEquals§.**
- **§assertThrows§ devolve a exceção para inspecionar; §assertDoesNotThrow§.**
- **§assertAll("grupo", ...)§ executa todas e relata todas as falhas (medido: usado para subtotal, percentual e total de uma vez).**
- **§assertTimeout§ (verifica a duração) x §assertTimeoutPreemptively§ (interrompe).** **§@Timeout(1)§ na classe ou no método.**
- **AssertJ (3.27.7): asserções fluentes e mensagens ricas:** §assertThat(total).isLessThan(subtotal).isPositive()§; **coleções (§containsExactly§), exceções (§assertThatThrownBy§), objetos (§usingRecursiveComparison§).** **Hamcrest aparece no REST Assured (aula 3).**

### Parametrização: mais casos, menos código
§§§
@ParameterizedTest(name = "subtotal {0}, vip {1} -> {2}%")
@CsvSource({"9999,false,0", "10000,false,5", "9999,true,10", "10000,true,15", "0,false,0", "1000000,true,15"})
void percentualNasFronteiras(long subtotal, boolean vip, int esperado) { assertEquals(esperado, Desconto.percentual(subtotal, vip)); }
§§§
**Fontes: §@ValueSource§, §@CsvSource§, §@CsvFileSource§, §@MethodSource§ (fábrica de argumentos), §@EnumSource§, §@NullSource§.** **Cada linha vira um teste no relatório (medido: 6 casos de fronteira em um método).** **Regra de ouro: teste as *fronteiras* (9.999 e 10.000), não só o caso do meio.**

### Organização: @Nested, @DisplayName, @TempDir, @Disabled
- **§@Nested§ agrupa testes por contexto ("quando está vazio"), com seu próprio §@BeforeEach§ somado ao externo.**
- **§@TempDir§ injeta um diretório temporário apagado ao final (medido: o arquivo foi criado, lido e removido).**
- **§@Disabled("motivo")§ e §@EnabledIf*§/§@EnabledIfSystemProperty§ (usados no laboratório para o teste instável e o de integração).** **Testes desabilitados sem motivo e dono apodrecem.**
- **§@Tag§ filtra por categoria (rápidos x lentos); §@RepeatedTest§; §@TestFactory§ (testes dinâmicos); §@ExtendWith§ (extensões: Mockito, Spring, Testcontainers).**

### Cobertura: o que mede e o que não mede (medido)
**JaCoCo (0.8.16) instrumenta o bytecode e mede linhas, ramos e instruções executados.** **Experimento: §FracoTest§ chama os métodos e NÃO verifica nada (um §catch§ vazio engole a exceção).**
| | Desconto | Carrinho |
|---|---|---|
| **linhas cobertas (só FracoTest)** | **5/5** | **8/8** |
| **ramos cobertos** | **4/4** | **2/2** |
**100% de cobertura com zero verificação.** **Cobertura diz o que NÃO foi executado, não que o que foi executado está correto.**

### Mutação manual (medido)
**Alteramos uma linha do código de cada vez (um *mutante*) e vemos se os testes falham:**
| Mutante | Só FracoTest | Suíte completa |
|---|---|---|
| **M1: §>= 10_000§ → §> 10_000§ (fronteira)** | **sobreviveu** | **morto (2 testes falharam)** |
| **M2: desconto VIP 10 → 11** | **sobreviveu** | **morto (2 testes)** |
| **M3: teto 15 → 16** | **sobreviveu** | **sobreviveu: mutante equivalente (o máximo possível já é 15)** |
| **M4: §<= 0§ → §< 0§** | **sobreviveu** | **morto (1 teste)** |
**A suíte de verdade pegou 3 de 3 mutantes relevantes; o equivalente não indica falha dos testes (indica código redundante).** **Ferramentas de mutação automatizada (PIT) fazem isso em escala (não executada aqui).** **O *mutation score* é uma métrica de qualidade melhor que a cobertura, mas lenta: use em módulos críticos.**

### Testes instáveis (flaky), medidos
**Um teste que às vezes passa e às vezes falha sem mudança no código corrói a confiança.** **Experimento: contador sem sincronização, 4 threads × 1.000 incrementos, §@RepeatedTest(50)§: 1 falha em 50 em três execuções (provavelmente na primeira repetição, a frio: não investigado).** **Causas comuns:** **concorrência, relógio e fuso (use §Clock§ injetável), ordem de testes, estado compartilhado (banco, arquivos, estáticos), rede externa, dependência de §Thread.sleep§, aleatoriedade sem semente.** **Tratamento:** **reproduzir (repetir 100×), isolar, corrigir a causa (não aumentar timeouts), colocar em quarentena com prazo; nunca ignorar.** **O código sob teste aqui está errado (a corrida é o bug): um teste instável pode estar certo e o código, errado.**

### A pirâmide e o custo (medido)
**Testes unitários: milissegundos (CarrinhoTest, 18 testes em 0,73 s); com mocks, 2,2 s (a primeira criação de mocks paga a geração de classes); HTTP real com REST Assured, 3,1 s (aquecimento); com contêiner de banco, 3,7 s só para subir (aula 4).** **Muitos testes rápidos na base, menos testes de integração e poucos ponta a ponta.**

### Boas práticas
**Teste comportamento, não implementação; nomes descritivos; um motivo para falhar; determinísticos (relógio, aleatoriedade e rede controlados); independentes e rápidos; dados de teste explícitos (builders/fábricas); não teste código de terceiros; trate o código de teste como código de produção.**

### Executado e não executado
**Executado:** **ciclo de vida, asserções, parametrização, Nested, TempDir, Timeout, Disabled, JaCoCo, mutação manual, teste instável.** **Não executado:** **@TestFactory, extensões próprias, execução paralela, PIT, Failsafe, Kotlin (runTest, MockK).**`,
  concepts: [
    { term: 'JUnit Jupiter', def: 'Modelo de programação e extensões do JUnit usado para escrever testes modernos na JVM.' },
    { term: 'Teste parametrizado', def: 'Teste executado várias vezes com argumentos diferentes vindos de uma fonte de dados.' },
    { term: 'Ciclo de vida de teste', def: 'Sequência de callbacks (BeforeAll, BeforeEach, AfterEach, AfterAll) em torno dos testes.' },
    { term: 'Cobertura de código', def: 'Proporção de linhas, ramos ou instruções executadas pelos testes.' },
    { term: 'Mutante', def: 'Versão do código alterada propositalmente para verificar se os testes detectam a mudança.' },
    { term: 'Mutante equivalente', def: 'Mutante que não altera o comportamento observável e, portanto, nunca pode ser morto.' },
    { term: 'Teste instável (flaky)', def: 'Teste que passa e falha de forma intermitente sem mudança no código.' },
    { term: 'AAA', def: 'Padrão de organização de testes em Arrange, Act e Assert.' }
  ],
  examples: R`**Analogia:** **o alarme da casa.** **Cobertura é saber que o alarme tem sensores em todos os cômodos; a qualidade dos testes é saber se, quando alguém entra, ele realmente dispara.** **A mutação é pedir a um amigo para entrar de fininho em cada cômodo: se o alarme não toca, o sensor estava só enfeitando.**

**Exemplo concreto (executado):** **FracoTest cobriu 5/5 e 8/8 linhas sem nenhuma asserção; os mutantes M1, M2 e M4 sobreviveram a ele e foram mortos pela suíte (2, 2 e 1 testes); M3 era equivalente; o teste de contador falhou 1 vez em 50.**`,
  code: [
    { title: 'Parametrizado com fronteiras e Nested (CarrinhoTest.java)', lang: 'java', code: R`@ParameterizedTest(name = "subtotal {0}, vip {1} -> {2}%")
@CsvSource({"9999,false,0", "10000,false,5", "9999,true,10", "10000,true,15"})
void percentualNasFronteiras(long subtotal, boolean vip, int esperado) {
    assertEquals(esperado, Desconto.percentual(subtotal, vip));
}

@Nested class Vazio {
    @Test void subtotalZero() { assertEquals(0, carrinho.subtotal()); }
}`, notes: [{ l: 3, t: 'As fronteiras 9.999/10.000 matam o mutante >= x >.' }, { l: 7, t: 'Contexto agrupado, com o BeforeEach da classe externa.' }] },
    { title: 'Teste que passa sempre (anti-exemplo)', lang: 'java', code: R`@Test void executaTudoSemVerificar() {
    var c = new Carrinho(); c.adicionar(new Item("A", 2, 6000));
    c.total(true);
    try { c.adicionar(new Item("B", 0, 1)); } catch (IllegalArgumentException e) { /* ignora */ }
}`, notes: [{ l: 3, t: 'Executa, não verifica: 100% de cobertura, 0% de proteção.' }, { l: 4, t: 'O catch vazio engole exatamente o que deveria ser verificado.' }] }
  ],
  bestPractices: ['Teste as fronteiras com @ParameterizedTest.', 'Use assertThrows e verifique a mensagem ou o tipo da causa.', 'Mantenha testes independentes, rápidos e determinísticos (Clock injetável).', 'Use cobertura para achar o que falta testar, não como meta de qualidade.', 'Aplique mutação (manual ou PIT) em módulos críticos.', 'Trate teste instável como defeito: reproduza, isole e corrija.', 'Dê nomes que descrevem comportamento e registre motivo ao desabilitar.'],
  mistakes: ['Testes sem asserções ou com catch vazio.', 'Perseguir 100% de cobertura como objetivo.', 'Testes dependentes de ordem ou de estado compartilhado.', 'Usar Thread.sleep para sincronizar.', 'Aumentar timeouts em vez de corrigir a causa da instabilidade.', 'Testar implementação (chamadas internas) em vez de comportamento.', 'Ignorar testes desabilitados.'],
  market: R`**Entrevistas de backend JVM perguntam "o que é um bom teste" e "100% de cobertura garante qualidade?";** **responder com mutantes e fronteiras medidos** **diferencia quem escreve testes de quem os usa para proteger o código.**`,
  summary: R`O JUnit Jupiter (6.1.3 no laboratório, API do JUnit 5) cria uma instância por teste e executa beforeAll, beforeEach, teste, afterEach e afterAll; oferece asserções (assertThrows, assertAll), testes parametrizados (6 fronteiras em um método), Nested, TempDir, Timeout e Disabled. O JaCoCo mostrou 100% de linhas (5/5 e 8/8) e ramos para um teste sem nenhuma asserção; na mutação manual, três de quatro mutantes sobreviveram a ele e foram mortos pela suíte (2, 2 e 1 testes), e o quarto era equivalente. Um teste de concorrência errado falhou 1 vez em 50. Cobertura diz o que não foi executado, não que está correto. PIT, extensões próprias e execução paralela não foram executados.`,
  refs: [REF.junitGuide, REF.junitHome, REF.assertj, REF.jacoco, REF.pitest, REF.surefire],
  cards: [
    { q: 'Por que 100% de cobertura não prova qualidade?', a: 'Um teste sem asserções cobre tudo (5/5 e 8/8 linhas) e deixa passar mutantes como >= virar >.' },
    { q: 'Quantas instâncias da classe de teste o JUnit cria por padrão?', a: 'Uma por teste (PER_METHOD), isolando o estado.' },
    { q: 'O que é um mutante equivalente?', a: 'Alteração que não muda o comportamento (teto 15 → 16 quando o máximo já é 15): nunca pode ser morto.' },
    { q: 'Como tratar um teste instável?', a: 'Reproduzir repetindo, isolar e corrigir a causa; pode ser o código que está errado (corrida).' }
  ]
},
{
  id: 'tj-02', moduleId: 'm1', order: 2, minutes: 80, tags: ['Mockito', 'mock', 'stub', 'spy', 'verify', 'ArgumentCaptor', 'dublês de teste', 'strict stubs'],
  title: 'Mockito: dublês de teste, stubbing, verificação, captura de argumentos e os limites do mock',
  objectives: ['Distinguir dummy, stub, fake, mock e spy e escolher o dublê adequado', 'Usar Mockito com @Mock, when/then, verify, ArgumentCaptor e spy', 'Evitar o excesso de mocks que acopla o teste à implementação', 'Entender strict stubs e o custo/avisos do Mockito na JVM 21'],
  intro: R`**Mockito cria objetos falsos para isolar a unidade testada de seus colaboradores.** **No laboratório, seis testes cobriram o serviço de preços: conversão pela cotação, não consultar cotação em BRL, nova tentativa após falha, falha dupla com exceção e auditoria, captura do valor auditado e um spy.** **Mas o poder tem um preço: testes cheios de §verify§ quebram a cada refatoração, e a JVM 21 já avisa que o autoanexo do agente do Mockito deixará de funcionar.**`,
  theory: R`### Dublês de teste (Meszaros)
- **Dummy:** **preenche um parâmetro, nunca usado.**
- **Stub:** **devolve respostas prontas (§when(cotacao.taxa("USD")).thenReturn(5.0)§).**
- **Fake:** **implementação simplificada funcional (banco em memória, relógio fixo).**
- **Mock:** **registra as interações e permite verificá-las (§verify§).**
- **Spy:** **envolve um objeto REAL e permite stub/verificação parcial.**
**Mockito chama tudo isso de "mock", mas o uso importa: *stub* para fornecer dados de entrada e *mock/verify* para verificar efeitos de saída (um e-mail enviado, uma auditoria registrada).** **Prefira verificar o RESULTADO (estado) a verificar chamadas, quando possível.**

### Criando mocks
§§§
@ExtendWith(MockitoExtension.class)
class PrecoServicoTest {
    @Mock Cotacao cotacao;
    @Mock Auditoria auditoria;
    ...
}
§§§
**Com a extensão do Mockito para JUnit 5, §@Mock§ cria os dublês antes de cada teste e *strict stubs* faz o teste FALHAR com §UnnecessaryStubbingException§ se um stub declarado não for usado (evita código de teste morto).** **Interfaces e classes não finais podem ser simuladas; o mock-maker *inline* (padrão no Mockito 5) também simula classes finais e métodos estáticos (§mockStatic§ com cuidado).**

### Stubbing (medido)
- **§when(cotacao.taxa("USD")).thenReturn(5.0)§: o total 5.000 convertido a 5,0 deu 1.000.**
- **Respostas consecutivas:** §thenThrow(new CotacaoIndisponivel("fora")).thenReturn(6.0)§ **simulou uma falha seguida de sucesso: o serviço tentou de novo e converteu (§times(2)§).**
- **§thenAnswer§ calcula a resposta pelos argumentos; §doThrow().when(mock).metodo()§ para métodos void.**
- **Argument matchers:** §any()§, §eq("USD")§, §argThat(...)§ **(se usar um matcher, todos os argumentos precisam ser matchers).**

### Verificação
§§§
verify(auditoria).registrar("total-USD", 1000);
verify(cotacao, times(2)).taxa("EUR");
verifyNoInteractions(cotacao);            // BRL não consulta a cotação
verifyNoMoreInteractions(auditoria);      // nada além do esperado
§§§
**Medido: os seis testes passaram; um deles garante um comportamento NEGATIVO (§verifyNoInteractions§ em BRL).** **§ArgumentCaptor§ captura o valor passado a um colaborador para afirmar sobre ele (medido: o valor auditado foi 900 para 4.000 com 10% de desconto e taxa 4,0).**

### Spy
**§spy(new ArrayList<>())§ chama os métodos reais e registra as chamadas.** **Útil em código legado; evite quando um fake resolve. Cuidado: §when(spy.metodo())§ chama o método real; use §doReturn().when(spy).metodo()§.**

### Quando NÃO simular
- **Objetos de valor e estruturas simples (use os reais: §Carrinho§ e §Item§ nos testes acima são reais).**
- **Tipos que você não possui (§HttpClient§, §Connection§, §Cipher§): prefira um adaptador seu (§Cotacao§) e simule o adaptador; teste o adaptador contra o real (aula 4).**
- **Simular tudo prova que as peças conversam do jeito que você *imagina*, não que o sistema funciona.** **O mock de banco não sabe que o banco rejeita total negativo (aula 4).**
- **Excesso de §verify§ de chamadas internas acopla o teste à implementação: refatorar quebra o teste sem quebrar o comportamento.**

### Mockito e a JVM 21 (medido)
**A primeira criação de mocks levou ≈ 2,2 s (PrecoServicoTest) contra 0,7 s da classe de JUnit puro com mais testes: o Byte Buddy gera classes e o Mockito se anexa à JVM.** **Saída real:** **§Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK§ **e** **§WARNING: A Java agent has been loaded dynamically§.** **Correção recomendada (não aplicada no laboratório): declarar o Mockito como §-javaagent§ nos argumentos do Surefire.** **Em Kotlin, a final-por-padrão (C9.3) é resolvida pelo mock-maker inline; o MockK é a alternativa idiomática (não executada).**

### Padrões úteis
- **Injeção por construtor** (§new PrecoServico(cotacao, auditoria)§) **torna o teste trivial; campos §@Autowired§ exigem reflexão.**
- **Relógio e aleatoriedade injetados (§Clock§, §Supplier<UUID>§).**
- **Builders de dados de teste (§carrinhoDe(5000)§).**
- **Um teste de caminho feliz, um por falha esperada, um por fronteira.**
- **Combine: unitários com mocks nas bordas + integração com dependências reais (aulas 3 e 4).**

### Executado e não executado
**Executado:** **@Mock, when/then, respostas consecutivas, verify (times, no interactions, no more), ArgumentCaptor, spy, strict stubs via MockitoExtension.** **Não executado:** **mockStatic, BDDMockito, @InjectMocks, MockK, deep stubs, javaagent no Surefire.**`,
  concepts: [
    { term: 'Mock', def: 'Dublê que registra as interações para que o teste as verifique.' },
    { term: 'Stub', def: 'Dublê que devolve respostas prontas às chamadas.' },
    { term: 'Spy', def: 'Envolve um objeto real permitindo stubbing e verificação parciais.' },
    { term: 'ArgumentCaptor', def: 'Captura os argumentos passados a um mock para afirmações posteriores.' },
    { term: 'Strict stubs', def: 'Modo em que stubs não utilizados fazem o teste falhar.' },
    { term: 'Fake', def: 'Implementação simplificada e funcional usada no lugar da real em testes.' },
    { term: 'Mock-maker inline', def: 'Mecanismo do Mockito que usa instrumentação para simular inclusive classes finais.' },
    { term: 'Acoplamento à implementação', def: 'Teste que depende de como o código faz algo e não do comportamento observável.' }
  ],
  examples: R`**Analogia:** **o dublê de cinema.** **Para a cena do salto, você não quer o ator caro (o banco, a rede); usa um dublê que faz o que o roteiro pede.** **Mas se a cena inteira é de dublês, você filmou o roteiro, não o filme: o público (produção) vai ver que o ator de verdade não sabe a fala.**

**Exemplo concreto (executado):** **taxa 5,0 e total 5.000 → 1.000, auditado; falha seguida de sucesso → duas chamadas à cotação; duas falhas → IllegalStateException e auditoria "falha-cotacao"; ArgumentCaptor capturou 900; BRL não tocou a cotação (verifyNoInteractions).**`,
  code: [
    { title: 'Stubbing consecutivo e verificação (PrecoServicoTest.java)', lang: 'java', code: R`@Test void tentaDeNovoUmaVezEDepoisConverte() throws Exception {
    when(cotacao.taxa("EUR")).thenThrow(new Cotacao.CotacaoIndisponivel("fora")).thenReturn(6.0);
    long r = new PrecoServico(cotacao, auditoria).totalEm(carrinhoDe(6000), false, "EUR");
    assertEquals(1000, r);
    verify(cotacao, times(2)).taxa("EUR");
}`, notes: [{ l: 2, t: 'Primeira chamada falha, a segunda responde 6,0.' }, { l: 5, t: 'Prova a nova tentativa sem olhar o código interno.' }] },
    { title: 'Captura de argumento', lang: 'java', code: R`ArgumentCaptor<Long> valor = ArgumentCaptor.forClass(Long.class);
verify(auditoria).registrar(eq("total-USD"), valor.capture());
assertEquals(900L, valor.getValue());`, notes: [{ l: 2, t: 'Se usa um matcher (eq), todos os argumentos precisam ser matchers.' }] }
  ],
  bestPractices: ['Use stubs para entradas e verify só para efeitos de saída que importam.', 'Prefira verificar o resultado (estado) a verificar chamadas internas.', 'Injete colaboradores pelo construtor e simule apenas tipos que você possui.', 'Use fakes para colaboradores com comportamento (relógio, repositório em memória).', 'Mantenha os strict stubs ligados.', 'Declare o Mockito como javaagent no Surefire para evitar o autoanexo.', 'Complemente os mocks com testes de integração reais.'],
  mistakes: ['Simular objetos de valor e tipos de terceiros.', 'Verificar todas as chamadas internas (testes frágeis).', 'when em spy chamando o método real.', 'Stubs não usados deixados no teste.', 'Confiar só em mocks e nunca testar a integração real.', 'Misturar matchers e valores crus.', 'Ignorar os avisos de agente da JVM.'],
  market: R`**Mockito é a ferramenta de dublês mais citada em vagas Java/Kotlin;** **saber quando NÃO simular e como evitar testes acoplados** **é o que se avalia em revisão de código sênior.**`,
  summary: R`Mockito (5.25.0) cria dublês: stubs com when/then (taxa 5,0: 5.000 → 1.000), respostas consecutivas (falha seguida de sucesso: duas chamadas), verify (times, verifyNoInteractions em BRL, verifyNoMoreInteractions), ArgumentCaptor (900) e spy. Com MockitoExtension os strict stubs reprovam stubs não usados. Seis testes passaram; o primeiro uso de mocks custou ≈ 2,2 s, e a JVM 21 avisou que o autoanexo do agente deixará de funcionar (a correção, javaagent no Surefire, não foi aplicada). Não simule valores nem tipos de terceiros, evite verificar chamadas internas e complemente com integração real. mockStatic, MockK e @InjectMocks não foram executados.`,
  refs: [REF.mockito, REF.mockitoSite, REF.junitGuide, REF.assertj],
  cards: [
    { q: 'Qual a diferença entre stub e mock?', a: 'Stub fornece respostas de entrada; mock registra interações para verify.' },
    { q: 'O que fazem os strict stubs?', a: 'Reprovam o teste com UnnecessaryStubbingException se um stub declarado não for usado.' },
    { q: 'Quando não simular?', a: 'Objetos de valor e tipos de terceiros; simule o adaptador seu e teste o adaptador contra o real.' },
    { q: 'Por que when() em um spy é perigoso?', a: 'Chama o método real durante o stubbing; use doReturn().when(spy).metodo().' }
  ]
},
{
  id: 'tj-03', moduleId: 'm2', order: 3, minutes: 80, tags: ['RestAssured', 'testes de API', 'HTTP', 'JSON path', 'contrato', 'Hamcrest', 'porta aleatória'],
  title: 'REST Assured: testes de API HTTP contra um servidor real, JSON path, erros e o que o teste de API não prova',
  objectives: ['Escrever testes de API com given/when/then e verificar status, cabeçalhos e corpo JSON', 'Subir o servidor em porta aleatória e isolar o teste de ambiente externo', 'Cobrir caminhos de erro (400, 404) e fronteiras da API', 'Entender as mudanças do REST Assured 7 e os limites do teste de API'],
  intro: R`**Teste de API sobe o servidor de verdade (ou o aplicativo inteiro) e fala HTTP com ele.** **No laboratório o REST Assured 7.0.0 testou cinco casos contra um servidor em porta aleatória: saúde, total com desconto VIP, total sem desconto, subtotal inválido e rota inexistente.** **E a primeira execução FALHOU antes de qualquer teste: a versão 7 deixou de trazer o mecanismo de JSON path e exigiu uma dependência explícita.**

`,
  theory: R`### O que é e onde se encaixa
**REST Assured é uma DSL Java para testar APIs HTTP:** §given()§ (requisição), §when()§ (ação), §then()§ (verificações).** **Roda contra qualquer servidor HTTP: o seu em processo (como aqui), o aplicativo Spring em uma porta aleatória (§@SpringBootTest(webEnvironment = RANDOM_PORT)§), um contêiner, ou um ambiente de homologação (neste caso é um teste de fumaça, não um teste isolado).** **Alternativas: §MockMvc§/§WebTestClient§ (Spring, sem rede), §java.net.http.HttpClient§ (verboso), Karate, Pact (contratos).**

### Estrutura de um teste (medido)
§§§
given().queryParam("subtotal", 12000).queryParam("vip", true)
.when().get("/carrinhos/total")
.then().statusCode(200).body("percentual", equalTo(15)).body("total", equalTo(10200)).body("subtotal", equalTo(12000));
§§§
**O corpo é JSON verificado com *JSON path* e matchers Hamcrest (§equalTo§, §containsString§, §hasItems§, §greaterThan§).** **Verificações possíveis: status, cabeçalhos (§contentType("application/json")§), corpo, tempo (§time(lessThan(...))§ — cuidado com instabilidade), cookies.** **Extração para encadear chamadas: §.extract().path("id")§, §.as(Classe.class)§.**

### Ambiente isolado: porta aleatória e ciclo de vida
**O laboratório sobe o servidor com porta 0 (o sistema escolhe uma livre) em §@BeforeAll§, configura §RestAssured.port§ e o derruba em §@AfterAll§.** **Vantagens:** **sem conflito de porta em paralelo/CI, sem depender de serviço rodando, estado conhecido.** **Em Spring Boot: §@LocalServerPort§. Nunca aponte testes automatizados para a produção.**

### O que foi testado (medido: 5 testes, 3,1 s)
| Caso | Verificação |
|---|---|
| **GET /saude** | **200, §application/json§, §status = UP§** |
| **/carrinhos/total?subtotal=12000&vip=true** | **200, percentual 15, total 10.200** |
| **subtotal = 9.999 sem VIP** | **200, total 9.999 (fronteira sem desconto)** |
| **subtotal = abc e −5** | **400 com mensagem contendo "inválido"** |
| **GET /nada** | **404** |
**Os 3,1 s refletem o aquecimento da biblioteca (carregamento de Groovy/JSON path na primeira chamada); a partir daí cada chamada é rápida.** **Teste os CAMINHOS DE ERRO e as fronteiras da API: entradas inválidas, ausência de parâmetros, métodos não permitidos, autorização (401/403: C9.2/03), conflitos (409).**

### REST Assured 7: o que mudou (medido)
**Na primeira execução com a versão 7.0.0 todos os testes que verificavam o corpo falharam com §IllegalStateException: REST Assured can't evaluate the path "percentual" because no JSON path engine is on the classpath§.** **Desde a versão 7 o mecanismo de caminhos é uma dependência separada:** §io.rest-assured:json-path-gpath§ **(a sintaxe GPath de sempre) ou §json-path-jayway§ (JSONPath).** **Lição:** **ao atualizar bibliotecas de teste, leia as notas de migração; a mensagem de erro era clara e dizia exatamente o que adicionar.**

### Boas práticas de teste de API
- **Um teste de contrato por endpoint: status, formato (campos e tipos), erros padronizados (ProblemDetail).**
- **Dados e estado controlados (banco de teste: aula 4; mocks nas bordas externas).**
- **Especificações reutilizáveis (§RequestSpecification§/§ResponseSpecification§) para cabeçalhos e autenticação comuns.**
- **Registro das requisições em falhas (§log().ifValidationFails()§).**
- **Teste de contrato entre serviços (Pact, Spring Cloud Contract) quando há consumidores independentes (não executado).**
- **Esquema JSON (§json-schema-validator§) para detectar quebras de contrato (não executado).**

### O que o teste de API não prova
**Ele verifica a camada HTTP e as regras acima dela, mas não substitui:** **testes unitários das regras (rápidos, muitos casos), testes de integração com banco real (aula 4), testes de carga (C8), testes de segurança, nem testes com navegador.** **E se o servidor é um substituto (como o JDK HttpServer aqui, ou o MockMvc sem rede), não garante o comportamento do contêiner de servlet real: cabeçalhos, codificação, limites de corpo e TLS só aparecem com o servidor real.**

### Executado e não executado
**Executado:** **5 testes REST Assured contra um servidor em porta aleatória; falha de configuração do JSON path na versão 7.** **Não executado:** **autenticação, especificações reutilizáveis, validação de esquema JSON, Pact/contratos, MockMvc/WebTestClient, testes com Spring Boot.**`,
  concepts: [
    { term: 'REST Assured', def: 'DSL Java para testar APIs HTTP com given, when e then.' },
    { term: 'JSON path', def: 'Linguagem de caminhos para extrair e verificar valores em um corpo JSON.' },
    { term: 'Hamcrest', def: 'Biblioteca de matchers usada para expressar verificações como equalTo e containsString.' },
    { term: 'Porta aleatória', def: 'Porta livre escolhida pelo sistema (porta 0) para evitar conflitos em testes.' },
    { term: 'Teste de contrato', def: 'Teste que verifica o formato e as regras de uma interface entre consumidor e provedor.' },
    { term: 'Teste de fumaça', def: 'Verificação rápida de que um ambiente ou serviço está de pé e responde.' },
    { term: 'RequestSpecification', def: 'Configuração reutilizável de requisições do REST Assured.' },
    { term: 'MockMvc', def: 'Mecanismo do Spring para testar controladores sem subir um servidor de rede.' }
  ],
  examples: R`**Analogia:** **o cliente misterioso do restaurante.** **Em vez de ler a receita (teste unitário), alguém senta, pede o prato pelo cardápio (HTTP) e confere o que chega à mesa: prato certo, temperatura, o recado de erro quando pede algo que não existe.** **Mas ele não prova que a cozinha aguenta 500 pessoas nem que os ingredientes são frescos.**

**Exemplo concreto (executado):** **/carrinhos/total?subtotal=12000&vip=true → 200 com percentual 15 e total 10.200; subtotal=abc e −5 → 400; /nada → 404; na primeira execução, nenhuma verificação de corpo funcionava até adicionar json-path-gpath.**`,
  code: [
    { title: 'Teste de API com porta aleatória (ApiTest.java)', lang: 'java', code: R`@BeforeAll static void sobe() throws Exception {
    api = new ApiServidor(0); api.iniciar();
    RestAssured.baseURI = "http://127.0.0.1"; RestAssured.port = api.porta();
}
@Test void subtotalInvalidoRetorna400() {
    given().queryParam("subtotal", "abc").when().get("/carrinhos/total")
        .then().statusCode(400).body("erro", containsString("inválido"));
}`, notes: [{ l: 2, t: 'Porta 0: o sistema escolhe uma livre.' }, { l: 7, t: 'Caminho de erro verificado: status e mensagem.' }] },
    { title: 'Dependência exigida pelo REST Assured 7', lang: 'xml', code: R`<dependency><groupId>io.rest-assured</groupId><artifactId>rest-assured</artifactId><version>7.0.0</version><scope>test</scope></dependency>
<dependency><groupId>io.rest-assured</groupId><artifactId>json-path-gpath</artifactId><version>7.0.0</version><scope>test</scope></dependency>`, notes: [{ l: 2, t: 'Sem o mecanismo de JSON path, body("percentual", ...) lança IllegalStateException.' }] }
  ],
  bestPractices: ['Suba o servidor em porta aleatória e derrube ao final.', 'Cubra erros e fronteiras, não só o caminho feliz.', 'Reaproveite especificações de requisição e resposta.', 'Registre a requisição quando a validação falhar.', 'Mantenha os testes de API poucos e focados em contrato; regras vão para unitários.', 'Leia as notas de migração ao atualizar bibliotecas de teste.', 'Nunca aponte testes automatizados para produção.'],
  mistakes: ['Testar toda regra de negócio via HTTP (lento e frágil).', 'Depender de um serviço rodando manualmente.', 'Verificar tempos de resposta em testes funcionais.', 'Ignorar os caminhos de erro.', 'Comparar JSON como texto.', 'Esquecer de derrubar o servidor.', 'Tratar um servidor substituto como prova do servlet container real.'],
  market: R`**REST Assured aparece em vagas de QA automation e backend com testes de contrato;** **mostrar caminhos de erro, porta isolada e o cuidado com a migração de versão** **comunica maturidade além do "GET retorna 200".**`,
  summary: R`REST Assured (7.0.0) testa APIs HTTP com given/when/then e Hamcrest. No laboratório cinco testes rodaram contra um servidor em porta aleatória (saúde, total com desconto VIP = 10.200, sem desconto na fronteira 9.999, 400 para subtotal inválido e 404) em 3,1 s, incluindo o aquecimento. A primeira execução falhou porque a versão 7 exige uma dependência de JSON path (json-path-gpath). Teste de API verifica contrato e caminhos de erro, mas não substitui unitários, integração com banco real, carga ou segurança. Autenticação, esquema JSON, Pact e MockMvc não foram executados.`,
  refs: [REF.restAssured, REF.restAssuredSite, REF.junitGuide, REF.springTest],
  cards: [
    { q: 'Por que subir o servidor em porta aleatória?', a: 'Evita conflito de porta em paralelo/CI e dispensa serviço externo rodando.' },
    { q: 'O que mudou no REST Assured 7 que quebrou os testes de corpo?', a: 'O mecanismo de JSON path virou dependência separada (json-path-gpath ou json-path-jayway).' },
    { q: 'O que testar além do caminho feliz?', a: 'Erros (400, 404, 401/403, 409), fronteiras e formato do contrato.' },
    { q: 'O que o teste de API não prova?', a: 'Regras em todos os casos (unitários), banco real, carga, segurança ou comportamento do contêiner real quando o servidor é um substituto.' }
  ]
},
{
  id: 'tj-04', moduleId: 'm2', order: 4, minutes: 90, tags: ['Testcontainers', 'testes de integração', 'PostgreSQL', 'Docker', 'isolamento', 'custo de contêiner', 'CI'],
  title: 'Testcontainers: integração com PostgreSQL real, o que o mock não vê, custo, isolamento e segurança do socket do Docker',
  objectives: ['Escrever testes de integração com um PostgreSQL real em contêiner descartável', 'Mostrar o que só o banco real garante (restrições, tipos, SQL) e mocks e bancos em memória escondem', 'Medir e gerenciar o custo de subir contêineres (compartilhar, reutilizar)', 'Configurar Testcontainers em CI e entender o risco de expor o socket do Docker'],
  intro: R`**Testcontainers sobe dependências reais (PostgreSQL, Kafka, Redis) em contêineres durante o teste e os descarta ao final.** **No laboratório, um PostgreSQL 17 ficou pronto em 3,65 s e quatro testes provaram o que um mock jamais veria: o banco rejeitou um total negativo (SQLSTATE 23514) e um cliente nulo (23502), e a versão era mesmo a 17.** **O custo: segundos por contêiner e a necessidade de acesso ao Docker, que dá a quem o tem controle total da máquina.**`,
  theory: R`### O problema que resolve
**Mocks e bancos em memória (H2) divergem do banco de produção: dialeto SQL, tipos (§jsonb§, arrays), restrições, índices, transações, funções, colação.** **O resultado clássico: testes verdes e produção quebrada.** **Testcontainers (2.0.5 no laboratório) usa a API do Docker para iniciar a MESMA tecnologia da produção (§postgres:17§) como dependência do teste.** **Módulos prontos: PostgreSQL, MySQL, MongoDB, Kafka, Redis, RabbitMQ, LocalStack, Selenium; contêiner genérico para qualquer imagem.**

### Uso básico (medido)
§§§
static PostgreSQLContainer pg;
@BeforeAll static void sobe() {
    pg = new PostgreSQLContainer("postgres:17");
    pg.start();                                   // 3.652 ms medidos
    dao = new PedidoDao(pg.getJdbcUrl(), pg.getUsername(), pg.getPassword());
    dao.criarEsquema();
}
@AfterAll static void desce() { pg.stop(); }
§§§
**A API da versão 2: §org.testcontainers.postgresql.PostgreSQLContainer§ (módulo §testcontainers-postgresql§; classe não genérica) e a integração com JUnit pelo módulo §testcontainers-junit-jupiter§ (§@Testcontainers§/§@Container§).** **O contêiner usa uma porta aleatória do host (medido: §jdbc:postgresql://localhost:32768/test§): sem conflito com o PostgreSQL local; use sempre §getJdbcUrl()§.** **Espere pela prontidão (a biblioteca aguarda a mensagem de log "ready to accept connections").** **Após o teste, §stop()§ remove o contêiner (medido: nenhum contêiner restou).**

### O que só o banco real garante (medido)
| Teste | Resultado |
|---|---|
| **inserir 3 pedidos e consultar por cliente** | **ordem e valores corretos (consulta com §order by id§ e parâmetro)** |
| **inserir total −1** | **§SQLException§ com SQLSTATE §23514§ (check_violation)** |
| **inserir cliente nulo** | **§SQLException§ com SQLSTATE §23502§ (not_null_violation)** |
| **§show server_version§** | **começa com §17§ (o mesmo da produção)** |
**Um mock do DAO teria devolvido o que o teste mandou, sem saber que o banco recusa total negativo.** **Esses testes protegem esquema, restrições, SQL e transações.** **Estratégia comum: unitários com mocks nas bordas; integração para os repositórios e as consultas críticas; um punhado de ponta a ponta.**

### Custo e como gerenciá-lo
**Subir um PostgreSQL levou 3.652 ms (a imagem já estava baixada; o primeiro pull de uma imagem nova leva muito mais).** **A suíte inteira de integração fez 4 testes em 4,4 s, dos quais 3,7 s foram a partida: um contêiner POR CLASSE de teste multiplica esse custo.** **Estratégias:**
1. **Contêiner compartilhado por classe (§@BeforeAll§) ou por suíte (singleton estático).**
2. **Isolar os dados, não o contêiner:** **limpar tabelas entre testes (§truncate ... restart identity§), transação com rollback, esquema/banco por teste.** 
3. **Reuso (§withReuse(true)§, experimental, em desenvolvimento local):** **o contêiner sobrevive entre execuções; cuidado com estado residual e com CI.**
4. **Imagens pequenas e fixas (§postgres:17§, não §latest§); cache de imagens no CI.**
5. **Paralelismo com cuidado: cada classe com seu banco, ou dados disjuntos.**
**Outras dependências:** **testes de mensagens com Kafka/RabbitMQ real; Redis para cache; LocalStack para AWS; Docker Compose via §ComposeContainer§ (não executado).**

### Em Spring Boot (visão, não executado)
**Com Spring Boot 3.1+ (e 4): §@ServiceConnection§ conecta o contêiner ao aplicativo automaticamente; §@DynamicPropertySource§ injeta URL/usuário na configuração; §@DataJpaTest§ + contêiner testa repositórios; §@SpringBootTest§ com contêiner testa o aplicativo completo.** **O ddl-auto de teste deve ser substituído por migrações reais (Flyway/Liquibase) para testar o esquema que vai à produção (C9.2/02).**

### Docker, CI e segurança do socket
- **Testcontainers precisa falar com o daemon do Docker (socket Unix ou TCP).** **No laboratório o Maven rodou em contêiner e recebeu §/var/run/docker.sock§ SÓ durante a execução, com §--network host§, §TESTCONTAINERS_HOST_OVERRIDE=localhost§ e §TESTCONTAINERS_RYUK_DISABLED=true§ (sem o contêiner "Ryuk" que remove recursos órfãos: por isso o teste chama §stop()§).**
- **RISCO: quem acessa o socket do Docker controla o host (pode montar o disco inteiro, iniciar contêineres privilegiados).** **Monte-o apenas em máquinas de desenvolvimento e agentes de CI dedicados e descartáveis; prefira Docker rootless, runners efêmeros, ou serviços do CI (Testcontainers Cloud); nunca em um contêiner que executa código não confiável (por exemplo, pull requests de terceiros).**
- **CI:** **cache de imagens, limites de recursos, tempo máximo, limpeza de órfãos (Ryuk ligado em CI), fixar versões, relatórios de teste.**

### Estratégia: o que testar em cada camada
| Camada | Dublê | O que prova |
|---|---|---|
| **Regras de negócio** | **nenhum (objetos reais), mocks nas bordas** | **lógica e fronteiras (milissegundos)** |
| **Repositório/DAO** | **banco real (Testcontainers)** | **SQL, restrições, mapeamento** |
| **API** | **servidor real + REST Assured** | **contrato HTTP, erros** |
| **Sistema** | **tudo real, poucos testes** | **fluxos críticos** |
**Meta: cada defeito encontrado pela camada mais barata que o consegue pegar.**

### Executado e não executado
**Executado:** **PostgreSQL 17 em Testcontainers (3.652 ms), inserção, consulta, check_violation, not_null_violation, versão do servidor, stop com remoção; socket montado só durante a execução.** **Não executado:** **@Container/@Testcontainers, @ServiceConnection, reuso, Docker Compose, Kafka/Redis/LocalStack, Ryuk, paralelismo, execução em um CI real, Flyway.**`,
  concepts: [
    { term: 'Testcontainers', def: 'Biblioteca que inicia dependências reais em contêineres Docker para testes e as descarta ao final.' },
    { term: 'Teste de integração', def: 'Teste que exercita a unidade junto com dependências reais, como banco de dados.' },
    { term: 'SQLSTATE', def: 'Código padronizado de cinco caracteres que identifica o tipo de erro SQL.' },
    { term: 'Ryuk', def: 'Contêiner auxiliar do Testcontainers que remove recursos órfãos ao final da execução.' },
    { term: 'Contêiner compartilhado', def: 'Contêiner iniciado uma vez e usado por vários testes para amortizar o custo de partida.' },
    { term: 'Socket do Docker', def: 'Interface de comunicação com o daemon do Docker, cujo acesso equivale a controle sobre o host.' },
    { term: 'ServiceConnection', def: 'Anotação do Spring Boot que liga um contêiner de teste às propriedades do aplicativo.' },
    { term: 'Paridade com produção', def: 'Princípio de testar contra a mesma tecnologia e versão usadas em produção.' }
  ],
  examples: R`**Analogia:** **o ensaio com o palco de verdade.** **Ensaiar com cadeiras no lugar do cenário (mocks, H2) funciona até a estreia, quando a porta do palco não abre do jeito que se imaginou.** **Testcontainers monta o palco real para o ensaio e o desmonta no fim; o preço é o tempo de montagem (≈ 3,7 s) e dar a chave do teatro (o socket do Docker) a quem faz o ensaio.**

**Exemplo concreto (executado):** **PostgreSQL 17 pronto em 3.652 ms; total −1 → SQLSTATE 23514; cliente nulo → 23502; show server_version começa com 17; suíte de 4 testes em 4,4 s (3,7 s de partida); nenhum contêiner restou.**`,
  code: [
    { title: 'Teste de integração com PostgreSQL real (PedidoDaoIT.java)', lang: 'java', code: R`@Test void restricaoDoBancoRejeitaTotalNegativo() {
    var e = assertThrows(SQLException.class, () -> dao.inserir("caio", -1));
    assertEquals("23514", e.getSQLState());   // check_violation: só o banco real garante isso
}
@Test void clienteNulo() {
    var e = assertThrows(SQLException.class, () -> dao.inserir(null, 10));
    assertEquals("23502", e.getSQLState());   // not_null_violation
}`, notes: [{ l: 3, t: 'Um mock do DAO nunca produziria esta falha.' }, { l: 7, t: 'O SQLSTATE é estável entre versões e drivers.' }] },
    { title: 'Maven com Docker apenas durante o teste', lang: 'bash', code: R`docker run --rm --network host -v /var/run/docker.sock:/var/run/docker.sock \
  -e TESTCONTAINERS_RYUK_DISABLED=true -e TESTCONTAINERS_HOST_OVERRIDE=localhost \
  -v lab-m2:/root/.m2 -v "$PWD/t:/app" -w /app maven:3.9-eclipse-temurin-21 mvn -B test -Dtest=PedidoDaoIT -Dit=true`, notes: [{ l: 1, t: 'O socket dá controle do host a este contêiner: só para código confiável.' }, { l: 2, t: 'Sem Ryuk, chame stop() no teste.' }] }
  ],
  bestPractices: ['Use a mesma tecnologia e versão da produção (postgres:17).', 'Compartilhe o contêiner por classe ou suíte e limpe os dados entre testes.', 'Teste restrições, SQL e transações no banco real.', 'Use migrações reais em vez de ddl-auto nos testes de integração.', 'Fixe as versões de imagens e faça cache no CI.', 'Dê acesso ao socket do Docker apenas a ambientes confiáveis e descartáveis.', 'Garanta a remoção dos contêineres (stop, Ryuk em CI).'],
  mistakes: ['Usar H2 como substituto do PostgreSQL de produção.', 'Um contêiner novo por teste.', 'Tag latest nas imagens.', 'Dados residuais entre testes.', 'Montar o socket do Docker em contêineres que executam código de terceiros.', 'Não limpar contêineres órfãos.', 'Confiar só em testes de integração e esquecer os unitários rápidos.'],
  market: R`**Testcontainers virou padrão em equipes JVM maduras para testes de repositórios e mensageria;** **explicar o custo medido e o risco do socket do Docker** **mostra visão de CI além do exemplo do tutorial.**`,
  summary: R`Testcontainers (2.0.5) iniciou um PostgreSQL 17 em 3.652 ms em porta aleatória; quatro testes de integração passaram em 4,4 s (3,7 s de partida) e provaram o que um mock não vê: total negativo viola a restrição (SQLSTATE 23514), cliente nulo viola not null (23502) e o servidor é o 17. O custo se reduz compartilhando o contêiner e limpando dados entre testes. O socket do Docker foi montado no contêiner do Maven só durante a execução, com Ryuk desligado e stop() explícito; quem acessa o socket controla o host. @ServiceConnection, reuso, Compose, Kafka e CI real não foram executados.`,
  refs: [REF.testcontainers, REF.tcPostgres, REF.springTest, REF.junitGuide],
  cards: [
    { q: 'O que um teste com PostgreSQL real descobre que o mock não vê?', a: 'Restrições e SQL: total negativo → SQLSTATE 23514; cliente nulo → 23502.' },
    { q: 'Como reduzir o custo de partida dos contêineres?', a: 'Compartilhar o contêiner por classe/suíte e isolar dados com limpeza ou rollback (3,7 s só de partida).' },
    { q: 'Por que o socket do Docker é um risco?', a: 'Quem o acessa controla o host; montar só em ambientes confiáveis e descartáveis.' },
    { q: 'Por que evitar H2 no lugar do PostgreSQL?', a: 'Dialeto, tipos e restrições divergem da produção: testes verdes e produção quebrada.' }
  ]
}
];
