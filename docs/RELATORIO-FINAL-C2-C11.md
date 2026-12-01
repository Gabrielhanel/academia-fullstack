# Relatório final — produção de cursos C1–C11

Data da auditoria: 2026-11-30. Preparado pelo Sonnet 5.5 (auditoria mecânica, conforme `CLAUDE.md`). **Nada foi publicado, integrado ao `seed/build.mjs` nem gravado no banco real.** `SEED_REV` continua 3; `src/`, `seed/build.mjs` e a Onda 1 não foram alterados.

## 1. Resultado por onda
Totais conferidos por `node seed/audit-c2-c11.mjs` (carrega as 11 ondas e a Onda 1).

| Onda | Cursos | Aulas | Exercícios | Desafios `code` | Provas | Projetos | Horas de aula |
|---|---|---|---|---|---|---|---|
| C1 Base e ofício | 7 | 51 | 292 | 57 | 7 | 7 | 55,5 h |
| C2 Frontend moderno | 8 | 69 | 396 | 79 | 8 | 8 | 77,2 h |
| C3 Dados | 8 | 58 | 351 | 61 | 8 | 8 | 74,0 h |
| C4 Backend | 8 | 48 | 288 | 67 | 8 | 8 | 66,9 h |
| C5 Engenharia e qualidade | 8 | 38 | 229 | 77 | 8 | 8 | 49,3 h |
| C6 Infra e entrega | 6 | 25 | 150 | 51 | 6 | 6 | 34,8 h |
| C7 Segurança | 4 | 14 | 84 | 32 | 4 | 4 | 21,1 h |
| C8 Arquitetura e sistemas distribuídos | 9 | 47 | 292 | 89 | 9 | 9 | 72,1 h |
| C9 JVM | 4 | 21 | 125 | 41 | 4 | 4 | 31,8 h |
| C10 Mobile | 8 | 73 | 345 | 99 | 8 | 8 | 97,6 h |
| C11 IA aplicada e carreira | 6 | 24 | 138 | 66 | 6 | 6 | 34,8 h |
| **Total C1–C11** | **76** | **468** | **2.690** | **719** | **76** | **76** | **614,9 h** |
| Onda 1 + piloto (instalados no seed) | 6 | 44 | — | — | 6 | — | — |
| **Plataforma (soma)** | **82** | **512** | | | | | **≈ 669 h** |

Cada curso tem objetivos, módulos, aulas com teoria, exemplos, código comentado, erros comuns e cartões de revisão, exercícios com gabarito comentado, prova de 12 itens (aprovação 70%, sem itens `code`), projeto integrador, glossário (≥ 15 termos), cheatsheet, mapa de pré-requisitos e referências oficiais.

## 2. Disciplinas do catálogo
O catálogo tem 17 áreas e 86 disciplinas. **79 têm curso com o próprio id.** As outras 7 são atendidas por cursos agrupados (decisão da C1/Onda 1: onde o ementário tem poucos tópicos, agrupa-se):

| Disciplina | Atendida por |
|---|---|
| css, a11y | `html-css-a11y` (Onda 1) |
| ds, bigo | `logica-algoritmos` (Onda 1), C5 (estruturas internas) e C11.5 (complexidade medida) |
| os | C1.1 Linux, terminal e sistemas operacionais |
| regex | C1.3 Ferramentas do desenvolvedor |
| agile | C1.6 Fluxo profissional e agilidade e C1.7 Requisitos |
**Limite da verificação:** o auditor confere por id de disciplina e pela justificativa registrada; os títulos dos tópicos dos cursos foram refinados em relação ao catálogo, então a correspondência tópico a tópico é conferida pelos validadores de cada onda (`TOPICS`/`COVER`: todo tópico declarado tem aula), não por comparação de texto com o catálogo.

