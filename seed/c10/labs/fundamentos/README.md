# Laboratório C10.1 — Fundamentos mobile

**Executado em 2026-11-30** com Node 26.13.1 (módulo `node:sqlite`), na máquina do laboratório (8 núcleos). **Não há dispositivo, emulador nem SDK mobile**: nada aqui foi executado em Android ou iOS. O laboratório mede o que se pode medir sem dispositivo e separa o resto.

## Arquivos
- `offline.mjs` → `saida-offline.txt`: (A) conflitos entre dois clientes offline, (B) tempestade de retentativas, (C) outbox em SQLite e sincronização em lote contra um servidor HTTP local.
- `contraste.mjs` → `saida-contraste.txt`: razão de contraste WCAG para pares de cores usados em apps.

## Natureza de cada resultado
- **A (conflitos): modelo determinístico (PRNG com semente fixa), não medição de sistema real.** Mostra a consequência lógica de cada política (LWW por registro, mesclagem por campo, versão otimista); o "100%" do relógio atrasado vem de um atraso de 5 s maior que o intervalo máximo entre as edições (3,1 s), escolhido para ilustrar.
- **B (retentativas): simulação discreta em passos de 1 s** (1.000 clientes, servidor fora por 10 s, depois 200 req/s de capacidade); não é rede real. Resultados: fixa a 1 s → 13.000 pedidos, pico de 1.000 req/s após a volta, 14 s para atender todos; exponencial sem jitter → 6.400 pedidos, pico de 1.000 req/s (ondas sincronizadas), não terminou em 120 s; exponencial com jitter total → 5.236 pedidos, pico de 159 req/s, 41 s.
- **C (SQLite e rede local): medição real.** 1.000 gravações em disco (`synchronous=full`): autocommit 3.904 ms contra 5 ms em uma transação (≈ 781×). 2.000 operações da outbox contra um servidor local com 20 ms de latência por requisição: lote 1 → 42.348 ms (2.000 req); lote 50 → 852 ms (40 req); lote 500 → 93 ms (4 req). Reenvio de um lote de 100 pagamentos após resposta perdida: sem chave de idempotência 200 aplicados; com chave, 100 (simulação lógica da deduplicação).
- **Contraste: cálculo exato** da fórmula WCAG 2.x.

## Limitações
Sem rede móvel real (perda, latência variável, captive portal), sem bateria, sem Doze/App Standby, sem WorkManager nem BGTaskScheduler, sem SQLite do Android/iOS (o SQLite do Node é o mesmo motor, mas o armazenamento de um celular tem outro custo de fsync), sem permissões reais. O ciclo de vida e as permissões são tratados nas aulas a partir da documentação oficial e modelados nos exercícios.
