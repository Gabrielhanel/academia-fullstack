# Academia Full Stack v2

Plataforma de ensino com base de conhecimento própria (SPA de arquivo único, JavaScript puro, rotas por hash). A IA é complementar: catálogo, aulas, exercícios, avaliações, laboratório, progresso, revisão, pesquisa e radar funcionam sem ela.

## Estrutura
| Caminho | Conteúdo |
|---|---|
| `src/engine.js` | Regras puras: correção determinística (mc, tf, bug, match, fill, trace, code, open), validação de conteúdo, SM-2, radar (deduplicação, CVSS, notificações), busca local, fonte do sandbox de testes |
| `src/app.html` | Página: Store, KB (conteúdo + CMS e versões), LMS, Assess, Lab, Research, Radar, AI, UI |
| `seed/pilot.mjs`, `seed/courses/` | Curso piloto "JavaScript Assíncrono" e a Onda 1 (lógica, Git, HTML/CSS/a11y, JavaScript, TypeScript); `_lib.mjs` traz o `makeCourse` usado por todos os cursos |
| `seed/build.mjs` | Catálogo (17 áreas, 86 disciplinas), trilhas, projetos, páginas, radar verificado e referências → `seed/seed.json` |
| `seed/docs.mjs` | Converte o seed em documentos do banco → `seed/docs.json` (publicado como `seed-docs.json`) |
| `seed/c1` … `seed/c11` | Ondas de produção de cursos (76 cursos): aulas, exercícios, prova, projeto, suplemento, validadores (`validate`, `refs-check`, `browser-check`) e laboratórios executados (`labs/`) |
| `seed/audit-c2-c11.mjs`, `seed/audit-links.mjs`, `seed/readme-cursos.mjs` | Auditoria geral (somente leitura), reabertura de todas as URLs citadas e gerador da seção de cursos deste README |
| `preview/` | Pacote de visualização local dos cursos das ondas C2–C11, com progresso salvo em arquivo (veja `preview/README.md`) |
| `test/engine.test.cjs`, `test/e2e.test.cjs` | Testes do Engine e do conteúdo; ponta a ponta com jsdom, banco em memória e IA indisponível |
| `docs/` | Plano geral, planos e relatórios por onda, `PROGRESSO-C2-C11.md` e `RELATORIO-FINAL-C2-C11.md` |
| `CLAUDE.md` | Regras do projeto (uso de modelos, conteúdo, `SEED_REV`, persistência) |

## Requisitos
`Node.js` (o laboratório usou a versão 26). Para validar exemplos de alguns cursos podem ser usados Docker e outras ferramentas, descritos no README de cada laboratório em `seed/cN/labs/`.

## Instalação
```
npm install
npm run seed
npm run build
cp seed/docs.json dist/seed-docs.json
npm test
node preview/refresh.mjs
node preview/serve.mjs 8081

# Bloco único:
npm install && npm run seed && npm run build && cp seed/docs.json dist/seed-docs.json && npm test && node preview/refresh.mjs && node preview/serve.mjs 8081
```
Para atualizar (dia a dia):
```
node preview/refresh.mjs
node preview/serve.mjs 8081

# Bloco único:
node preview/refresh.mjs && node preview/serve.mjs 8081
```

## Validação do conteúdo
```
node seed/c11/validate.mjs          # valida todos os cursos (C1–C11); aceita o nome de um curso
node seed/c11/refs-check.mjs        # abre as URLs citadas (por onda: seed/cN/refs-check.mjs)
node seed/audit-c2-c11.mjs          # auditoria: ids únicos, pré-requisitos, provas e cobertura do catálogo
node seed/audit-links.mjs           # reabre todas as URLs citadas nas ondas (≈ 1,5 mil)
node seed/readme-cursos.mjs         # regenera a seção "Cursos" deste README
```
O `browser-check.mjs` de cada onda executa os desafios `code` em um Web Worker do Chrome (requer `puppeteer-core`; ver `seed/cN/labs/README.md` quando existir).

## Cursos
<!-- CURSOS:INICIO (gerado por `node seed/readme-cursos.mjs`; não edite à mão) -->
**82 cursos, 512 aulas, ≈ 669 h de aula** (6 instalados no seed + 76 produzidos nas ondas C1–C11).

| Estado | Quantidade |
|---|---|
| Instalado no seed | 6 |
| Produzido e validado (fora do preview) | 7 |
| Produzido, validado e no preview local | 69 |

