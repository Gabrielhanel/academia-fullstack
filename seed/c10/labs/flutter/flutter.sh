#!/bin/bash
# Executa um comando no contêiner oficial do Flutter (ghcr.io/cirruslabs/flutter:stable: Flutter 3.44.0, Dart 3.12, Android SDK incluído).
# Cache de pacotes e do Gradle nos volumes lab-flutter-pub e lab-gradle (removidos ao fim da onda). Os arquivos criados voltam ao seu usuário (chown).
# Uso: ./flutter.sh "cd app && flutter test"
cd "$(dirname "$0")"
docker run --rm -v lab-flutter-pub:/root/.pub-cache -v lab-gradle:/root/.gradle -v "$PWD:/w" -w /w ghcr.io/cirruslabs/flutter:stable \
  bash -c "flutter config --no-analytics >/dev/null 2>&1; { $*
}; rc=\$?; chown -R $(id -u):$(id -g) /w 2>/dev/null; exit \$rc"
