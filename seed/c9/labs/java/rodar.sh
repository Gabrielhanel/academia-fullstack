#!/bin/bash
# Compila e executa src/<Classe>.java no contêiner oficial eclipse-temurin:21-jdk (não há JDK no host).
# Uso: [JVM_OPTS="-Xmx512m ..."] [DOCKER_OPTS="--memory 1g ..."] ./rodar.sh Classe [argumentos do programa]
cls=$1; shift
docker run --rm -v "$PWD/src:/w:ro" -w /w ${DOCKER_OPTS} eclipse-temurin:21-jdk java ${JVM_OPTS} /w/$cls.java "$@"
