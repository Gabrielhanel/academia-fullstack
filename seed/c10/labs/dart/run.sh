#!/bin/bash
# Executa o laboratório Dart em contêiner oficial (cache de pacotes no volume lab-pub). Uso: ./run.sh bin/tipos.dart | ./run.sh test | ./run.sh analyze ...
cd "$(dirname "$0")"
docker run --rm -v lab-pub:/root/.pub-cache -v "$PWD/pkg:/app" -w /app dart:stable sh -c "dart pub get >/dev/null 2>&1; $*"
