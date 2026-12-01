# Laboratório C10.6 — Dart

**Executado em 2026-11-30** em contêiner oficial `dart:stable` (**Dart SDK 3.14.1 stable, linux_x64**); cache de pacotes no volume `lab-pub` (removido ao fim da onda). Pacote `pkg/` (`lab_dart`) com `lints` 6 e `test` 1.x; máquina de 8 núcleos sob carga variável. Comando: `./run.sh <comando dart>` (ex.: `./run.sh dart run bin/async.dart`).

## Arquivos e saídas
| Programa | Saída | Conteúdo |
|---|---|---|
| `bin/tipos.dart` | `saida-tipos.txt` | `/` x `~/`, resto com negativos, `0.1 + 0.2`, 64 bits que dão a volta, `late`, `const`, promoção de tipo, runes x UTF-16 |
| `bin/funcoes.dart` | `saida-funcoes.txt` | parâmetros nomeados/opcionais, closures, objeto chamável, tear-off, estouro do fatorial |
| `bin/colecoes.dart` | `saida-colecoes.txt` | collection if/for/spread, `Set`, ordenação, `List.contains` x `Set.contains`, Iterable preguiçoso |
| `bin/oo.dart` | `saida-oo.txt` | construtores (nomeado, factory), mixin, extension, extension type, enum com membros, `interface class` |
| `bin/async.dart` | `saida-async.txt` | ordem do event loop, sequencial x `Future.wait`, erros, `timeout`, bloqueio do loop |
| `bin/streams.dart` | `saida-streams.txt` | operadores, stream comum x broadcast, buffer, pausa, erros |
| `bin/generics.dart` | `saida-generics.txt`, `saida-erro-generics-limite.txt` | limites, reificação, covariância insegura; erro real `Comparable<T>` com `int` |
| `bin/isolates.dart` | `saida-isolates.txt`, `saida-erro-isolate-contexto.txt` | `Isolate.run`, paralelismo, bloqueio do isolate principal, custo de mensagens; erro real do contexto capturado |
| `bin/records.dart` | `saida-records.txt`, `saida-erro-records-nomes.txt` | records, patterns, switch exaustivo, if-case; erro real de campo posicional |
| `erros/*.dart`, `test/`, `lib/` | `saida-ferramentas.txt` | `dart analyze` (erros de null safety e de exaustividade `sealed`), `dart test` (6 testes), `dart format` |
| — | `saida-compilacao.txt` | JIT x AOT, tamanho do executável, `dart compile js` |
| — | `saida-publicacao.txt` | `dart pub publish --dry-run` (**simulação: nada foi publicado**), `dart pub outdated` |

## Resultados principais (medidos neste ambiente)
- **Event loop:** ordem observada: síncrono → microtasks (`microtask 1`, `2`, `Future.value().then`) → eventos (`Timer.run`, `Future()`). 10 tarefas de 100 ms: sequencial 1.012 ms x `Future.wait` 111 ms. Laço síncrono de 400 ms atrasou o timer de 10 ms em 410 ms (loop livre: 13 ms).
- **Coleções:** 2.000 buscas em 20.000 itens: `List.contains` 47 ms x `Set.contains` 0,869 ms. `Iterable` preguiçoso: `take(3)` com 7 chamadas de `map` apesar de 20.000 elementos.
- **Isolates:** `fib(36)` 135 ms no principal; 1 tarefa em 1 isolate 127 ms, 2 → 136 ms, 4 → 156 ms, 8 → 268 ms (8 tarefas sequenciais custariam ≈ 1.080 ms). `fib(38)` no isolate principal bloqueou o timer por 324 ms; em `Isolate.run` o maior intervalo foi 10 ms. Mensagens: lista de 2.000.000 inteiros 16 ms; `Uint8List` de 50 MB 27 ms (cópia) x 28 ms (`TransferableTypedData`, incluindo a criação). O contador alterado em outro isolate não mudou no principal.
- **Compilação:** `fib(38)`: JIT 358 ms de cálculo (≈ 615 ms de parede) x AOT 241–245 ms; executável AOT de 6,56 MB; compilação AOT 1.222 ms; hello world: AOT 2–10 ms x `dart run` ≈ 270 ms; `dart compile js -O2`: hello 5.346 bytes, fib 34.551 bytes.
- **Ferramentas:** `dart test`: 6 testes passam; `dart analyze` acusa os erros dos arquivos propositais em `erros/`; `pub publish --dry-run` exige LICENSE (erro), README e CHANGELOG.

## Limitações
Uma execução por medição, máquina sob carga variável (valores de tempo têm ruído de dezenas de %); nada foi publicado no pub.dev; sem Flutter aqui (C10.7). `dart format` sinaliza arquivos de demonstração não formatados (mantidos como estão).
