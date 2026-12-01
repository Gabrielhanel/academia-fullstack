// C7.4 — Secure coding e LGPD: exercícios, avaliação final e projeto. Medições: Node 26.13.1, OpenSSL 3.5.5; dados sintéticos. Não é aconselhamento jurídico. Os desafios "code" são em JavaScript e modelam a lógica.
const R = String.raw;

export const exsets = {
'scod-01': [
  { id: 'scod-01-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual é a forma mais segura de executar um programa externo com um valor vindo do usuário?', options: ['exec com a string concatenada', 'execFile com argumentos separados e validação do formato', 'eval do comando', 'system com aspas'], answer: 1, explanation: 'Sem shell, os metacaracteres não são interpretados.' },
  { id: 'scod-01-e2', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §resolverCaminho(base, nome)§ (sem usar o módulo path): se §nome§ não for texto ou contiver §\\0§, lance §Error("nome inválido")§. Trate §\\§ como §/§. Se §nome§ começar com §/§, ou se algum §..§ tentar subir acima da base, lance §Error("fora do diretório permitido")§. Ignore segmentos vazios e §.§; resolva §..§ dentro da base. Devolva §base + "/" + segmentos§ (sem barra final duplicada na base); se não sobrarem segmentos, devolva §base§.', lang: 'javascript', starter: 'function resolverCaminho(base, nome) {\n  // seu código aqui\n}\n', hints: ['Use uma pilha de segmentos.', '".." com pilha vazia sai da base.'], tests: [{ name: 'caminhos válidos', code: R`assert.equal(resolverCaminho('/dados', 'ola.txt'), '/dados/ola.txt');
assert.equal(resolverCaminho('/dados', 'a/../b.txt'), '/dados/b.txt');
assert.equal(resolverCaminho('/dados/', './x'), '/dados/x');
assert.equal(resolverCaminho('/dados', 'a/..'), '/dados');` }, { name: 'ataques', code: R`assert.throws(() => resolverCaminho('/dados', '../segredo.txt'), 'fora do diretório permitido');
assert.throws(() => resolverCaminho('/dados', 'a/../../x'), 'fora do diretório permitido');
assert.throws(() => resolverCaminho('/dados', '/etc/passwd'), 'fora do diretório permitido');
assert.throws(() => resolverCaminho('/dados', '..\\segredo'), 'fora do diretório permitido');
assert.throws(() => resolverCaminho('/dados', 'ola.txt\0.png'), 'nome inválido');
assert.throws(() => resolverCaminho('/dados', 42), 'nome inválido');` }], solution: R`function resolverCaminho(base, nome) {
  if (typeof nome !== 'string' || nome.includes('\0')) throw new Error('nome inválido');
  const n = nome.replace(/\\/g, '/');
  if (n.startsWith('/')) throw new Error('fora do diretório permitido');
  const pilha = [];
  for (const p of n.split('/')) {
    if (p === '' || p === '.') continue;
    if (p === '..') { if (!pilha.length) throw new Error('fora do diretório permitido'); pilha.pop(); } else pilha.push(p);
  }
  const b = base.replace(/\/+$/, '');
  return pilha.length ? b + '/' + pilha.join('/') : b;
}`, explanation: 'Na versão com o sistema de arquivos, também é preciso tratar symlinks (realpath).' },
  { id: 'scod-01-e3', type: 'code', difficulty: 2, points: 25, prompt: 'Implemente §hostValido(host)§: verdadeiro se §host§ for texto de 1 a 253 caracteres, formado por rótulos separados por §.§, cada rótulo com 1 a 63 caracteres, só letras, dígitos e §-§, sem começar nem terminar com §-§. Qualquer outra coisa (espaços, §;§, rótulos vazios) é falso.', lang: 'javascript', starter: 'function hostValido(host) {\n  // seu código aqui\n}\n', hints: ['Divida em rótulos e valide cada um.', 'Valide os comprimentos antes.'], tests: [{ name: 'válidos e injeção', code: R`assert.equal(hostValido('servidor.exemplo.test'), true);
assert.equal(hostValido('bom-1.test'), true);
assert.equal(hostValido('localhost'), true);
assert.equal(hostValido('x; echo INJETADO'), false);
assert.equal(hostValido('a.test | cat'), false);
assert.equal(hostValido('$(id).test'), false);` }, { name: 'limites', code: R`assert.equal(hostValido('a'.repeat(63) + '.test'), true);
assert.equal(hostValido('a'.repeat(64) + '.test'), false);
assert.equal(hostValido('-ruim.test'), false);
assert.equal(hostValido('ruim-.test'), false);
assert.equal(hostValido('a..b'), false);
assert.equal(hostValido(''), false);
assert.equal(hostValido(42), false);
assert.equal(hostValido(('a'.repeat(60) + '.').repeat(5) + 'com'), false);` }], solution: R`function hostValido(host) {
  if (typeof host !== 'string' || host.length < 1 || host.length > 253) return false;
  return host.split('.').every((r) => r.length >= 1 && r.length <= 63 && /^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(r));
}`, explanation: 'Lista de permissão do formato; o envio ao programa ainda deve ser por execFile.' },
  { id: 'scod-01-e4', type: 'open', difficulty: 3, points: 10, prompt: 'Explique por que a regex /^([a-zA-Z0-9]+)+@exemplo\\.test$/ é perigosa, use as medições do laboratório e proponha correções em camadas.', model: 'A repetição aninhada ([...]+)+ é ambígua: ao falhar, o motor tenta todas as formas de dividir a sequência de letras entre as repetições, com backtracking exponencial. Medido com a entrada de n letras seguidas de "!": 0,67 ms (n=20), 3,3 ms (26), 15 ms (28), 54 ms (30) e 212 ms (32), cerca de 4x a cada +2 caracteres (2^n); extrapolando, n=40 ≈ 14 s e n=50 ≈ 4 h, o que trava o laço de eventos do Node para todos os usuários. Correções: regex linear sem aninhamento (/^[a-zA-Z0-9]+@exemplo\\.test$/, ≈ 0,02 ms; 100.000 caracteres em 0,15 ms), limite de tamanho antes (≤ 254), motor de tempo linear (RE2) ou validação sem regex, e testes/fuzzing de expressões, inclusive das copiadas da internet.', rubric: ['Causa (repetição aninhada e backtracking)', 'Medições (212 ms em n=32, 4x por +2)', 'Impacto no laço de eventos', 'Correções em camadas'], explanation: 'Resumo da aula.' },
  { id: 'scod-01-e5', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §mesclarSeguro(destino, origem)§: copia recursivamente as chaves próprias de §origem§ (objetos simples são mesclados; arrays e valores primitivos substituem), IGNORANDO as chaves §__proto__§, §constructor§ e §prototype§. Devolva §destino§. Nenhum objeto novo (§{}§) pode ficar com a propriedade §admin§ depois da chamada com a carga §JSON.parse(\'{"__proto__":{"admin":true}}\')§.', lang: 'javascript', starter: 'function mesclarSeguro(destino, origem) {\n  // seu código aqui\n}\n', hints: ['Object.keys do JSON.parse inclui "__proto__" como chave própria.', 'Use Object.hasOwn ao reutilizar o objeto de destino.'], tests: [{ name: 'carga maliciosa', code: R`const carga = JSON.parse('{"__proto__":{"admin":true}}');
mesclarSeguro({}, carga);
assert.equal(({}).admin, undefined);
const c2 = JSON.parse('{"a":{"constructor":{"prototype":{"x":1}}}}');
mesclarSeguro({}, c2);
assert.equal(({}).x, undefined);
assert.equal(Object.prototype.hasOwnProperty.call(Object.prototype, 'admin'), false);` }, { name: 'mesclagem normal', code: R`assert.equal(JSON.stringify(mesclarSeguro({ a: { b: 1 } }, { a: { c: 2 }, d: 3 })), '{"a":{"b":1,"c":2},"d":3}');
assert.equal(JSON.stringify(mesclarSeguro({ l: [1] }, { l: [2, 3] })), '{"l":[2,3]}');
assert.equal(JSON.stringify(mesclarSeguro({}, {})), '{}');` }], solution: R`function mesclarSeguro(destino, origem) {
  for (const k of Object.keys(origem)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const v = origem[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      destino[k] = Object.hasOwn(destino, k) && typeof destino[k] === 'object' ? destino[k] : {};
      mesclarSeguro(destino[k], v);
    } else destino[k] = v;
  }
  return destino;
}`, explanation: 'Mesma defesa do laboratório (a vulnerável fez ({}).admin === true).' },
  { id: 'scod-01-e6', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: 0,1 + 0,2 em ponto flutuante dá exatamente 0,3, então é seguro usar float para dinheiro.', answer: false, explanation: 'Dá 0.30000000000000004; use inteiros em centavos ou decimais exatos.' }
],
'scod-02': [
  { id: 'scod-02-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'O que o servidor deve fazer com o campo alg do cabeçalho de um JWT?', options: ['Obedecer', 'Compará-lo com o algoritmo fixado no servidor e recusar se diferente', 'Ignorar a assinatura quando for none', 'Usá-lo para escolher a chave'], answer: 1, explanation: 'Evita alg=none e a confusão RS256/HS256.' },
  { id: 'scod-02-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido: um token HS256 assinado com a chave pública RSA foi aceito como admin pelo verificador vulnerável.', answer: true, explanation: 'Confusão de algoritmo; a corrigida fixou RS256 e recusou.' },
  { id: 'scod-02-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §validarClaims(claims, esperado, agora)§ (segundos). Devolva a lista de problemas, nesta ordem: §"token expirado"§ (sem §exp§ numérico ou §exp <= agora§), §"token ainda não válido"§ (§nbf§ numérico maior que §agora§), §"emissor inválido"§ (§iss !== esperado.iss§) e §"audiência inválida"§ (§aud§, texto ou lista, não contém §esperado.aud§).', lang: 'javascript', starter: 'function validarClaims(claims, esperado, agora) {\n  // seu código aqui\n}\n', hints: ['aud pode ser texto ou array.', 'Monte a lista na ordem do enunciado.'], tests: [{ name: 'válido e expirado', code: R`const esp = { iss: 'https://auth.exemplo.test', aud: 'api-pedidos' };
const ok = { iss: esp.iss, aud: 'api-pedidos', exp: 1100 };
assert.equal(JSON.stringify(validarClaims(ok, esp, 1000)), '[]');
assert.equal(JSON.stringify(validarClaims({ ...ok, exp: 999 }, esp, 1000)), '["token expirado"]');
assert.equal(JSON.stringify(validarClaims({ iss: esp.iss, aud: esp.aud }, esp, 1000)), '["token expirado"]');` }, { name: 'vários problemas e aud em lista', code: R`const esp = { iss: 'https://auth.exemplo.test', aud: 'api-pedidos' };
assert.equal(JSON.stringify(validarClaims({ iss: 'https://evil.test', aud: 'outra', exp: 50, nbf: 2000 }, esp, 1000)), '["token expirado","token ainda não válido","emissor inválido","audiência inválida"]');
assert.equal(JSON.stringify(validarClaims({ iss: esp.iss, aud: ['x', 'api-pedidos'], exp: 5000 }, esp, 1000)), '[]');
assert.equal(JSON.stringify(validarClaims({ iss: esp.iss, aud: ['x'], exp: 5000 }, esp, 1000)), '["audiência inválida"]');` }], solution: R`function validarClaims(claims, esperado, agora) {
  const p = [];
  if (typeof claims.exp !== 'number' || claims.exp <= agora) p.push('token expirado');
  if (typeof claims.nbf === 'number' && claims.nbf > agora) p.push('token ainda não válido');
  if (claims.iss !== esperado.iss) p.push('emissor inválido');
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(esperado.aud)) p.push('audiência inválida');
  return p;
}`, explanation: 'Assinatura válida não basta: valide exp, nbf, iss e aud.' },
  { id: 'scod-02-e4', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §simularBucket(temposMs, capacidade, repoeSegundo)§ (token bucket): começa cheio e com último instante 0; a cada requisição em §t§ (ms, ordem crescente): §tokens = min(capacidade, tokens + (t − ultimo)/1000 * repoeSegundo)§, §ultimo = t§; se §tokens >= 1§ gasta 1 e a resposta é §true§, senão §false§. Devolva a lista de booleanos.', lang: 'javascript', starter: 'function simularBucket(temposMs, capacidade, repoeSegundo) {\n  // seu código aqui\n}\n', hints: ['Atualize o ultimo instante a cada requisição.', 'Limite os tokens à capacidade.'], tests: [{ name: 'laboratório (10, 5/s)', code: R`const rajada = simularBucket(Array(20).fill(0), 10, 5);
assert.equal(rajada.filter(Boolean).length, 10);
const depois = simularBucket([...Array(20).fill(0), ...Array(20).fill(1000)], 10, 5).slice(20);
assert.equal(depois.filter(Boolean).length, 5);
const parado = simularBucket([...Array(20).fill(0), ...Array(20).fill(11000)], 10, 5).slice(20);
assert.equal(parado.filter(Boolean).length, 10);` }, { name: 'ritmo sustentado', code: R`const r = simularBucket(Array.from({ length: 10 }, (_, i) => i * 200), 1, 5);
assert.equal(r.every(Boolean), true);
assert.equal(JSON.stringify(simularBucket([0, 0, 0], 2, 1)), '[true,true,false]');
assert.equal(JSON.stringify(simularBucket([], 2, 1)), '[]');` }], solution: R`function simularBucket(temposMs, capacidade, repoeSegundo) {
  let tokens = capacidade, ultimo = 0;
  return temposMs.map((t) => {
    tokens = Math.min(capacidade, tokens + ((t - ultimo) / 1000) * repoeSegundo);
    ultimo = t;
    if (tokens >= 1) { tokens -= 1; return true; }
    return false;
  });
}`, explanation: 'Reproduz o teste do laboratório: 10, 5 e 10 aceitas.' },
  { id: 'scod-02-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Desenhe a autenticação de uma API consumida por uma SPA e por serviços internos: tokens, validação, OAuth/PKCE, limites e chaves. Cite as falhas medidas.', model: 'SPA: Authorization Code com PKCE (code_challenge = SHA-256 do verifier em Base64url, conferido com o vetor da RFC 7636), state e redirecionamentos exatos, escopos mínimos e tokens de acesso curtos; refresh tokens rotacionados e revogáveis; armazenamento em cookie HttpOnly/Secure/SameSite com defesa contra CSRF, ou sessão no servidor. A API valida o JWT com algoritmo fixado no servidor (alg=none e a confusão RS256/HS256 foram aceitos pelo verificador vulnerável e recusados pelo corrigido), assinatura em tempo constante e exp, nbf, iss e aud (a vulnerável aceitou token expirado). Preferir assinatura assimétrica com rotação por kid; segredos HS256 de 256 bits (secret123 caiu em 3 ms). Limite de taxa por token bucket com 429 e Retry-After, mais rígido em login. Serviços internos: mTLS ou chaves de API com id e hash SHA-256 do segredo, escopo, rotação e registro. Não executado: servidor OAuth/OIDC, refresh com rotação, mTLS e limite distribuído.', rubric: ['PKCE e OAuth', 'Validação de JWT e falhas medidas', 'Limite de taxa', 'Chaves de API e serviços internos'], explanation: 'Resumo da aula.' },
  { id: 'scod-02-e6', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a falha de JWT à correção.', pairs: [['alg=none aceito', 'Fixar o algoritmo no servidor'], ['Token expirado aceito', 'Exigir e validar exp'], ['Segredo HS256 fraco', 'Segredo aleatório de 256 bits ou assinatura assimétrica'], ['Token para outra API aceito', 'Validar aud e iss']], explanation: 'Falhas medidas no laboratório.' }
],
'scod-03': [
  { id: 'scod-03-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Por que não se deve embutir segredos privilegiados em um aplicativo móvel?', options: ['Aumenta o tamanho do app', 'O pacote chega ao atacante, que o desmonta e lê seus recursos', 'O Android proíbe', 'Reduz o desempenho'], answer: 1, explanation: 'Ofuscação em Base64 se desfaz em uma linha (medido).' },
  { id: 'scod-03-e2', type: 'tf', difficulty: 3, points: 10, prompt: 'Medido no modelo: um certificado renovado com a MESMA chave pública continuou aceito pelo pin de SPKI.', answer: true, explanation: 'O pin identifica a chave, não o certificado.' },
  { id: 'scod-03-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §decidirPinning(pinsApp, spkiServidor, expiracaoMs, agoraMs)§: devolva §{ conectar, motivo }§. Se §agoraMs > expiracaoMs§: §conectar: true§ e §motivo: "pin expirado: validação normal da plataforma"§. Senão, se §pinsApp§ incluir §spkiServidor§: §true§ e §"pin confere"§; caso contrário §false§ e §"pin não confere"§.', lang: 'javascript', starter: 'function decidirPinning(pinsApp, spkiServidor, expiracaoMs, agoraMs) {\n  // seu código aqui\n}\n', hints: ['Verifique a expiração primeiro.', 'Use includes na lista de pins.'], tests: [{ name: 'pin atual, reserva e intruso', code: R`const pins = ['PIN_ATUAL', 'PIN_RESERVA'];
assert.equal(JSON.stringify(decidirPinning(pins, 'PIN_ATUAL', 2000, 1000)), '{"conectar":true,"motivo":"pin confere"}');
assert.equal(JSON.stringify(decidirPinning(pins, 'PIN_RESERVA', 2000, 1000)), '{"conectar":true,"motivo":"pin confere"}');
assert.equal(JSON.stringify(decidirPinning(pins, 'PIN_INTRUSO', 2000, 1000)), '{"conectar":false,"motivo":"pin não confere"}');` }, { name: 'rotação sem reserva e expiração', code: R`assert.equal(decidirPinning(['PIN_ATUAL'], 'PIN_NOVO', 2000, 1000).conectar, false);
assert.equal(JSON.stringify(decidirPinning(['PIN_ATUAL'], 'PIN_NOVO', 2000, 3000)), '{"conectar":true,"motivo":"pin expirado: validação normal da plataforma"}');
assert.equal(decidirPinning([], 'X', 100, 50).conectar, false);` }], solution: R`function decidirPinning(pinsApp, spkiServidor, expiracaoMs, agoraMs) {
  if (agoraMs > expiracaoMs) return { conectar: true, motivo: 'pin expirado: validação normal da plataforma' };
  if (pinsApp.includes(spkiServidor)) return { conectar: true, motivo: 'pin confere' };
  return { conectar: false, motivo: 'pin não confere' };
}`, explanation: 'A expiração do conjunto de pins evita travar o app para sempre; o pin de reserva permite rotação.' },
  { id: 'scod-03-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o grupo do MASVS ao tema.', pairs: [['MASVS-STORAGE', 'Armazenamento seguro de dados'], ['MASVS-NETWORK', 'Comunicação segura e validação de certificados'], ['MASVS-RESILIENCE', 'Resistência a engenharia reversa e adulteração'], ['MASVS-PRIVACY', 'Controles de privacidade']], explanation: 'Grupos conferidos na página do OWASP.' },
  { id: 'scod-03-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Revise o projeto de um aplicativo bancário móvel usando o MASVS: armazenamento, rede, segredos, plataforma e resiliência. O que o curso executou e o que não?', model: 'O app é ambiente não confiável: validação e autorização no servidor. Armazenamento: credenciais e chaves no Android Keystore ou iOS Keychain, dados locais mínimos e criptografados, sem segredos em logs, backups e preferências. Rede: TLS sempre (ATS e Network Security Config sem tráfego em texto claro), validação correta de certificados nunca desativada, pinning do SPKI com pin de reserva, expiração e plano de rotação (modelo: certificado renovado com a mesma chave aceito, outra chave recusada, rotação sem reserva quebra o app). Segredos: nenhum privilégio embutido (o pacote é um arquivo; Base64 decodifica em uma linha e escapou do scanner), credenciais de curta duração após login com OAuth/PKCE, e backend intermediário. Plataforma: deep links verificados, WebView mínimo, SDKs revisados. Resiliência e atestação como camadas (ofuscação, detecção de adulteração, Play Integrity/App Attest). Privacidade: permissões mínimas. Executado apenas modelos locais (pinning e varredura de pacote); não houve dispositivos, MASTG nem Frida.', rubric: ['Modelo de ameaça móvel', 'Armazenamento e rede (pinning)', 'Segredos no pacote', 'Honestidade sobre o executado'], explanation: 'Resumo da aula.' },
  { id: 'scod-03-e6', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual a melhor proteção para uma chamada privilegiada que o app precisa fazer?', options: ['Ofuscar a chave no código', 'Fazer a chamada em um servidor intermediário e entregar ao app credenciais de curta duração', 'Escondê-la em Base64', 'Dividir a chave em três strings'], answer: 1, explanation: 'Segredo no cliente é público.' }
],
'scod-04': [
  { id: 'scod-04-e1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual destes é dado pessoal sensível pela LGPD?', options: ['Endereço de e-mail', 'Dado referente à saúde vinculado a uma pessoa', 'Nome da empresa', 'Versão do navegador'], answer: 1, explanation: 'Art. 5º, II lista saúde, biometria, origem racial, entre outros.' },
  { id: 'scod-04-e2', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §analisarCpf(texto)§: remova tudo o que não for dígito; o CPF é válido se tiver 11 dígitos, não for todos iguais e os dois dígitos verificadores conferirem (para cada verificador: soma dos dígitos anteriores × pesos decrescentes de §n+1§ até 2; §r = (soma × 10) % 11§; dígito = §r === 10 ? 0 : r§). Devolva §{ valido, mascarado }§; §mascarado§ é §"123.***.***-09"§ (3 primeiros dígitos, §.***.***-§, 2 últimos) quando válido, senão §null§.', lang: 'javascript', starter: 'function analisarCpf(texto) {\n  // seu código aqui\n}\n', hints: ['Primeiro verificador usa 9 dígitos com pesos 10..2; o segundo, 10 dígitos com pesos 11..2.', 'Rejeite sequências repetidas.'], tests: [{ name: 'válidos', code: R`assert.equal(JSON.stringify(analisarCpf('12345678909')), '{"valido":true,"mascarado":"123.***.***-09"}');
assert.equal(JSON.stringify(analisarCpf('123.456.789-09')), '{"valido":true,"mascarado":"123.***.***-09"}');` }, { name: 'inválidos', code: R`assert.equal(JSON.stringify(analisarCpf('12345678900')), '{"valido":false,"mascarado":null}');
assert.equal(JSON.stringify(analisarCpf('11111111111')), '{"valido":false,"mascarado":null}');
assert.equal(JSON.stringify(analisarCpf('123')), '{"valido":false,"mascarado":null}');
assert.equal(JSON.stringify(analisarCpf('abc')), '{"valido":false,"mascarado":null}');` }], solution: R`function analisarCpf(texto) {
  const s = String(texto).replace(/\D/g, '');
  const dv = (d) => { let soma = 0; for (let i = 0; i < d.length; i++) soma += d[i] * (d.length + 1 - i); const r = (soma * 10) % 11; return r === 10 ? 0 : r; };
  if (s.length !== 11 || /^(\d)\1{10}$/.test(s)) return { valido: false, mascarado: null };
  const d = s.split('').map(Number);
  const a = dv(d.slice(0, 9)), b = dv([...d.slice(0, 9), a]);
  if (a !== d[9] || b !== d[10]) return { valido: false, mascarado: null };
  return { valido: true, mascarado: s.slice(0, 3) + '.***.***-' + s.slice(9) };
}`, explanation: 'O CPF tem só 10^9 valores válidos: por isso o hash simples é quebrável (3,4 s no laboratório).' },
  { id: 'scod-04-e3', type: 'code', difficulty: 3, points: 25, prompt: 'Implemente §kAnonimato(registros, quase, kAlvo)§: agrupe os registros pela combinação dos campos de §quase§ (lista de nomes). Devolva §{ k, unicos, classes, suprimir }§: §k§ = tamanho do menor grupo; §unicos§ = número de grupos de tamanho 1; §classes§ = número de grupos; §suprimir§ = total de registros em grupos menores que §kAlvo§. Sem registros: lance §Error("sem registros")§.', lang: 'javascript', starter: 'function kAnonimato(registros, quase, kAlvo) {\n  // seu código aqui\n}\n', hints: ['Use um Map com a chave JSON dos valores.', 'Percorra os tamanhos dos grupos.'], tests: [{ name: 'exemplo', code: R`const r = [{ i: '20s', c: '01' }, { i: '20s', c: '01' }, { i: '20s', c: '01' }, { i: '30s', c: '02' }, { i: '30s', c: '03' }, { i: '30s', c: '03' }];
assert.equal(JSON.stringify(kAnonimato(r, ['i', 'c'], 3)), '{"k":1,"unicos":1,"classes":3,"suprimir":3}');
assert.equal(JSON.stringify(kAnonimato(r, ['i'], 3)), '{"k":3,"unicos":0,"classes":2,"suprimir":0}');` }, { name: 'bordas', code: R`assert.equal(JSON.stringify(kAnonimato([{ a: 1 }], ['a'], 2)), '{"k":1,"unicos":1,"classes":1,"suprimir":1}');
assert.throws(() => kAnonimato([], ['a'], 2), 'sem registros');
const igual = Array.from({ length: 5 }, () => ({ a: 'x', b: 'y' }));
assert.equal(JSON.stringify(kAnonimato(igual, ['a', 'b'], 5)), '{"k":5,"unicos":0,"classes":1,"suprimir":0}');` }], solution: R`function kAnonimato(registros, quase, kAlvo) {
  if (!registros.length) throw new Error('sem registros');
  const m = new Map();
  for (const r of registros) { const k = JSON.stringify(quase.map((q) => r[q])); m.set(k, (m.get(k) || 0) + 1); }
  const tamanhos = [...m.values()];
  return { k: Math.min(...tamanhos), unicos: tamanhos.filter((n) => n === 1).length, classes: m.size, suprimir: tamanhos.filter((n) => n < kAlvo).reduce((a, b) => a + b, 0) };
}`, explanation: 'No laboratório: k=1 e 1.998 únicas com idade+CEP+sexo; após generalizar, 21 únicas e 162 registros a suprimir para k ≥ 5.' },
  { id: 'scod-04-e4', type: 'match', difficulty: 2, points: 10, prompt: 'Associe o artigo da LGPD ao tema (texto da publicação original).', pairs: [['Art. 18', 'Direitos do titular'], ['Art. 46', 'Medidas de segurança técnicas e administrativas'], ['Art. 48', 'Comunicação de incidente de segurança'], ['Art. 52', 'Sanções administrativas']], explanation: 'Artigos conferidos na fonte.' },
  { id: 'scod-04-e5', type: 'open', difficulty: 3, points: 10, prompt: 'Projete a privacidade de uma funcionalidade que coleta CPF, e-mail, CEP, data de nascimento e diagnóstico. Cubra minimização, base legal, pseudonimização, retenção, direitos do titular e incidentes, citando as medições do laboratório (e ressalvando que não é aconselhamento jurídico).', model: 'Minimização: coletar só o necessário e declarar a finalidade de cada campo (no modelo, data_nascimento, localizacao_gps e cor_favorita estavam sem finalidade); o diagnóstico é dado sensível e exige hipótese do art. 11, controles reforçados e cuidado com inferência. Registrar base legal e finalidade (ROPA, art. 37), decididas com o jurídico e o encarregado. Pseudonimização do CPF por HMAC com chave protegida em KMS (o SHA-256 simples foi recuperado em 3,4 s e extrapola a ≈ 126 min em 1 núcleo para os 10^9 CPFs) e máscara em logs; k-anonimato com generalização e supressão, verificando diversidade (idade+CEP+sexo tornaram 1.998 de 2.000 pessoas únicas; após generalizar 21; menor diversidade de diagnóstico 1). Retenção por tipo com expurgo automático e exceções por obrigação legal (art. 16). Direitos do art. 18: exportação, correção, eliminação e portabilidade cobrindo todas as fontes, backups e terceiros (o modelo manteve 1 pedido por obrigação legal). Segurança (art. 46) e plano de incidentes: comunicação à ANPD e aos titulares em 3 dias úteis quando houver risco ou dano relevante (Resolução CD/ANPD nº 15/2024). Dados sintéticos fora de produção. Não executado: RIPD, backups e terceiros, atendimento jurídico.', rubric: ['Minimização, sensíveis e base legal', 'Pseudonimização e k-anonimato com medições', 'Retenção e direitos do titular', 'Incidentes e ressalvas'], explanation: 'Resumo da aula.' },
  { id: 'scod-04-e6', type: 'tf', difficulty: 3, points: 10, prompt: 'Dados pseudonimizados com HMAC deixam de ser dados pessoais, pois não há mais ligação com o titular.', answer: false, explanation: 'Com a chave (informação adicional guardada à parte) a ligação é refeita; continuam sendo dados pessoais.' }
]
};

const P = 'secure-p';
export const assessment = {
  id: 'secure', title: 'Avaliação final — Secure coding, APIs, mobile e LGPD', passPct: 70, minutes: 45,
  items: [
    { id: P + '1', type: 'mc', difficulty: 1, points: 10, prompt: 'Qual é o princípio central da validação de entrada em secure coding?', options: ['Bloquear uma lista de entradas perigosas', 'Aceitar apenas o que está em uma lista de permissão e rejeitar o resto', 'Confiar no cliente', 'Validar só no navegador'], answer: 1, explanation: 'Listas de bloqueio falham por variantes.' },
    { id: P + '2', type: 'tf', difficulty: 2, points: 10, prompt: 'Medido: com n=32 a regex vulnerável levou cerca de 212 ms, e o tempo cresceu ≈ 4x a cada +2 caracteres.', answer: true, explanation: 'Crescimento exponencial (2^n).' },
    { id: P + '3', type: 'trace', difficulty: 3, points: 10, prompt: 'Token bucket (capacidade 10, 5 tokens/s) do laboratório.', code: 'rajada de 20: 10 aceitas\napós 1 s: 5 aceitas\napós 10 s parado: 10 aceitas', lang: 'text', steps: [{ q: 'Quantas das 20 requisições da rajada foram recusadas?', answers: ['10'] }, { q: 'Quantos tokens foram repostos em 1 s?', answers: ['5'] }], explanation: '20 − 10 = 10; 5 tokens/s x 1 s.' },
    { id: P + '4', type: 'mc', difficulty: 3, points: 10, prompt: 'Por que o JWT com alg=none foi aceito pelo verificador vulnerável?', options: ['Porque o token era grande', 'Porque ele obedeceu ao algoritmo declarado no cabeçalho', 'Porque tinha exp', 'Porque o segredo era fraco'], answer: 1, explanation: 'O servidor deve fixar o algoritmo.' },
    { id: P + '5', type: 'fill', difficulty: 2, points: 10, prompt: 'Complete a execução segura de comando.', code: "await pexecFile('echo', [[0]], { shell: [[1]] })", answers: [["['checando', host]", "['checando',host]", '[\'checando\', host]'], ['false']], explanation: 'Argumentos separados e sem shell.' },
    { id: P + '6', type: 'bug', difficulty: 3, points: 10, prompt: 'Clique na linha que permite poluição de protótipo.', code: "function mesclar(d, o) {\n  for (const k of Object.keys(o)) {\n    if (typeof o[k] === 'object') { d[k] = d[k] || {}; mesclar(d[k], o[k]); }\n    else d[k] = o[k];\n  }\n}", answer: 3, explanation: 'Não filtra __proto__, constructor e prototype: d["__proto__"] é Object.prototype.' },
    { id: P + '7', type: 'match', difficulty: 2, points: 10, prompt: 'Associe a medição ao tema.', pairs: [['Certificado renovado com a mesma chave aceito', 'Pinning de SPKI'], ['Base64 escapou do scanner mas se decodifica em uma linha', 'Segredos embutidos no app'], ['1.998 de 2.000 pessoas únicas', 'Quase-identificadores e k-anonimato'], ['SHA-256 de CPF recuperado em 3,4 s', 'Pseudonimização insegura']], explanation: 'Medições das aulas 3 e 4.' },
    { id: P + '8', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual o prazo para comunicar à ANPD um incidente que possa causar risco ou dano relevante (Resolução CD/ANPD nº 15/2024)?', options: ['24 horas', '3 dias úteis', '30 dias corridos', '1 ano'], answer: 1, explanation: 'Conferido na página da ANPD; complementação em até 20 dias úteis.' },
    { id: P + '9', type: 'tf', difficulty: 3, points: 10, prompt: 'O laboratório de mobile foi executado em dispositivos Android e iOS reais com MASTG e Frida.', answer: false, explanation: 'Foram apenas modelos locais (pinning e varredura de pacote).' },
    { id: P + '10', type: 'mc', difficulty: 3, points: 10, prompt: 'O que o menor valor de diversidade de diagnósticos igual a 1 indicou no k-anonimato?', options: ['Nada', 'Alguma classe tem um único diagnóstico: quem sabe que alguém está nela infere o dado sensível', 'Que os dados são anônimos', 'Que k é 5'], answer: 1, explanation: 'k-anonimato não impede inferência de atributo.' },
    { id: P + '11', type: 'open', difficulty: 3, points: 10, prompt: 'Faça uma revisão de segurança e privacidade de uma API de saúde com app móvel: entradas, autenticação, tokens, limites, segredos, dados sensíveis e LGPD. Cite medições do curso e o que não foi executado. Não é aconselhamento jurídico.', model: 'Entradas: validação por lista de permissão (caminho resolvido contra a base, host validado e execFile sem shell, regex lineares com limite de tamanho, mesclagem sem __proto__, valores monetários em inteiros). Autenticação: OAuth com PKCE; JWT com algoritmo fixado, exp, iss e aud, assinatura assimétrica com rotação; limite de taxa por token bucket com 429; chaves de API só com hash. App móvel: sem segredos embutidos, credenciais no Keystore/Keychain, TLS com pinning de SPKI e pin de reserva, deep links e WebViews restritos, MASVS como checklist. Dados de saúde são sensíveis (art. 11): minimização, base legal e finalidade registradas, pseudonimização por HMAC com chave em KMS, máscara em logs, k-anonimato com verificação de diversidade para analytics, retenção e expurgo, direitos do art. 18 em todas as fontes e plano de incidentes com comunicação em 3 dias úteis. Medições: ReDoS 212 ms (n=32), alg=none e confusão de algoritmo aceitos na vulnerável, token bucket 10/5/10, pin de SPKI, Base64 decodificável, 1.998 de 2.000 únicas, SHA-256 de CPF em 3,4 s. Não executado: dispositivos reais, OAuth/OIDC completo, RIPD, backups e terceiros, consultoria jurídica.', rubric: ['Entradas e autenticação', 'Mobile e segredos', 'Privacidade e dados sensíveis', 'Medições e limites'], explanation: 'Resumo do projeto integrador.' },
    { id: P + '12', type: 'mc', difficulty: 3, points: 10, prompt: 'Qual é a forma mais adequada de pseudonimizar um CPF para junções entre tabelas?', options: ['SHA-256 simples', 'Base64', 'HMAC com chave secreta guardada à parte', 'Truncar os 3 primeiros dígitos apenas'], answer: 2, explanation: 'Sem a chave não há como testar candidatos (medido: 0 acertos).' }
  ]
};

export const project = {
  id: 'privacidade-por-design', name: 'Privacidade por design: API segura, app móvel analisado e dados pessoais protegidos', lv: 'M', stack: 'Node.js, node:test, node:crypto, OWASP ASVS/MASVS, LGPD (conteúdo técnico)', ds: ['secure'],
  desc: 'Projete e implemente (com **dados 100% sintéticos**) uma **API que trata dados pessoais e sensíveis**: **validações por lista de permissão**, **JWT com algoritmo fixado e claims validadas**, **PKCE na autorização**, **limite de taxa**, **chaves de API com hash**, **pseudonimização por HMAC**, **máscara em logs**, **retenção com expurgo**, **exportação e eliminação por titular** e **k-anonimato com verificação de diversidade**; **analise o app móvel cliente pelo MASVS** (**pinning de SPKI e varredura de segredos no pacote em modelos locais**) e **entregue o relatório** com **medições, riscos residuais e o que não foi executado** (**sem pretender ser aconselhamento jurídico**).',
  rf: ['Módulo de validação (caminho, host, entradas) com testes de ataque e defesa', 'Verificador JWT seguro e testes de alg=none, confusão de algoritmo, expiração, emissor e audiência', 'PKCE com vetor de teste da RFC, token bucket e chaves de API com hash', 'Inventário de dados pessoais com finalidade, base legal (registrada para validação jurídica), retenção e sensibilidade', 'Pseudonimização por HMAC, máscara de CPF e e-mail em logs e testes de reversão por força bruta do hash simples', 'Exportação e eliminação por titular cobrindo todas as fontes, com exceção de retenção por obrigação legal documentada', 'Análise k-anonimato (k, únicos, supressão) e diversidade sobre um conjunto sintético', 'Modelo de pinning de SPKI com pin de reserva e varredura de segredos em um pacote sintético', 'Plano de resposta a incidentes alinhado ao prazo da ANPD e relatório com limites e riscos residuais'],
  rnf: ['Somente dados sintéticos e localhost', 'Nenhum segredo real no repositório', 'Testes reproduzíveis por comandos documentados', 'Declaração explícita de que o conteúdo não é aconselhamento jurídico e que decisões de base legal cabem ao jurídico/encarregado'],
  ac: ['Cada ataque funciona na versão vulnerável e falha na corrigida', 'O token forjado (alg=none e confusão de algoritmo) é recusado', 'A reversão do hash simples de CPF é demonstrada e o HMAC resiste', 'Exportação e eliminação por titular passam em testes e documentam as retenções', 'O relatório informa o que não foi executado (dispositivos reais, RIPD, backups e terceiros)'],
  ch: ['Escrever um RIPD resumido para a funcionalidade e revisá-lo com um jurídico', 'Executar um teste de aplicativo de treino do MASTG em emulador', 'Adicionar l-diversidade e t-proximidade ao relatório de anonimização', 'Implementar rotação de refresh tokens com detecção de reutilização']
};
