# Laboratório C8.8 — Fundamentos de System Design

Executado em 2026-11-30, Node 26.13.1 (node:sqlite, node:crypto, node:zlib), Redis 8.12.0 e PostgreSQL 17.12 reais em Docker (`lab-redis`, `lab-pg`; loopback), máquina de 8 núcleos com carga variável; dados sintéticos; simulações com semente fixa. **Dois tipos de resultado, rotulados em cada saída:** *medido* (`numeros.mjs`) e *simulação ou cálculo* (`latencia.mjs`, `replicacao.mjs`, `arquitetura.mjs`: modelos, não sistemas reais). Valores absolutos variam; as ordens de grandeza e as razões são a lição.

## Reprodução
```bash
BRK_DIR=<pasta com node_modules do pg> node numeros.mjs     # precisa de lab-redis e lab-pg em execução
node latencia.mjs; node replicacao.mjs; node arquitetura.mjs
```

## Resultados

### Números de latência desta máquina (`numeros.mjs`, MEDIDO; mediana)
Array em cache 51,6 ns (inclui o laço); `Map.get` com chave construída 1,24 µs (inclui a concatenação da chave); `JSON.stringify` de ~1 KB 2,08 µs e `JSON.parse` 4,63 µs; SHA-256 de 1 KB 22,0 µs; gzip de 107 KB 1,31 ms; ordenar 100 mil números 65 ms; write de 4 KB sem fsync 10,3 µs; **fsync de 4 KB no NVMe 1,86 ms**; leitura sequencial de 64 MB do cache de páginas ≈ 476 MB/s (inclui a alocação do Buffer); SQLite em memória INSERT 5,4 µs e SELECT por chave 4,1 µs; **SQLite em arquivo com `synchronous=full`: INSERT+commit 2,12 ms**; HTTP em conexão persistente (loopback) 476 µs; **com conexão nova 1,40 ms**; Redis GET (contêiner) 494 µs; PostgreSQL `select 1` 859 µs e INSERT com commit 1,05 ms.
**Correção de método:** a primeira execução gravou os arquivos em `/tmp`, que nesta máquina é tmpfs (RAM): o fsync deu 5,1 µs e o commit do SQLite em arquivo 41,8 µs (falso para um disco); refeito em diretório do disco real (ext4/NVMe). Os clientes Redis e PostgreSQL passam pelo contêiner Docker, o que soma centenas de microssegundos ao tempo de loopback.

### Latência de cauda (`latencia.mjs`, SIMULAÇÃO)
Serviço lognormal (mediana 10 ms) com 0,5% de requisições 20x mais lentas: p50 10,0, p95 18,1, p99 24,5, p99,9 261 ms. Fan-out de N serviços (50.000 requisições): fração acima do p99 de um serviço 1,1% (N=1), 5,0% (5), 9,9% (10), 22,5% (25), 40,1% (50), 64,0% (100) contra 1−0,99^N = 1,0/4,9/9,6/22,2/39,5/63,4%; p99 total de 24,9 ms (N=1) a 408 ms (N=100). Hedging (N=50, 2ª cópia após 15 ms): p99 de 369,8 para 33,8 ms com 12,8% de chamadas extras. Orçamento de erro: 99,9% = 43,2 min em 30 dias; 99,99% = 4,3 min; 3 dependências de 99,9% em série = 99,70%.
**Achado de método:** com 1% de requisições lentas, o p99 de um serviço caía na fronteira da mistura e variava de 34 a 130 ms entre usos; com 0,5% ficou estável.

### Replicação, CAP e PACELC (`replicacao.mjs`, SIMULAÇÃO e MODELO)
Quórum N=3 (200.000 leituras): W=1,R=1: 66,5% de leituras velhas; W=1,R=2 e W=2,R=1: ≈ 33,4%; W=2,R=2, W=3,R=1 e W=1,R=3 (R+W > N): 0%. Failover assíncrono (cálculo taxa × atraso): 5 ms a 1.000 escritas/s ≈ 5 perdidas; 50 ms a 1.000/s ≈ 50; 50 ms a 10.000/s ≈ 499; síncrona 0. Modelo determinístico de partição: CP recusa as 1.000 escritas do lado minoritário e não lê nada velho; AP aceita todas e o lado da maioria lê 1.000 vezes dado desatualizado. Latência de escrita (modelo): assíncrona 0,3 ms; réplica síncrona na mesma zona 0,8 ms; em outra zona 2,3 ms; quórum de 3 em 2 zonas 2,3 ms; outra região 70,3 ms.

### Cache, fila e CDN em arquitetura (`arquitetura.mjs`, SIMULAÇÃO e CÁLCULO)
Políticas (10.000 operações, 20% escritas, LRU de 200 entradas sobre 1.000 chaves Zipf): cache-aside hit 58,6%, 3.294 leituras e 2.035 escritas ao banco; write-through hit 69,9%, 2.395 leituras e 2.035 escritas; **write-behind (lote de 50) 40 escritas ao banco, com até 50 escritas só no cache (risco de perda)**; write-around 4.340 leituras velhas. Fila: pico de 5.000 req/s por 10 s sobre consumidor de 2.000 req/s deixa 30.000 mensagens (atraso máximo 15 s) e a fila esvazia 20 s depois, com 500 req/s de base. CDN: com acerto de 90% a origem recebe 1.000 req/s e 1.600 Mbit/s contra 16.000 Mbit/s sem CDN.

## Não executado
Sistemas distribuídos reais com falhas de rede (partições, relógios), medições de rede entre zonas e regiões (os RTT de zona e região são valores de referência assumidos), consenso (Raft/Paxos), Jepsen, bancos distribuídos, CDN real.

## Limitações
As simulações usam modelos simplificados (lognormal, quórum aleatório, partição determinística); os números de rede entre zonas e regiões são parâmetros assumidos, não medições.
