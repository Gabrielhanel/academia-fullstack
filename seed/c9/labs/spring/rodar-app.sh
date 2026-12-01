#!/bin/bash
# Executa o jar do app no contêiner temurin (rede do host). Uso: [APP_ARGS="..."] ./rodar-app.sh
docker run --rm --network host --memory 1g -v "$PWD/loja/target:/app:ro" ${DOCKER_OPTS} eclipse-temurin:21-jdk java ${JVM_OPTS} -jar /app/loja-0.0.1.jar ${APP_ARGS}
