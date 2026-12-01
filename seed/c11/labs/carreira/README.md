# Laboratório C11.6 — Carreira e comunicação (verificadores simples)

**Data:** 2026-11-30 · **Ambiente:** Node 26.13.1. **Todos os textos são amostras sintéticas.** Nenhum currículo, perfil ou candidatura real foi lido ou criado.

`lint.mjs` executa quatro verificações e imprime o resultado (`saida-lint.txt`):
| Verificação | Amostra | Resultado medido |
|---|---|---|
| Seções de um README de projeto (demo, como rodar, decisões, testes, limitações) | README completo x README de uma linha | completo: nenhuma seção ausente; fraco: as 5 ausentes |
| Mensagens de commit (Conventional Commits, até 72 caracteres no assunto) | 7 mensagens | 4/7 válidas; inválidas: "ajustes", "Update README.md" e um assunto com 80 caracteres |
| Legibilidade: palavras por frase | texto confuso x claro (mesma informação) | confuso: média 28 e maior 52 palavras; claro: média 5,3 e maior 7 |
| Falsos amigos PT→EN em um texto de exemplo | frase em inglês | detectou actually, eventually, library, parents, realize |

## O que isso NÃO prova
São heurísticas: um README com todas as seções pode ser ruim, um commit válido pode ser inútil e uma frase curta pode ser vaga. As verificações **apoiam a revisão, não substituem o leitor**. Palavras por frase é uma medida grosseira de legibilidade (não é um índice validado para o português). Não foram medidos portfólios reais, taxas de resposta de recrutadores nem proficiência em inglês.

Rodar: `node lint.mjs`.
