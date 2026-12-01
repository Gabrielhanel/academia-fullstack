# Laboratório C8.2 — Event-Driven, CQRS e Event Sourcing

Executado em 2026-11-26 com Node 26.13.1 e `node:sqlite` (memória), sem dependências externas; falhas injetadas determinísticas (PRNG com semente fixa); dados sintéticos; máquina de 8 núcleos sob carga (valores absolutos variam).

## Eventos de domínio em memória (`barramento.test.mjs`, 2 testes)
Barramento publicar/assinar com isolamento de falhas: 3 assinantes de `PedidoPago`, o que falha não impede os outros (2 falhas registradas); assinante adicionado depois só recebe eventos posteriores.

## Escrita dupla e outbox (`outbox.mjs`, 2.000 pedidos, falha injetada em 10%)
- Commit e depois publicar: **219 eventos perdidos**. Publicar e depois commit: **208 eventos fantasma** (sem pedido).
- Outbox (pedido + evento na mesma transação): 1.815 pedidos e 1.815 linhas na outbox, **0 inconsistências**. O relay, com falha ao marcar em 10%, entregou 2.027 mensagens para 1.815 eventos (**196 entregues mais de uma vez**; 3 ciclos): entrega pelo menos uma vez. Consumidor sem idempotência aplicou 2.027 efeitos (**212 duplicados**); com inbox, 1.815 (**0 duplicados**).

## Event Sourcing e CQRS (`es.mjs`)
- Estado por replay: atual saldo 400 (versão 4); na versão 3, 300; na versão 2, 500 (consulta temporal). Saque acima do saldo recusado. **Upcasting:** evento v1 sem `moeda` é lido como `{valor:100,moeda:'BRL'}`; o armazenado não muda.
- **Concorrência otimista:** 1.000 pares de escritores com a mesma versão → 1.000 sucessos e **1.000 conflitos** (um por par).
- **Replay x snapshot** (mediana de 5): 1.000 eventos 2,1 ms → 0,21 ms; 10.000: 21,4 → 0,21 ms; **100.000: 243,6 → 0,19 ms** (snapshot a 100 eventos do fim); mesmo estado.
- **CQRS** (projetor a cada 5º comando): leitura logo após o comando **1.000 de 1.000 desatualizadas**; logo após cada ciclo do projetor **0 de 200**; maior atraso 6 eventos. Consulta de saldo num fluxo de 100.000 eventos: modelo de leitura **0,006 ms** contra **214 ms** recalculando por replay. Reconstruir todo o modelo de leitura de 115.005 eventos: **1,6 s**.

## Não executado
Broker real (Kafka, RabbitMQ: C8.4), entrega entre processos, ordenação e particionamento, snapshots em produção, esquema de eventos versionado em registro, compactação do log, apagamento de dados pessoais no log (LGPD, crypto shredding), frameworks de event sourcing e bancos de eventos (EventStoreDB).

## Limitações
SQLite em memória (sem I/O de disco ou rede); o "relay" e o projetor rodam no mesmo processo; falhas por sorteio e não por quedas reais; os resultados de contagem dependem das sementes.

## Reprodução
```bash
node outbox.mjs && node es.mjs && node --test barramento.test.mjs
```
