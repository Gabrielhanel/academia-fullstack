# Laboratório C10.4 — Swift e iOS (complementar)

**Executado em 2026-11-30** no contêiner oficial `swift:6.0` (**Swift 6.0.3, Linux x86_64**), via `./run.sh "<comando>"`. **Não há macOS, Xcode, simulador nem dispositivo iOS: SwiftUI, UIKit e o ciclo de vida de apps iOS NÃO foram executados** (não existem em Linux); só a LINGUAGEM e a concorrência foram.

## Arquivos
- `pkg/Sources/Lab/main.swift` → `saida-swift-run.txt`: optionals, `compactMap`, `throws`, struct x class, enum com valores associados, `async/await`, `TaskGroup`, `actor`, cancelamento. `pkg/Tests/LabTests` → `saida-swift-test.txt` (Swift Testing: 2 testes passam).
- `erros/*.swift` → `saida-swift-test-erros.txt`: erros reais do compilador (Swift 6: estado mutável não Sendable; optional sem desempacotar).

## Resultados
Build de debug em 12,3 s (primeira vez, no contêiner). Optional nil → `ausente`; `compactMap` → [1, 2, 4]; struct copia (a.x=0, b.x=9) e class compartilha (c1.x=9); sequencial 10 × 100 ms: **1.006 ms**; TaskGroup: **101 ms**; actor: 1000 tarefas × 100 incrementos = **100.000** (sem corrida); tarefa cancelada → `CancellationError`. O modo de linguagem Swift 6 reprovou a captura de uma classe mutável em tarefas concorrentes ("let 'c' is not concurrency-safe because non-'Sendable' type").

## Limitações
Sem UIKit/SwiftUI/Combine/Core Data/Xcode; uma execução por medição; Swift em Linux difere da plataforma Apple em bibliotecas (Foundation reimplementada).
