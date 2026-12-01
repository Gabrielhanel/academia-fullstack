#!/bin/bash
# Gradle/Android em contêiner (ghcr.io/cirruslabs/flutter:stable: JDK 21, Android SDK 36, Gradle 9.1 no volume lab-gradle). Uso: ./run.sh "gradle <tarefas>"
cd "$(dirname "$0")"
G='/root/.gradle/wrapper/dists/gradle-9.1.0-all/*/gradle-9.1.0/bin/gradle'
docker run --rm -v lab-gradle:/root/.gradle -v "$PWD:/w" -w /w ghcr.io/cirruslabs/flutter:stable bash -c "G=\$(ls $G | head -1); cmd=\"$*\"; cmd=\${cmd/gradle/\$G}; eval \$cmd; rc=\$?; chown -R $(id -u):$(id -g) /w 2>/dev/null; exit \$rc"
