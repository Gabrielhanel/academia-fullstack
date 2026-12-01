// C7.4 — Secure coding e LGPD. Aulas 3 e 4 (segurança mobile; LGPD para desenvolvedores).
const R = String.raw;

export const REF2 = {
  masvs: { title: 'OWASP MASVS — Mobile Application Security Verification Standard', url: 'https://mas.owasp.org/MASVS/', kind: 'norma' },
  mastg: { title: 'OWASP MASTG — Mobile Application Security Testing Guide', url: 'https://mas.owasp.org/MASTG/', kind: 'guia' },
  mobileTop10: { title: 'OWASP Mobile Top 10', url: 'https://owasp.org/www-project-mobile-top-10/', kind: 'doc' },
  androidKeystore: { title: 'Android Developers — Android Keystore system', url: 'https://developer.android.com/privacy-and-security/keystore', kind: 'doc' },
  androidNetSec: { title: 'Android Developers — Network security configuration', url: 'https://developer.android.com/privacy-and-security/security-config', kind: 'doc' },
  appleKeychain: { title: 'Apple Developer — Keychain services', url: 'https://developer.apple.com/documentation/security/keychain-services', kind: 'doc' },
  appleAts: { title: 'Apple Developer — App Transport Security', url: 'https://developer.apple.com/documentation/security/preventing-insecure-network-connections', kind: 'doc' },
  csMobile: { title: 'OWASP Cheat Sheet — Mobile Application Security', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Mobile_Application_Security_Cheat_Sheet.html', kind: 'guia' },
  csPinning: { title: 'OWASP Cheat Sheet — Pinning', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Pinning_Cheat_Sheet.html', kind: 'guia' },
  lgpd: { title: 'Lei nº 13.709/2018 (LGPD) — texto da publicação original (Câmara dos Deputados)', url: 'https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-publicacaooriginal-156212-pl.html', kind: 'norma' },
  anpd: { title: 'ANPD — Autoridade Nacional de Proteção de Dados', url: 'https://www.gov.br/anpd/pt-br', kind: 'doc' },
  anpdIncidente: { title: 'ANPD — Comunicação de incidente de segurança (Resolução CD/ANPD nº 15/2024)', url: 'https://www.gov.br/anpd/pt-br/assuntos/incidente-de-seguranca', kind: 'doc' },
  csPrivacy: { title: 'OWASP — Privacy Risks (Top 10 Privacy Risks)', url: 'https://owasp.org/www-project-top-10-privacy-risks/', kind: 'doc' },
  csLogging: { title: 'OWASP Cheat Sheet — Logging', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', kind: 'guia' },
  nistPrivacy: { title: 'NIST Privacy Framework', url: 'https://www.nist.gov/privacy-framework', kind: 'norma' }
};

export const lessonsB = [
{
  id: 'scod-03', moduleId: 'm2', order: 3, minutes: 80, tags: ['mobile', 'MASVS', 'MASTG', 'pinning', 'Keychain', 'Keystore', 'segredos no app', 'engenharia reversa'],
  title: 'Segurança de aplicações mobile: o aplicativo está nas mãos do atacante (análise com modelos locais)',
  objectives: ['Explicar por que o cliente móvel é um ambiente não confiável e o que isso muda no desenho', 'Usar o OWASP MASVS e o MASTG como estrutura de requisitos e testes', 'Aplicar armazenamento seguro, comunicação segura (pinning) e evitar segredos embutidos', 'Interpretar os modelos executados (fixação de chave e varredura de pacote) e seus limites'],
  intro: R`**Em um aplicativo móvel, o código roda no dispositivo do atacante**: **ele pode desempacotar o aplicativo, ler seus recursos, instrumentar a execução e interceptar o tráfego.** **Logo, nada que esteja no cliente é segredo, e o servidor precisa validar tudo.** **Aviso honesto: neste ambiente não havia dispositivos Android/iOS**; **o conteúdo de plataforma é análise da documentação oficial e do OWASP, e o que foi executado são dois modelos locais** (**fixação de chave pública e varredura de segredos em um pacote sintético**).`,
  theory: R`### Modelo de ameaça móvel
**O atacante controla o dispositivo** (**root/jailbreak, emuladores**), **a rede** (**Wi-Fi hostil, proxy de interceptação**) **e o arquivo do aplicativo** (**APK/IPA são pacotes, basicamente *zips*, que se desmontam com ferramentas públicas**). **Consequências de projeto:**
1. **Segredos embutidos são públicos** (**chaves de API de uso privilegiado, tokens, credenciais**).
2. **Validação, autorização e regras de negócio ficam no servidor**: **o cliente apenas apresenta.**
3. **Dados no dispositivo podem ser lidos se o aparelho for perdido ou comprometido.**
4. **Proteções do cliente** (**detecção de root, ofuscação, *anti-tamper*) elevam o custo do ataque, mas não o impedem.**

### MASVS e MASTG
**OWASP MASVS** (***Mobile Application Security Verification Standard***) **define requisitos de segurança por grupos** (**conferidos na fonte:** **STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE e PRIVACY**). **OWASP MASTG** (***Mobile Application Security Testing Guide***) **descreve como testar cada requisito** (**Android e iOS**). **O OWASP Mobile Top 10** **resume os riscos mais frequentes** (**consulte a lista vigente na página oficial**). **Use o MASVS como *checklist* de projeto e revisão, e o MASTG para testes.**

### Armazenamento (MASVS-STORAGE)
- **Não guarde segredos ou dados sensíveis em texto claro** (**preferências, arquivos, bancos locais, *logs*, *cache*, capturas de tela, área de transferência**).
- **Credenciais e chaves: use o armazenamento seguro da plataforma** (**Android Keystore; iOS Keychain**), **que mantém as chaves em *hardware* ou em ambiente protegido, não exportáveis.**
- **Dados sensíveis locais: criptografados com chaves do Keystore/Keychain; minimize o que é guardado e por quanto tempo** (**LGPD, aula 4**).
- **Evite que dados sensíveis vão a *backups* na nuvem** (**configure as exclusões**), **a *logs* e a telas de multitarefa.**
**Tokens:** **guarde *refresh tokens* no armazenamento seguro; tokens de acesso curtos; invalide no logout e em troca de senha** (**aula 2**).

### Comunicação (MASVS-NETWORK)
- **Sempre TLS** (**o Android bloqueia tráfego em texto claro por padrão em versões recentes, e o iOS exige HTTPS via *App Transport Security*: não desligue**).
- **Validação correta de certificados**: **nunca aceite todos os certificados nem desative a verificação de nome** (**erro comum em código de depuração que vai à produção**).
- **Fixação de certificado/chave (*pinning*)** **reduz o risco de CAs comprometidas ou instaladas pelo atacante.** **Medido (modelo local, OpenSSL 3.5.5):**
| Cenário | Resultado |
|---|---|
| **certificado correto (pin = SHA-256 do SPKI)** | **aceito** |
| **outro par de chaves (intermediário)** | **recusado** |
| **certificado renovado com a MESMA chave** | **aceito** (**o pin é da chave, não do certificado**) |
| **rotação de chave, app com um único pin** | **recusado: app quebrado até atualizar** |
| **rotação com pin de reserva já distribuído** | **aceito** |
**Lições:** **fixe a chave pública (SPKI), não o certificado; inclua pin de reserva e processo de rotação; planeje atualização do app** (**o pin errado pode derrubar todos os usuários**). **Pinning também é contornável por quem controla o dispositivo**: **é defesa contra a rede, não contra o dono do aparelho.** **O modelo não usou dispositivo real nem a API de rede do Android/iOS** (**Network Security Config no Android; configurações equivalentes no iOS**).

### Segredos no pacote (medido)
**Pacote sintético com uma chave de API e um token estilo GitHub:**
| Forma no código | Achados do scanner (padrões + entropia) |
|---|---|
| **texto claro** | **3** |
| **ofuscado em Base64 (§atob("...")§)** | **0** |
| **dividido em partes concatenadas** | **0** |
**Os dois últimos passaram pelo scanner, mas qualquer pessoa decodifica o Base64 em uma linha** (**medido: o valor decodificado é idêntico ao token**), **e o *runtime* do app monta a string na memória, que se lê com instrumentação.** **Conclusão: ofuscação ≠ proteção.** **O que fazer:** **não embutir segredos privilegiados**; **usar chaves de uso restrito por *design*** (**chaves de mapas e analytics restritas por pacote/assinatura e quotas**); **colocar chamadas privilegiadas em um servidor intermediário (*backend for frontend*)**; **obter credenciais de curta duração após autenticar o usuário/dispositivo (OAuth com PKCE, aula 2)**; **atestação do app/dispositivo** (**Play Integrity, App Attest**) **como sinal adicional, não como prova** (**não executado**).

### Plataforma, código e resiliência
- **Componentes expostos** (**Android: *intents*, *exported components*, *content providers*; iOS: *URL schemes*, *universal links*): **valide todo dado recebido e use *App Links*/*Universal Links* verificados em vez de esquemas arbitrários** (**evita sequestro de *deep links***).
- **WebView:** **desative JavaScript e acesso a arquivos se não precisar, não exponha pontes JavaScript desnecessárias, carregue só conteúdo confiável** (**XSS no WebView vira acesso ao app**).
- **Entradas e saídas:** **valide dados de *deep links*, arquivos e SDKs**; **dependências e SDKs de terceiros** (**cadeia de suprimentos e coleta de dados**).
- **Resiliência (MASVS-RESILIENCE):** **ofuscação de código (R8/ProGuard), detecção de adulteração e de ambiente comprometido**: **camadas de custo, úteis em apps de alto risco** (**banco, jogos**), **sem substituir os controles do servidor.**
- **Privacidade (MASVS-PRIVACY):** **permissões mínimas, justificativa clara, consentimento granular, minimização de coleta e de identificadores** (**aula 4**).

### Testes
**Estático:** **desmontar o pacote, revisar manifesto/permissões, procurar segredos e URLs, analisar dependências.** **Dinâmico:** **interceptar tráfego com proxy, instrumentar com *Frida*, testar armazenamento no sistema de arquivos, *deep links* e WebViews.** **Servidor:** **toda a API (C7.1)**. **Não executado neste curso:** **qualquer teste em dispositivo ou emulador, MASTG, Frida e proxies de interceptação.** **Pratique apenas em apps e dispositivos seus** (**ou em aplicativos de treino, como os do próprio MASTG**).

### Executado e não executado
**Executado:** **modelo de pinning de SPKI e varredura de segredos em um pacote sintético.** **Não executado:** **Android/iOS reais, Keystore/Keychain, Network Security Config, ATS, WebView, deep links, atestação, ofuscação.**`,
  concepts: [
    { term: 'MASVS', def: 'Padrão do OWASP com requisitos de segurança verificáveis para aplicações móveis, organizados em grupos como armazenamento, rede e privacidade.' },
    { term: 'MASTG', def: 'Guia do OWASP para testar os requisitos do MASVS em Android e iOS.' },
    { term: 'Certificate pinning', def: 'Fixação do certificado ou da chave pública esperados do servidor, para rejeitar conexões com outras chaves.' },
    { term: 'SPKI', def: 'Subject Public Key Info: estrutura da chave pública de um certificado, usada para calcular pins estáveis em renovações.' },
    { term: 'Android Keystore', def: 'Sistema do Android que guarda chaves criptográficas em ambiente protegido, sem exportá-las.' },
    { term: 'Keychain', def: 'Serviço de armazenamento seguro de credenciais e chaves do iOS.' },
    { term: 'Deep link', def: 'Link que abre uma tela específica do aplicativo e cujos dados devem ser tratados como entrada não confiável.' },
    { term: 'Atestação', def: 'Mecanismo em que a plataforma indica que o app e o dispositivo são legítimos, usado como sinal de risco.' }
  ],
  examples: R`**Analogia:** **o aplicativo é um cofre entregue ao atacante junto com a chave de fenda**: **ele pode desmontá-lo.** **Segredos dentro dele são como senhas coladas no verso do cofre.** **O que se faz é guardar o que importa no banco** (**servidor**) **e dar ao cliente apenas recibos temporários.**

**Exemplo concreto (medido, modelo local):** **o mesmo certificado renovado com a mesma chave continuou aceito pelo pin; a rotação para uma chave nova sem pin de reserva foi recusada; e um token escondido em Base64 não foi achado pelo scanner, mas foi decodificado em uma linha.**`,
  code: [
    { title: 'Pin de SPKI (SHA-256 em Base64) com Node (mobile.mjs, trecho)', lang: 'javascript', code: R`import crypto from 'node:crypto';
const pinSpki = (pem) => crypto.createHash('sha256')
  .update(new crypto.X509Certificate(pem).publicKey.export({ type: 'spki', format: 'der' }))
  .digest('base64');
const fixar = (pem, pins) => pins.includes(pinSpki(pem));   // pins: [atual, reserva]

// aceita a renovação do certificado com a mesma chave; recusa outra chave
console.log(fixar(servidor, [pin]), fixar(renovado, [pin]), fixar(intruso, [pin]));  // true true false`, notes: [{ l: 4, t: 'O pin identifica a chave pública, não o certificado.' }, { l: 5, t: 'Sempre inclua um pin de reserva para rotação.' }] },
    { title: 'Android: configuração de rede (exemplo analisado, não executado)', lang: 'xml', code: R`<network-security-config>
  <domain-config cleartextTrafficPermitted="false">
    <domain includeSubdomains="true">api.exemplo.test</domain>
    <pin-set expiration="2027-06-30">
      <pin digest="SHA-256">BASE64_DO_PIN_ATUAL=</pin>
      <pin digest="SHA-256">BASE64_DO_PIN_RESERVA=</pin>
    </pin-set>
  </domain-config>
</network-security-config>`, notes: [{ l: 2, t: 'Bloqueia tráfego sem TLS.' }, { l: 4, t: 'Os pins têm validade para evitar travar o app para sempre.' }, { l: 6, t: 'Valores fictícios de exemplo.' }] }
  ],
  bestPractices: ['Trate o app como ambiente não confiável: validação e autorização no servidor.', 'Não embuta segredos privilegiados; use chaves restritas, um backend intermediário e credenciais de curta duração.', 'Guarde credenciais no Keystore/Keychain e minimize dados locais.', 'Use sempre TLS, não desative a verificação e considere pinning de SPKI com pin de reserva e plano de rotação.', 'Trate deep links, WebViews e SDKs como entrada não confiável.', 'Use o MASVS como checklist e o MASTG para testar.', 'Use ofuscação e atestação como camadas, nunca como substituto de controles do servidor.'],
  mistakes: ['Chaves privilegiadas no código do app.', 'Achar que ofuscar é proteger.', 'Desativar a validação de certificado para depurar e esquecer.', 'Pinning do certificado sem pin de reserva, quebrando o app na renovação.', 'Dados sensíveis em preferências, logs e backups.', 'WebView com JavaScript e pontes expostas sem necessidade.', 'Confiar na detecção de root como controle principal.'],
  market: R`**Segurança mobile** **é exigida em bancos, saúde e varejo**; **saber explicar por que o cliente não é confiável e como usar MASVS, Keystore/Keychain e pinning** **é diferencial em vagas mobile.**`,
  summary: R`O aplicativo móvel está nas mãos do atacante: segredos embutidos são públicos e a validação deve ficar no servidor. O OWASP MASVS organiza requisitos (STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE e PRIVACY) e o MASTG, os testes. Nos modelos locais, o pin do SPKI aceitou o certificado correto e o renovado com a mesma chave, recusou outra chave e quebrou na rotação sem pin de reserva; um pacote sintético teve 3 achados em texto claro e 0 com Base64 ou string dividida, mas o Base64 se decodifica em uma linha. Android/iOS reais, Keystore/Keychain, WebView, deep links, MASTG e Frida não foram executados.`,
  refs: [REF2.masvs, REF2.mastg, REF2.mobileTop10, REF2.androidKeystore, REF2.androidNetSec, REF2.appleKeychain, REF2.appleAts, REF2.csMobile, REF2.csPinning],
  cards: [
    { q: 'Por que não embutir segredos privilegiados em um app?', a: 'O pacote é entregue ao atacante, que o desmonta; ofuscação como Base64 se desfaz em uma linha (medido).' },
    { q: 'Por que fixar o SPKI e não o certificado?', a: 'O pin da chave pública continua válido quando o certificado é renovado com a mesma chave (medido); fixar o certificado quebra a cada renovação.' },
    { q: 'Por que incluir um pin de reserva?', a: 'Para rotacionar a chave sem derrubar os apps já distribuídos; sem ele, a nova chave foi recusada no modelo.' },
    { q: 'Onde guardar credenciais no dispositivo?', a: 'No Android Keystore ou no iOS Keychain, nunca em preferências ou arquivos em texto claro.' }
  ]
},
{
  id: 'scod-04', moduleId: 'm2', order: 4, minutes: 100, tags: ['LGPD', 'privacidade por design', 'minimização', 'pseudonimização', 'k-anonimato', 'direitos do titular', 'incidentes', 'ANPD'],
  title: 'LGPD para desenvolvedores: privacidade por design, dados pessoais, direitos do titular e incidentes',
  objectives: ['Reconhecer o que a LGPD considera dado pessoal e dado sensível e os princípios e bases legais (arts. 5, 6, 7 e 11)', 'Traduzir os direitos do titular (art. 18) em funcionalidades: acesso, correção, eliminação e portabilidade', 'Aplicar minimização, retenção, pseudonimização e anonimização e medir seus limites', 'Preparar-se para incidentes (art. 48 e Resolução CD/ANPD nº 15/2024) e entender as sanções (art. 52)'],
  intro: R`**A LGPD (Lei nº 13.709/2018) não é só assunto jurídico: ela se materializa em código, esquemas de banco, logs, filas e backups.** **Esta aula é técnica: traduz artigos conferidos na fonte em decisões de engenharia e os testa com modelos sobre dados 100% sintéticos.** **Aviso importante: não é aconselhamento jurídico; casos reais exigem o(a) encarregado(a), o jurídico e a orientação da ANPD.** **Os artigos abaixo foram conferidos no texto da publicação original da lei** (**há alterações posteriores; consulte a versão vigente**).`,
  theory: R`### O que a lei protege (art. 5º)
- **Dado pessoal:** **informação relacionada a pessoa natural identificada ou identificável.** **Atenção: "identificável" inclui combinações** (**medido adiante: idade + CEP + sexo identificavam 1.998 de 2.000 pessoas sintéticas**).
- **Dado pessoal sensível:** **origem racial ou étnica, convicção religiosa, opinião política, filiação sindical/religiosa/filosófica/política, saúde ou vida sexual, dado genético ou biométrico, quando vinculado a uma pessoa natural.**
- **Dado anonimizado:** **dado que não permite identificar o titular, considerando meios técnicos razoáveis** (**art. 12: deixa de ser pessoal, salvo se a anonimização for revertida ou puder ser revertida com esforços razoáveis**).
- **Controlador** (**decide**) **e operador** (**trata em nome do controlador**); **encarregado** (**canal com titulares e a ANPD, art. 41**); **ANPD** (**autoridade nacional**).

### Princípios (art. 6º) em linguagem de engenharia
| Princípio | O que significa no sistema |
|---|---|
| **Finalidade** | **cada dado é coletado para um propósito específico e informado** (**campo sem finalidade = candidato a remoção**) |
| **Adequação** | **o uso é compatível com o contexto informado** |
| **Necessidade** | **coletar o mínimo** (**minimização**) |
| **Livre acesso** | **o titular consulta seus dados facilmente** |
| **Qualidade dos dados** | **exatidão e atualização** (**correção**) |
| **Transparência** | **informações claras sobre o tratamento** |
| **Segurança** | **medidas técnicas e administrativas** (**C7.1 a C7.3**) |
| **Prevenção** | **evitar danos** (**modelar riscos antes**) |
| **Não discriminação** | **sem fins discriminatórios** (**atenção a modelos e regras automatizadas**) |
| **Responsabilização e prestação de contas** | **demonstrar as medidas** (**registros, documentação**) |

### Bases legais (art. 7º) e sensíveis (art. 11)
**O tratamento só pode ocorrer em uma das hipóteses do art. 7º** (**10 hipóteses na publicação original, entre elas**: **consentimento; obrigação legal ou regulatória; execução de contrato; exercício regular de direitos em processo; proteção da vida; tutela da saúde; legítimo interesse; proteção do crédito; políticas públicas; estudos por órgão de pesquisa**). **Dados sensíveis têm hipóteses próprias (art. 11)**, **com o consentimento exigindo forma específica e destacada.** **Implicação técnica:** **registrar a base legal e a finalidade de cada tratamento** (**ROPA: registro das operações, art. 37**), **tratar o consentimento como dado versionado** (**quando, para quê, versão do texto, revogação**) **e não usar consentimento "genérico" quando outra base se aplica.** **Qual base usar é decisão jurídica, não do código.**

### Direitos do titular (art. 18) viram funcionalidades
**O titular pode obter, mediante requisição:** **confirmação do tratamento; acesso; correção; anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos; portabilidade; eliminação dos dados tratados com consentimento (salvo exceções do art. 16); informação sobre compartilhamento; informação sobre a possibilidade de não consentir; revogação do consentimento.** **Modelo executado (cadastro, pedidos, marketing, logs):**
- **Exportação do titular T1:** **1 registro no cadastro, 2 em pedidos, 1 em marketing e 1 em logs** (**é preciso saber ONDE estão os dados: inventário de dados**).
- **Eliminação:** **removidos 1+1+1+1; mantido 1 pedido por obrigação legal** (**art. 16 autoriza a conservação para cumprimento de obrigação legal ou regulatória, estudo por órgão de pesquisa, transferência a terceiro ou uso exclusivo do controlador anonimizado**). **Depois: cadastro 1 (outro titular), pedidos 1, marketing 0, logs 0.**
**Lições de engenharia:** **inventário de dados e *lineage* (de onde vem e para onde vai)**; **identificador do titular em todas as fontes**; **processo de atendimento com prazo, verificação de identidade e registro**; **backups, *data lakes*, logs e terceiros também contam** (**não modelado**); **crypto shredding (C7.3) ajuda em backups**; **mantenha a exceção de retenção documentada.**

### Minimização e retenção (medido no modelo)
**Auditoria de esquema (exemplo): campos sem finalidade declarada: §data_nascimento§, §localizacao_gps§, §cor_favorita§ (remover ou justificar); sensível: §diagnostico§ (exige hipótese do art. 11 e cuidado reforçado).** **Retenção:** **prazos por tipo de dado e finalidade** (**o exemplo usou 90 dias para carrinho, 180 para logs de acesso e 1.825 para nota fiscal; valores ilustrativos: prazos reais dependem de lei e finalidade**), **com tarefa automática de expurgo** (**registros vencidos identificados no modelo: [1, 3]**). **Eliminar ao fim do tratamento é a regra (art. 16).**

### Pseudonimização, anonimização e seus limites (medido)
**Pseudonimização:** **o dado perde a associação direta ao titular, que só é recuperável com informação adicional guardada separadamente** (**art. 13 trata do conceito no contexto de pesquisa em saúde**). **Não torna o dado anônimo: continua sendo dado pessoal.**
- **Hash simples de um identificador de baixa entropia é reversível por força bruta:** **CPF tem 10⁹ valores possíveis (9 dígitos + 2 verificadores).** **Medido:** **o SHA-256 de um CPF foi recuperado em ~457 mil tentativas (3,4 s, ~132 mil/s em Node, já com o cálculo do dígito verificador); extrapolado para os 10⁹ CPFs: ≈ 126 minutos em 1 núcleo, sem salt** (**GPUs são ordens de grandeza mais rápidas; não medido**).
- **HMAC com chave secreta guardada à parte:** **sem a chave, o atacante não valida candidatos** (**medido: 0 acertos em 50.000 tentativas com chaves aleatórias**); **o controlador gera o mesmo token para o mesmo CPF** (**mantém junções entre tabelas**). **Proteja a chave (C7.3, KMS).**
- **Máscara em logs e telas:** §123.***.***-09§.
**Anonimização e k-anonimato (2.000 pessoas sintéticas):**
| Estado | Únicas (k=1) | k mínimo |
|---|---|---|
| **idade + CEP completo + sexo** | **1.998 de 2.000** | **1** |
| **faixa de 10 anos + 2 dígitos do CEP + sexo** | **21** | **1** |
| **suprimindo classes < 5** | — | **≥ 5, ao custo de 162 registros (8,1%)** |
**Leituras:** **combinar poucos atributos "inofensivos" reidentifica quase todos**; **generalizar reduz muito, mas não zera**; **suprimir classes pequenas garante k ≥ 5 com perda de dados.** **Limite essencial: a menor diversidade de diagnósticos por classe foi 1** (**todas as pessoas de alguma classe têm o mesmo diagnóstico: quem sabe que alguém está na classe infere o dado sensível**): **k-anonimato não basta; verifique *l-diversidade* e riscos de inferência.** **Anonimização real é difícil: trate com especialistas e reavalie** (**art. 12: "esforços razoáveis"**).

### Segurança e incidentes (arts. 46 e 48)
**Art. 46: medidas técnicas e administrativas aptas a proteger os dados** (**este módulo C7 inteiro**). **Art. 48: comunicar à ANPD e ao titular incidentes que possam acarretar risco ou dano relevante.** **Conferido na ANPD (Resolução CD/ANPD nº 15/2024):** **comunicação em **3 dias úteis** (**salvo prazo específico em outra lei**), **podendo ser complementada em até 20 dias úteis; a comunicação deve ser feita quando o incidente for cumulativamente confirmado, envolver dados pessoais sujeitos à LGPD e puder acarretar risco ou dano relevante aos titulares; a comunicação preliminar não cumpre sozinha o art. 48; a obrigação é do controlador** (**o operador deve apoiá-lo**). **O conteúdo mínimo (§ 1º do art. 48): natureza dos dados, titulares envolvidos, medidas de segurança usadas, riscos, motivos de demora e medidas de mitigação.** **Engenharia:** **registros e *logs* que permitam reconstruir o que foi acessado** (**C6.6, C7.1**), **plano de resposta com papéis, contatos e modelos de comunicação, simulações** e **retenção de evidências.** **Segredo vazado (C7.3) com dados pessoais é incidente.**

### Sanções (art. 52)
**Advertência; multa simples de até 2% do faturamento da pessoa jurídica de direito privado, grupo ou conglomerado no Brasil no último exercício, excluídos os tributos, limitada a R$ 50.000.000,00 por infração; multa diária; publicização da infração; bloqueio e eliminação dos dados** (**e outras previstas no artigo**). **Além disso, o art. 42 prevê reparação de danos.** **A dosimetria segue regulamento da ANPD.**

### Outros temas (análise)
- **Transferência internacional (art. 33):** **só nos casos previstos** (**país com grau adequado, garantias comprovadas etc.**): **atenção a provedores de nuvem e SaaS em outras jurisdições** (**C6.4**).
- **Encarregado (art. 41):** **identidade e contato divulgados publicamente.**
- **Relatório de impacto (RIPD):** **documenta riscos e mitigações em tratamentos de alto risco.**
- **Crianças e adolescentes, decisões automatizadas (art. 20), cookies e rastreadores:** **exigem cuidado específico; consulte o jurídico.**
- **Privacidade por design:** **incorpore privacidade desde o desenho** (**campos, finalidade, retenção, acesso, logs com máscara, ambientes de teste sem dados reais: use dados sintéticos como neste curso**).

### Checklist técnico de uma funcionalidade nova
1. **Que dados pessoais coleta? Há sensíveis?** 2. **Qual finalidade e base legal (registradas)?** 3. **Há campos desnecessários?** 4. **Onde ficam (bancos, logs, filas, backups, terceiros)?** 5. **Prazo de retenção e expurgo?** 6. **Como atender acesso, correção, eliminação e portabilidade?** 7. **Que medidas de segurança (criptografia, controle de acesso, logs sem dados pessoais)?** 8. **Há transferência internacional?** 9. **Como detectar e responder a um incidente?** 10. **Quem é o encarregado e o que o jurídico precisa revisar?**

### Executado e não executado
**Executado:** **modelos sintéticos de CPF, pseudonimização (hash x HMAC), k-anonimato, minimização, retenção, exportação e eliminação.** **Conferido nas fontes oficiais: artigos 5, 6, 7, 11, 12, 16, 18, 41, 46, 48 e 52 da lei (publicação original) e a página de incidentes da ANPD.** **Não executado:** **RIPD real, anonimização formal, tratamento de backups e terceiros, atendimento jurídico, DPO, consentimento granular em produção.** **Nada nesta aula é aconselhamento jurídico.**`,
  concepts: [
    { term: 'Dado pessoal', def: 'Informação relacionada a pessoa natural identificada ou identificável (LGPD, art. 5º, I).' },
    { term: 'Dado pessoal sensível', def: 'Dado sobre origem racial ou étnica, convicção religiosa, opinião política, saúde, vida sexual, genético ou biométrico, entre outros listados no art. 5º, II.' },
    { term: 'Controlador e operador', def: 'O controlador decide sobre o tratamento; o operador trata dados em nome dele.' },
    { term: 'Base legal', def: 'Hipótese do art. 7º ou do art. 11 que autoriza o tratamento de dados pessoais.' },
    { term: 'Pseudonimização', def: 'Tratamento em que o dado só é associável a um indivíduo com o uso de informação adicional mantida separadamente e protegida.' },
    { term: 'k-anonimato', def: 'Propriedade em que cada combinação de quase-identificadores aparece em pelo menos k pessoas.' },
    { term: 'Encarregado', def: 'Pessoa indicada pelo controlador como canal de comunicação com titulares e com a ANPD.' },
    { term: 'RIPD', def: 'Relatório de impacto à proteção de dados pessoais, que descreve processos de tratamento que podem gerar riscos e as medidas de mitigação.' }
  ],
  examples: R`**Analogia:** **a LGPD é o regulamento de uma biblioteca com fichas de leitores**: **só se anota o necessário (minimização), diz-se para que (finalidade), guarda-se em armário trancado (segurança), o leitor pode pedir a ficha e a correção (direitos), as fichas antigas são descartadas (retenção), e, se alguém levar fichas, avisa-se leitores e a autoridade em até 3 dias úteis.** **Pseudonimizar é trocar o nome do leitor por um número e guardar a lista de correspondência em outro cofre; anonimizar de verdade é impedir que se descubra quem é, mesmo juntando idade, bairro e sexo.**

**Exemplo concreto (medido, sintético):** **idade + CEP + sexo tornaram 1.998 de 2.000 pessoas únicas; o hash simples de um CPF foi quebrado em 3,4 s (456.790 tentativas), enquanto o HMAC com chave resistiu; e a eliminação do titular manteve 1 pedido por obrigação legal.**`,
  code: [
    { title: 'Validação e máscara de CPF; token HMAC (lgpd.mjs, trecho)', lang: 'javascript', code: R`const digito = (d) => { let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * (d.length + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
export const cpfDe = (base9) => { const d = String(base9).padStart(9, '0').split('').map(Number); const a = digito(d), b = digito([...d, a]); return d.join('') + a + b; };
export const cpfValido = (c) => { const s = String(c).replace(/\D/g, ''); if (s.length !== 11 || /^(\d)\1{10}$/.test(s)) return false; return cpfDe(s.slice(0, 9)) === s; };
export const mascararCpf = (c) => { const s = String(c).replace(/\D/g, ''); return s.slice(0, 3) + '.***.***-' + s.slice(9); };

// pseudonimização com chave secreta (guardada à parte, ex.: KMS): sem a chave não há como testar candidatos
const token = (cpf, chave) => crypto.createHmac('sha256', chave).update(cpf).digest('hex');`, notes: [{ l: 1, t: 'Dígitos verificadores módulo 11.' }, { l: 4, t: 'Máscara para logs e telas.' }, { l: 7, t: 'HMAC, não SHA-256 puro, para identificadores de baixa entropia.' }] },
    { title: 'Retenção e eliminação por titular (modelo)', lang: 'javascript', code: R`const retencaoDias = { carrinho: 90, 'log-acesso': 180, 'nota-fiscal': 1825 };   // exemplos ilustrativos
const expurgar = (lista) => lista.filter((r) => (hoje - r.criado) / 86400000 > retencaoDias[r.tipo]).map((r) => r.id);

const eliminar = (id) => { const rel = {};
  for (const [k, v] of Object.entries(stores)) {
    const mant = v.filter((r) => r.titular === id && r.obrigacaoLegal).length;
    const rem = v.filter((r) => r.titular === id && !r.obrigacaoLegal).length;
    stores[k] = v.filter((r) => r.titular !== id || r.obrigacaoLegal);
    rel[k] = { removidos: rem, mantidosPorObrigacaoLegal: mant };
  } return rel; };`, notes: [{ l: 1, t: 'Prazos reais dependem de lei e finalidade.' }, { l: 7, t: 'Exceção do art. 16 documentada por registro.' }] }
  ],
  bestPractices: ['Mantenha inventário de dados, finalidades e bases legais registradas (ROPA).', 'Minimize campos, remova os sem finalidade e trate sensíveis com cuidado reforçado.', 'Implemente acesso, correção, eliminação e portabilidade como funcionalidades testadas, cobrindo todas as fontes.', 'Defina retenção por tipo de dado com expurgo automático e exceções documentadas.', 'Pseudonimize identificadores com HMAC e chave protegida e mascare dados em logs e telas.', 'Não chame de anonimizado sem avaliar k-anonimato, diversidade e reidentificação.', 'Tenha plano de incidentes alinhado ao prazo de 3 dias úteis da ANPD e use dados sintéticos fora de produção.'],
  mistakes: ['Tratar a LGPD como assunto só jurídico.', 'Coletar tudo "por precaução".', 'Hash simples de CPF como pseudonimização.', 'Achar que idade, CEP e sexo não identificam.', 'Eliminar do banco principal e esquecer logs, backups e terceiros.', 'Usar dados reais em ambientes de teste.', 'Não registrar a base legal nem a finalidade.'],
  market: R`**Privacidade por design** **é exigência crescente em contratos e auditorias**; **engenheiros que traduzem LGPD em requisitos técnicos testáveis** **são muito procurados em empresas reguladas.**`,
  summary: R`A LGPD define dado pessoal (inclusive identificável por combinação) e sensível, princípios como finalidade e necessidade, bases legais (arts. 7 e 11), direitos do titular (art. 18), segurança (art. 46), comunicação de incidentes (art. 48; ANPD: 3 dias úteis, complementação em 20) e multas de até 2% do faturamento limitadas a R$ 50 milhões por infração (art. 52). Em modelos sintéticos: idade, CEP e sexo tornaram 1.998 de 2.000 pessoas únicas; generalizar reduziu para 21 e suprimir classes menores que 5 custou 8,1% dos registros, com diversidade mínima de diagnóstico 1; o SHA-256 de um CPF foi recuperado em 3,4 s e o HMAC com chave resistiu; exportação e eliminação por titular preservaram 1 pedido por obrigação legal. Não é aconselhamento jurídico; RIPD, backups, terceiros e atendimento jurídico não foram tratados.`,
  refs: [REF2.lgpd, REF2.anpd, REF2.anpdIncidente, REF2.csPrivacy, REF2.csLogging, REF2.nistPrivacy],
  cards: [
    { q: 'Dado pseudonimizado deixa de ser dado pessoal?', a: 'Não: continua pessoal, pois pode ser associado ao titular com a informação adicional guardada à parte; anonimizado, em geral, deixa de ser (art. 12), se a reversão não for razoável.' },
    { q: 'Qual o prazo para comunicar um incidente à ANPD?', a: 'Três dias úteis, conforme a Resolução CD/ANPD nº 15/2024, com complementação em até 20 dias úteis, quando o incidente puder acarretar risco ou dano relevante.' },
    { q: 'Por que o hash simples de CPF não protege?', a: 'O CPF tem só 10⁹ valores: medido, um SHA-256 foi quebrado em 3,4 s; use HMAC com chave secreta.' },
    { q: 'O que o k-anonimato não garante?', a: 'Proteção contra inferência de atributo: no modelo, alguma classe tinha um único diagnóstico; verifique também a diversidade.' }
  ]
}
];
