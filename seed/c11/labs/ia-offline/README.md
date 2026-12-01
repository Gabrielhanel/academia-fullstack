# Laboratório C11 — IA aplicada, 100% offline

**Data:** 2026-11-30 · **Ambiente:** Node 26 (host Linux), `npm install` (@modelcontextprotocol/sdk 1.32.2, zod 4.6.7, @anthropic-ai/sdk 7.66.0, openai 1.15.0). **Nenhuma chave, nenhuma chamada a LLM, nenhuma rede além do `npm install`.**

| Arquivo | O que executa | Saída |
|---|---|---|
| `ml.mjs` | dados sintéticos (semente fixa), k-NN e regressão logística, treino x teste, matriz de confusão, desbalanceamento | `saida-ml.txt` |
| `rag.mjs` | TF-IDF+cosseno e BM25 em 8 documentos/8 perguntas, chunking, busca exata linear | `saida-rag.txt` |
| `sse-tools.mjs` | servidor SSE local e parser incremental; laço de tool calling com modelo simulado | `saida-sse-tools.txt` |
| `mcp.mjs` | servidor e cliente MCP reais (SDK oficial) em transporte de memória: tool, resource, prompt, entrada inválida | `saida-mcp.txt` |
| `prompts-eval.mjs` | avaliação de duas versões de prompt contra um modelo simulado | `saida-prompts.txt` |
| `sdk-fake.mjs` | SDKs oficiais com `fetch` substituído: mostra a requisição e lê uma resposta simulada | `saida-sdk.txt` |

Rodar: `npm install && node ml.mjs` (idem para os demais).

## Resultados medidos (e o que cada um NÃO prova)
- **ML:** k-NN k=1 treino 1,000 / teste 0,742 (decora o ruído); k=25 teste 0,850; regressão logística teste 0,850, precisão=revocação=F1=0,850 (60 positivos de 120). Classe rara (2%): "sempre 0" tem acurácia 0,98 e revocação 0. Dados sintéticos, 400 amostras, semente fixa.
- **RAG:** TF-IDF e BM25 acertam 7/8 no 1º lugar (MRR 0,900); a pergunta "autenticação em dois fatores" falha (posição 5) porque o documento diz "verificação em duas etapas": **falha lexical, que embeddings semânticos tratam e o lab NÃO executou** (sem modelo de embeddings). Chunking de 20 palavras com sobreposição 5 gera 12 trechos e 229 palavras para 174 originais. Busca exata em vetores de 128 dimensões: 1.000 → 4,8 ms; 10.000 → 3,7 ms (ruído de JIT); 100.000 → 47,0 ms.
- **SSE:** 6 eventos (start, 4 delta, stop), 1º delta em ≈ 50 ms, total ≈ 141 ms (servidor local com atrasos de 20 ms).
- **Tool loop:** entrada inválida e ferramenta inexistente viram resultados de erro devolvidos ao "modelo", sem derrubar o laço.
- **MCP:** `tools/list`, `tools/call`, `resources/read`, `prompts/get` funcionam; entrada inválida retorna `isError: true` (erro -32602).
- **Prompts:** com modelo simulado, a versão de formato fechado tem 5/5 saídas válidas contra 0/5 da vaga. **O modelo é uma função escrita por nós: serve para mostrar o método de avaliação, não o comportamento de um LLM real.**
- **SDKs:** o SDK da Anthropic 7.66.0 enviou `POST /v1/messages` com o cabeçalho `anthropic-version`; o da OpenAI 1.15.0 enviou `POST /v1/chat/completions`; o corpo mostra system/messages/max_tokens. Respostas fabricadas.

## Não executado
Chamadas reais a Anthropic, OpenAI ou outro provedor; embeddings reais; bancos vetoriais; modelos locais; fine-tuning; avaliação de qualidade de modelos reais; custos e latências reais.