> **Instalado no seed**: entra em `seed/seed.json` e na plataforma publicada (`npm run seed`). **No preview local**: conteúdo de `seed/c2`–`c11`, aprovado pelos validadores, disponível com `node preview/refresh.mjs` e `node preview/serve.mjs 8081` (a C10 já consta no pacote; a C11 entra ao rodar `refresh`). **Fora do preview**: a C1 está validada em `seed/c1`, mas o gerador do preview começa na C2. Nada de `seed/cN` está integrado ao `seed/build.mjs` (exige aprovação do dono e subida de `SEED_REV`). Detalhes: `docs/RELATORIO-FINAL-C2-C11.md`.

### Arquitetura e engenharia
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Clean Code e SOLID: nomes, funções, princípios de design, refatoração, smells e dívida técnica | C5 | 5 | 6.2 | Intermediário | Produzido, validado e no preview local |
| Design Patterns: criacionais, estruturais, comportamentais, injeção de dependência e anti-patterns em JavaScript | C5 | 5 | 6.4 | Intermediário | Produzido, validado e no preview local |
| Documentação arquitetural: UML essencial, diagramas C4, ADRs e comunicação de decisões | C5 | 4 | 5.1 | Intermediário | Produzido, validado e no preview local |
| Estilos arquiteturais: camadas, monólito modular, clean, hexagonal, DDD e monólito versus microsserviços | C8 | 7 | 9.9 | Avançado | Produzido, validado e no preview local |
| Event-Driven, CQRS e Event Sourcing: eventos de domínio, outbox, consumidores idempotentes, projeções e log como fonte da verdade | C8 | 4 | 5.8 | Avançado | Produzido, validado e no preview local |
| Escalabilidade e resiliência: circuit breaker, retentativas com jitter, bulkhead, idempotência, células e a curva de capacidade | C8 | 4 | 6.1 | Avançado | Produzido, validado e no preview local |

### Backend
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Node.js e Express 5: event loop, módulos, middlewares, erros, streams e produção | C4 | 7 | 9.3 | Intermediário | Produzido, validado e no preview local |
| NestJS 12: módulos, injeção de dependências, pipeline de requisição, testes, filas e arquitetura modular | C4 | 9 | 12 | Intermediário | Produzido, validado e no preview local |
| APIs REST, GraphQL e WebSockets: design, contratos, paginação, idempotência e gateways | C4 | 8 | 11.3 | Intermediário | Produzido, validado e no preview local |
| Autenticação e autorização: sessões, JWT, senhas, OAuth2/OIDC, RBAC/ABAC, MFA e SSO | C4 | 6 | 8.4 | Avançado | Produzido, validado e no preview local |
| Filas e processamento assíncrono: BullMQ, retry com backoff, DLQ, idempotência e outbox | C4 | 4 | 5.6 | Avançado | Produzido, validado e no preview local |
| Logs e observabilidade: logs estruturados, métricas, traces, Prometheus e SLOs | C4 | 4 | 5.8 | Avançado | Produzido, validado e no preview local |
| Microsserviços: decomposição, comunicação, sagas e service mesh | C4 | 4 | 5.8 | Avançado | Produzido, validado e no preview local |
| Python para desenvolvedores: tipos, módulos, automação, FastAPI, type hints e asyncio | C4 | 6 | 8.8 | Intermediário | Produzido, validado e no preview local |

### Banco de dados
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| SQL essencial: modelo relacional, consultas, JOINs, agregações, subqueries e CTEs | C3 | 9 | 10.2 | Iniciante | Produzido, validado e no preview local |
| SQL avançado e analítico: window functions, views, procedures e análise de dados | C3 | 6 | 7.5 | Avançado | Produzido, validado e no preview local |
| PostgreSQL e MySQL: instalação, tipos, índices, planos, otimização, replicação e backup | C3 | 9 | 11.4 | Intermediário | Produzido, validado e no preview local |
| Modelagem de dados: entidades, normalização, relacionamentos, desnormalização e escala | C3 | 6 | 7.7 | Intermediário | Produzido, validado e no preview local |
| Transações e concorrência: ACID, isolamento, travas, deadlocks, MVCC e padrões de aplicação | C3 | 7 | 9.3 | Avançado | Produzido, validado e no preview local |
| ORMs com Node.js: Prisma, TypeORM, N+1 e quando usar SQL puro | C3 | 6 | 7.8 | Intermediário | Produzido, validado e no preview local |
| NoSQL na prática: MongoDB, Redis, modelagem de documentos e consistência | C3 | 9 | 12 | Intermediário | Produzido, validado e no preview local |
| Estratégias de cache: cache-aside, write-through, invalidação e cache distribuído | C3 | 6 | 8.2 | Intermediário | Produzido, validado e no preview local |

