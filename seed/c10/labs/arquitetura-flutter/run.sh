#!/bin/bash
# Workspace Dart (pub workspaces) com 3 pacotes e Melos, em contêiner dart:stable. Uso: ./run.sh
cd "$(dirname "$0")"
docker run --rm -v lab-pub:/root/.pub-cache -v "$PWD/ws:/w" -w /w dart:stable bash -c '
t() { s=$(date +%s%N); "$@" >/tmp/o.txt 2>&1; rc=$?; e=$(date +%s%N); echo "[$(( (e-s)/1000000 )) ms rc=$rc] $*"; tail -${N:-3} /tmp/o.txt | cut -c1-200; }
echo "== pub get no workspace"; t dart pub get
echo "== analyze (raiz)"; N=4 t dart analyze
echo "== testes por pacote"; for p in dominio dados apresentacao; do (cd packages/$p; [ -d test ] && N=2 t dart test); done
echo "== violação: dominio importa o pacote dados (sem declarar a dependência)"
cp packages/dominio/lib/dominio.dart /tmp/orig.dart; sed -i "1i import \"package:dados/dados.dart\";" packages/dominio/lib/dominio.dart
N=6 t dart analyze packages/dominio; cp /tmp/orig.dart packages/dominio/lib/dominio.dart
echo "== melos"; N=6 t dart run melos bootstrap; N=6 t dart run melos exec -c 1 -- "echo pacote \$MELOS_PACKAGE_NAME"
chown -R '$(id -u):$(id -g)' /w 2>/dev/null
'
