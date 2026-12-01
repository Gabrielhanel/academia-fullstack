# Laboratório C10.5 — Kotlin Multiplatform (lógica compartilhada)

**Executado em 2026-11-30** (mesmo contêiner e Gradle 9.1.0 do laboratório Android; `./run.sh "gradle --no-daemon :shared:allTests -i"`). Módulo `shared` com **Kotlin Multiplatform 2.3.20**, alvos **JVM** e **JavaScript (Node)**, kotlinx-coroutines 1.10.2 (+ test). O mesmo código `commonMain` (value class `Dinheiro`, `Item`, `Resultado` selado, `total`, `percentualDesconto`, `Flow`) e os mesmos testes `commonTest` rodaram nos dois alvos: total R$ 37.00, desconto 15%, "pedido sem itens" e 1.000 itens com 1.000 ms virtuais em ambos. Build e testes: 1 min 23 s (inclui download de Node/dependências).

## Não executado
**Alvos iOS** (`iosArm64`, `iosSimulatorArm64`) exigem macOS e Xcode: a compilação Kotlin/Native para iOS, o framework e a UI SwiftUI/Compose Multiplatform NÃO foram executados. Também não: Compose Multiplatform (desktop/iOS/web), `expect/actual` em Android com AGP, publicação de bibliotecas KMP.