### Carreira e preparação profissional
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Entrevistas e System Design: método de resolução, preparação, desenho de sistemas e vagas internacionais | C11 | 4 | 5.9 | Intermediário | Produzido, validado e no preview local |
| Carreira e comunicação: portfólio verificável, escrita técnica e inglês para o trabalho | C11 | 3 | 4.4 | Iniciante | Produzido, validado e no preview local |

### Engenharia de software
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Ferramentas do desenvolvedor e expressões regulares | C1 | 8 | 9.4 | Iniciante | Produzido e validado (fora do preview) |
| Fluxo profissional e agilidade: PRs, revisão, documentação, Scrum, Kanban e estimativas | C1 | 7 | 6.8 | Iniciante | Produzido e validado (fora do preview) |
| Requisitos e modelagem de domínio: do levantamento ao DDD | C1 | 7 | 7.2 | Iniciante | Produzido e validado (fora do preview) |
| Qualidade e manutenção de software: atributos, revisão de código, métricas, dívida técnica e SRE para desenvolvedores | C5 | 5 | 6.5 | Avançado | Produzido, validado e no preview local |

### Flutter e Dart
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Dart: da sintaxe e null safety a isolates, patterns e publicação de pacotes, executados no Dart 3.14 | C10 | 10 | 13.2 | Intermediário | Produzido, validado e no preview local |
| Flutter: widgets, estado, rede, banco, arquitetura, testes, desempenho e entrega, executados com Flutter 3.44 e builds Android | C10 | 21 | 28.8 | Avançado | Produzido, validado e no preview local |
| Arquitetura de apps Flutter: features, camadas, repositórios, injeção e monorepos com Melos, com verificações executadas | C10 | 6 | 7.8 | Avançado | Produzido, validado e no preview local |

### Frontend
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| JavaScript Assíncrono: do event loop aos padrões de produção | Onda 1 | 7 | 7.7 | Intermediário | Instalado no seed |
| HTML, CSS e acessibilidade | Onda 1 | 7 | 8.3 | Iniciante | Instalado no seed |
| JavaScript: fundamentos, DOM e módulos | Onda 1 | 7 | 8.8 | Iniciante | Instalado no seed |
| TypeScript: fundamentos e recursos avançados | Onda 1 | 7 | 9.3 | Intermediário | Instalado no seed |
| APIs do navegador e Web Platform: DOM, armazenamento, Workers, PWA e tempo real | C1 | 7 | 7.3 | Avançado | Produzido e validado (fora do preview) |
| React essencial: componentes, estado, efeitos, Context e formulários | C2 | 11 | 11.2 | Iniciante | Produzido, validado e no preview local |
| Tailwind CSS e Design Systems: utilitários, tokens, componentes, Storybook e governança | C2 | 9 | 9.5 | Intermediário | Produzido, validado e no preview local |
| React avançado: renderização, identidade, composição, Suspense e concorrência | C2 | 6 | 6.8 | Avançado | Produzido, validado e no preview local |
| Gerenciamento de estado no frontend: Context, Redux Toolkit, Zustand e TanStack Query | C2 | 9 | 10.5 | Intermediário | Produzido, validado e no preview local |
| Next.js: aplicações full stack com React (App Router, Server Components, cache e produção) | C2 | 11 | 12.7 | Avançado | Produzido, validado e no preview local |
| Testes de frontend: Vitest, Testing Library, MSW, testes visuais e estratégia | C2 | 8 | 9.1 | Avançado | Produzido, validado e no preview local |
| Performance frontend: Core Web Vitals, carregamento, execução, imagens, memoização e monitoramento | C2 | 8 | 9.3 | Avançado | Produzido, validado e no preview local |
| Arquitetura frontend: aplicações grandes, monorepos e microfrontends | C2 | 7 | 8.2 | Especialista | Produzido, validado e no preview local |

