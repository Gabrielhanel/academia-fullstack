// Curso C9.4 da C9: Testes na JVM (disciplina: test-jvm, área: test).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c94-a.mjs';
import { exsets, assessment, project } from './c94-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['JUnit 5', 'Mockito', 'RestAssured', 'Testcontainers'];
export const COVER = { 'JUnit 5': ['tj-01'], 'Mockito': ['tj-02'], 'RestAssured': ['tj-03'], 'Testcontainers': ['tj-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Pirâmide de testes', def: 'Modelo que recomenda muitos testes unitários, menos de integração e poucos ponta a ponta.' },
  { term: 'Surefire', def: 'Plugin do Maven que executa os testes unitários.' },
  { term: 'Failsafe', def: 'Plugin do Maven para testes de integração, executados na fase verify.' },
  { term: 'Dublê de teste', def: 'Objeto que substitui um colaborador real em um teste (dummy, stub, fake, mock, spy).' },
  { term: 'PIT', def: 'Ferramenta de teste de mutação automatizado para Java.' },
  { term: 'JaCoCo', def: 'Biblioteca que mede a cobertura de código na JVM.' },
  { term: 'Teste de contrato', def: 'Teste que garante que provedor e consumidor respeitam a mesma interface.' },
  { term: 'Isolamento de dados', def: 'Garantia de que cada teste começa com um estado conhecido do banco.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'test-jvm', disciplineId: 'test-jvm', areaId: 'test', requires: [],
  title: 'Testes na JVM: JUnit 5, Mockito, REST Assured e Testcontainers, executados com JDK 21 e PostgreSQL 17',
  description: 'Testes automatizados para serviços Java, tudo executado (JUnit Jupiter 6.1.3, Mockito 5.25.0, REST Assured 7.0.0, Testcontainers 2.0.5, JaCoCo 0.8.16, JDK 21 Temurin e PostgreSQL 17 em contêiner): 31 testes na suíte padrão; um teste sem asserção com 100% de cobertura; mutação manual (três de quatro mutantes mortos só pela suíte completa, um equivalente); teste instável com 1 falha em 50; REST Assured 7 exigindo json-path-gpath; PostgreSQL 17 pronto em 3.652 ms e restrições reais (SQLSTATE 23514 e 23502); riscos do socket do Docker. Projeto: suíte de testes JVM.',
  objectives: ['Escrever testes JUnit com ciclo de vida, fronteiras parametrizadas e asserções expressivas', 'Usar Mockito com critério e evitar testes acoplados à implementação', 'Testar APIs HTTP com REST Assured em ambiente isolado, cobrindo erros e contrato', 'Testar persistência com Testcontainers e gerenciar custo, isolamento e segurança'],
  level: 'M', prereqs: ['Java (C9.1)', 'Spring (C9.2)', 'Docker básico (C6.1)'], hours: 6,
  syllabus: 'JUnit 5; Mockito; REST Assured; Testcontainers; projeto de suíte de testes JVM.',
  versions: 'JUnit Jupiter 6.1.3 (API do JUnit 5), Mockito 5.25.0, AssertJ 3.27.7, REST Assured 7.0.0 (+ json-path-gpath), Testcontainers 2.0.5 (testcontainers-postgresql), PostgreSQL JDBC 42.7.15, Surefire 3.6.1, JaCoCo 0.8.16, OpenJDK Temurin 21, Maven 3.9 em contêiner maven:3.9-eclipse-temurin-21 (cache no volume lab-m2), PostgreSQL 17 (imagem preexistente postgres:17) via Testcontainers, executados em 2026-11-30 (laboratório em seed/c9/labs/testes-jvm/). Não executados: Spring Boot test slices, MockK e runTest, PIT, Pact, Failsafe, WireMock, execução paralela, CI real. A API testada é um servidor HTTP do JDK, não o Spring do C9.2. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['JUnit', 'Mockito', 'Testes de API', 'Testcontainers', 'Qualidade de testes'],
  modules: [
    { id: 'm1', title: 'Unitários e dublês', lessons: ['tj-01', 'tj-02'] },
    { id: 'm2', title: 'API e integração', lessons: ['tj-03', 'tj-04'] }
  ],
  materials: [REF.junitGuide, REF.mockito, REF.restAssured, REF.testcontainers, REF.jacoco].map((r) => ({ ...r })),
  projectIds: ['suite-de-testes-jvm'],
  supplement: {
    glossary,
    cheatsheet: R`### JUnit
uma instância por teste · beforeAll → (beforeEach → teste → afterEach)* → afterAll · assertThrows/assertAll · @ParameterizedTest nas fronteiras · @Nested/@TempDir/@Timeout · testes determinísticos e independentes (Clock injetável)

### Qualidade
cobertura = o que foi executado (5/5 linhas sem asserção) · mutação = o que foi detectado (3/3 relevantes) · mutante equivalente não conta · teste instável = defeito (1/50)

### Mockito
stub (when/thenReturn/thenThrow consecutivo) · verify/times/verifyNoInteractions · ArgumentCaptor · spy: doReturn · strict stubs · não simular valores nem tipos de terceiros · javaagent no Surefire

### REST Assured
given/when/then · JSON path + Hamcrest · porta aleatória · erros (400/404) e contrato · v7: json-path-gpath

### Testcontainers
postgres:17 (mesma tecnologia da produção) · contêiner compartilhado + dados isolados · restrições reais (23514, 23502) · socket do Docker = controle do host

### Medidos
31 testes · 3.652 ms para o PostgreSQL · 4 testes de integração em 4,4 s · flaky 1/50 · FracoTest 100% cobertura`,
    mistakes: ['Testes sem asserções ou com catch vazio.', 'Perseguir cobertura como meta.', 'Excesso de mocks e verify de chamadas internas.', 'H2 no lugar do banco de produção.', 'Um contêiner por teste.', 'Ignorar testes instáveis.', 'Socket do Docker exposto a código não confiável.', 'Testar toda regra por HTTP.'],
    prereqMap: R`**Antes deste curso:** Java (C9.1), Spring (C9.2), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Kotlin no backend (C9.3) | MockK, runTest e testApplication seguem a mesma estratégia |
| Mobile (C10) | testes unitários e de instrumentação em Android |
| IA e carreira (C11) | avaliação e qualidade de código gerado |

Ordem interna: JUnit → Mockito → REST Assured → Testcontainers.`,
    officialRefs: [REF.junitGuide, REF.junitHome, REF.assertj, REF.mockito, REF.mockitoSite, REF.restAssured, REF.restAssuredSite, REF.testcontainers, REF.tcPostgres, REF.jacoco, REF.pitest, REF.surefire, REF.springTest],
    practice: ['Escreva testes parametrizados nas fronteiras de uma regra.', 'Meça a cobertura e crie três mutantes manuais.', 'Teste um serviço com Mockito e remova as verificações acopladas.', 'Reproduza um teste instável com @RepeatedTest.', 'Teste uma API com REST Assured, incluindo erros.', 'Teste um repositório com PostgreSQL real e uma violação de restrição.', 'Compare o custo de contêiner por teste e compartilhado.', 'Faça o projeto integrador: suíte de testes JVM.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
