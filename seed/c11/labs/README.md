# Laboratórios da C11 (evidência de execução)

| Pasta | O que contém | Como executar | Requisitos |
|---|---|---|---|
| `ia-offline/` | ML do zero, RAG lexical, SSE, laço de tool calling, servidor/cliente MCP reais, avaliação de prompts e SDKs com `fetch` simulado | `npm install` e `node ml.mjs` (idem `rag.mjs`, `sse-tools.mjs`, `mcp.mjs`, `prompts-eval.mjs`, `sdk-fake.mjs`) | Node.js 26; sem chave, sem LLM |
| `ia-engenharia/` | Testes contra uma sugestão "plausível", varredura de segredos e workflow validado | `node segredos.mjs`; `IMPL=./duracao-correta.mjs node --test duracao.test.mjs`; actionlint por Docker (`rhysd/actionlint`) | Node.js 26, Docker |
| `entrevistas/` | Timings de algoritmos e aritmética de capacidade | `node algoritmos.mjs`, `node capacidade.mjs` | Node.js 26 |
| `carreira/` | Verificadores de README, commits, legibilidade e falsos amigos | `node lint.mjs` | Node.js 26 |

Cada pasta tem README com resultados medidos e o que **não** foi executado.

## Verificação dos desafios em navegador real
`node seed/c11/browser-check.mjs` executa todos os desafios `code` da C11 em Web Workers do Chrome. Requer `puppeteer-core` (`PUPPETEER_PATH` aponta para o módulo), Google Chrome (`CHROME_PATH`) e uma página qualquer servida em `PAGE_URL` (um servidor HTTP mínimo na porta 8765 basta).
