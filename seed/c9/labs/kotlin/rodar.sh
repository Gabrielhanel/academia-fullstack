#!/bin/bash
# Executa uma classe Kotlin compilada (ex.: lab.BasicoKt) no contêiner temurin. Uso: [JVM_OPTS=...] [DOCKER_OPTS=...] ./rodar.sh lab.BasicoKt
docker run --rm --network host -v "$PWD/kt/target:/app:ro" ${DOCKER_OPTS} eclipse-temurin:21-jdk java ${JVM_OPTS} -cp "/app/classes:/app/lib/*" "$@"
