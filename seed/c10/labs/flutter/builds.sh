#!/bin/bash
# Builds Android/Web do app_build (Flutter 3.44.0 no contêiner). Mede tempo e tamanho de cada variante. Uso: ./builds.sh
cd "$(dirname "$0")"
./flutter.sh '
cd app_build
t() { s=$(date +%s%N); "$@" >/tmp/o.txt 2>&1; rc=$?; e=$(date +%s%N); echo "  [$(( (e-s)/1000000 )) ms, rc=$rc] $*"; tail -2 /tmp/o.txt | cut -c1-160; }
sz() { echo "  tamanho: $(stat -c %s "$1") bytes  $1"; }
echo "== debug APK"; t flutter build apk --debug; sz build/app/outputs/flutter-apk/app-debug.apk
echo "== release APK (todas as ABIs)"; t flutter build apk --release; sz build/app/outputs/flutter-apk/app-release.apk
echo "== release APK (segunda execução, cache quente: sem mudança)"; t flutter build apk --release
echo "== release APK por ABI"; t flutter build apk --release --split-per-abi; for f in build/app/outputs/flutter-apk/app-*-release.apk; do sz $f; done
echo "== AAB release"; t flutter build appbundle --release; sz build/app/outputs/bundle/release/app-release.aab
echo "== release com ofuscação + símbolos separados"; t flutter build apk --release --obfuscate --split-debug-info=build/simbolos; sz build/app/outputs/flutter-apk/app-release.apk; du -sb build/simbolos | cut -f1 | sed "s/^/  símbolos: /"
echo "== web release"; t flutter build web --release; du -sb build/web | cut -f1 | sed "s/^/  build\/web: /"
echo "== assinatura do APK release"
AS=$(ls /opt/android-sdk-linux/build-tools/*/apksigner | tail -1); ZA=$(ls /opt/android-sdk-linux/build-tools/*/zipalign | tail -1)
$AS verify --print-certs build/app/outputs/flutter-apk/app-release.apk 2>&1 | grep -E "Signer #1 certificate (DN|SHA-256)" | cut -c1-140
keytool -genkeypair -keystore /tmp/teste.jks -storepass lab-senha-teste -keypass lab-senha-teste -alias teste -keyalg RSA -keysize 2048 -validity 30 -dname "CN=Laboratorio Academia,O=Teste" >/dev/null 2>&1
cp build/app/outputs/flutter-apk/app-release.apk /tmp/a.apk; $ZA -f 4 /tmp/a.apk /tmp/alinhado.apk
$AS sign --ks /tmp/teste.jks --ks-pass pass:lab-senha-teste --key-pass pass:lab-senha-teste --out /tmp/assinado.apk /tmp/alinhado.apk 2>&1 | tail -1
$AS verify --print-certs /tmp/assinado.apk 2>&1 | grep -E "Signer #1 certificate (DN|SHA-256)" | cut -c1-140
echo "== conteúdo do APK release por tipo (maiores)"; unzip -l build/app/outputs/flutter-apk/app-release.apk | sort -k1 -n -r | head -8
echo "== análise"; flutter build apk --analyze-size --target-platform android-arm64 2>&1 | tail -6
'
