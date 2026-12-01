// Curso C7.4 da C7: Secure coding, APIs, mobile e LGPD (disciplina: secure).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c74-a.mjs';
import { REF2, lessonsB } from './c74-b.mjs';
import { exsets, assessment, project } from './c74-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Secure coding', 'Segurança de APIs', 'Segurança de aplicações mobile', 'LGPD para desenvolvedores'];
export const COVER = { 'Secure coding': ['scod-01'], 'Segurança de APIs': ['scod-02'], 'Segurança de aplicações mobile': ['scod-03'], 'LGPD para desenvolvedores': ['scod-04'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Superfície de ataque', def: 'Conjunto de pontos pelos quais um atacante pode interagir com um sistema.' },
  { term: 'Fuzzing', def: 'Técnica de teste que envia entradas inesperadas ou aleatórias para encontrar falhas.' },
  { term: 'SAST', def: 'Análise estática de segurança do código-fonte.' },
  { term: 'SBOM', def: 'Lista de componentes e dependências de um software.' },
  { term: 'Privacidade por design', def: 'Incorporação da proteção de dados desde a concepção do sistema.' },
  { term: 'ROPA', def: 'Registro das operações de tratamento de dados pessoais, com finalidade e base legal.' },
  { term: 'l-diversidade', def: 'Propriedade que exige variedade de valores sensíveis em cada classe de um conjunto k-anônimo.' },
  { term: 'Dado anonimizado', def: 'Dado que não permite identificar o titular por meios técnicos razoáveis, deixando de ser pessoal (LGPD, art. 12).' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'secure', disciplineId: 'secure', areaId: 'sec', requires: [],
  title: 'Secure coding, segurança de APIs, aplicações mobile e LGPD para desenvolvedores',
  description: 'Escrever código seguro e tratar dados pessoais com responsabilidade, com experimentos executados (Node 26.13.1, OpenSSL 3.5.5; dados sintéticos): secure coding (path traversal, injeção de comando, ReDoS de 0,67 ms a 212 ms com n=20 a 32, poluição de protótipo, eval, dinheiro em float); APIs (JWT alg=none e confusão RS256/HS256 aceitos na vulnerável, claims, segredo fraco quebrado em 3 ms, PKCE com o vetor da RFC 7636, token bucket 10/5/10, chaves de API com hash); mobile por modelos locais (pinning de SPKI, segredos em pacote: Base64 escapa do scanner mas decodifica em uma linha) e LGPD (artigos conferidos na fonte; prazo de 3 dias úteis da ANPD; CPF, hash simples quebrado em 3,4 s x HMAC, k-anonimato: 1.998 de 2.000 únicas, retenção e direitos do titular). Projeto: privacidade por design. Dispositivos reais, MASTG, Semgrep/CodeQL, fuzzing, OAuth/OIDC completo, RIPD e backups/terceiros não foram executados. Conteúdo técnico, não aconselhamento jurídico.',
  objectives: ['Aplicar princípios de secure coding e corrigir falhas comuns (traversal, injeção, ReDoS, poluição, eval)', 'Validar JWT, usar OAuth com PKCE, limitar taxa e gerir chaves de API', 'Analisar a segurança de aplicativos móveis pelo MASVS e entender os limites do cliente', 'Traduzir princípios e direitos da LGPD em decisões de engenharia e testá-los', 'Pseudonimizar, anonimizar e medir riscos de reidentificação'],
  level: 'M', prereqs: ['OWASP, vulnerabilidades web e criptografia (C7.1 a C7.3)', 'APIs REST e autenticação básica', 'Node.js 24.7 ou superior (o curso usa 26.13.1)'], hours: 9,
  syllabus: 'Secure coding; segurança de APIs; segurança de aplicações mobile; LGPD para desenvolvedores; projeto de privacidade por design.',
  versions: 'Node.js 26.13.1 (node:test, node:crypto), OpenSSL 3.5.5, em 2026-11-26 (laboratório em seed/c7/labs/secure-coding/). Dados e tokens sintéticos; código vulnerável apenas para estudo local. Artigos da LGPD conferidos no texto da publicação original (Câmara dos Deputados; o planalto.gov.br não respondeu da máquina de teste; há alterações posteriores) e o prazo de incidentes na página da ANPD (Resolução CD/ANPD nº 15/2024). Grupos do MASVS conferidos na fonte; a lista do Mobile Top 10 não foi reproduzida (a página não renderizou). Os desafios de código são em JavaScript e modelam a lógica. Não executados: dispositivos Android/iOS, MASTG, Frida, Keychain/Keystore, WebView, atestação, Semgrep, CodeQL, fuzzing, desserialização, upload, servidor OAuth/OIDC, mTLS, RIPD, backups e terceiros no direito de eliminação. Conteúdo técnico; não é aconselhamento jurídico.',
  skills: ['Secure coding', 'Segurança de APIs e JWT', 'OAuth 2.0 com PKCE', 'Análise de segurança mobile', 'LGPD aplicada à engenharia', 'Pseudonimização e anonimização'],
  modules: [
    { id: 'm1', title: 'Código e APIs seguros', lessons: ['scod-01', 'scod-02'] },
    { id: 'm2', title: 'Mobile e privacidade', lessons: ['scod-03', 'scod-04'] }
  ],
  materials: [REF.csInput, REF.rfc8725, REF.rfc7636, REF2.masvs, REF2.lgpd].map((r) => ({ ...r })),
  projectIds: ['privacidade-por-design'],
  supplement: {
    glossary,
    cheatsheet: R`### Secure coding
Allowlist + canonicalizar antes de validar · menor privilégio · falha segura · execFile (sem shell) + validar formato · path: resolver, comparar com a raiz real, realpath, rejeitar \0 · regex lineares + limite de tamanho (RE2) · bloquear __proto__/constructor/prototype · nunca eval com dados externos · dinheiro em centavos

### APIs
JWT: alg fixo no servidor; assinatura em tempo constante; exp, nbf, iss, aud; segredo ≥ 256 bits ou assimétrica + kid · OAuth: code + PKCE (S256), state, redirect exato, escopo mínimo · rate limit: token bucket, 429 + Retry-After, mais rígido em login · chaves de API: id + hash SHA-256 do segredo, mostrar uma vez, rotação

### Mobile (MASVS)
STORAGE · CRYPTO · AUTH · NETWORK · PLATFORM · CODE · RESILIENCE · PRIVACY · segredo no app é público; ofuscação ≠ proteção · Keystore/Keychain · TLS sem desativar validação · pinning de SPKI + pin de reserva + expiração · deep links/WebView/SDKs = entrada não confiável

### LGPD (conteúdo técnico)
Art. 5 (pessoal, sensível, anonimizado) · art. 6 (princípios) · art. 7 e 11 (bases) · art. 12 (anonimização) · art. 16 (eliminação e exceções) · art. 18 (direitos) · art. 41 (encarregado) · art. 46 (segurança) · art. 48 (incidentes: 3 dias úteis ANPD; 20 dias úteis complemento) · art. 52 (até 2% do faturamento, máx. R$ 50 mi por infração) · minimização, retenção, HMAC em vez de hash simples, k-anonimato + diversidade, inventário de dados`,
    mistakes: ['Concatenar caminhos e comandos com entrada do usuário.', 'Regex com repetição aninhada e sem limite de tamanho.', 'Aceitar o alg do cabeçalho do JWT e não validar exp, iss e aud.', 'Segredos privilegiados e ofuscados no app.', 'Pinning sem pin de reserva.', 'Hash simples de identificadores de baixa entropia.', 'Achar que idade, CEP e sexo não identificam.', 'Tratar privacidade como assunto só jurídico, ignorando backups, logs e terceiros.'],
    prereqMap: R`**Antes deste curso:** OWASP, vulnerabilidades web e criptografia (C7.1 a C7.3).

| Este curso prepara para | Por quê |
|---|---|
| Arquitetura (C8) | segurança e privacidade como requisitos arquiteturais |
| Mobile (C10) | segurança do app móvel e armazenamento seguro |
| IA e carreira (C11) | privacidade em dados de IA e carreira em segurança |

Ordem interna: secure coding → segurança de APIs → mobile → LGPD → projeto.`,
    officialRefs: [REF.csInput, REF.csOsCommand, REF.csProtoPoll, REF.redos, REF.cwe22, REF.cwe78, REF.cwe1321, REF.sei, REF.nodeSecurity, REF.nodeChild, REF.rfc7519, REF.rfc8725, REF.rfc7636, REF.rfc9700, REF.csRest, REF2.masvs, REF2.mastg, REF2.mobileTop10, REF2.androidKeystore, REF2.androidNetSec, REF2.appleKeychain, REF2.appleAts, REF2.csMobile, REF2.csPinning, REF2.lgpd, REF2.anpd, REF2.anpdIncidente, REF2.csPrivacy, REF2.csLogging, REF2.nistPrivacy],
    practice: ['Reproduza e corrija path traversal, injeção de comando e poluição de protótipo.', 'Meça o crescimento de uma regex vulnerável e reescreva-a.', 'Implemente um verificador JWT e teste alg=none e confusão de algoritmo.', 'Calcule o code_challenge do PKCE e simule um token bucket.', 'Calcule o pin SPKI de um certificado e simule uma rotação com pin de reserva.', 'Faça o inventário de dados de um sistema e proponha retenção e minimização.', 'Faça o projeto integrador: privacidade por design.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
