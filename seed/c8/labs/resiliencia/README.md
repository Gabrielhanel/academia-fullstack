# Laboratório C8.3 — Escalabilidade e resiliência (arquitetura)

Executado em 2026-11-26 com Node 26.13.1 (`node:http`, `node:sqlite`, processos filhos), loopback numa máquina de 8 núcleos sob carga variável; sementes fixas; dados sintéticos.

## Circuit breaker contra um serviço que trava de verdade (`queda.mjs`)
O serviço (processo filho) passa a responder em 5 s; cliente com 60 requisições (1 a cada 100 ms, carga aberta):
| Variante | Latência p50 | Chamadas que chegaram ao serviço | Resultado |
|---|---|---|---|
| A) sem breaker, timeout 1 s | 1.001 ms | 60 | 60 timeouts; pico de 10 em voo |
| B) breaker (5 falhas → aberto 1 s), timeout 1 s | 0 ms (p95 1.002 ms) | **16** | 16 timeouts + 44 rejeitadas sem chamar |
| A2) sem breaker, timeout 200 ms | 201 ms | 60 | 60 timeouts; pico de 3 em voo |
| B2) breaker, timeout 200 ms | 0 ms (p95 201 ms) | **10** | 10 timeouts + 50 rejeitadas |
**Achado:** em carga aberta o breaker só abre quando as falhas *terminam* (no timeout), então as 10 primeiras requisições já estavam em voo (B); um timeout curto abre mais cedo (B2). **Recuperação:** com o serviço de volta, o breaker voltou a fechar após **1.009 ms** (tempo de abertura de 1.000 ms), por meio de uma sonda (semiaberto).

## Simulações (`simulacoes.mjs`)
- **Bulkhead** (A lenta 300 ms, B rápida 5 ms, 40 requisições a A e depois 20 a B): pool compartilhado de 10 → B p50 **1.157 ms**; bulkhead 5+5 → B p50 **10 ms** (p95 21 ms).
- **Tempestade de retentativas** (1.000 clientes, servidor atende 100 por janela de 100 ms): atraso fixo → pico de retentativas 900, 5.500 tentativas, 1,9 s; backoff exponencial sem jitter → pico 900, 5.500 tentativas e **27,2 s**; backoff com jitter total → pico **527**, **3.013** tentativas, 2,1 s.
- **Raio de impacto** (10 clientes, 1 barulhento): pool compartilhado → **10 de 10** degradados (37% atendido); 5 células de 2 clientes → **2 de 10** (a célula do barulhento atende 9,6%; as outras 4, 100%).
- **Fila M/M/1** (200.000 requisições, serviço 100 req/s): resposta média 19,9 ms a 50% de utilização, 33,3 (70%), 50,9 (80%), 98,7 (90%), **206,7 (95%)**, **965,7 ms (99%)**, coerente com 1/(μ−λ); p99 de 92 ms a 2.845 ms.

## Idempotência por HTTP (`idempotencia.mjs`)
500 pagamentos lógicos, ~30% com 2 ou 3 requisições idênticas simultâneas (728 requisições): **sem chave 728 cobranças (228 duplicadas)**; **com `Idempotency-Key` 500 cobranças (0 duplicadas)**, 228 respostas repetidas servidas do registro e 228 respostas `409` ("em andamento") que o cliente reenviou com `200`. Mesma chave com corpo diferente → `422`, sem alterar a cobrança.

## Não executado
Service mesh/Envoy, resilience4j/Polly, chaos engineering em infraestrutura real, shedding de carga adaptativo, multi-região, cache e CDN (C8.6), colas de mensagens (C8.4/C8.5), propagação de deadlines entre serviços, circuit breaker distribuído.

## Limitações
Falhas simuladas (modo `hang`) e filas teóricas; loopback; a simulação de retentativas usa janelas de 100 ms e um servidor ideal; os números de latência dependem da carga da máquina.

## Reprodução
```bash
node queda.mjs && node simulacoes.mjs && node idempotencia.mjs
```
