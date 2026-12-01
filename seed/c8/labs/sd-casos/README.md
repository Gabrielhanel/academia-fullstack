# Laboratório C8.9 — Estudos de caso de System Design

Executado em 2026-11-30, Node 26.13.1 (node:http, node:sqlite, WebSocket cliente nativo), `ws` 8.23.1 e `pg` 8.23.1 instalados fora do repositório (`BRK_DIR`), Redis 8.12.0 (`lab-redis`) e PostgreSQL 17.12 (`lab-pg`) reais em Docker, loopback, máquina de 8 núcleos com carga variável (gerador na mesma máquina). Dados sintéticos. Cada caso tem um experimento REAL (não uma simulação) cujos números aparecem na aula correspondente. Valores absolutos variam; comportamentos e razões são a lição.

## Reprodução
```bash
export BRK_DIR=<pasta com node_modules de pg e ws>   # docker start lab-redis lab-pg (ver ../brokers e ../escalabilidade)
node encurtador.mjs; DEM=120 node ratelimiter.mjs; node notificacoes.mjs; node feed.mjs; node chat.mjs; node pagamentos.mjs
```

## Resultados

### Encurtador (`encurtador.mjs`)
Base62 de um contador: 1, 61, 62, 3.844 → `1`, `z`, `10`, `100`; 62⁶ = 5,68×10¹⁰ e 62⁷ = 3,52×10¹² códigos; 6 bilhões de URLs cabem em 6 caracteres. **Códigos aleatórios (colisões medidas x esperadas n²/2N):** 5 caracteres, 100.000 códigos: 3 x 5,46; 6 caracteres, 1.000.000: 15 x 8,80; 7 caracteres, 5.000.000: 7 x 3,55 (variação de Poisson). Serviço HTTP real (node:http + node:sqlite em memória): 100.000 URLs criadas a ≈ 2.400/s; 30.000 redirecionamentos 302 corretos (distribuição Zipf) a ≈ 2.324 req/s sem cache e ≈ 2.535 req/s com LRU de 1.000 entradas (50% de acertos): **o cache quase não ajudou porque a consulta ao SQLite (≈ 4 µs) já é muito mais barata que o custo HTTP** (o gargalo do teste é o gerador/HTTP); código inexistente → 404.

### Rate limiter distribuído (`ratelimiter.mjs`, Redis real)
Limite global de 100 req/s (balde de 20), demanda de 120 req/s por 5 s com 70/10/10/10% entre 4 instâncias: **token bucket em Lua no Redis: 519 admitidas (ideal ≈ 520), decisão p50 1,53 ms / p99 2,06 ms; limite local de 25 req/s por instância: 328 admitidas (≈ 63% do ideal; a instância com 70% do tráfego limita em 129 enquanto as outras sobram) com decisão p50 0,08 ms; sem limite: 600.** Com demanda de 400 req/s (4x o limite) as duas versões admitiram ≈ 515 (todas as instâncias saturadas): a imprecisão do limite local só aparece com tráfego desigual e abaixo da saturação de cada instância.

### Notificações (`notificacoes.mjs`, Redis real)
12.000 notificações de campanha (15% duplicadas) em rajada + 1.000 críticas ao longo de ≈ 3 s, 16 workers, provedor simulado de 2 ms com 5% de falhas transitórias e até 3 tentativas: **A) fila FIFO + deduplicação: críticas p50 2.148 ms, p99 4.331 ms; B) filas por prioridade: críticas p50 5 ms, p99 18 ms (≈ 430x menor no p50); C) FIFO sem deduplicação: 1.827 duplicatas entregues** (A e B: 0, com 1.827 descartadas por `SET NX`); retentativas 682 a 802, falhas finais 2 a 3.

### Feed (`feed.mjs`, Redis real, conjuntos ordenados)
5.000 usuários, cada um segue 100 comuns + 5 celebridades de 4.999 seguidores. **Fan-out na escrita:** postar comum (≈ 108 seguidores) 4,4 ms; **postar celebridade (9.998 comandos) 107,1 ms**; ler a linha do tempo 0,79 ms; memória +1,9 MB. **Fan-out na leitura:** postar 1,54 ms; ler (105 listas em pipeline + mescla) 2,50 ms; memória +0,1 MB. **Híbrido** (comuns na escrita, celebridades mescladas na leitura): postar comum 3,3 ms; **postar celebridade 1,29 ms**; ler 1,12 ms; memória +2,0 MB.

### Chat (`chat.mjs`, WebSocket real com `ws`, Redis Pub/Sub)
1.000 conexões em 10 salas de 100, um remetente por sala, 30 mensagens por sala. **1 servidor:** a 10.000 entregas/s: 100% entregues, 0 fora de ordem, latência p50 39 ms / p99 79 ms; a 50.000 entregas/s: p50 664 ms / p99 1.430 ms (saturação do servidor e do gerador de carga, que compartilham a máquina). **2 servidores + Redis Pub/Sub:** a 10.000 entregas/s: 100% entregues, 0 fora de ordem, p50 34 ms / p99 83 ms; a 50.000/s: p50 267 ms / p99 655 ms. RSS de um servidor vazio ≈ 62 MB; com 1.000 conexões ≈ 91 MB (≈ 29 KB por conexão); com 500 por servidor ≈ 80 + 79 MB. Falha corrigida: a primeira versão entregava só 50% porque o canal do Pub/Sub chegava como texto e a sala era um número (a chave do `Map` não casava).

### Pagamentos (`pagamentos.mjs`, PostgreSQL 17 real)
**Corrida de saques** (conta de 1.000, 200 saques simultâneos de 10): ler-comparar-gravar aprovou **200** (esperado 100) e deixou o saldo em **740** (atualizações perdidas); `UPDATE ... WHERE saldo >= 10` aprovou 100 com saldo 0; `SELECT ... FOR UPDATE` em transação aprovou 100 com saldo 0. **Transferências cruzadas** (400, bloqueio de linhas): ordem de/para arbitrária → **394 deadlocks e 6 sucessos em 89,4 s** (o detector espera `deadlock_timeout`, 1 s por padrão); bloqueando sempre em ordem crescente de id → 400 sucessos em 3,9 s; soma dos saldos preservada (200.000) nos dois. **Idempotência e razão:** 300 requisições com 100 chaves → 100 aplicadas e 200 repetidas; saldos 99.300 / 700; soma dos lançamentos 0; 0 contas divergentes na reconciliação.

## Não executado
Múltiplas regiões, CDN, sharding e réplicas reais, provedores reais de notificação e de pagamento (a integração externa foi simulada ou omitida), sagas entre serviços, WebSocket com TLS e proxies, reconexão e presença, armazenamento de histórico do chat, antifraude, conformidade (PCI DSS) e testes de carga de longa duração.

## Limitações
Um nó de cada serviço, loopback, gerador na mesma máquina; o gerador do chat é um único processo Node com 1.000 conexões e limita a vazão medida; o provedor de notificações é simulado; números de feed e de pagamentos dependem do contêiner e da carga da máquina.
