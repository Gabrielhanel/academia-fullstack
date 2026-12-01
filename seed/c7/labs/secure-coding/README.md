# Laboratório C7.4 — Secure coding, APIs, mobile e LGPD

Executado em 2026-11-26 com Node 26.13.1 e OpenSSL 3.5.5 (host). Código vulnerável apenas para estudo, local, com payloads inofensivos (`echo`, variável global marcadora); dados 100% sintéticos (gerador determinístico). **LGPD: conteúdo técnico, não é aconselhamento jurídico.**

## Secure coding (`seguro.test.mjs`, `redos.mjs` → `saida-seguro.txt`; 6 testes passam)
- **Path traversal:** a vulnerável leu `../segredo.txt`; a corrigida recusou `../`, symlink e byte nulo.
- **Injeção de comando:** `x; echo INJETADO` executou o segundo comando na vulnerável; corrigida recusou o host e usa `execFile` com argumentos.
- **Poluição de protótipo:** `{"__proto__":{"admin":true}}` fez `({}).admin === true` na vulnerável; a corrigida ignora `__proto__`/`constructor`/`prototype`.
- **eval:** a vulnerável executou código (variável global alterada); o parser aceita só números e operadores.
- **Dinheiro:** `0,1 + 0,2 = 0.30000000000000004` em float; em centavos, 30.
- **ReDoS** (`/^([a-zA-Z0-9]+)+@exemplo\.test$/` com `'a'×n + '!'`): 0,67 ms (n=20), 3,3 ms (26), 15 ms (28), 54 ms (30), **212 ms (32)**, ≈ 4x a cada +2 caracteres (exponencial); a regex segura leva ~0,02 ms e, com 100.000 caracteres, 0,15 ms.

## APIs (`api.test.mjs` → `saida-api.txt`; 7 testes passam)
`alg=none` aceito só pela vulnerável; **confusão RS256/HS256** (token HS256 assinado com a chave pública virou admin na vulnerável); vulnerável aceitou token expirado, a corrigida exige `exp`, `iss`, `aud` e recusa payload adulterado; segredo fraco `secret123` recuperado em 130 tentativas/3 ms (38 mil/s); PKCE: vetor da RFC 7636 confere; token bucket (capacidade 10, 5/s): 10, 5 e 10 aceitas; chaves de API guardadas só como SHA-256.

## Mobile — modelos locais, sem dispositivo (`mobile.mjs` → `saida-mobile-lgpd.txt`)
Fixação de SPKI: certificado correto aceito; outro par de chaves recusado; **certificado renovado com a mesma chave aceito**; rotação sem pin de reserva quebra o app, com pin de reserva funciona. Segredos em pacote: texto claro → 3 achados; **base64 e string dividida → 0 achados** do scanner (e base64 se decodifica em uma linha: ofuscação não protege).

## LGPD — modelos (`lgpd.mjs` → `saida-mobile-lgpd.txt`)
CPF: validação por dígitos e máscara `123.***.***-09`. Pseudonimização: SHA-256 sem chave recuperou um CPF em 457 mil tentativas/3,4 s (132 mil/s); extrapolação para 10⁹ CPFs ≈ 126 min em 1 núcleo; HMAC com chave: 0 acertos sem a chave. k-anonimato (2.000 pessoas): quase-identificadores completos → 1.998 únicas; generalizados (faixa de 10 anos, 2 dígitos de CEP) → 21 únicas, k mínimo 1; suprimir classes < 5 remove 162 registros (8,1%); **menor diversidade de diagnósticos por classe = 1** (inferência de atributo). Minimização (3 campos sem finalidade, 1 sensível), retenção (vencidos [1,3]) e exportação/eliminação por titular (com retenção por obrigação legal).

## Fontes conferidas
Texto da LGPD (publicação original, Câmara dos Deputados: arts. 5, 6, 7, 11, 12, 16, 18, 41, 46, 48, 52) e página de incidentes da ANPD (Resolução CD/ANPD nº 15/2024: 3 dias úteis; complementação em 20 dias úteis). O `planalto.gov.br` não respondeu da máquina de teste.

## Não executado
Dispositivos Android/iOS, MASTG, Frida, Keychain/Keystore, WebView, deep links, OAuth/OIDC completo, DPIA/RIPD real, anonimização formal, backups e terceiros no direito de eliminação, consultoria jurídica.

## Reprodução
```bash
node --test seguro.test.mjs && node redos.mjs && node --test api.test.mjs && node mobile.mjs && node lgpd.mjs
```
