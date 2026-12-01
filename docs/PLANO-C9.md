# PLANO-C9 — JVM: Java, Spring, Kotlin no backend e testes na JVM

Data: 2026-11-30. Fonte: `docs/PLANO-ACADEMIA-V2.md` (linha C9) e `seed/seed.json` (área `jvm`: disciplinas `java`, `spring`, `kotlin-be`; área `test`: disciplina `test-jvm`).

## Cursos (4 cursos, 21 aulas, uma por tópico do catálogo)
| Curso | Arquivo | Disciplina (área) | Aulas | Projeto |
|---|---|---|---|---|
| C9.1 Java | c91-java | java (jvm) | 9 | `servico-java-concorrente` |
| C9.2 Spring | c92-spring | spring (jvm) | 4 | `api-spring-completa` |
| C9.3 Kotlin no backend | c93-kotlin-backend | kotlin-be (jvm) | 4 | `servico-kotlin-ktor` |
| C9.4 Testes na JVM | c94-testes-jvm | test-jvm (test) | 4 | `suite-de-testes-jvm` |
Tópicos: Java (sintaxe, OO, collections, generics, streams, multithreading, java.util.concurrent, JVM e GC, tuning); Spring (Boot, Data/JPA/Hibernate, Security, arquitetura); Kotlin (para backend, coroutines, Ktor, arquitetura Java/Kotlin); Testes (JUnit 5, Mockito, RestAssured, Testcontainers).

## Ambiente e método
- **Não há JDK no host.** O código Java/Kotlin é compilado e executado em contêineres oficiais do Docker Hub (`eclipse-temurin:21-jdk` e `maven:3.9-eclipse-temurin-21`, baixados pela onda e removidos ao fim por nome exato); dependências (Spring Boot, Kotlin, JUnit etc.) vêm do Maven Central, com cache em um volume `lab-m2` criado pela onda e removido ao fim. Versões exatas serão registradas nos READMEs.
- Testcontainers exige o socket do Docker: se usado, o contêiner Maven recebe o socket apenas durante o teste, e só contêineres criados pelo Testcontainers (rótulos próprios) serão tocados; bancos como `postgres:17` (imagem preexistente) são usados, nunca os contêineres do usuário.
- Todo código Java/Kotlin citado nas aulas é compilado e, quando tiver saída, executado; medições (GC, concorrência, tuning) vêm de execuções reais (`-Xlog:gc`, JFR quando possível, `jcmd`), separando executado, analisado e não executado.
- Exercícios `code` rodam só em JavaScript (Worker): simuladores e algoritmos que modelam a lógica (ex.: coleções, streams, tamanhos de heap, filas de pool de threads, ordem de execução de coroutines).
- Restrições: não alterar Onda 1, `seed/c1`–`c8`, `SEED_REV`, `seed/build.mjs`; nada publicado nem gravado no banco real; sem prune do Docker; dados sintéticos; referências abertas pelo `refs-check` antes de citar.
- Ids únicos (validate acusa colisões): prefixos `jv-`, `spr-`, `kt-`, `tj-`.

## Validação e progresso
`node seed/c9/validate.mjs`, `refs-check.mjs`, `browser-check.mjs`; progresso em `docs/PROGRESSO-C2-C11.md`.
