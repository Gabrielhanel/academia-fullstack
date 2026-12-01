// Curso C9.2 da C9: Spring (disciplina: spring).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c92-a.mjs';
import { exsets, assessment, project } from './c92-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Spring Boot', 'Spring Data, JPA e Hibernate', 'Spring Security', 'Arquitetura de aplicações Spring'];
export const COVER = { 'Spring Boot': ['spr-01'], 'Spring Data, JPA e Hibernate': ['spr-02'], 'Spring Security': ['spr-03'], 'Arquitetura de aplicações Spring': ['spr-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'BOM', def: 'Lista de materiais de dependências que fixa versões compatíveis.' },
  { term: 'Fat jar', def: 'Arquivo JAR executável que contém a aplicação e suas dependências.' },
  { term: 'Hikari', def: 'Pool de conexões JDBC padrão do Spring Boot.' },
  { term: 'Dirty checking', def: 'Detecção automática de alterações em entidades gerenciadas no flush.' },
  { term: 'Actuator', def: 'Módulo do Spring Boot que expõe endpoints de saúde, métricas e informações operacionais.' },
  { term: 'IDOR/BOLA', def: 'Falha em que um usuário acessa recursos de outro por falta de verificação de posse.' },
  { term: 'Open-in-view', def: 'Padrão que mantém a sessão JPA aberta durante toda a requisição web.' },
  { term: 'Testcontainers', def: 'Biblioteca que sobe contêineres reais (bancos, brokers) para testes de integração.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'spring', disciplineId: 'spring', areaId: 'jvm', requires: [],
  title: 'Spring: Boot, Data/JPA/Hibernate, Security e arquitetura de aplicações, executados com Spring Boot 4 e PostgreSQL 17',
  description: 'Construir serviços Spring com tudo executado (Spring Boot 4.2.0, JDK 21 Temurin e PostgreSQL 17.12 em contêineres; máquina de 8 núcleos sob carga): 423 beans e 189 autoconfigurações aplicadas; N+1 (1.201 consultas e 4,3 s contra 1 consulta e 353 ms com EntityGraph, 25 consultas com batch fetch de 50); a chamada interna a @Transactional que perde a alteração; @Version e OptimisticLockException; HTTP Basic com 401/403/200; BCrypt (custo 10 = 592 ms, dobrando a cada ponto); Tomcat de 200 threads a 182 req/s contra 414 req/s com threads virtuais (bloqueio de 1 s); readiness (503 durante a inicialização). Projeto: API Spring completa.',
  objectives: ['Entender IoC, DI, starters e autoconfiguração e configurar a aplicação por perfis', 'Mapear entidades JPA, detectar e corrigir o N+1 e usar transações e @Version corretamente', 'Configurar a cadeia do Spring Security, autorização por URL e método e senhas com BCrypt', 'Organizar a aplicação em módulos, camadas, DTOs e erros padronizados'],
  level: 'M', prereqs: ['Java (C9.1)', 'SQL e PostgreSQL (C3)', 'Docker básico (C6.1)'], hours: 7,
  syllabus: 'Spring Boot; Spring Data, JPA e Hibernate; Spring Security; arquitetura de aplicações Spring; projeto de API Spring completa.',
  versions: 'Spring Boot 4.2.0 (Spring Framework 7, Hibernate 7, Spring Security 7, Tomcat embutido), OpenJDK Temurin 21, PostgreSQL 17.12 (imagem preexistente postgres:17, contêiner lab-pg), Maven 3.9 em contêiner maven:3.9-eclipse-temurin-21 com cache no volume lab-m2, executados em 2026-11-30 (laboratório em seed/c9/labs/spring/). Contêiner de 1 GB, máquina de 8 núcleos sob carga variável, gerador de carga Node na mesma máquina. Não executados: WebFlux, Flyway/Liquibase, JWT/OAuth2, formulário e sessão, Spring Modulith, imagens nativas, Micrometer, testes (C9.4). Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Spring Boot', 'JPA e Hibernate', 'Transações', 'Spring Security', 'Arquitetura de aplicações'],
  modules: [
    { id: 'm1', title: 'Spring Boot e persistência', lessons: ['spr-01', 'spr-02'] },
    { id: 'm2', title: 'Segurança e arquitetura', lessons: ['spr-03', 'spr-04'] }
  ],
  materials: [REF.boot, REF.framework, REF.data, REF.security, REF.hibernate].map((r) => ({ ...r })),
  projectIds: ['api-spring-completa'],
  supplement: {
    glossary,
    cheatsheet: R`### Boot
IoC/DI por construtor · @SpringBootApplication · starters + BOM · autoconfiguração condicional (--debug) · @ConfigurationProperties validadas · perfis · Actuator (health liveness/readiness) · threads virtuais: spring.threads.virtual.enabled=true (ajuda E/S, não CPU)

### JPA
LAZY por padrão · acessores (campo de proxy = null) · N+1: EntityGraph/join fetch (1 consulta) ou default_batch_fetch_size · open-in-view=false · @Transactional por proxy (chamada interna perde) · rollback em unchecked · @Version → 409 · DTOs record

### Security
cadeia de filtros · negar por padrão (anyRequest().authenticated() por último) · 401 x 403 · @EnableMethodSecurity + @PreAuthorize · BCrypt custo calibrado (dobra a cada ponto) · CSRF só off sem cookies de sessão · Actuator protegido

### Arquitetura
web fino → serviço (transação) → domínio puro ← infraestrutura · package by feature · ProblemDetail · módulos com fronteiras (Modulith) · testes por fatias + Testcontainers

### Medidos (Boot 4.2.0)
423 beans · 189/312 autoconfig · N+1 1.201 consultas 4,3 s x EntityGraph 1/353 ms x batch 25/1,0 s · BCrypt 10 = 592 ms · 182 x 414 req/s`,
    mistakes: ['Injeção em campo e estado mutável em singletons.', 'N+1 não monitorado e open-in-view ligado.', 'Chamada interna a métodos @Transactional.', 'Entidades expostas na API.', 'Regras de segurança fora de ordem e Actuator exposto.', 'BCrypt com custo baixo.', 'Esperar que threads virtuais acelerem CPU.', 'ddl-auto=create em produção.'],
    prereqMap: R`**Antes deste curso:** Java (C9.1), SQL e PostgreSQL (C3), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Testes na JVM (C9.4) | @WebMvcTest, @DataJpaTest, Testcontainers e RestAssured sobre esta aplicação |
| Kotlin no backend (C9.3) | Spring com Kotlin e alternativas (Ktor) |
| Arquitetura e System Design (C8) | módulos, transações e escalabilidade aplicados |

Ordem interna: Boot → JPA → Security → arquitetura.`,
    officialRefs: [REF.boot, REF.framework, REF.bootVt, REF.tx, REF.data, REF.hibernate, REF.jpaSpec, REF.security, REF.owaspPassword, REF.actuator, REF.modulith, REF.springGuides, REF.mavenCentral],
    practice: ['Suba o app em contêiner e conte beans e autoconfigurações.', 'Meça o N+1 e compare EntityGraph e batch fetch.', 'Reproduza a chamada interna transacional e corrija.', 'Provoque um OptimisticLockException e responda 409.', 'Configure as regras e verifique 401/403/200.', 'Meça o BCrypt em vários custos.', 'Compare o Tomcat com e sem threads virtuais.', 'Faça o projeto integrador: API Spring completa.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
