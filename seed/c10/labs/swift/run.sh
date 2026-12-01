#!/bin/bash
# Swift 6.0.3 em Linux (contêiner swift:6.0). Uso: ./run.sh "swift run" | "swift test"
cd "$(dirname "$0")"
docker run --rm -v "$PWD/pkg:/p" -w /p swift:6.0 bash -c "$*; rc=\$?; chown -R $(id -u):$(id -g) /p 2>/dev/null; exit \$rc"
