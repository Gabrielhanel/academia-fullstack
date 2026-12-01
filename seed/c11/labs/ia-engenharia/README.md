# Laboratório C11.4 — IA na engenharia de software (sem LLM, sem rede)

**Data:** 2026-11-30 · **Ambiente:** Node 26.13.1 (host), `rhysd/actionlint:latest` (Docker). **Nenhum assistente real foi usado:** a "sugestão do assistente" é um arquivo escrito à mão para o laboratório, representando um código plausível porém incompleto.

| Arquivo | O que faz | Resultado medido |
|---|---|---|
| `duracao.test.mjs` | 7 testes escritos ANTES de aceitar qualquer implementação de `duracao("1h30m")` | — |
| `duracao-correta.mjs` | implementação que valida formato e repetições | 7/7 passam (`saida-verificacao.txt`) |
| `duracao-sugestao-plausivel.mjs` | sugestão "plausível": soma o que reconhece e ignora o resto | 4/7 passam; falham: entrada vazia, unidade desconhecida, unidade repetida |
| `segredos.mjs` | varredura de segredos (padrões sintéticos) antes do envio a um assistente | 5 de 6 amostras bloqueadas (chave genérica, Bearer, senha em URL, AWS, chave privada); `ok.js` liberado |
| `.github/workflows/revisao-ia.yml` | exemplo de workflow de revisão assistida: permissões mínimas, `pull_request` (não `pull_request_target`), sem PR de fork, timeout, diff limitado, comentário (nunca aprovação) | `actionlint`: saída vazia, código 0 |

## O que isso NÃO prova
- A sugestão foi escrita para ser plausível e falha; **não mede a qualidade de nenhum assistente real**. Mostra que a verificação por testes pega o que a leitura rápida aceitaria.
- O actionlint valida a sintaxe e padrões do workflow; **o workflow não foi executado no GitHub** e o `revisar.mjs` citado não existe (é exemplo).
- A varredura de segredos usa padrões simples: pode ter falsos positivos e negativos; ferramentas dedicadas (como gitleaks) fazem mais, e não foram executadas.

Rodar: `IMPL=./duracao-correta.mjs node --test duracao.test.mjs` (troque `IMPL`), `node segredos.mjs`, `docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:latest .github/workflows/revisao-ia.yml`.
