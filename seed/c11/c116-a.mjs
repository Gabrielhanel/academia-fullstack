// C11.6 — Carreira e comunicação. Aulas gr-01 a gr-03. Dados: laboratório seed/c11/labs/carreira (lint.mjs, amostras sintéticas), sem dados de mercado.
const R = String.raw;
export const REF = {
  readmes: { title: 'GitHub Docs — About READMEs', url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes', kind: 'doc' },
  profileReadme: { title: 'GitHub Docs — Managing your profile README', url: 'https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme', kind: 'doc' },
  pages: { title: 'GitHub Docs — GitHub Pages', url: 'https://docs.github.com/en/pages', kind: 'doc' },
  conventional: { title: 'Conventional Commits 1.0.0', url: 'https://www.conventionalcommits.org/en/v1.0.0/', kind: 'spec' },
  keepChangelog: { title: 'Keep a Changelog', url: 'https://keepachangelog.com/en/1.1.0/', kind: 'guia' },
  diataxis: { title: 'Diátaxis — documentação técnica', url: 'https://diataxis.fr/', kind: 'guia' },
  writeTheDocs: { title: 'Write the Docs — Documentation guide', url: 'https://www.writethedocs.org/guide/', kind: 'guia' },
  googleStyle: { title: 'Google — Developer documentation style guide', url: 'https://developers.google.com/style', kind: 'guia' },
  msStyle: { title: 'Microsoft Writing Style Guide', url: 'https://learn.microsoft.com/en-us/style-guide/welcome/', kind: 'guia' },
  adr: { title: 'Architectural Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guia' },
  sreBlameless: { title: 'Google SRE — Postmortem culture', url: 'https://sre.google/sre-book/postmortem-culture/', kind: 'livro' },
  wcag: { title: 'W3C — WCAG 2.2', url: 'https://www.w3.org/TR/WCAG22/', kind: 'spec' },
  cefr: { title: 'Council of Europe — Common European Framework of Reference for Languages (CEFR, PDF)', url: 'https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4', kind: 'oficial' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'gr-01', moduleId: 'm1', order: 1, minutes: 85, tags: ['portfólio', 'GitHub', 'README', 'estudo de caso', 'perfil', 'projetos', 'currículo', 'marca pessoal'],
  title: 'Portfólio profissional: escolher projetos, contar a história e tornar tudo verificável',
  objectives: ['Selecionar 3 a 4 projetos que demonstram competências distintas e as justificam por evidências', 'Escrever READMEs e estudos de caso com demonstração, decisões, testes e limitações', 'Organizar perfil no GitHub e em redes profissionais de forma coerente com o currículo', 'Cuidar de privacidade, direitos autorais e acessibilidade no portfólio'],
  intro: R`**Um portfólio não é uma vitrine de tudo o que você fez: é um conjunto pequeno de evidências que respondem à pergunta de quem contrata, "esta pessoa consegue resolver os problemas do meu time?".** **O laboratório da aula verificou, com regras simples, dois READMEs sintéticos: um completo (demo, como rodar, decisões, testes e limitações) e um de uma linha. O completo não teve nenhuma seção ausente; o fraco, as cinco. A mesma ideia vale para todo o portfólio: cada item deve ser fácil de entender, de rodar e de verificar. Não há dados de mercado aqui: não se afirma o que recrutadores fazem em média.**`,
  theory: R`### Para quem e para quê
**Defina o público (recrutador técnico, gestor, par de engenharia) e o objetivo (primeiro emprego, mudança de área, vaga internacional, freelas). Isso decide quais projetos entram e como são contados.** **Quem lê pouco tempo precisa achar rápido: o que é, o que você fez, como ver funcionando, que tecnologias e que decisões.**

### Quais projetos incluir (3 a 4)
| Tipo | O que demonstra | Evidência verificável |
|---|---|---|
| **Aplicação completa (full stack/mobile)** | **fluxo ponta a ponta, autenticação, banco, deploy** | **demonstração online, repositório, testes, CI** |
| **Projeto com decisão técnica difícil** | **desempenho, consistência, segurança, escala** | **ADR, medições, gráficos honestos** |
| **Biblioteca, CLI ou contribuição open source** | **API, documentação, trabalho em equipe** | **pacote publicado, PRs aceitos** |
| **Projeto de domínio do seu alvo (dados, IA, mobile)** | **aderência à vaga** | **README com métricas e limitações** |
**Qualidade acima de quantidade:** **repositórios abandonados, cópias de tutoriais sem mudanças e "to-do apps" idênticos enfraquecem o conjunto. Se o tutorial foi a base, diga e mostre o que você acrescentou.** **Esconda (ou arquive) o que não representa o seu nível atual.**

### O README que convence (o do laboratório)
1. **Título e uma frase** **dizendo o que é e para quem.**
2. **Demonstração:** **link ao vivo e usuário de teste, ou GIF/captura de 15–30 segundos.**
3. **Funcionalidades principais** **(poucas).**
4. **Stack e arquitetura:** **um diagrama simples e as tecnologias.**
5. **Como rodar:** **comandos reais que funcionam em máquina limpa (teste isso!).**
6. **Decisões técnicas** **(links para ADRs): "usei SQLite no início; migraria se..."**
7. **Testes e qualidade:** **como rodar os testes e o que cobrem (números reais; no exemplo do lab, 18 testes e cobertura 91% eram valores fictícios da amostra).**
8. **Limitações e próximos passos:** **honestidade mostra maturidade.**
9. **Licença e créditos.**
**Resultado do lab:** **o verificador acusou 0 seções ausentes no README completo e 5 no de uma linha. É heurístico: ele não sabe se o texto é bom.**

### Estudo de caso (para o projeto-âncora)
**Um texto de 1 a 2 páginas (no repositório ou no site pessoal): problema, restrições, alternativas consideradas, decisão, resultado com números medidos, o que deu errado e o que aprendeu. É o que mais se aproxima de uma conversa de entrevista; ensaie contá-lo em 3 minutos.**

### Commits, PRs e histórico
**O histórico é parte do portfólio: commits pequenos e claros (Conventional Commits: §feat(api): adiciona paginação§), PRs descritos, issues usadas como quadro. No laboratório, 4 de 7 mensagens de exemplo foram válidas: "ajustes", "Update README.md" e um assunto de 80 caracteres falharam. Evite reescrever o histórico de projetos compartilhados; mensagens ruins antigas não são tragédia, mas o padrão recente conta.**

### Perfil no GitHub e em redes profissionais
- **README de perfil** **curto: quem é, no que trabalha, links para 3 projetos e como contatar.**
- **Repositórios fixados (pinned)** **= os projetos escolhidos.**
- **Foto, nome e cargo** **coerentes entre plataformas e com o currículo; datas e cargos idênticos (verificações de referência existem).**
- **Atividade genuína** **(contribuições, artigos, respostas úteis) vale mais que números de seguidores.**
- **Contato** **por um canal que você monitora.**

### Site pessoal
**Uma página simples (GitHub Pages ou similar) com projetos, estudos de caso e contato. Priorize desempenho, acessibilidade (WCAG: contraste, texto alternativo, navegação por teclado, C2) e carregamento rápido. Um site quebrado ou lento prejudica mais do que ajuda.**

### Privacidade, direitos e ética
- **Nunca publique segredos, chaves ou dados reais de clientes ou de empregadores (use dados sintéticos).**
- **Código de empregador ou cliente anterior só com autorização; descreva o problema e o seu papel sem violar confidencialidade.**
- **Dê crédito: licenças de bibliotecas, imagens, tutoriais e colegas.**
- **Revise a segurança dos projetos publicados (dependências, segredos no histórico, C7).**
- **Cuidado com o que a internet mostra sobre você; mantenha o público e o privado separados.**

### Manutenção
**Revise a cada trimestre: links quebrados, dependências, demonstrações fora do ar (use planos gratuitos com cautela e avise quando "acordar" um serviço lento), READMEs desatualizados. Um projeto com demonstração quebrada deve ser consertado ou retirado.**

### Executado e não executado
**Executado:** **lint.mjs (README, commits, legibilidade, falsos amigos) sobre amostras sintéticas; exercícios de código.** **Não executado:** **portfólios reais, medição do efeito de qualquer prática sobre contratações.**`,
  concepts: [
    { term: 'Portfólio', def: 'Conjunto de projetos e evidências que demonstram competências.' },
    { term: 'README', def: 'Documento de apresentação de um repositório.' },
    { term: 'Estudo de caso', def: 'Narrativa de um projeto com problema, decisões e resultados medidos.' },
    { term: 'Conventional Commits', def: 'Convenção de mensagens de commit com tipo, escopo e descrição.' },
    { term: 'Repositório fixado', def: 'Repositório destacado no topo do perfil.' },
    { term: 'ADR', def: 'Registro curto de uma decisão arquitetural.' },
    { term: 'Dados sintéticos', def: 'Dados fabricados que não identificam pessoas reais.' },
    { term: 'Demonstração ao vivo', def: 'Versão do projeto acessível online para teste.' }
  ],
  examples: R`**Analogia:** **o portfólio é o currículo em forma de provas: em vez de dizer "sei testar", você mostra o repositório com testes rodando; em vez de "sei decidir", mostra o ADR.**

**Exemplo concreto:** **o projeto-âncora é uma API de tarefas com autenticação. O README tem demonstração e usuário de teste, instruções que funcionam do zero, um ADR sobre SQLite x PostgreSQL, 18 testes e uma seção de limitações (sem paginação). O estudo de caso conta um bug de concorrência que o autor encontrou e como o teste o reproduziu.**`,
  code: [{ title: 'Verificador de seções de README (do laboratório)', lang: 'javascript', code: R`const secoes = [['demo', /demo|deploy|online|https?:\/\//i], ['como rodar', /como rodar|instal|npm|docker|run/i], ['decisões', /decis|adr|trade-?off/i], ['testes', /teste|test/i], ['limitações', /limita|pend|roadmap|próximos/i]];
const lintReadme = (t) => secoes.filter(([, r]) => !r.test(t)).map(([n]) => n);`, notes: [{ l: 1, t: 'Regras simples por palavra-chave.' }, { l: 2, t: 'Devolve as seções ausentes.' }] }],
  bestPractices: ['Escolha 3 a 4 projetos que mostrem competências diferentes.', 'README testado em máquina limpa.', 'Conte decisões e limitações com honestidade.', 'Use commits e PRs claros.', 'Mantenha perfil, currículo e datas coerentes.', 'Use dados sintéticos e dê créditos.', 'Revise o portfólio periodicamente.'],
  mistakes: ['Dezenas de repositórios sem curadoria.', 'README de uma linha.', 'Instruções que não funcionam.', 'Demonstração fora do ar.', 'Dados reais ou segredos publicados.', 'Cargos ou datas inconsistentes.', 'Esconder as limitações.'],
  market: R`**Quem contrata precisa de evidência rápida de capacidade; um portfólio enxuto, verificável e bem contado reduz o esforço do avaliador e destaca decisões, não só código.**`,
  summary: R`Escolha 3 a 4 projetos que demonstrem competências distintas, cada um com README (demo, como rodar, decisões, testes, limitações), histórico limpo e, para o principal, um estudo de caso. No lab, o verificador acusou 0 seções ausentes no README completo e 5 no fraco; 4 de 7 commits passaram na convenção. Mantenha perfis coerentes, privacidade e créditos em dia e revise periodicamente.`,
  refs: [REF.readmes, REF.profileReadme, REF.pages, REF.conventional, REF.adr, REF.wcag],
  cards: [
    { q: 'Quantos projetos incluir e por quê?', a: 'Poucos (3 a 4), que demonstrem competências diferentes com evidências verificáveis.' },
    { q: 'O que não pode faltar em um README de portfólio?', a: 'Demonstração, como rodar, decisões, testes e limitações.' },
    { q: 'Por que testar as instruções do README em máquina limpa?', a: 'Instruções que não funcionam desqualificam o projeto.' },
    { q: 'Posso publicar código do empregador anterior?', a: 'Somente com autorização; caso contrário, descreva o problema e o seu papel sem violar a confidencialidade.' }
  ]
}),
L({
  id: 'gr-02', moduleId: 'm1', order: 2, minutes: 90, tags: ['comunicação técnica', 'escrita', 'PR', 'design doc', 'ADR', 'postmortem', 'feedback', 'reuniões', 'assíncrono'],
  title: 'Comunicação técnica: escrever e falar para ser entendido (PRs, design docs, ADRs, postmortems e feedback)',
  objectives: ['Escrever com clareza: conclusão primeiro, frases curtas, um objetivo por documento', 'Redigir PRs, issues, design docs, ADRs e postmortems sem culpados', 'Dar e receber feedback de forma específica e respeitosa', 'Comunicar de forma assíncrona e conduzir reuniões e demonstrações curtas'],
  intro: R`**Em engenharia, comunicar é parte do trabalho técnico: decisões, incidentes e mudanças só existem para o time se alguém as escreveu bem.** **No laboratório, o mesmo conteúdo foi escrito de dois modos: um parágrafo de 2 frases com média de 28 palavras por frase (a maior, com 52) e uma versão de 4 frases com média de 5,3 palavras (a maior, com 7). A informação é a mesma; a segunda é lida e entendida na primeira vez. Palavras por frase é uma medida grosseira, não uma garantia de qualidade, mas serve de sinal.**`,
  theory: R`### Princípios de escrita técnica
1. **Conclusão primeiro:** **abra com o que o leitor precisa decidir ou saber ("Proponho migrar para tokens assinados"); depois o contexto e os detalhes.**
2. **Um documento, um objetivo, um público.**
3. **Frases curtas, voz ativa, termos consistentes** **(se chamou de "pedido", não chame depois de "ordem").**
4. **Específico em vez de vago:** **"o endpoint /tarefas demora 800 ms (p95)" e não "está lento".**
5. **Estrutura visível:** **títulos, listas, tabelas e exemplos; o leitor escaneia antes de ler.**
6. **Mostre, não só diga:** **exemplos de código, diagramas simples, números.**
7. **Revise cortando:** **tire o que não ajuda o leitor a agir.**
**Guias de estilo de empresas (Google e Microsoft) são boas referências e estão abertas: consulte os links.**

**Antes e depois (lab):**
- **Confuso (2 frases, média de 28 palavras, maior com 52):** **"Considerando que a implementação atual do módulo de autenticação, que foi desenvolvida há algum tempo por uma equipe que já não está mais conosco e que utilizava uma abordagem baseada em sessões armazenadas em memória, apresenta limitações de escalabilidade quando executada em mais de uma instância, propomos a migração para tokens assinados. A migração será gradual."**
- **Claro (4 frases, média de 5,3 palavras, maior com 7):** **"A autenticação atual guarda sessões em memória. Isso quebra com mais de uma instância. Propomos tokens assinados. A migração será gradual."**

### Documentos que times de engenharia usam
| Documento | Para quê | Estrutura mínima |
|---|---|---|
| **Descrição de PR** | **facilitar a revisão** | **o quê e por quê, como testar, riscos, capturas; link da issue** |
| **Issue/bug report** | **reproduzir e priorizar** | **esperado x obtido, passos, ambiente, logs** |
| **Design doc / RFC** | **alinhar uma solução antes de construir** | **contexto, objetivos e não objetivos, alternativas, proposta, riscos, plano** |
| **ADR** | **registrar uma decisão** | **contexto, decisão, consequências, status** |
| **Postmortem sem culpados** | **aprender com incidentes** | **resumo, impacto, linha do tempo, causas (sistemas e processos), o que deu certo, ações com responsáveis e prazos** |
| **README e docs** | **usar e manter o sistema** | **tutorial, guias, referência e explicação (modelo Diátaxis)** |
| **Changelog** | **comunicar mudanças** | **por versão: adicionado, alterado, corrigido, removido (Keep a Changelog)** |

### Descrição de PR (modelo)
**Título (Conventional Commits) · Contexto (por quê) · O que mudou (poucos itens) · Como testar · Riscos e plano de reversão · Fora de escopo · Capturas (se UI).** **PR pequeno e focado, com autoexame antes de pedir revisão (leia seu diff).** **Quem revisa:** **comente com o motivo e, se possível, uma sugestão; separe bloqueantes de preferências ("nit:").**

### Postmortem sem culpados
**Foque em sistemas e processos: "o deploy não tinha verificação de saúde" em vez de "Fulano esqueceu". Culpa esconde informação e repete incidentes. Estrutura: impacto (quem, quanto tempo, quanto), linha do tempo (com horários), causa raiz e fatores contribuintes, detecção, resposta, o que deu certo, onde tivemos sorte, ações com responsável e prazo. O capítulo de cultura de postmortem do livro SRE do Google detalha a abordagem.**

### Feedback
- **Específico, sobre comportamento e impacto, não sobre a pessoa** **("na revisão de ontem, o comentário X soou como ordem; sugiro perguntar")**.
- **Pontual e no tempo certo; em particular quando for crítico.**
- **Para receber:** **ouça até o fim, peça exemplos, agradeça, decida o que fazer e retome.**
- **Pergunte por feedback com perguntas concretas** **("o que posso melhorar nas minhas descrições de PR?")**.

### Comunicação assíncrona e remota
**Escreva para quem lê depois, em outro fuso: contexto suficiente, decisão pedida, prazo, links. Prefira canais públicos a mensagens privadas para que o conhecimento fique. Responda dentro do combinado e sinalize quando não puder. Use reuniões para o que exige conversa (decisões difíceis, alinhamento, relacionamento) e registre o resultado por escrito. Atualizações curtas e regulares (o que fiz, o que farei, bloqueios) evitam reuniões de status.**

### Falar: reuniões, demos e daily
- **Reunião:** **objetivo e pauta antes, decisões e responsáveis registrados depois.**
- **Demonstração (demo):** **comece pelo problema, mostre o fluxo principal em 3 a 5 minutos, ensaie e tenha um plano B se a rede falhar.**
- **Daily:** **ontem, hoje, bloqueios, em 1 minuto.**
- **Explicar a não técnicos:** **analogias, impacto no negócio, sem jargão; peça que repitam com as palavras deles para checar entendimento.**

### Negociar e discordar
**Discorde com dados e alternativas, respeitando a decisão final ("discordo e comprometo"); esclareça o objetivo comum; registre a decisão e a justificativa (ADR).** **Estimativas:** **dê faixas e premissas, atualize quando surgir informação nova e sinalize riscos cedo.**

### Executado e não executado
**Executado:** **lint.mjs (legibilidade por palavras por frase, commits) e exercícios (verificador de PR, gerador de changelog, validador de postmortem).** **Não executado:** **avaliação de textos reais, reuniões, feedback com pessoas.**`,
  concepts: [
    { term: 'Design doc', def: 'Documento que propõe uma solução e é revisado antes da implementação.' },
    { term: 'Postmortem sem culpados', def: 'Análise de incidente focada em sistemas e processos, não em pessoas.' },
    { term: 'Conclusão primeiro', def: 'Estruturar o texto começando pelo que o leitor deve saber ou decidir.' },
    { term: 'Changelog', def: 'Registro de mudanças por versão.' },
    { term: 'Diátaxis', def: 'Modelo de documentação: tutoriais, guias, referência e explicação.' },
    { term: 'Comunicação assíncrona', def: 'Troca de informação sem exigir resposta imediata.' },
    { term: 'Nit', def: 'Comentário de revisão menor, não bloqueante.' },
    { term: 'Discordar e comprometer-se', def: 'Expressar a discordância e apoiar a decisão tomada.' },
    { term: 'Não objetivos', def: 'O que o design explicitamente não pretende resolver.' }
  ],
  examples: R`**Analogia:** **escrever para engenharia é como deixar um bilhete para o colega do próximo turno: ele precisa saber o que aconteceu, o que decidir e onde achar o resto, sem poder lhe perguntar.**

**Exemplo concreto:** **PR "feat(api): adiciona paginação em /tarefas" com: contexto (a resposta chegava a 4 MB), mudança (parâmetros page e limit), como testar (comandos), riscos (clientes antigos recebem a primeira página) e reversão (desligar a flag). O revisor aprova em minutos.**`,
  code: [{ title: 'Gerar changelog a partir de commits convencionais (conceito)', lang: 'javascript', code: R`const grupos = { feat: 'Adicionado', fix: 'Corrigido', refactor: 'Alterado' };
const changelog = (commits) => Object.entries(grupos).map(([t, titulo]) => {
  const itens = commits.filter((c) => c.startsWith(t)).map((c) => '- ' + c.replace(/^\w+(\([\w-]+\))?!?: /, ''));
  return itens.length ? '### ' + titulo + '\n' + itens.join('\n') : '';
}).filter(Boolean).join('\n\n');`, notes: [{ l: 3, t: 'Remove o prefixo do tipo e do escopo.' }] }],
  bestPractices: ['Conclusão primeiro, frases curtas, termos consistentes.', 'PRs pequenos com contexto, teste e risco.', 'Postmortems sem culpados com ações e prazos.', 'Feedback específico sobre comportamento e impacto.', 'Escrever para quem lê depois.', 'Registrar decisões (ADR).'],
  mistakes: ['Textos longos sem conclusão.', 'PR sem contexto.', 'Culpar pessoas em incidentes.', 'Feedback vago ou em público.', 'Decisões só em conversa privada.', 'Jargão com não técnicos.'],
  market: R`**Engenheiros que escrevem e comunicam bem ampliam seu impacto e são promovidos a funções de liderança técnica; a escrita clara é uma das habilidades mais citadas em avaliações de nível sênior.**`,
  summary: R`Escreva com conclusão primeiro, frases curtas e termos consistentes (no lab, 28 contra 5,3 palavras por frase para o mesmo conteúdo). Use documentos adequados: PR, issue, design doc, ADR, postmortem sem culpados, README e changelog. Dê e receba feedback específico, comunique de forma assíncrona e registre decisões. Heurísticas ajudam, mas o leitor é o juiz.`,
  refs: [REF.googleStyle, REF.msStyle, REF.diataxis, REF.writeTheDocs, REF.conventional, REF.keepChangelog, REF.sreBlameless, REF.adr],
  cards: [
    { q: 'O que significa conclusão primeiro?', a: 'Abrir o texto com o que o leitor precisa decidir ou saber e só depois dar o contexto.' },
    { q: 'Por que postmortems devem ser sem culpados?', a: 'A culpa esconde informação e repete incidentes; o foco deve ser sistemas e processos.' },
    { q: 'O que uma boa descrição de PR contém?', a: 'Contexto, o que mudou, como testar, riscos e reversão.' },
    { q: 'Como dar feedback eficaz?', a: 'Específico, sobre comportamento e impacto, no momento certo e em privado quando for crítico.' }
  ]
}),
L({
  id: 'gr-03', moduleId: 'm2', order: 3, minutes: 90, tags: ['inglês técnico', 'vocabulário', 'documentação', 'falsos amigos', 'reuniões', 'escrita', 'CEFR', 'estudo'],
  title: 'Inglês técnico para desenvolvedores: ler, escrever e falar no trabalho, com um plano de estudo',
  objectives: ['Ler documentação, issues e RFCs em inglês com estratégia', 'Escrever PRs, commits, e-mails e mensagens curtas e claras em inglês', 'Evitar falsos amigos e erros comuns de brasileiros em contextos técnicos', 'Montar um plano de estudo e prática com metas mensuráveis'],
  intro: R`**O inglês é a língua da documentação, das discussões de código aberto e de grande parte das vagas internacionais, mas inglês técnico não é "inglês perfeito": é um conjunto de padrões que se aprende rápido, porque a linguagem do trabalho é repetitiva e objetiva.** **O laboratório da aula detectou, em uma frase de exemplo, os falsos amigos §actually§, §eventually§, §library§, §parents§ e §realize§ (cinco armadilhas clássicas para falantes de português). Nada aqui mede a sua proficiência: para isso, use avaliações oficiais e professores. Os níveis de referência (CEFR) são do Conselho da Europa.**`,
  theory: R`### Níveis e o que se espera
**O CEFR descreve níveis de A1 a C2. Para ler documentação técnica, B1 costuma bastar com dicionário e prática; para participar de reuniões e escrever sem muita revisão, B2 é uma meta comum; entrevistas e liderança em inglês pedem B2 a C1. Estas são orientações: o que vale é a sua capacidade real de cumprir tarefas do trabalho. Teste-se com exames oficiais ou professores e defina metas por tarefa ("conduzir um daily em inglês").**

### Ler: documentação, issues e RFCs
- **Estratégia em 3 passos:** **(1) leia o título, os cabeçalhos e os exemplos de código primeiro; (2) leia o parágrafo-chave; (3) só então os detalhes.**
- **Vocabulário recorrente:** **"deprecated", "breaking change", "backward compatible", "opt in/out", "default", "fallback", "workaround", "caveat", "trade-off", "edge case", "idempotent".**
- **Verbos modais em especificações (RFC 2119):** **MUST/MUST NOT (obrigatório/proibido), SHOULD/SHOULD NOT (recomendado, com exceções), MAY (opcional).** **Saber ler "MUST" e "SHOULD" evita erros de interpretação em padrões e protocolos.**
- **Ferramentas:** **tradução como apoio, não como muleta; mantenha um glossário pessoal com a frase em que a palavra apareceu.**
- **Leia código-fonte e issues de projetos que você usa:** **vocabulário real, em contexto.**

### Escrever: padrões prontos para o trabalho
| Situação | Padrão útil |
|---|---|
| **Título de PR/commit** | **verbo no imperativo: "Add pagination to /tasks", "Fix timeout on login"** |
| **Explicar o motivo** | **"This change fixes ... because ..."; "The current approach does not scale when ..."** |
| **Pedir revisão** | **"Could you take a look at this when you have a moment?"** |
| **Discordar com educação** | **"I see your point, but I'm concerned that ..."; "Have we considered ...?"** |
| **Pedir esclarecimento** | **"Just to make sure I understand, you mean ...?"; "Could you rephrase that?"** |
| **Bug report** | **"Expected: ... Actual: ... Steps to reproduce: ..."** |
| **Status** | **"Yesterday I ..., today I'll ..., I'm blocked by ..."** |
| **Incidente** | **"We are investigating an issue affecting ... Next update in 30 minutes."** |
| **Recusar prazo/escopo** | **"I can deliver X by Friday; Y would need another week. Which should I prioritize?"** |
**Regras de estilo (guias do Google e da Microsoft):** **frases curtas, voz ativa, imperativo em instruções, termos consistentes, evitar gírias e expressões idiomáticas difíceis de traduzir.**
**Commits em inglês seguem a convenção (§fix(auth): handle expired tokens§), com assunto de até ≈ 72 caracteres, no imperativo.**

### Falsos amigos e erros típicos (PT → EN)
| Palavra em inglês | Parece com | Significa |
|---|---|---|
| **actually** | **atualmente** | **na verdade ("currently" = atualmente)** |
| **eventually** | **eventualmente** | **por fim, no final ("occasionally" = eventualmente)** |
| **pretend** | **pretender** | **fingir ("intend" = pretender)** |
| **library** | **livraria** | **biblioteca ("bookstore" = livraria)** |
| **parents** | **parentes** | **pais ("relatives" = parentes)** |
| **realize** | **realizar** | **perceber, dar-se conta ("carry out" = realizar)** |
| **support** | **suportar** | **apoiar, dar suporte a** |
| **push** | **puxar (confusão visual)** | **empurrar/enviar ("pull" = puxar)** |
| **resume** | **resumir** | **retomar ("summarize" = resumir)** |
| **attend** | **atender** | **comparecer ("serve/answer" = atender)** |
**No lab, o detector marcou actually, eventually, library, parents e realize na frase de exemplo.** **Outros erros comuns:** **esquecer o sujeito ("is working" sem "it"), "I have 30 years" (use "I am 30 years old"), "make a PR" (use "open a PR"), "discuss about" (use "discuss"), preposições (depend ON, different FROM, interested IN).**

### Falar: reuniões e entrevistas
- **Frases de reunião:** **"Let me share my screen." "Can everyone see this?" "To summarize, ..." "I'll follow up in writing."**
- **Ganhar tempo sem travar:** **"Let me think about that for a moment." "That's a good question."**
- **Não entendeu?** **"Sorry, could you repeat that more slowly?" Peça sem constrangimento: é o que profissionais fazem.**
- **Pronúncia de termos técnicos** **(cache ≈ "cash", SQL "ess-queue-el" ou "sequel", Kubernetes, nginx "engine-x"): ouça em palestras e documentários técnicos; foque em ser compreendido, não em um sotaque.**
- **Entrevistas:** **ensaie em voz alta a apresentação de 1 minuto, o projeto-âncora e as histórias STAR (C11.5).**

### Plano de estudo (exemplo, ajuste ao seu nível)
| Atividade | Frequência | Como medir |
|---|---|---|
| **Leitura de documentação/issues de um projeto que você usa** | **diária, 15–20 min** | **palavras novas registradas e usadas** |
| **Escrever** **PRs, commits e um texto curto semanal em inglês** | **semanal** | **revisão por colega ou professor** |
| **Ouvir** **palestras técnicas e podcasts (legenda em inglês)** | **3 vezes/semana** | **resumo escrito de 3 frases** |
| **Falar** **com parceiros de prática ou professor** | **2 vezes/semana** | **gravações e metas por tarefa** |
| **Revisão** **do glossário (cartões)** | **diária, 5–10 min** | **taxa de acerto** |
**Consistência supera intensidade. Prefira materiais autênticos da sua área (documentação, conferências) a conteúdo genérico.**

### Ferramentas de apoio (com critério)
**Corretores e tradutores (inclusive os baseados em IA) ajudam a revisar e a aprender; use-os para comparar com o que você escreveu e entender a correção, e não para escrever tudo por você (o ganho está em você aprender). Nunca cole código confidencial ou dados pessoais em ferramentas externas sem autorização (C11.4).**

### Cultura e etiqueta
**Em muitas culturas de trabalho em inglês: cumprimentar e agradecer, ser direto porém cordial, pedir em vez de ordenar ("Could you ..."), reconhecer contribuições, e responder dentro do prazo combinado. Entenda o estilo do seu time e pergunte quando houver dúvida.**

### Executado e não executado
**Executado:** **lint.mjs (detector de falsos amigos em uma frase de exemplo) e exercícios de código (verificador de commits e de mensagens, glossário).** **Não executado:** **avaliação de proficiência, aulas, qualquer ferramenta de IA para idioma.**`,
  concepts: [
    { term: 'CEFR', def: 'Quadro europeu de referência de níveis de idioma (A1 a C2).' },
    { term: 'Falso amigo', def: 'Palavra parecida entre idiomas com significado diferente.' },
    { term: 'RFC 2119', def: 'Define o sentido de MUST, SHOULD e MAY em especificações.' },
    { term: 'Imperativo', def: 'Modo verbal de instruções e de títulos de commit ("Add", "Fix").' },
    { term: 'Breaking change', def: 'Mudança que quebra compatibilidade com versões anteriores.' },
    { term: 'Deprecated', def: 'Recurso marcado para ser removido no futuro.' },
    { term: 'Workaround', def: 'Solução alternativa temporária para um problema.' },
    { term: 'Edge case', def: 'Caso de borda.' },
    { term: 'Glossário pessoal', def: 'Lista de termos novos com o contexto em que apareceram.' }
  ],
  examples: R`**Analogia:** **aprender o inglês do trabalho é como aprender os comandos de um novo editor: um conjunto limitado de padrões, repetidos o tempo todo; em poucas semanas de uso, você já navega.**

**Exemplo concreto:** **antes de abrir um PR, a pessoa escreve o título no imperativo ("Add retry with backoff to payment client"), explica o motivo em duas frases ("The client failed on transient 503 errors. This change retries up to 3 times with exponential backoff.") e lista como testar. O colega internacional entende na primeira leitura.**`,
  code: [{ title: 'Detector de falsos amigos (do laboratório)', lang: 'javascript', code: R`const falsos = ['actually', 'eventually', 'pretend', 'library', 'parents', 'realize', 'support', 'resume', 'attend'];
const achar = (texto) => falsos.filter((p) => new RegExp('\\b' + p + '\\b', 'i').test(texto));
achar('We actually fixed the bug and eventually released the library');`, notes: [{ l: 2, t: 'Marca palavras para revisão, não decide se estão erradas.' }] }],
  bestPractices: ['Leia títulos, cabeçalhos e exemplos antes dos detalhes.', 'Mantenha um glossário pessoal em contexto.', 'Escreva commits e PRs no imperativo, curtos e claros.', 'Aprenda os falsos amigos do seu dia a dia.', 'Pratique falando, com gravações e parceiros.', 'Use correção por ferramentas para aprender, não para terceirizar.', 'Defina metas por tarefa e meça com avaliação confiável.'],
  mistakes: ['Esperar inglês perfeito para começar.', 'Traduzir palavra por palavra.', 'Confundir actually com atualmente.', 'Não praticar a fala.', 'Colar código confidencial em tradutores.', 'Estudar com material genérico sem relação com o trabalho.', 'Metas vagas.'],
  market: R`**Muitas vagas e a maior parte da documentação exigem inglês funcional; quem escreve PRs e participa de discussões em inglês amplia a rede e as oportunidades, inclusive em projetos de código aberto.**`,
  summary: R`Inglês técnico é aprendido por padrões do trabalho: ler estruturando (títulos, exemplos, parágrafo-chave), escrever com frases curtas e imperativo, conhecer MUST/SHOULD/MAY, evitar falsos amigos (no lab, actually, eventually, library, parents e realize foram detectados) e praticar fala. Monte um plano com atividades regulares e medição, use ferramentas de correção com critério e nunca exponha dados confidenciais. Níveis CEFR orientam; avaliações oficiais medem.`,
  refs: [REF.cefr, REF.googleStyle, REF.msStyle, REF.conventional],
  cards: [
    { q: 'O que significa "actually" em inglês?', a: 'Na verdade; "atualmente" é "currently".' },
    { q: 'Como escrever o título de um commit em inglês?', a: 'No imperativo e curto, seguindo a convenção: "fix(auth): handle expired tokens".' },
    { q: 'O que são MUST, SHOULD e MAY em especificações?', a: 'Obrigatório, recomendado (com exceções) e opcional (RFC 2119).' },
    { q: 'Como usar corretores e tradutores com IA com segurança?', a: 'Para comparar e aprender, sem colar código confidencial ou dados pessoais.' }
  ]
})
];