### Fundamentos de computação
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Lógica de programação, algoritmos, estruturas de dados e Big O | Onda 1 | 9 | 11.3 | Iniciante | Instalado no seed |
| Redes de computadores e HTTP | C1 | 7 | 8.4 | Iniciante | Produzido e validado (fora do preview) |
| Paradigmas de programação: objetos, funções e concorrência | C1 | 6 | 6 | Intermediário | Produzido e validado (fora do preview) |
| Estruturas internas das linguagens: compiladores, interpretadores, JIT e garbage collection | C5 | 3 | 4.2 | Avançado | Produzido, validado e no preview local |

### IA aplicada
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Fundamentos de IA e ML: aprendizado de máquina, como os LLMs funcionam e como avaliar modelos | C11 | 3 | 4.2 | Iniciante | Produzido, validado e no preview local |
| Engenharia de prompts: de instruções claras a prompts versionados, avaliados e seguros em produção | C11 | 3 | 4 | Intermediário | Produzido, validado e no preview local |
| IA em aplicações: APIs, streaming, tool calling, embeddings, RAG, agentes, MCP e operação responsável | C11 | 9 | 13.3 | Avançado | Produzido, validado e no preview local |
| IA na engenharia de software: assistentes de código com critério e automação segura de processos | C11 | 2 | 3 | Intermediário | Produzido, validado e no preview local |

### Infraestrutura e DevOps
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Git e GitHub na prática | Onda 1 | 7 | 8.3 | Iniciante | Instalado no seed |
| Linux, terminal e sistemas operacionais | C1 | 9 | 10.4 | Iniciante | Produzido e validado (fora do preview) |
| Docker, Compose e Kubernetes: contêineres, orquestração e Helm em produção | C6 | 6 | 8.3 | Intermediário | Produzido, validado e no preview local |
| CI/CD e GitHub Actions: pipelines de entrega, deploy seguro, blue-green e canary | C6 | 4 | 5.3 | Intermediário | Produzido, validado e no preview local |
| Nginx: proxy reverso, TLS e HTTPS, balanceamento de carga e rate limit | C6 | 3 | 4.3 | Intermediário | Produzido, validado e no preview local |
| Cloud: conceitos, AWS, Azure, Google Cloud, serverless, custos e multi-cloud | C6 | 6 | 8.3 | Intermediário | Produzido, validado e no preview local |
| Infraestrutura como código: Terraform, módulos, state, drift e boas práticas | C6 | 2 | 3 | Intermediário | Produzido, validado e no preview local |
| Monitoramento: logs e métricas, Prometheus, Grafana, alertas e on-call | C6 | 4 | 5.7 | Intermediário | Produzido, validado e no preview local |

### Java e Kotlin
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Java 21: linguagem moderna, coleções, generics, streams, concorrência, JVM e tuning, com tudo executado no JDK | C9 | 9 | 13.7 | Iniciante | Produzido, validado e no preview local |
| Spring: Boot, Data/JPA/Hibernate, Security e arquitetura de aplicações, executados com Spring Boot 4 e PostgreSQL 17 | C9 | 4 | 6.3 | Intermediário | Produzido, validado e no preview local |
| Kotlin no backend: linguagem, coroutines, Ktor e arquitetura Java/Kotlin, executados com Kotlin 2.4 e JDK 21 | C9 | 4 | 6.2 | Intermediário | Produzido, validado e no preview local |

### Mensageria
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Message brokers: RabbitMQ, Kafka e Redis na prática — filas, logs, garantias de entrega e escolha | C8 | 6 | 9.5 | Avançado | Produzido, validado e no preview local |
| Resiliência em mensageria: retentativas, dead-letter queues, circuit breaker no consumidor e consistência eventual | C8 | 4 | 6 | Avançado | Produzido, validado e no preview local |

### Mobile
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Fundamentos mobile: ciclo de vida, abordagens, guidelines, permissões, offline-first e arquitetura em escala | C10 | 6 | 7.8 | Iniciante | Produzido, validado e no preview local |
| React Native e Expo: componentes, navegação, estado, rede, armazenamento, segurança, nova arquitetura, performance e entrega (Expo SDK 58) | C10 | 12 | 15.6 | Avançado | Produzido, validado e no preview local |
| Kotlin e Android: Compose, ViewModel, corrotinas, Room, arquitetura e performance, com testes na JVM (AGP 9, Kotlin 2.3) | C10 | 11 | 14.8 | Avançado | Produzido, validado e no preview local |
| Swift e iOS (complementar): linguagem e concorrência executadas no Swift 6.0.3; SwiftUI e ciclo de vida pela documentação oficial | C10 | 4 | 5.3 | Intermediário | Produzido, validado e no preview local |
| Escolha de tecnologia mobile: Flutter, React Native, Kotlin nativo e KMP, com as evidências dos laboratórios e suas ressalvas | C10 | 3 | 4.3 | Avançado | Produzido, validado e no preview local |

