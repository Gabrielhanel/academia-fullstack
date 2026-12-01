// C7.4 — Secure coding e LGPD. Aulas 1 e 2 (secure coding; segurança de APIs).
const R = String.raw;

export const REF = {
  csInput: { title: 'OWASP Cheat Sheet — Input Validation', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html', kind: 'guia' },
  csOsCommand: { title: 'OWASP Cheat Sheet — OS Command Injection Defense', url: 'https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html', kind: 'guia' },
  csProtoPoll: { title: 'OWASP Cheat Sheet — Prototype Pollution Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html', kind: 'guia' },
  csFileUpload: { title: 'OWASP — Path Traversal', url: 'https://owasp.org/www-community/attacks/Path_Traversal', kind: 'doc' },
  redos: { title: 'OWASP — Regular expression Denial of Service (ReDoS)', url: 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS', kind: 'doc' },
  cwe22: { title: 'CWE-22: Path Traversal', url: 'https://cwe.mitre.org/data/definitions/22.html', kind: 'norma' },
  cwe78: { title: 'CWE-78: OS Command Injection', url: 'https://cwe.mitre.org/data/definitions/78.html', kind: 'norma' },
  cwe1321: { title: 'CWE-1321: Prototype Pollution', url: 'https://cwe.mitre.org/data/definitions/1321.html', kind: 'norma' },
  sei: { title: 'OWASP Secure Coding Practices — Quick Reference Guide', url: 'https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/', kind: 'guia' },
  nodeSecurity: { title: 'Node.js — Security best practices', url: 'https://nodejs.org/en/learn/getting-started/security-best-practices', kind: 'guia' },
  nodeChild: { title: 'Node.js — child_process (execFile)', url: 'https://nodejs.org/api/child_process.html', kind: 'doc' },
  rfc7519: { title: 'RFC 7519 — JSON Web Token (JWT)', url: 'https://datatracker.ietf.org/doc/html/rfc7519', kind: 'rfc' },
  rfc8725: { title: 'RFC 8725 — JSON Web Token Best Current Practices', url: 'https://datatracker.ietf.org/doc/html/rfc8725', kind: 'rfc' },
  rfc7636: { title: 'RFC 7636 — PKCE', url: 'https://datatracker.ietf.org/doc/html/rfc7636', kind: 'rfc' },
  rfc9700: { title: 'RFC 9700 — Best Current Practice for OAuth 2.0 Security', url: 'https://datatracker.ietf.org/doc/html/rfc9700', kind: 'rfc' },
  csRest: { title: 'OWASP Cheat Sheet — REST Security', url: 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html', kind: 'guia' }
};

export const lessonsA = [
{
  id: 'scod-01', moduleId: 'm1', order: 1, minutes: 95, tags: ['secure coding', 'validação de entrada', 'path traversal', 'injeção de comando', 'ReDoS', 'prototype pollution', 'eval', 'dinheiro'],
  title: 'Secure coding: validar, restringir e falhar com segurança, com seis falhas reproduzidas e corrigidas',
  objectives: ['Aplicar os princípios de secure coding (validação por lista de permissão, menor privilégio, falha segura)', 'Reconhecer e corrigir path traversal, injeção de comando, ReDoS, poluição de protótipo e uso de eval', 'Medir o crescimento exponencial de uma regex vulnerável e escolher uma alternativa', 'Evitar erros de lógica comuns, como dinheiro em ponto flutuante'],
  intro: R`**Secure coding** **não é um conjunto de ferramentas: é o hábito de tratar cada entrada como hostil e cada operação como uma decisão de segurança.** **A maioria das falhas graves é banal**: **concatenar um caminho, montar um comando, aceitar uma regex ruim.** **Aqui você reproduz seis falhas** (**em código local, com payloads inofensivos**) **e escreve a versão corrigida de cada uma.**`,
  theory: R`### Princípios
1. **Valide por lista de permissão** (***allowlist***): **defina o que é aceito (tipo, tamanho, formato, intervalo) e rejeite o resto**; **listas de bloqueio falham por variantes.**
2. **Canonicalize antes de validar** (**resolva §..§, codificações, maiúsculas, symlinks**) **e valide o resultado.**
3. **Menor privilégio** (**processo, usuário de banco, token, permissões de arquivo**).
4. **Falhe de forma segura** (**negue por padrão, erro genérico para o cliente, detalhe no log**).
5. **Não confie no cliente** (**preço, papel, dono: vêm do servidor**) (**C7.1**).
6. **Separe dados de código** (**consultas parametrizadas, argumentos em vez de strings de comando, templates com escape**).
7. **Use bibliotecas e APIs seguras por padrão** **e mantenha dependências atualizadas.**
8. **Simplicidade e revisão**: **código complexo esconde falhas**; **revise e teste os casos de abuso, não só os felizes.**

### Falha 1 — Path traversal (medido)
**Código vulnerável:** §fs.readFileSync(path.join(base, nome))§. **Com §nome = "../segredo.txt"§ o laboratório leu um arquivo FORA da pasta permitida.** **Correção:** **resolver e comparar com a raiz real:**
§§§
const raiz = fs.realpathSync(base);
const alvo = path.resolve(raiz, nome);
if (alvo !== raiz && !alvo.startsWith(raiz + path.sep)) throw new Error('fora do diretório permitido');
const real = fs.realpathSync(alvo);                 // segue symlinks
if (!real.startsWith(raiz + path.sep)) throw new Error('fora do diretório permitido (symlink)');
§§§
**Medido:** **a corrigida recusou §../§, um *symlink* para fora e um nome com byte nulo (§\0§).** **Mais defesas:** **não usar o nome do usuário no sistema de arquivos** (**use um identificador mapeado**), **permissões mínimas do processo, e *chroot*/contêiner somente leitura.**

### Falha 2 — Injeção de comando (medido)
**Código vulnerável:** §exec('echo checando ' + host)§. **Com §host = "x; echo INJETADO"§ o shell executou DOIS comandos** (**a saída continha a linha §INJETADO§**). **Correção:** **evitar o shell**: §execFile('echo', ['checando', host])§ **(argumentos separados, sem interpretação de metacaracteres)** **e validar o formato** (**§/^[A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?$/§**). **Medido:** **a corrigida recusou o host malicioso e aceitou §servidor.exemplo.test§.** **Ainda melhor: use bibliotecas nativas em vez de chamar programas** **(DNS, HTTP, compressão).** **Atenção:** **um argumento que começa com §-§ pode virar opção do programa** (***argument injection***): **use §--§ para encerrar opções quando o programa suportar e valide.**

### Falha 3 — ReDoS (medido)
**Expressões regulares com repetições aninhadas ou ambíguas** (§^(a+)+$§, §^([a-zA-Z0-9]+)+@...§) **têm backtracking exponencial** **em entradas que quase casam.** **Medido** (**entrada §"a"×n + "!"§ contra §/^([a-zA-Z0-9]+)+@exemplo\.test$/§):**
| n | tempo (ms) |
|---|---|
| **20** | **0,67** |
| **26** | **3,3** |
| **28** | **15** |
| **30** | **54** |
| **32** | **212** |
**Cerca de 4× a cada +2 caracteres (2ⁿ).** **Extrapolando: n=40 ≈ 14 s; n=50 ≈ 4 h**: **uma única requisição pode travar o laço de eventos do Node** (**single-thread: o servidor para de responder a todos**). **Correções:** **regex linear sem aninhamento ambíguo (§^[a-zA-Z0-9]+@exemplo\.test$§: ~0,02 ms; 100.000 caracteres em 0,15 ms)**, **limitar o tamanho da entrada ANTES (≤ 254 para e-mail)**, **usar um motor de tempo linear (RE2)** **ou validar sem regex**, **e testar regexes** (**ferramentas de detecção, fuzzing**). **A mesma regra vale para validadores copiados da internet.**

### Falha 4 — Poluição de protótipo (medido)
**Em JavaScript, §Object.prototype§ é herdado por todos os objetos.** **Uma função de mesclagem recursiva que copia a chave §__proto__§ de um JSON** (§{"__proto__":{"admin":true}}§) **altera o protótipo global: depois disso, §({}).admin === true§ em qualquer objeto novo**, **o que pode contornar verificações de permissão e até levar à execução de código em certas bibliotecas.** **Medido:** **a vulnerável poluiu; a corrigida ignora §__proto__§, §constructor§ e §prototype§ e manteve a mesclagem normal.** **Outras defesas:** **objetos sem protótipo** (§Object.create(null)§), **§Map§ para dicionários dinâmicos, §Object.hasOwn§ nas verificações, validação de esquema (rejeitar chaves inesperadas), §node --disable-proto=delete§ como camada adicional** e **atualizar bibliotecas de merge/clone.**

### Falha 5 — eval e geração dinâmica de código (medido)
**§eval(entrada)§ (e §new Function§, §vm§ sem isolamento real) executa código do usuário.** **Medido:** **a "calculadora" vulnerável calculou §2+3*4§ = 14, mas também executou §globalThis.__marca = 1§** (**uma variável global foi alterada**; **poderia ser qualquer coisa**). **Correção:** **um *parser* próprio de expressões** (**números e operadores, com recusa do resto**) **ou uma biblioteca de expressões sem acesso ao ambiente.** **Nunca use §eval§ com dados externos.** **Mesmo princípio vale para *templates* de servidor, desserialização de formatos que instanciam objetos (§yaml.load§ inseguro, §pickle§, Java *serialization*) e *plugins*.**

### Falha 6 — Dinheiro em ponto flutuante (lógica)
**§0.1 + 0.2§ = §0.30000000000000004§** (**medido**). **Em preços, impostos e saldos isso gera diferenças, fraudes por arredondamento e testes instáveis.** **Use inteiros na menor unidade** (**centavos: 10 + 20 = 30**), **ou decimais exatos (§BigInt§, bibliotecas decimais)**, **e defina a regra de arredondamento.** **Também verifique §sinal§, §zero§ e *overflow* nas entradas numéricas** (**valores negativos em quantidade ou transferência**).

### Outros riscos comuns (análise)
- **Desserialização insegura**, **XXE em XML**, **SSRF** (**C7.2**), **upload de arquivos** (**tipo real, tamanho, nome gerado, armazenamento fora da raiz web, varredura**), ***race conditions* e TOCTOU** (**verificar e usar em passos separados**), **mensagens de erro**, **logs com dados sensíveis**, **dependências** (**cadeia de suprimentos: *lockfile*, auditoria, atualização**).

### Ferramentas e processo
**Análise estática** (**ESLint com regras de segurança, Semgrep, CodeQL**), **verificação de dependências** (§npm audit§, Dependabot), **revisão de código com checklist de segurança**, **testes de abuso e *fuzzing***, **CI que falha em achados críticos.** **Não executado neste curso:** **Semgrep, CodeQL, fuzzers.** **Referências de padrão: OWASP Secure Coding Practices e as *cheat sheets* do OWASP.**

### Executado e não executado
**Executado:** **seis falhas e correções com testes (§node --test§), e a medição de ReDoS.** **Não executado:** **desserialização, XXE, upload, TOCTOU, Semgrep/CodeQL, fuzzing, RE2.**`,
  concepts: [
    { term: 'Lista de permissão', def: 'Conjunto explícito de entradas ou valores aceitos; tudo o que não está nela é rejeitado.' },
    { term: 'Canonicalização', def: 'Conversão de uma entrada à sua forma normal (caminhos, codificações) antes de validar.' },
    { term: 'Path traversal', def: 'Acesso a arquivos fora do diretório permitido por meio de sequências como ../ ou links simbólicos.' },
    { term: 'ReDoS', def: 'Negação de serviço causada por expressões regulares com backtracking exponencial.' },
    { term: 'Poluição de protótipo', def: 'Alteração de Object.prototype por entrada maliciosa, afetando todos os objetos do programa.' },
    { term: 'Falha segura', def: 'Comportamento em que, diante de erro ou ambiguidade, o sistema nega o acesso em vez de permitir.' },
    { term: 'Argument injection', def: 'Injeção em que um valor é interpretado como opção do programa chamado.' },
    { term: 'TOCTOU', def: 'Condição de corrida entre verificar uma propriedade e usá-la, que permite alterá-la no intervalo.' }
  ],
  examples: R`**Analogia:** **secure coding é como cozinhar com alérgicos no salão**: **você confere cada ingrediente (validar), não usa a mesma tábua para tudo (separar dados e código), mantém a faca afiada só para quem precisa (menor privilégio) e, se algo der errado, para a cozinha (falhar com segurança).** **Uma regex ruim é uma receita que, com um ingrediente estranho, leva horas e trava a cozinha inteira.**

**Exemplo concreto (medido):** **com §n=32§ a regex vulnerável levou 212 ms; com a entrada de 100.000 caracteres a segura levou 0,15 ms**; **e o mesmo §"x; echo INJETADO"§ executou dois comandos com §exec§ e foi recusado com §execFile§ e validação.**`,
  code: [
    { title: 'Execução de comando sem shell e com validação (seguro.mjs)', lang: 'javascript', code: R`import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const pexecFile = promisify(execFile);

export async function checarSeguro(host) {
  if (!/^[A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?$/.test(host)) throw new Error('host inválido');
  return (await pexecFile('echo', ['checando', host])).stdout.trim();   // argumentos separados: sem shell
}`, notes: [{ l: 5, t: 'Lista de permissão do formato do host.' }, { l: 6, t: 'execFile não interpreta ;, | nem $().' }] },
    { title: 'Mesclagem segura contra poluição de protótipo', lang: 'javascript', code: R`export function mesclarSeguro(destino, origem) {
  for (const k of Object.keys(origem)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (origem[k] && typeof origem[k] === 'object' && !Array.isArray(origem[k])) {
      destino[k] = Object.hasOwn(destino, k) && typeof destino[k] === 'object' ? destino[k] : {};
      mesclarSeguro(destino[k], origem[k]);
    } else destino[k] = origem[k];
  }
  return destino;
}`, notes: [{ l: 3, t: 'Chaves perigosas são ignoradas.' }, { l: 5, t: 'hasOwn evita herdar de Object.prototype.' }] }
  ],
  bestPractices: ['Valide por lista de permissão, canonicalize antes e limite tamanho e formato.', 'Evite shell: use execFile com argumentos e bibliotecas nativas.', 'Resolva caminhos, compare com a raiz real e trate symlinks e bytes nulos.', 'Escreva regexes lineares, limite o tamanho da entrada e considere RE2.', 'Bloqueie __proto__, constructor e prototype ou use Map e objetos sem protótipo.', 'Nunca use eval com dados externos; use parsers restritos.', 'Represente dinheiro em inteiros ou decimais exatos e teste casos de abuso.'],
  mistakes: ['Concatenar nomes de arquivos e comandos com entrada do usuário.', 'Validar antes de canonicalizar.', 'Copiar regexes da internet sem testar.', 'Mesclar objetos de JSON externo sem filtrar chaves.', 'Usar eval ou new Function com dados do usuário.', 'Float para dinheiro.', 'Confiar só em testes do caminho feliz.'],
  market: R`**Secure coding** **é o que as revisões de código e as auditorias mais cobram**; **mostrar que você reconhece e corrige path traversal, injeção de comando e ReDoS** **é diferencial em vagas de backend.**`,
  summary: R`Secure coding valida por lista de permissão, canonicaliza, aplica menor privilégio e falha com segurança. Seis falhas foram reproduzidas e corrigidas: path traversal (leitura de ../segredo.txt contra recusa de ../, symlink e byte nulo), injeção de comando (dois comandos executados contra execFile e validação), ReDoS (0,67 ms em n=20 a 212 ms em n=32, cerca de 4x a cada +2 caracteres, contra 0,02 ms da regex segura), poluição de protótipo (({}).admin virou true contra mesclagem segura), eval (variável global alterada contra parser restrito) e dinheiro em float (0,1+0,2 = 0.30000000000000004 contra centavos). Semgrep, CodeQL, fuzzing, desserialização e upload não foram executados.`,
  refs: [REF.csInput, REF.csOsCommand, REF.csProtoPoll, REF.redos, REF.cwe22, REF.cwe78, REF.cwe1321, REF.sei, REF.nodeSecurity, REF.nodeChild],
  cards: [
    { q: 'Por que execFile é mais seguro que exec?', a: 'Passa argumentos separados sem shell, então ; | e $() não são interpretados (no laboratório, "x; echo INJETADO" não executou o segundo comando).' },
    { q: 'O que torna uma regex vulnerável a ReDoS?', a: 'Repetições aninhadas ou ambíguas, com backtracking exponencial; medido: ≈ 4x a cada +2 caracteres, 212 ms com n=32.' },
    { q: 'O que é poluição de protótipo?', a: 'Alterar Object.prototype por uma chave como __proto__, afetando todos os objetos; bloqueie essas chaves ou use Map e objetos sem protótipo.' },
    { q: 'Como evitar path traversal?', a: 'Resolver o caminho, compará-lo com a raiz real (inclusive após realpath para symlinks) e rejeitar bytes nulos.' }
  ]
},
{
  id: 'scod-02', moduleId: 'm1', order: 2, minutes: 95, tags: ['segurança de APIs', 'JWT', 'OAuth 2.0', 'PKCE', 'rate limiting', 'chaves de API', 'alg none', 'confusão de algoritmo'],
  title: 'Segurança de APIs: JWT sem armadilhas, OAuth 2.0 com PKCE, limites de taxa e chaves de API',
  objectives: ['Validar JWT corretamente (algoritmo fixo, assinatura, exp, iss, aud) e reconhecer os ataques alg=none e confusão de algoritmo', 'Explicar o OAuth 2.0 com PKCE e verificar o code_challenge com o vetor da RFC', 'Implementar limite de taxa por token bucket e medir seu comportamento', 'Gerar, guardar e conferir chaves de API sem expor segredos'],
  intro: R`**A autenticação e o controle de uso de uma API são os pontos mais atacados.** **O JWT é popular e frequentemente mal usado**: **aceitar o algoritmo que o token pede é uma falha clássica.** **Aqui você implementa um verificador vulnerável e um corrigido, reproduz os ataques e mede o limite de taxa.** **Tudo local, com tokens e chaves sintéticos.**`,
  theory: R`### JWT: o que é e o que NÃO é
**JWT** (**RFC 7519**): **três partes em Base64url: cabeçalho (§alg§, §typ§), *payload* (*claims*: §sub§, §iss§, §aud§, §exp§...) e assinatura.** **O conteúdo é apenas codificado: qualquer um lê.** **Não ponha dados sensíveis no payload** (**a assinatura garante integridade, não sigilo; para sigilo existe JWE**). **Boas práticas oficiais:** **RFC 8725** (***JWT Best Current Practices***).

### Ataque 1 — alg=none (medido)
**O cabeçalho informa o algoritmo, e um verificador ingênuo obedece.** **Um token com §{"alg":"none"}§ e sem assinatura, com §papel: admin§:** **a vulnerável aceitou e leu §papel = admin§**; **a corrigida respondeu "algoritmo não permitido".** **Regra: o servidor decide o algoritmo; o cabeçalho nunca.**

### Ataque 2 — confusão de algoritmo RS256/HS256 (medido)
**A API usa RS256** (**assinatura com chave privada; verificação com a pública, que é pública**). **O atacante cria um token HS256 e usa a chave pública (como texto) como segredo HMAC.** **Um verificador que escolhe o algoritmo pelo cabeçalho e usa "a chave configurada" valida o HMAC com a chave pública, e aceita.** **Medido:** **o token forjado virou §admin§ na vulnerável; a corrigida, com §alg§ fixado em RS256, recusou ("algoritmo não permitido"), e o token legítimo continuou válido.**

### Validar as *claims* (medido)
**Assinatura válida não basta.** **Exija:** §exp§ **(expiração; tokens curtos, minutos)**, §nbf§, §iss§ **(emissor esperado)**, §aud§ **(esta API)**. **Medido:** **a vulnerável aceitou token expirado; a corrigida recusou expirado, audiência diferente, emissor diferente, token sem §exp§ e payload adulterado (§assinatura inválida§).** **Use comparação em tempo constante (§timingSafeEqual§), limite o tamanho do token** (**4 KiB no laboratório**) **e rejeite formatos inesperados.**

### Segredos fracos (medido)
**HS256 com segredo curto ou previsível é quebrável offline** (**o atacante tem o token e testa segredos**). **Medido:** **o segredo §secret123§ foi recuperado por dicionário em 130 tentativas e 3 ms (~38 mil/s com o §createHmac§ do Node, longe do limite de hardware).** **Use segredos aleatórios de ≥ 256 bits** (**2²⁵⁶ possibilidades: inviável**) **ou, melhor, assinatura assimétrica** (**RS256/ES256/EdDSA**) **quando vários serviços verificam**, **com rotação de chaves e §kid§ no cabeçalho** (**só para escolher entre chaves já conhecidas, nunca para buscar chaves arbitrárias nem montar caminhos de arquivo**).

### Revogação, armazenamento e sessão
**JWT é *stateless*: revogar antes do §exp§ exige lista de revogação ou *tokens* curtos + *refresh tokens* revogáveis** (**rotação de refresh token com detecção de reutilização**). **Onde guardar no navegador:** **§localStorage§ é legível por XSS; cookie §HttpOnly§+§Secure§+§SameSite§ protege do XSS, mas exige defesa contra CSRF (C7.2)**: **escolha conscientemente**. **Para sessões de aplicações web tradicionais, sessão no servidor com ID aleatório costuma ser mais simples e revogável.**

### OAuth 2.0 e OIDC com PKCE
**OAuth 2.0 delega acesso sem entregar a senha**; **OIDC acrescenta identidade (ID token).** **O fluxo recomendado para aplicativos públicos (SPA, mobile) e hoje para todos os clientes é o *Authorization Code* com PKCE** (**RFC 7636; RFC 9700, as práticas atuais de segurança do OAuth, desaconselham o fluxo implícito**). **PKCE:** **o cliente cria um §code_verifier§ aleatório e envia o §code_challenge = BASE64URL(SHA-256(verifier))§ na autorização; na troca do código, envia o verifier; o servidor confere.** **Quem roubar o código não tem o verifier.** **Medido:** **o vetor do Apêndice B da RFC 7636 confere** (**verifier §dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk§ → challenge §E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM§**); **um verifier aleatório de 32 bytes tem 43 caracteres.** **Cuidados:** **validar §state§ (CSRF do fluxo), URIs de redirecionamento exatas, escopos mínimos, tokens de acesso de curta duração.** **Não executado:** **um servidor OAuth/OIDC completo.**

### Limite de taxa (medido)
**O ***token bucket*** tem capacidade C e repõe R tokens por segundo; cada requisição gasta um.** **Medido (C=10, R=5/s, relógio simulado):** **rajada de 20 → 10 aceitas; após 1 s → 5; após 10 s parado → 10 (volta à capacidade).** **Isso permite rajadas curtas e limita a taxa média.** **Escolha a chave do limite** (**IP, usuário, chave de API; atrás de NAT o IP agrupa muita gente**), **devolva §429§ com §Retry-After§, limite também custo/tamanho, aplique limites mais rígidos em login e recuperação de senha, e implemente no gateway/proxy (C6.3) e na aplicação.** **Em várias instâncias, o contador precisa ser compartilhado (Redis)**: **o modelo local não cobre.**

### Chaves de API (medido)
**Chave = identificação + segredo.** **Formato do laboratório: §ak_<id 12 hex>_<segredo 43 caracteres>§ (59 caracteres).** **O servidor guarda apenas o §id§ e o SHA-256 do segredo**: **chaves aleatórias de 256 bits dispensam hash lento** (**diferente de senhas humanas**). **A conferência usa §timingSafeEqual§; chave adulterada e id desconhecido foram recusados.** **Boas práticas:** **mostrar a chave uma única vez, permitir rotação e revogação, escopo mínimo por chave, expiração, registro de uso, prefixo reconhecível para scanners de segredos** (**C7.3**), **nunca na URL** (**vai para logs**) e **detecção de uso anômalo.**

### mTLS e outros
**mTLS** (**cliente também apresenta certificado**) **para serviço-a-serviço** (**C6.3 mostrou TLS; mTLS não foi executado**); **assinatura de requisições (HMAC)** **para *webhooks*: verifique assinatura e carimbo de tempo** (**evita repetição**). **Padrão geral: autentique, autorize (C7.1), valide entradas (aula anterior), limite e registre.**

### Executado e não executado
**Executado:** **JWT vulnerável e corrigido (alg none, confusão, claims, segredo fraco), PKCE, token bucket, chaves de API.** **Não executado:** **servidor OAuth/OIDC, JWE, refresh token com rotação, mTLS, Redis para limite distribuído, API gateway.**`,
  concepts: [
    { term: 'JWT', def: 'Token compacto com cabeçalho, claims e assinatura, que carrega afirmações verificáveis.' },
    { term: 'alg=none', def: 'Ataque em que o token declara não ter assinatura e um verificador ingênuo o aceita.' },
    { term: 'Confusão de algoritmo', def: 'Ataque em que a chave pública de um esquema assimétrico é usada como segredo HMAC em um verificador que obedece ao cabeçalho.' },
    { term: 'PKCE', def: 'Extensão do OAuth 2.0 em que o cliente prova a posse de um verifier ligado ao code_challenge, protegendo o código de autorização.' },
    { term: 'Token bucket', def: 'Algoritmo de limite de taxa com capacidade e reposição constante de tokens.' },
    { term: 'Refresh token', def: 'Credencial de longa duração usada para obter novos tokens de acesso, que deve ser revogável e rotacionada.' },
    { term: 'Escopo (OAuth)', def: 'Permissão específica que um token de acesso concede.' },
    { term: 'Audiência (aud)', def: 'Claim que indica para qual serviço o token foi emitido.' }
  ],
  examples: R`**Analogia:** **o JWT é um crachá com foto e carimbo.** **alg=none é aceitar um crachá sem carimbo porque ele próprio diz "não preciso de carimbo".** **A confusão de algoritmo é aceitar um carimbo falso porque o crachá diz "fui carimbado com o selo público da empresa", que qualquer um possui.** **O limite de taxa é a catraca que deixa passar 10 pessoas de uma vez e depois uma a cada 0,2 s.**

**Exemplo concreto (medido):** **um token HS256 assinado com a chave pública virou §admin§ na vulnerável e foi recusado na corrigida; o segredo §secret123§ caiu em 3 ms; e o token bucket aceitou 10, 5 e 10 de 20 requisições nas três janelas.**`,
  code: [
    { title: 'Verificador JWT seguro (api.mjs, trecho)', lang: 'javascript', code: R`export function verificarSeguro(token, { alg, chave, iss, aud, agora = Math.floor(Date.now() / 1000) }) {
  if (typeof token !== 'string' || token.length > 4096) throw new Error('token inválido');
  const [h, p, s] = token.split('.');
  const header = JSON.parse(Buffer.from(h, 'base64url').toString());
  if (header.alg !== alg) throw new Error('algoritmo não permitido');       // o servidor decide
  // ... verifica a assinatura (HMAC com timingSafeEqual ou crypto.verify para RS256)
  const c = JSON.parse(Buffer.from(p, 'base64url').toString());
  if (typeof c.exp !== 'number' || c.exp <= agora) throw new Error('token expirado');
  if (c.iss !== iss) throw new Error('emissor inválido');
  if (c.aud !== aud) throw new Error('audiência inválida');
  return c;
}`, notes: [{ l: 5, t: 'Nunca obedeça ao alg do cabeçalho.' }, { l: 8, t: 'exp é obrigatório.' }] },
    { title: 'Token bucket com relógio injetável', lang: 'javascript', code: R`export class TokenBucket {
  constructor(capacidade, repoeSegundo, agora = () => Date.now()) { Object.assign(this, { capacidade, repoeSegundo, agora, tokens: capacidade, ult: agora() }); }
  tentar(custo = 1) {
    const t = this.agora();
    this.tokens = Math.min(this.capacidade, this.tokens + ((t - this.ult) / 1000) * this.repoeSegundo);
    this.ult = t;
    if (this.tokens >= custo) { this.tokens -= custo; return true; }
    return false;
  }
}`, notes: [{ l: 1, t: 'Injetar o relógio torna o teste determinístico.' }, { l: 5, t: 'Reposição proporcional ao tempo decorrido, limitada à capacidade.' }] }
  ],
  bestPractices: ['Fixe o algoritmo no servidor e nunca aceite none ou o alg do cabeçalho.', 'Valide assinatura, exp, nbf, iss e aud e limite o tamanho do token.', 'Use segredos aleatórios de 256 bits ou assinatura assimétrica com rotação por kid.', 'Use tokens de acesso curtos, refresh tokens rotacionados e revogação.', 'Use Authorization Code com PKCE, state, redirecionamentos exatos e escopos mínimos.', 'Aplique limite de taxa por chave adequada com 429 e Retry-After, mais rígido em login.', 'Guarde só o hash das chaves de API, mostre-as uma vez e permita rotação e revogação.'],
  mistakes: ['Aceitar o algoritmo do cabeçalho e o none.', 'Não validar exp, iss e aud.', 'HS256 com segredo curto ou previsível.', 'Dados sensíveis no payload do JWT.', 'Fluxo implícito e redirecionamentos por prefixo.', 'Chaves de API na URL ou guardadas em texto claro.', 'Limite de taxa só por IP atrás de NAT.'],
  market: R`**JWT, OAuth e limites de taxa** **são assunto de qualquer API moderna**; **explicar alg=none, confusão de algoritmo e PKCE** **é pergunta recorrente em entrevistas de segurança e backend.**`,
  summary: R`Um verificador JWT seguro fixa o algoritmo no servidor e valida assinatura, exp, iss e aud. Medido: o token alg=none virou admin na vulnerável e foi recusado na corrigida; um token HS256 assinado com a chave pública também virou admin na vulnerável; a vulnerável aceitou token expirado; o segredo secret123 caiu em 130 tentativas (3 ms). O PKCE confere com o vetor da RFC 7636; o token bucket (10, 5/s) aceitou 10, 5 e 10 requisições nas três janelas; chaves de API guardam só o SHA-256 do segredo. Servidor OAuth/OIDC, JWE, mTLS e limite distribuído não foram executados.`,
  refs: [REF.rfc7519, REF.rfc8725, REF.rfc7636, REF.rfc9700, REF.csRest],
  cards: [
    { q: 'Por que não aceitar o alg do cabeçalho do JWT?', a: 'Permite alg=none e a confusão RS256/HS256; o servidor deve fixar o algoritmo esperado.' },
    { q: 'Como o PKCE protege o código de autorização?', a: 'O cliente prova a posse do code_verifier cujo SHA-256 foi enviado como code_challenge; quem roubar o código não tem o verifier.' },
    { q: 'O que o token bucket permite?', a: 'Rajadas até a capacidade e uma taxa média limitada pela reposição (medido: 10, depois 5 após 1 s).' },
    { q: 'Por que o hash das chaves de API pode ser rápido?', a: 'Porque o segredo tem 256 bits aleatórios; o hash lento serve para senhas humanas de baixa entropia.' }
  ]
}
];