## 3. Verificações executadas nesta auditoria (2026-11-30)
| Verificação | Resultado |
|---|---|
| `node seed/cN/validate.mjs` para N = 1 a 10 (e o da C11, que carrega todas as ondas) | todos com código 0 |
| Unicidade de ids de curso, aula, exercício e projeto entre Onda 1 e C1–C11; `requires`; prova com 12 itens, `passPct` 70, sem `code`; `courseId`; disciplina existente | sem problemas |
| `npm test` (Engine e e2e com jsdom) | 132 passam, 0 falhas |
| `browser-check` de cada onda (Web Worker no Chrome 157): solução passa e código inicial não passa | 719 de 719 desafios OK (C1 57, C2 79, C3 61, C4 67, C5 77, C6 51, C7 32, C8 89, C9 41, C10 99, C11 66) |
| `node seed/audit-links.mjs`: reabertura de todas as URLs citadas | 1.497 URLs únicas; 1.489 abertas com HTTP 200 na hora; 8 com problema (ver abaixo) |

**As 8 URLs que não responderam 200 ao verificador automático:**
- 6 eram instabilidades momentâneas (HTTP 502/503 do gcc.gnu.org e de csrc.nist.gov): **reabertas 20 s depois, todas com 200**.
- 2 recusam clientes automatizados e foram **abertas antes em navegador**, como registrado nos `refs-cache.json` das ondas: o artigo do Medium (EightShapes, 403, aberta no navegador embutido em 2026-11-18) e o blog da Uber (406 ao curl, aberta no navegador em 2026-11-26).

## 4. Arquivos principais
- Conteúdo: `seed/c1` … `seed/c11` (por curso: `cNN-a/b/c.mjs` aulas, `cNN-ex.mjs` exercícios, prova e projeto, `cNN-<curso>.mjs` metadados, módulos e suplemento).
- Validadores por onda: `seed/cN/validate.mjs`, `refs-check.mjs` (+ `refs-cache.json`), `browser-check.mjs`, `index.mjs`.
- Auditoria e README: `seed/audit-c2-c11.mjs`, `seed/audit-links.mjs`, `seed/readme-cursos.mjs`.
- Laboratórios executados (evidência): `seed/cN/labs/` (C1: bdd, flow, paradigmas, web-lab; C2: 8 pastas de frontend; C3: 8 de dados; C4: 8 de backend; C5: 8; C6: 6; C7: 4; C8: 9; C9: 4 (Java, Spring, Kotlin, testes na JVM); C10: 8 (Flutter, Dart, React Native, Android, KMP, Swift e outros); C11: 4 offline).
- Planos e progresso: `docs/PLANO-C3.md` … `PLANO-C11.md`, `docs/PROGRESSO-C2-C11.md`, `docs/RELATORIO-*`.
- Pacote de visualização local: `preview/` (C2–C11, ver `preview/README.md`).

## 5. Ferramentas e ambientes realmente executados
Cada onda registra no próprio `labs/` e no `PROGRESSO-C2-C11.md` o que rodou, com versões e resultados. Em resumo: Node 26 (host) e `node:test`; contêineres Docker para PostgreSQL, MySQL, MongoDB, Redis, RabbitMQ, Kafka, Nginx e outros serviços das ondas C3, C6 e C8; JVM (Maven e Gradle) em contêiner para a C9 e a C10; Dart e Flutter (`flutter test`, builds de APK, AAB e web), Android (Gradle, Robolectric), Swift em Linux e React Native/Expo na C10; SDK de MCP, SDKs de Anthropic/OpenAI com `fetch` simulado, servidor SSE e actionlint na C11; Chrome com `puppeteer-core` para os 719 desafios. Imagens e volumes criados pelas ondas C10 e C11 foram removidos por nome exato, sem `prune`.

