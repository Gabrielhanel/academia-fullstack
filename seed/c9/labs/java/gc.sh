#!/bin/bash
# Compara coletores e tamanhos de heap com a mesma carga (contêiner limitado a 1 GB e 4 CPUs).
cd "$(dirname "$0")"
export DOCKER_OPTS="--memory 1g --cpus 4"
echo "== Coletores (Xmx 512m, conjunto vivo 200 MB, 60 milhões de operações; uma execução por coletor)"
for c in "-XX:+UseSerialGC" "-XX:+UseParallelGC" "-XX:+UseG1GC" "-XX:+UseZGC -XX:+ZGenerational"; do printf '%-34s ' "$c"; JVM_OPTS="-Xmx512m $c" ./rodar.sh Alocacao 200 60000000; done
echo; echo "== Tamanho do heap (G1, conjunto vivo 200 MB)"
for x in 256m 320m 512m 1g; do printf 'Xmx%-5s ' $x; JVM_OPTS="-Xmx$x -XX:+UseG1GC" ./rodar.sh Alocacao 200 60000000 2>&1 | tail -1; done
echo; echo "== Heap pequeno demais: conjunto vivo 200 MB com Xmx 200m"
JVM_OPTS="-Xmx200m -XX:+UseG1GC" ./rodar.sh Alocacao 200 1000000 2>&1 | grep -m2 -E "OutOfMemoryError|heap máx"
echo; echo "== Ergonomia em contêiner (memória 1 GB, 4 CPUs)"
docker run --rm --memory 1g --cpus 4 eclipse-temurin:21-jdk java -XX:+PrintFlagsFinal -version 2>/dev/null | grep -E " (MaxHeapSize|InitialHeapSize|UseG1GC|UseSerialGC|ParallelGCThreads|ConcGCThreads|MaxRAMPercentage|G1HeapRegionSize) " | awk '{printf "  %-20s %s\n", $2, $4}'
docker run --rm --memory 256m --cpus 1 eclipse-temurin:21-jdk java -XX:+PrintFlagsFinal -version 2>/dev/null | grep -E " (MaxHeapSize|UseG1GC|UseSerialGC) " | awk '{printf "  [256 MB, 1 CPU] %-14s %s\n", $2, $4}'
