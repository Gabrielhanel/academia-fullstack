# PLANO-C8 — Arquitetura e sistemas distribuídos

Data: 2026-11-26. Fonte da verdade: `docs/PLANO-ACADEMIA-V2.md` (linha C8) e `seed/seed.json` (áreas `arch`, `msg`, `perf`, `sysdesign`; disciplinas `styles`, `eda`, `resil`, `brokers`, `msg-res`, `scale`, `profiling`, `sd-fund`, `sd-cases`; `clean`, `patterns` e `adr` já foram cobertas na C5). Produção isolada em `seed/c8/`; Onda 1, `seed/c1`–`c7`, `SEED_REV` (3), `seedPlan`, migração e `seed/build.mjs` não são alterados; nada é integrado, publicado ou gravado no banco real.

## Cursos (9 cursos, 47 aulas, uma por tópico do catálogo)
| Curso | Arquivo | Disciplina | Aulas | Projeto |
|---|---|---|---|---|
| C8.1 Estilos arquiteturais | c81-estilos | styles | 7 | `monolito-modular` |
| C8.2 Event-Driven, CQRS e Event Sourcing | c82-eda | eda | 4 | `pedidos-por-eventos` |
| C8.3 Escalabilidade e resiliência (arquitetura) | c83-resiliencia | resil | 4 | `servico-resiliente` |
| C8.4 Message brokers | c84-brokers | brokers | 6 | `pipeline-de-mensagens` |
| C8.5 Resiliência em mensageria | c85-msg-resiliencia | msg-res | 4 | `consumidor-resiliente` |
| C8.6 Escalabilidade | c86-escalabilidade | scale | 7 | `plano-de-escala` |
| C8.7 Profiling e memória | c87-profiling | profiling | 3 | `diagnostico-de-performance` |
| C8.8 Fundamentos de System Design | c88-sd-fundamentos | sd-fund | 6 | `design-com-numeros` |
| C8.9 Estudos de caso de System Design | c89-sd-casos | sd-cases | 6 | `design-de-ponta-a-ponta` |

## Restrições e método
- **Laboratórios locais** (`seed/c8/labs/<curso>/`): código Node 26.13.1 executado, brokers reais em Docker (RabbitMQ, Kafka em KRaft, Redis 8 já presente, PostgreSQL 17 já presente) com recursos `lab-*` próprios e remoção ao fim; **não** usar nem alterar os contêineres e imagens preexistentes do usuário (alarik, kafka, airflow etc.).
- **Tudo é uma máquina só:** medições de latência, vazão e consistência são de um host com rede de loopback e sob carga variável; "distribuído" aqui é multi-processo/multi-contêiner. Partições de rede, falhas de nó e geo-replicação são **simuladas** ou analisadas, nunca afirmadas como medidas em produção. Valores absolutos variam; razões e comportamentos são a lição.
- Exercícios `code` rodam só em JavaScript (Worker): simuladores e algoritmos (hash consistente, circuit breaker, backoff, token bucket distribuído, quórum, LRU, estimativas).
- Referências (livros, artigos clássicos, docs oficiais) só entram depois de abertas pelo `refs-check`; afirmações numéricas de terceiros são citadas com fonte aberta ou omitidas.
- Medir antes de afirmar: cada aula separa executado, analisado e não executado, e registra resultados inesperados.

## Validação e progresso
`node seed/c8/validate.mjs`, `refs-check.mjs`, `browser-check.mjs` (molde da C7); progresso em `docs/PROGRESSO-C2-C11.md`; ao fim da C8, remover só as imagens baixadas pela onda.