### Performance e escalabilidade
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Escalabilidade: gargalos, cache, pool de conexões, rate limiting, balanceamento, escala de dados e alta disponibilidade | C8 | 7 | 10.7 | Avançado | Produzido, validado e no preview local |
| Profiling, memória e capacidade: perfil de CPU, vazamentos e GC, testes de carga em laço aberto e planejamento | C8 | 3 | 4.8 | Avançado | Produzido, validado e no preview local |

### Segurança
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| OWASP: Top 10:2025 e API Security Top 10:2023 com laboratório de ataque e defesa | C7 | 2 | 2.9 | Intermediário | Produzido, validado e no preview local |
| Vulnerabilidades web: SQL Injection, XSS, CSRF, CORS e SSRF com laboratório de ataque e defesa | C7 | 5 | 7.4 | Intermediário | Produzido, validado e no preview local |
| Criptografia, hashing e segredos: senhas, cifras autenticadas, assinaturas, certificados e gestão de segredos | C7 | 3 | 4.6 | Intermediário | Produzido, validado e no preview local |
| Secure coding, segurança de APIs, aplicações mobile e LGPD para desenvolvedores | C7 | 4 | 6.2 | Intermediário | Produzido, validado e no preview local |

### System Design
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Fundamentos de System Design: estimativas, latência e disponibilidade, replicação, consistência, filas, cache e decisões | C8 | 6 | 9.6 | Avançado | Produzido, validado e no preview local |
| Estudos de caso de System Design: encurtador, rate limiter, notificações, feed, chat e pagamentos, com um experimento real em cada caso | C8 | 6 | 9.8 | Especialista | Produzido, validado e no preview local |

### Testes e qualidade
| Curso | Onda | Aulas | Horas | Nível | Estado |
|---|---|---|---|---|---|
| Fundamentos de testes: pirâmide, unitários, integração, E2E, mocking, TDD, BDD e estratégia de qualidade | C5 | 6 | 7.9 | Iniciante | Produzido, validado e no preview local |
| Ferramentas de teste para JavaScript: Jest, Vitest, Supertest, Cypress, Playwright e testes em CI | C5 | 6 | 7.5 | Iniciante | Produzido, validado e no preview local |
| Contrato, carga e análise estática: Pact, k6, estresse, cobertura, mutação e portões de qualidade | C5 | 4 | 5.5 | Avançado | Produzido, validado e no preview local |
| Testes na JVM: JUnit 5, Mockito, REST Assured e Testcontainers, executados com JDK 21 e PostgreSQL 17 | C9 | 4 | 5.7 | Intermediário | Produzido, validado e no preview local |

<!-- CURSOS:FIM -->

## Banco (coleções)
`kb_meta/catalog`, `kb_meta/radarcfg`, `kb_courses`, `kb_lessons`, `kb_exsets`, `kb_assess`, `kb_projects`, `kb_pages`, `kb_refs`, `kb_radar` (leitura para todos, escrita só do dono); `kb_drafts`, `kb_versions`, `kb_reviews` (só administrador); `data/users/<id>/state` e `data/users/<id>/C_<chat>` (privados por aluno).

## Regras que importam
- Ao publicar conteúdo novo, suba `SEED_REV` em `src/app.html`, `seed/docs.mjs` e `seedRev` do catálogo em `seed/build.mjs` (hoje `SEED_REV=3`); todo upgrade precisa de teste e2e com banco pré-existente.
- Persistência só conta se relida do banco real.
- Código de exemplo é executado ou compilado antes de publicar; referências só depois de abertas. O que não foi executado é declarado como "não executado".

## Configuração externa (produção)
Veja a página "Arquitetura" dentro da plataforma: provedores de pesquisa, coleta automática do radar, execução isolada para outras linguagens e variáveis de ambiente. A assinatura do Claude não inclui a API; a API é cobrada à parte no Claude Console.
