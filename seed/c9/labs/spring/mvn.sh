#!/bin/bash
# Executa o Maven no contêiner oficial (cache de dependências no volume lab-m2; rede do host para alcançar o lab-pg em 127.0.0.1:25432).
docker run --rm --network host -v lab-m2:/root/.m2 -v "$PWD/loja:/app" -w /app maven:3.9-eclipse-temurin-21 mvn -B -q "$@"
