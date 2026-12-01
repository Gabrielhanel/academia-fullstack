# Laboratório C8.6 — Escalabilidade

Executado entre 2026-11-26 e 2026-11-30 em uma máquina de 8 núcleos com carga variável (o gerador de carga roda na mesma máquina que os servidores), loopback, Node 26.13.1; Redis 8.12.0 (`lab-redis`) e PostgreSQL 17.12 (`lab-pg`, imagem `postgres:17` preexistente, contêiner criado pelo laboratório) em Docker; cliente `pg` 8.23.1 instalado fora do repositório (`BRK_DIR`). Dados sintéticos. Valores absolutos variam; razões e comportamentos são a lição. (A máquina foi reiniciada entre as medições; os contêineres `lab-*` foram religados e os clientes reinstalados.)

## Reprodução
```bash
docker run -d --name lab-redis -p 127.0.0.1:26379:6379 redis:8
docker run -d --name lab-pg -p 127.0.0.1:25432:5432 -e POSTGRES_PASSWORD=lab -e POSTGRES_USER=lab -e POSTGRES_DB=lab --memory 1g postgres:17
export BRK_DIR=/tmp/brk   # npm i pg@8.23.1 amqplib kafkajs nessa pasta
node gargalo.mjs; node cache.mjs; node pool.mjs; node ratelimit.mjs; node lb.mjs; node ha.mjs
docker rm -f -v lab-pg lab-redis   # limpeza
```

## Resultados

### Gargalos e escala (`gargalo.mjs`)
- **Um processo, requisição de E/S (20 ms de espera):** 49 req/s com 1 cliente, 192 com 4, 784 com 16, 3.121 com 64 e 12.131 com 256; latência constante (≈ 20,5 ms). **Requisição de CPU (5 ms):** satura em ≈ 197 req/s (= 1/5 ms) a partir de 4 clientes; a latência cresce com a concorrência (p50 5,2 → 15,4 → 76 → 321 → 873 ms; Little: C/λ).
- **Cluster (CPU 5 ms, 64 clientes):** 1 processo 194 req/s; 2 → 385 (1,99x); 4 → 764 (3,94x); 8 → 1.395 (7,20x, eficiência 90%); p99 de 2.098 ms para 91,8 ms.
- **Correção de método:** a primeira versão contava as respostas que chegavam depois do fim da janela e mostrou até 323 req/s para um servidor de capacidade 200; corrigido para contar só as concluídas dentro da janela.

### Cache (`cache.mjs`)
20.000 leituras, 1.000 chaves, distribuição Zipf (as 10 mais populares recebem 38,8%), banco de 20 ms: **sem cache 2.484 req/s e p50 20,3 ms; cache-aside no Redis 37.491 req/s, p50 0,14 ms, 1.136 chamadas ao banco (94,3% evitadas; as 136 além das 1.000 chaves vêm de faltas simultâneas na partida a frio)**. **Hit ratio de um LRU por capacidade:** 1% das chaves → 20,9%; 5% → 45,5%; 10% → 57,0%; 30% → 76,1%; 100% → 95,1% (os 4,9% restantes são as faltas obrigatórias das primeiras leituras). **Debandada** (chave quente expira, 200 requisições simultâneas): ingênuo 200 chamadas ao banco; coalescência no processo 1; trava distribuída `SET NX PX` em 4 conexões 1. **Dados velhos** (1.000 atualizações, leitura imediata): só TTL 999 leituras velhas; invalidar na escrita 0; atualizar o cache na escrita 0. **HTTP:** 50 KB na primeira requisição; revalidação com `If-None-Match` → 304 com 0 byte de corpo.

