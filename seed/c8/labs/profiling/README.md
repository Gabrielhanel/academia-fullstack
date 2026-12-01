# Laboratório C8.7 — Profiling, memória e capacidade

Executado em 2026-11-30, Node 26.13.1, máquina de 8 núcleos com carga variável, loopback, gerador de carga na mesma máquina; dados sintéticos (sementes fixas). Sem dependências externas. Valores absolutos variam; razões e comportamentos são a lição.

## Reprodução
```bash
node cpu.mjs                       # perfil real (node --cpu-prof) + ingênua x otimizada
node --expose-gc memoria.mjs       # vazamento x LRU, alocação e GC
BRK_DIR=<pasta> node carga.mjs     # omissão coordenada e joelho da curva (usa ../brokers/_dep.mjs e ../escalabilidade/servidor.mjs)
```

## Resultados
### Perfil de CPU (`cpu.mjs` → `saida-cpu.txt`)
`node --cpu-prof --cpu-prof-interval=500` sobre 3 execuções do relatório ingênuo com 20.000 vendas: 6.134 amostras, 3.995 ms; **96,2% (3.841 ms) em `relatorioIngenuo`**, 1,7% idle, 0,5% GC. Ingênua x otimizada (mediana de 5, saídas idênticas): 2.000 vendas 31,0 x 3,04 ms (10x); 10.000: 160,7 x 12,15 (13x); 20.000: 566,1 x 27,86 (20x); 40.000: 2.302,8 x 44,16 (52x); a ingênua cresce ≈ 4x ao dobrar a entrada (expoente ≈ 2,02).

### Memória e GC (`memoria.mjs` → `saida-memoria.txt`)
400.000 requisições: Map sem limite 320.010 entradas, **+38,3/+76,6/+118,4/+153,2 MB** (após GC forçado, a cada 100 mil); LRU de 1.000: **+0,5 MB constantes**. Alocação (3.000.000 de eventos, lotes de 100.000): objeto novo que não escapa 96 ms, **0 coletas** (o V8 eliminou a alocação); objeto novo guardado numa janela de 5.000: 388 ms, **15 coletas, 24,3 ms de pausa**, p99 do laço 14,5 ms; pool de 5.000 objetos: 343 ms, **2 coletas, 3,0 ms**, p99 13,4 ms. `heap_size_limit` 2.144 MB. A primeira versão do experimento comparava "novo" x "reaproveitado" sem reter objetos e mostrou o contrário do esperado (reaproveitar foi mais lento): foi o que levou à terceira variante.

### Testes de carga (`carga.mjs` → `saida-carga.txt`)
Servidor travado 1 s aos 3 s, teste de 8 s: **laço fechado (10 clientes): 20.386 requisições, p99 8,1 ms, 10 requisições > 100 ms; laço aberto (100 req/s, latência desde o instante previsto): 800 requisições, p99 938,4 ms, 97 requisições > 100 ms** (omissão coordenada). Servidor de CPU de 5 ms (≈ 200 req/s), laço aberto, 5 s por degrau: 50 req/s p99 10,5 ms; 100 → 7,5; 150 → 7,3; 180 → 7,6 ms; **195 req/s (vazão 189): p50 80 ms, p99 250 ms; 210 req/s (vazão 188): p99 2.884 ms**.

## Não executado
Flame graphs no DevTools, clinic/0x, `--prof`, heap snapshots e `--heap-prof`, WeakRef, vazamento de ouvintes, k6/wrk2/autocannon, testes de soak e de estresse, perfis em produção, perfil de funções assíncronas e de E/S.

## Limitações
Gerador e servidor na mesma máquina; janelas de 5 s por degrau; p99 de execuções curtas é ruidoso; o checksum do experimento de alocação não é significativo (existe só para impedir a eliminação do laço).
