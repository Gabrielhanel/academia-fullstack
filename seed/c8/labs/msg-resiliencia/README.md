# Laboratório C8.5 — Resiliência em mensageria

Executado em 2026-11-26 contra os brokers reais do laboratório C8.4 (`lab-rabbit` RabbitMQ 4.4.1 e `lab-kafka` Kafka/Confluent 7.7.7 em KRaft, um nó, loopback), Node 26.13.1, `amqplib` 2.4.2 e `kafkajs` 2.2.4 (fora do repositório; `BRK_DIR`). Mensagens sintéticas; dependência simulada por servidor HTTP local (503). Valores absolutos variam; razões e comportamentos são a lição.

```bash
export BRK_DIR=<pasta com node_modules>
node rabbit-retry.mjs && node kafka-dlt.mjs && node kafka-breaker.mjs && node consistencia.mjs   # saídas em saida-*.txt
```
(`kafka-breaker.mjs` importa `../resiliencia/breaker.mjs`.)

## Resultados
- **RabbitMQ (300 mensagens, 3 venenosas):** requeue imediato: 35.193 entregas em 3 s (594 necessárias; ≈ 11.530 por venenosa); filas de espera TTL 100·2ⁿ ms + DLX + DLQ: 297/297 em 458 ms (p50 160, p99 458), 609 entregas, 3 na DLQ.
- **Kafka, venenosa (1.000 mensagens):** repetir no lugar: 500 de 999 e partição bloqueada; 3 tentativas + DLT: 999 em 43 ms. **Ordem por chave (200 chaves × 3 eventos, 40 falham):** bloquear 4.030 ms / 0 fora de ordem; tópico de retentativa 161 ms / 40; chave estacionada 198 ms / 0.
- **Breaker + pausa (3.000 mensagens, dependência fora por 3 s):** A) 3 tentativas + DLT: 3.140 chamadas (209 na queda), 2.931 aplicadas, 69 no DLT; B) breaker + seek + pausa: 3.006 chamadas (6 na queda), 3.000 aplicadas, 0 no DLT, 6 pausas. Achado: com o `maxWaitTimeInMs` padrão (5 s) a retomada atrasou ≈ 3 s; corrigido com 100 ms.
- **Consistência (500 entidades × 5 versões, eventos duplicados, 3 partições, 3 consumidores):** sem chave e sem guarda 153 de 500 erradas (1.136 regressões); sem chave + guarda 0; chave com envios concorrentes 4 (16 regressões); chave + guarda 0; chave + envio ordenado por entidade 0. Uma 1ª rodada com versões espaçadas deu 0 erros em tudo.

## Não executado
Plugin de atraso, quorum queues/delivery limit, sagas sobre brokers reais, estado persistente de chaves estacionadas, retomada gradual, falhas de rede, vários consumidores por partição, RabbitMQ com pausa.

## Histórico
Uma execução agendada concorrente produziu uma versão alternativa deste curso (ids `mre-`); a versão final é a `mres-` (aulas, exercícios e laboratório deste diretório). Arquivo descartado em `seed/c8/_descartados/`.
