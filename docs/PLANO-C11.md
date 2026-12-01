# PLANO-C11 — IA aplicada e carreira

Data: 2026-11-30. Fonte: `docs/PLANO-ACADEMIA-V2.md` (linha C11) e `seed/seed.json` (área `ai`: `ai-fund`, `prompt`, `ai-apps`, `ai-eng`; área `career`: `interview`, `growth`).

## Cursos (6 cursos, 24 aulas, uma por tópico do catálogo)
| Curso | Arquivo | Disciplina (área) | Aulas | Projeto |
|---|---|---|---|---|
| C11.1 Fundamentos de IA e ML | c111-fundamentos-ia | ai-fund (ai) | 3 | `avaliacao-de-classificador` |
| C11.2 Engenharia de prompts | c112-prompts | prompt (ai) | 3 | `biblioteca-de-prompts` |
| C11.3 IA em aplicações | c113-ia-aplicacoes | ai-apps (ai) | 9 | `assistente-com-rag-e-ferramentas` |
| C11.4 IA na engenharia de software | c114-ia-engenharia | ai-eng (ai) | 2 | `fluxo-de-trabalho-com-ia` |
| C11.5 Entrevistas e System Design | c115-entrevistas | interview (career) | 4 | `plano-de-preparacao` |
| C11.6 Carreira e comunicação | c116-carreira | growth (career) | 3 | `portfolio-profissional` |
Ids de aula: `af-`, `pr-`, `ap-`, `ae-`, `iv-`, `gr-`. Ordem: C11.1, C11.2, C11.3, C11.4, C11.5, C11.6.

## Ambiente e método
- **Sem chave de API, sem chamadas reais a LLMs e sem custo.** Nada do que se aprende depende de um modelo remoto para ser verificado: o curso ensina o contrato (requisição/resposta, streaming SSE, tool calling, MCP) e o executa contra **servidores e modelos simulados**, determinísticos.
- **Executado no laboratório (Node do host, sem rede):** tokenização simplificada e contagem de custo; métricas de avaliação (precisão, revocação, F1, matriz de confusão); embeddings aproximados por hashing/TF-IDF, similaridade de cosseno, busca vetorial exata e aproximada (comparação), chunking e RAG com BM25/TF-IDF; laço de tool calling com modelo simulado; servidor e cliente MCP reais (SDK oficial, transporte em memória/stdio) se o pacote puder ser instalado; parser SSE; avaliação de prompts com conjunto de casos.
- **Não executado:** qualquer chamada a Anthropic/OpenAI/Google, modelos locais pesados, GPUs, fine-tuning, bancos vetoriais gerenciados, entrevistas reais. Afirmações sobre modelos (janelas, preços, limites) são **datadas e conferidas só pela documentação oficial aberta pelo `refs-check`**; números de preço/limite não são copiados (mudam): a aula ensina a ler e calcular.
- Exercícios `code` em JavaScript (Worker): simuladores e algoritmos (tokens/custo, métricas, cosseno, chunking, BM25, roteamento de tool calls, validação de saída JSON, rubricas).
- Restrições: não alterar Onda 1, `seed/c1`–`c10`, `SEED_REV`, `seed/build.mjs`; nada publicado nem gravado no banco real; dados sintéticos; sem contas ou chaves.
- Carreira: sem dados de mercado inventados; o curso orienta por método e checklists, com fontes oficiais abertas.

## Validação e progresso
`node seed/c11/validate.mjs [curso]`, `refs-check.mjs`, `browser-check.mjs`; progresso em `docs/PROGRESSO-C2-C11.md`.