## 6. Limitações (o que não foi executado ou medido)
- **Nenhuma onda foi integrada ao `seed/build.mjs`**, publicada ou gravada no banco real; só a Onda 1 e o piloto (6 cursos) estão no `seed.json`.
- **Sem dispositivos, contas ou serviços reais:** nada de emuladores, aparelhos, lojas, Firebase, nuvem real (AWS/Azure/GCP), Kubernetes em produção, provedores de LLM ou entrevistas reais. Esses trechos são rotulados "não executado" nas aulas.
- **Medições** (tempos, tamanhos de APK, latências, benchmarks) vêm de uma máquina e declaram a limitação; comparações entre tecnologias trazem ressalvas explícitas (apps não equivalentes, sem dispositivo).
- **Modelos simulados na C11:** nenhum resultado descreve o comportamento de um LLM real; preços e limites de provedores não foram copiados.
- **Dados de mercado (salários, vagas) não foram afirmados** em nenhum curso de carreira; regras de visto, impostos e LGPD remetem a fontes oficiais e a profissionais.
- **Exercícios `code` só em JavaScript** (Worker); outras linguagens são ensinadas com exemplos executados nos laboratórios, mas corrigidas por itens não-`code`.
- A auditoria compara URLs e estrutura, **não a correção técnica de cada afirmação**; isso exige revisão crítica de conteúdo (ver pendências).

## 7. Pendências e riscos
1. **Integração ao produto:** decidir como e quando incorporar C1–C11 ao `seed/build.mjs` e à plataforma publicada. Exige aprovação do dono, subida de `SEED_REV` (hoje 3) em `src/app.html`, `seed/docs.mjs` e `seedRev` do catálogo, e teste e2e com banco pré-existente (regra do `CLAUDE.md`). **Tema para o Opus** (integridade de dados e migração).
2. **C1 fora do preview local:** `preview/build-preview.mjs` começa na C2; a C1 (7 cursos) está validada em `seed/c1`, mas não aparece no pacote local. Decidir se o gerador passa a incluí-la.
3. **Preview da C11:** o pacote atual (`packRev` 22) contém C2–C10; a C11 aparece ao rodar `node preview/refresh.mjs` (não rodado nesta auditoria para não alterar os dados locais em `preview/`).
4. **Revisão crítica de conteúdo por amostragem (Opus):** erros técnicos sutis, afirmações sem lastro, exemplos de segurança (C7, workflows, MCP, IA). A auditoria mecânica não substitui isso.
5. **Manutenção das referências:** URLs mudam; reexecute `node seed/audit-links.mjs` periodicamente. Versões de ferramentas (Flutter, Expo, AGP, Kotlin, SDKs de IA) envelhecem: cada curso declara as versões usadas.
6. **`docs/PROGRESSO-C2-C11.md`:** a seção "Ponto exato de parada" no topo é antiga (de ondas anteriores); o estado atual está nas seções finais e neste relatório.

## 8. Decisões registradas
- Cursos agrupados quando o ementário tem 2–5 tópicos; curso próprio acima de 8 tópicos (C1).
- Uma aula por tópico do catálogo; teoria ≥ 3.500 caracteres; projeto integrador e prova de 12 itens em todo curso.
- Correção determinística; prova sem itens `code`; exercícios `code` só em JavaScript (Worker).
- Exemplos executados ou compilados antes de entrar na aula; o que não pôde ser executado fica declarado.
- IA complementar: nenhum curso depende de chamada a LLM para estudar, exercitar ou ser avaliado; os laboratórios de IA são offline, com modelos simulados.
- Comparações e números sempre com método, ressalvas e data; sem estatísticas de mercado.
- Ondas isoladas em `seed/cN`, sem tocar a Onda 1, `src/`, `build.mjs` ou `SEED_REV`; visualização local em `preview/` separada da produção.
- Limpeza de imagens e volumes por nome exato, sem `prune`.

## 9. Atualização de 2026-12-01
Os itens 7.1 e 7.2 foram tratados depois desta auditoria: C1–C11 entraram no seed (`SEED_REV=4`, versão 11 publicada) e a C1 entrou no gerador do preview. As afirmações acima sobre `SEED_REV=3` e cursos não integrados valem só para 2026-11-30. Ver a seção final de `PROGRESSO-C2-C11.md`.
