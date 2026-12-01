#!/bin/bash
# Maven com acesso ao Docker (Testcontainers): monta o socket SÓ durante esta execução. Uso: ./mvn-docker.sh test -Dit=true
docker run --rm --network host -v /var/run/docker.sock:/var/run/docker.sock -e TESTCONTAINERS_RYUK_DISABLED=true -e TESTCONTAINERS_HOST_OVERRIDE=localhost \
  -v lab-m2:/root/.m2 -v "$PWD/t:/app" -w /app maven:3.9-eclipse-temurin-21 mvn -B "$@"