### Pool de conexões (`pool.mjs`, PostgreSQL 17.12, max_connections = 100)
- **Conexão por consulta x pool (select 1, sequencial):** 139 consultas/s (p50 6,96 ms) contra 6.596 consultas/s (p50 0,132 ms): ≈ 47x.
- **Consulta de espera (pg_sleep 10 ms), 100 clientes:** pool 1 → 96 consultas/s; 5 → 480; 10 → 960; 20 → 1.925; 50 → 4.787; 100 → 9.198 (vazão ≈ tamanho ÷ 10 ms; latência = fila de espera, em acordo com Little).
- **Consulta de CPU (soma de 150.000 números, ≈ 25 ms), 64 clientes:** pool 1 → 38 consultas/s; 2 → 62; 4 → 78; 8 → 83; 16 → 86; 32 → 85; 64 → 81 (platô a partir de ≈ 8 a 16, perto dos 8 núcleos; p99 piora de 941 ms em 16 para 1.640 ms em 64).
- **Esgotamento:** sem pool, 130 tentativas → 100 aceitas e 30 recusadas (`sorry, too many clients already`); com as 100 abertas, uma conexão extra também é recusada.
- **Achado de calibração:** a primeira consulta de CPU (1,5 milhão de números) levava ≈ 250 ms e tornou o experimento lento demais; reduzida para 150.000.

### Rate limiting (`ratelimit.mjs`, relógio injetado e Redis real)
Limite de 100/s, 100 requisições entre 0,900 e 0,999 s e outras 100 entre 1,000 e 1,099 s: **janela fixa admitiu 200 de 200 (o dobro do limite em 200 ms)**; janela deslizante (log) 100; token bucket de balde 100 admitiu 119; balde de 20 admitiu 39. **No Redis, 600 requisições simultâneas por 12 conexões com limite 100: ler-comparar-gravar admitiu 600; `INCR` atômico 100; script Lua 100.**

### Balanceamento (`lb.mjs`, simulação de eventos discretos com semente fixa)
Servidores de 5, 10 e 20 ms (200, 100 e 50 req/s; total 350). **A 200 req/s (57%):** rodízio simples e aleatório mandam 33% a cada um (67 req/s ao servidor de 50 req/s: a fila cresce sem limite; média de ≈ 16 s e p99 de ≈ 96 s na janela simulada); rodízio ponderado 4:2:1: média 15,4 ms, p99 83 ms; menos conexões: 11,2 ms, p99 70 ms; duas escolhas: 17,2 ms, p99 109 ms. **A 280 req/s (80%):** ponderado 29,4 ms (p99 163), menos conexões 19,9 ms (p99 125), duas escolhas 30,3 ms (p99 185). **Hash consistente (100.000 chaves, 10 → 11 nós):** módulo move 90,8% das chaves (ideal 9,1%); anel com 1 ponto por nó 2,3% (maior nó 3,74x a média); 10 pontos 11,0% (1,34x); 100 pontos 8,9% (1,09x); 500 pontos 8,9% (1,12x).

### Alta disponibilidade (`ha.mjs`, 3 processos reais, 200 req/s por 6 s; um servidor morre a 2 s e volta a 4 s)
A) sem verificação de saúde nem nova tentativa: **148 erros em 1.158 (12,8%)**, concentrados entre 2 s e 5 s [0, 0, 65, 65, 18, 0]; B) nova tentativa em outro servidor (GET idempotente): **0 erros**; C) verificação de saúde ativa (200 ms, 2 falhas) + nova tentativa: **0 erros; servidor ejetado a 2.210 ms** (a morte foi a 2.000 ms). Não medido: o custo de tentativas desperdiçadas em B (o servidor morto continua recebendo 1/3 das tentativas até o religamento).

## Não executado
Autoscaling, balanceadores reais (nginx/Envoy/HAProxy; C6.3), CDN, PgBouncer, réplicas de leitura e failover do PostgreSQL, Redis Cluster, vários hosts, falhas de rede, testes de carga de longa duração.

## Limitações
Gerador de carga e servidores na mesma máquina; um nó de cada serviço; a simulação do balanceador não inclui rede nem conexões persistentes; p99 de execuções curtas (2 a 3 s) é ruidoso.
