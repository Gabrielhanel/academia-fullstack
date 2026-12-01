#!/bin/bash
# Mutação manual: altera uma linha do código, roda (a) só o teste fraco e (b) a suíte inteira, e restaura o original.
cd "$(dirname "$0")"
D=t/src/main/java/lab
cp $D/Desconto.java /tmp/Desconto.orig; cp $D/Carrinho.java /tmp/Carrinho.orig
rodar() { ./mvn.sh test "$@" 2>&1 | grep -E "^\[(ERROR|WARNING|INFO)\] Tests run:.*[0-9]$|COMPILATION" | tail -1; }
mutante() { # arquivo, sed, descrição
  cp /tmp/Desconto.orig $D/Desconto.java; cp /tmp/Carrinho.orig $D/Carrinho.java
  sed -i "$2" "$D/$1"
  echo "== $3"
  echo "   só FracoTest : $(rodar -Dtest=FracoTest -Djacoco.skip=true)"
  echo "   suíte inteira: $(rodar -Djacoco.skip=true)"
}
echo "== original"; echo "   suíte inteira: $(rodar -Djacoco.skip=true)"
mutante Desconto.java 's/subtotalCentavos >= 10_000/subtotalCentavos > 10_000/' "M1: >= vira > na fronteira de 10.000"
mutante Desconto.java 's/p += 10;/p += 11;/' "M2: desconto VIP 10 vira 11"
mutante Desconto.java 's/Math.min(p, 15)/Math.min(p, 16)/' "M3: teto 15 vira 16 (mutante equivalente: o máximo possível já é 15)"
mutante Carrinho.java 's/<= 0/< 0/' "M4: quantidade <= 0 vira < 0"
cp /tmp/Desconto.orig $D/Desconto.java; cp /tmp/Carrinho.orig $D/Carrinho.java
echo "== restaurado"; git diff --stat -- $D 2>/dev/null | tail -1
