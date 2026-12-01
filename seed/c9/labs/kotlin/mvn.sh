#!/bin/bash
# Maven em contêiner oficial (cache no volume lab-m2). Uso: ./mvn.sh package
docker run --rm -v lab-m2:/root/.m2 -v "$PWD/kt:/app" -w /app maven:3.9-eclipse-temurin-21 mvn -B -q "$@"
