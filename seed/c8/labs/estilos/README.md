# Laboratório C8.1 — Estilos arquiteturais

Executado em 2026-11-26 com Node 26.13.1 (sem dependências externas), loopback numa máquina de 8 núcleos sob carga variável. O mesmo sistema de pedidos (criar pedido com desconto de 10% para clientes "ouro" com pedidos de pelo menos R$ 100, pagar, notificar; dados sintéticos) foi implementado em **camadas**, **monólito modular** e **hexagonal/clean**.

## Resultados
- **Tamanho** (`dependencias.mjs`): camadas 3 arquivos/20 linhas; modular 8/34; hexagonal 6/71 (inclui domínio rico: objeto de valor, agregado e eventos).
- **Regras de dependência** (análise estática dos imports): 0 violações nos três códigos; nas amostras com erro deliberado: camadas 2 (pular camada e dependência para cima), modular 1 (acesso ao `interno` de outro módulo), hexagonal 1 (domínio dependendo de adaptador).
- **Paridade de comportamento** (`paridade.test.mjs`, 4 variantes): as três estruturas e o hexagonal com **dois adaptadores de repositório (memória e arquivo JSON)** passam os mesmos cenários, sem mudar domínio nem aplicação.
- **DDD** (`ddd.test.mjs`): objeto de valor `Dinheiro` (centavos inteiros, imutável), agregado `Pedido` com invariantes e eventos `PedidoCriado → PedidoPago`, camada anticorrupção traduzindo o modelo de um fornecedor legado (`"50,00"` → 5000 centavos). 7 testes passam.
- **Monólito x serviço HTTP** (`medir.mjs`, processo separado, loopback): busca de preço no mesmo processo ≈ **61 ns** (limite inferior, laço quente); via HTTP com conexão reutilizada p50 **124,8 µs**, p95 232 µs, p99 375 µs (≈ **2.000x**); com nova conexão por chamada p50 **263 µs**.
- **Consistência** (1.000 tentativas, passo "gravar" falhando em 10%, 102 falhas injetadas): transação local → 0 reservas órfãs; duas chamadas remotas sem compensação → **102**; saga com 1 tentativa de compensação (liberar falha em 10%) → **11**; saga com até 5 tentativas e liberação idempotente → **0**.

## Não executado
Ferramentas reais de fronteira (dependency-cruiser, ArchUnit, ESLint `no-restricted-imports`), bancos reais por módulo, mensageria entre módulos, microsserviços em rede real, orquestração, observabilidade distribuída e custos de equipe/organização (análise).

## Limitações
Sistema pequeno e sintético; medições em loopback não representam rede real; os tempos variam com a carga da máquina e as razões é que importam; a heurística de imports não vê `import()` dinâmico nem aliases.

## Reprodução
```bash
node dependencias.mjs && node --test paridade.test.mjs ddd.test.mjs && node medir.mjs
```
