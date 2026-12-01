// C11.4 — IA na engenharia de software. Aulas ae-01 e ae-02. Dados: laboratório seed/c11/labs/ia-engenharia (testes, varredura de segredos, actionlint), sem assistente real.
const R = String.raw;
export const REF = {
  claudeCode: { title: 'Claude Code — Documentação', url: 'https://docs.anthropic.com/en/docs/claude-code/overview', kind: 'doc' },
  copilot: { title: 'GitHub Copilot — Documentação', url: 'https://docs.github.com/en/copilot', kind: 'doc' },
  mcpSecurity: { title: 'MCP — Security best practices', url: 'https://modelcontextprotocol.io/specification/latest/basic/security_best_practices', kind: 'doc' },
  owaspLlm: { title: 'OWASP — Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', kind: 'guia' },
  nodeTest: { title: 'Node.js — Test runner', url: 'https://nodejs.org/api/test.html', kind: 'doc' },
  actionsSec: { title: 'GitHub Actions — Security hardening', url: 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions', kind: 'guia' },
  actionlint: { title: 'actionlint (GitHub)', url: 'https://github.com/rhysd/actionlint', kind: 'doc' },
  nistAi: { title: 'NIST — AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'guia' },
  lgpd: { title: 'Lei nº 13.709/2018 (LGPD) — texto da publicação original (Câmara dos Deputados)', url: 'https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-publicacaooriginal-156212-pl.html', kind: 'norma' },
  anthropicAgents: { title: 'Anthropic — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', kind: 'artigo' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'ae-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['assistentes de código', 'verificação', 'testes', 'revisão', 'segredos', 'contexto', 'propriedade intelectual', 'produtividade'],
  title: 'Assistentes de código: como usar com critério, verificar com testes e proteger segredos',
  objectives: ['Escolher a modalidade certa (autocompletar, chat, edição multiarquivo, agente) para cada tarefa', 'Verificar o código gerado com testes escritos antes e revisão, tratando-o como código de um colega desconhecido', 'Dar contexto eficaz (arquivos, convenções, testes) sem expor segredos ou dados pessoais', 'Reconhecer riscos: código plausível porém errado, dependências inventadas, licenças e vulnerabilidades'],
  intro: R`**Assistentes de código aumentam a velocidade de quem sabe avaliar o resultado e podem aumentar o prejuízo de quem não sabe.** **O laboratório desta aula executou o ponto central: 7 testes foram escritos ANTES de aceitar uma função §duracao("1h30m")§. A implementação correta passou 7/7; uma sugestão "plausível" (escrita à mão para o laboratório, não por um modelo) passou 4/7 e foi reprovada nos casos de entrada vazia, unidade desconhecida e unidade repetida. Lê-la rapidamente parecia certo; os testes mostraram o contrário. Nenhum assistente real foi usado, e nenhum número aqui mede a qualidade de um produto.**`,
  theory: R`### Modalidades
| Modalidade | O que faz | Bom para | Risco |
|---|---|---|---|
| **Autocompletar** | **sugere a continuação enquanto você digita** | **código repetitivo, boilerplate** | **aceitar sem ler** |
| **Chat** | **responde perguntas sobre o código e gera trechos** | **explicar, planejar, pesquisar** | **trechos sem contexto do projeto** |
| **Edição multiarquivo** | **aplica mudanças em vários arquivos a partir de uma instrução** | **refatorações guiadas, migrações** | **diffs grandes difíceis de revisar** |
| **Agente (terminal/IDE/nuvem)** | **lê o repositório, roda comandos e testes, itera** | **tarefas delimitadas com critérios verificáveis** | **ações com efeito (comandos, rede, arquivos), custo, deriva** |
**Os produtos mudam rápido (Claude Code, GitHub Copilot, Cursor, entre outros): a documentação oficial é a fonte de funcionalidades, limites e privacidade. Esta aula ensina o método, que não muda.**

### Princípio central: você é o responsável
**O código gerado é código de um colega rápido e desatento que não conhece o seu sistema. Quem o aceita responde por ele em produção, em auditoria e em um incidente às 3 da manhã. "A IA escreveu" não é justificativa.**

### O ciclo seguro
1. **Defina o resultado verificável** **antes de pedir (testes, tipo, comportamento esperado, casos de borda).**
2. **Dê o contexto certo:** **arquivos relevantes, convenções, a interface a respeitar, exemplos de código bom do próprio repositório. Muitos produtos leem um arquivo de instruções do projeto (por exemplo §CLAUDE.md§ ou arquivos de regras): use-o para convenções, comandos de teste e o que não fazer.**
3. **Peça pouco por vez:** **mudanças pequenas são revisáveis; "refatore tudo" não.**
4. **Execute os testes e o linter/tipos** **(no lab: 7 testes caíram de 7/7 para 4/7 com a sugestão plausível).**
5. **Leia o diff como uma revisão de código:** **o que mudou? Algo fora do pedido? Testes apagados ou enfraquecidos? Dependências novas?**
6. **Teste o que o assistente não testou:** **entradas inválidas, concorrência, erro de rede, permissões.**
7. **Registre decisões** **(mensagem de commit explicando o porquê, não só o quê).**

### Testes primeiro funciona bem com assistentes
**Escreva (ou revise com cuidado) os testes antes: eles são a especificação executável. Pedir ao assistente para gerar testes E a implementação juntos permite que ambos errem do mesmo jeito. Quando o assistente escrever testes, revise se verificam o comportamento (e não apenas repetem a implementação) e cubra os casos de borda. Teste de mutação e testes baseados em propriedades aumentam a confiança (C5).**

### Falhas típicas de código gerado
- **Plausível mas errado:** **funciona nos exemplos e falha nas bordas (lab: entrada vazia aceita como 0).**
- **APIs e pacotes inventados ou desatualizados:** **o assistente pode citar funções que não existem ou versões antigas: confira a documentação e instale só pacotes que você verificou (risco de *slopsquatting*: nomes inventados que um atacante registra).**
- **Vulnerabilidades:** **SQL concatenado, desserialização insegura, validação ausente, segredos no código (C7).**
- **Cópia de licenças:** **trechos podem se assemelhar a código sob licenças restritivas; configure filtros do produto e siga a política da empresa.**
- **Complexidade desnecessária:** **soluções verbosas, abstrações sem uso, duplicação.**
- **Mudanças fora de escopo:** **renomear, "melhorar" ou apagar o que não foi pedido.**
- **Fingir que rodou:** **afirmar que os testes passaram sem executá-los: peça a saída real e execute você.**

### Contexto, privacidade e segredos
**O que você envia vai para um serviço externo (ou para um modelo local, conforme a ferramenta). Antes de usar no trabalho: leia a política de dados do produto (retenção, uso para treinamento, plano empresarial), siga a política da empresa e a LGPD, e NUNCA envie segredos (chaves, tokens, senhas), dados pessoais de clientes ou código sob confidencialidade sem autorização.**
**O laboratório incluiu uma varredura simples de segredos antes do envio: 5 das 6 amostras sintéticas (chave genérica, token Bearer, senha em URL, chave AWS, chave privada) foram bloqueadas e o arquivo comum foi liberado. É uma camada: ferramentas dedicadas (como gitleaks) e arquivos de exclusão do produto (para impedir a leitura de .env e chaves) também são necessários, e uma chave que vazou deve ser REVOGADA, não apenas removida.**

### Agentes de código: limites e permissões
**Um agente que roda comandos precisa de fronteiras:** **permissões por comando (listas de permitidos), ambiente isolado (container, branch descartável, sem credenciais de produção), aprovação para ações destrutivas (apagar, publicar, migrar banco), rede restrita, limites de custo e tempo, e revisão do resultado em pull request. Conteúdos lidos (issues, páginas, arquivos de terceiros) podem conter injeção de prompt (C11.2/3): o agente não deve ter poder suficiente para que isso importe.**

### Medindo o efeito (sem ilusões)
**A percepção de produtividade engana. Meça no seu contexto: tempo de ciclo, taxa de defeitos, retrabalho, tempo de revisão, satisfação. Acompanhe a qualidade (cobertura de testes, incidentes) junto da velocidade, e distribua o aprendizado: usar IA não dispensa entender o código nem treinar juniores a depurar.**

### Quando NÃO usar (ou usar com mais cuidado)
**Código de segurança e criptografia, áreas reguladas, algoritmos que você não sabe verificar, sistemas legados sem testes, e quando você está aprendendo o conceito: pedir a resposta atrapalha o aprendizado; peça explicações e dicas e implemente você.**

### Executado e não executado
**Executado:** **testes contra duas implementações (7/7 x 4/7) e varredura de segredos (labs/ia-engenharia).** **Não executado:** **qualquer assistente real, medição de produtividade, ferramentas de segredos dedicadas.**`,
  concepts: [
    { term: 'Assistente de código', def: 'Ferramenta com IA que sugere, explica ou altera código.' },
    { term: 'Agente de código', def: 'Assistente que lê o repositório, executa comandos e itera por conta própria.' },
    { term: 'Arquivo de instruções do projeto', def: 'Arquivo lido pelo assistente com convenções e comandos do repositório.' },
    { term: 'Slopsquatting', def: 'Ataque que registra pacotes com nomes inventados por assistentes.' },
    { term: 'Código plausível', def: 'Código que parece correto e falha em casos de borda.' },
    { term: 'Varredura de segredos', def: 'Busca de chaves e senhas em arquivos antes de enviá-los ou versioná-los.' },
    { term: 'Teste como especificação', def: 'Teste escrito antes que define o comportamento aceito.' },
    { term: 'Ambiente isolado', def: 'Contêiner ou branch descartável, sem credenciais reais.' }
  ],
  examples: R`**Analogia:** **um estagiário muito rápido, que nunca viu o seu sistema, não admite dúvidas e às vezes inventa. Você dá o objetivo e os testes, lê o que entregou e assina embaixo.**

**Exemplo concreto (lab):** **a função §duracao§ ganhou 7 testes antes de qualquer implementação. A sugestão plausível somou §1h§ e §30m§ corretamente e por isso "parecia certa", mas aceitou "" (0), "3x" (0) e "1h1h" (7200). Os 3 testes de borda a reprovaram.**`,
  code: [{ title: 'Testes escritos antes (trecho do laboratório)', lang: 'javascript', code: R`import test from 'node:test';
import assert from 'node:assert/strict';
test('horas e minutos', () => assert.equal(d('1h30m'), 5400));
test('vazio é erro', () => assert.throws(() => d(''), /inválida/));
test('unidade desconhecida é erro', () => assert.throws(() => d('3x'), /inválida/));
test('ordem repetida é erro', () => assert.throws(() => d('1h1h'), /inválida/));`, notes: [{ l: 3, t: 'O caso feliz sozinho não reprova a sugestão plausível.' }, { l: 4, t: 'As bordas são o que o assistente costuma esquecer.' }] }],
  bestPractices: ['Escreva ou revise os testes antes de aceitar código.', 'Peça mudanças pequenas e revise o diff.', 'Use o arquivo de instruções do projeto.', 'Nunca envie segredos nem dados pessoais.', 'Verifique pacotes e APIs na documentação.', 'Rode você mesmo os testes, o linter e a análise de tipos.', 'Isole agentes e limite suas permissões.'],
  mistakes: ['Aceitar sem ler.', 'Gerar testes e código juntos sem revisar.', 'Instalar pacotes sugeridos sem verificar.', 'Enviar .env ao assistente.', 'Dar a um agente credenciais de produção.', 'Medir só a velocidade.', 'Usar IA para tudo ao aprender.'],
  market: R`**Equipes valorizam quem usa assistentes com disciplina: testes, revisão, segurança e privacidade. O risco de código gerado sem verificação é pauta de revisões, auditorias e entrevistas.**`,
  summary: R`Assistentes (autocompletar, chat, edição multiarquivo, agentes) aceleram quem verifica. Ciclo seguro: critério verificável primeiro, contexto certo, mudanças pequenas, testes e linter, leitura do diff como code review, testes das bordas. No laboratório, a implementação correta passou 7/7 e a sugestão plausível 4/7. Proteja segredos e dados pessoais (varredura e política do produto), verifique pacotes e licenças e isole agentes com permissões mínimas.`,
  refs: [REF.claudeCode, REF.copilot, REF.owaspLlm, REF.nodeTest, REF.lgpd],
  cards: [
    { q: 'Quem responde pelo código gerado?', a: 'Quem o aceita e o entrega; a IA não é justificativa.' },
    { q: 'Por que escrever os testes antes?', a: 'Eles especificam o comportamento (incluindo bordas) e evitam que testes e código errem do mesmo jeito.' },
    { q: 'O que é slopsquatting?', a: 'Atacante registra pacotes com nomes que assistentes costumam inventar; verifique os pacotes antes de instalar.' },
    { q: 'O que não enviar a um assistente?', a: 'Segredos, dados pessoais e código confidencial sem autorização; revogue qualquer segredo que vazou.' }
  ]
}),
L({
  id: 'ae-02', moduleId: 'm2', order: 2, minutes: 90, tags: ['automação', 'CI', 'GitHub Actions', 'revisão automatizada', 'triagem', 'agentes', 'segurança', 'humano no circuito', 'custo'],
  title: 'Automação de processos com IA: revisão, triagem, documentação e pipelines seguros',
  objectives: ['Identificar processos de engenharia onde IA agrega valor (triagem, resumos, revisão, documentação, testes) e os que exigem determinismo', 'Desenhar automações com humano no circuito, critérios de parada e custo controlado', 'Escrever um workflow de CI com IA com permissões mínimas, sem injeção e validado por actionlint', 'Medir a automação (precisão, economia, falsos positivos) antes de ampliar'],
  intro: R`**Automatizar com IA é encaixar uma etapa probabilística em um pipeline determinístico, e o desenho precisa conter os erros dessa etapa.** **O laboratório trouxe um exemplo concreto: um workflow de revisão assistida de pull request escrito com permissões mínimas (§contents: read§, §pull-requests: write§), gatilho §pull_request§ (nunca §pull_request_target§ com código de fork), proteção contra PRs de forks, timeout, diff limitado a 60 KB e comentário em vez de aprovação. Ele foi validado com o §actionlint§ em Docker: saída vazia, código de saída 0. O workflow NÃO foi executado no GitHub e o script de revisão citado é fictício.**`,
  theory: R`### Onde IA ajuda em processos de engenharia
| Processo | Uso | Verificação | Risco |
|---|---|---|---|
| **Triagem de issues/tickets** | **classificar, detectar duplicados, sugerir rótulos e responsáveis** | **F1 contra rótulos humanos (C11.1)** | **erros em casos raros; viés** |
| **Resumos** | **PRs, incidentes, reuniões, changelogs** | **amostra revisada** | **omitir o essencial; inventar** |
| **Revisão de código assistida** | **apontar bugs, estilo, riscos antes da revisão humana** | **taxa de apontamentos úteis e falsos positivos** | **ruído; falsa segurança** |
| **Documentação** | **rascunho de README, comentários, docs de API a partir do código** | **revisão humana + testes dos exemplos** | **documentar o que o código não faz** |
| **Testes** | **sugerir casos, gerar dados, propor testes de regressão** | **os testes rodam e falham sem a correção?** | **testes que repetem a implementação** |
| **Operações** | **resumir logs/alertas, sugerir runbooks** | **sempre com aprovação** | **ações automáticas erradas** |
| **Migrações em lote** | **agentes aplicando uma mudança em muitos repositórios** | **testes e CI em cada PR** | **PRs ruins em massa** |
**Onde NÃO usar a IA:** **decisões que têm algoritmo exato (cálculo de versão, ordenação, permissões); gates de segurança como única barreira; qualquer ação irreversível sem aprovação.**

### Princípios de desenho
1. **Comece em modo sugestão:** **a IA comenta, rotula ou rascunha; uma pessoa decide. Aumente a autonomia só com métricas.**
2. **Determinismo em volta:** **a IA é uma etapa; testes, linters, type-checks e políticas continuam sendo os portões reais.**
3. **Menor privilégio:** **o token do pipeline só escreve onde precisa; o modelo não tem acesso a produção nem a segredos.**
4. **Dados são dados:** **título de issue, descrição de PR, mensagens de commit e conteúdo de arquivos são entrada não confiável (injeção de prompt): delimite-os e não dê ferramentas de efeito ao modelo que os lê.**
5. **Limites:** **tamanho de entrada (no lab, 60 KB de diff), tempo (timeout de 10 min), custo (orçamento por execução e por mês), frequência (§concurrency§ cancelando execuções antigas).**
6. **Idempotência:** **reexecuções não duplicam comentários nem ações (atualize o comentário existente, use marcadores).**
7. **Registro e rastreabilidade:** **versão do prompt e modelo, entrada resumida, saída, quem aprovou.**
8. **Plano de desligamento:** **uma variável ou um arquivo que desativa a automação sem deploy.**

### O workflow do laboratório, comentado
**§on: pull_request§** **roda no contexto do PR com o token de leitura para PRs de forks (sem segredos): por isso a condição §head.repo.full_name == github.repository§ limita ao repositório. O gatilho §pull_request_target§ roda no contexto do repositório base com segredos e é um vetor clássico de ataque se fizer checkout e executar código do PR.** **§permissions§** **explícitas e mínimas.** **§concurrency§** **cancela execuções antigas do mesmo PR.** **§timeout-minutes§** **impede execuções presas.** **Testes rodam ANTES da IA (§node --test§) para não gastar tokens em código que nem passa.** **O diff é limitado e passado por arquivo; variáveis do GitHub entram por §env§ (nunca interpoladas direto no script, para evitar injeção de shell: o actionlint alerta sobre isso).** **O comentário é publicado como comentário, nunca como aprovação: uma aprovação automática por IA enfraquece a regra de revisão humana.**
**Resultado do lab:** **actionlint (imagem rhysd/actionlint) sem apontamentos, código 0.** **Isso valida a sintaxe e padrões conhecidos, não o comportamento.**

### Revisão assistida por IA: expectativas realistas
- **Bom para:** **lembrar checklists, achar erros óbvios (null, off-by-one, segredos), sugerir testes, apontar divergências de convenções, resumir mudanças.**
- **Ruim para:** **julgar arquitetura sem contexto, saber o que o negócio quer, garantir segurança.**
- **Reduza o ruído:** **poucos apontamentos por PR, com severidade e evidência (linha e motivo); permita que a equipe marque "inútil" e use isso para medir e ajustar.**
- **Meça:** **taxa de apontamentos aceitos, falsos positivos, tempo de revisão antes e depois, defeitos que escaparam.**

### Documentação e testes gerados
**Documentação gerada deve ser verificada: os exemplos de código rodam (teste de documentação), os parâmetros batem com a assinatura (verificação automática) e há um humano responsável. Testes sugeridos entram só se: executam, falham quando o bug é reintroduzido (mutação) e verificam comportamento.**

### Agentes em segundo plano e filas de trabalho
**Agentes que abrem PRs a partir de issues ou rodam migrações em lote precisam de: tarefas pequenas e bem especificadas, ambiente isolado, CI obrigatório, revisão humana, limite de PRs abertos, rótulo identificando a origem, e métricas de aceitação. Comece por tarefas mecânicas (atualizar dependências, ajustar imports) com testes fortes.**

### Medindo e justificando
**Defina antes: o que a automação deve melhorar (tempo de resposta a issues, tempo de revisão, cobertura de documentação), a linha de base atual e o critério de sucesso. Meça precisão e revocação da triagem (C11.1/3), taxa de aprovação humana e custo por item. Se não melhorar, desligue: automações têm custo de manutenção.**

### Governança e pessoas
**Documente o que está automatizado, quem responde, quais dados saem da empresa (LGPD, política do provedor), como contestar um erro, e treine a equipe: revisar saída de IA é uma competência. Evite avaliar pessoas por métricas de uso de IA.**

### Executado e não executado
**Executado:** **actionlint sobre o workflow de exemplo (Docker); verificação por testes (ae-01); regras de roteamento, triagem e idempotência nos exercícios.** **Não executado:** **execução do workflow no GitHub, qualquer provedor de IA, gitleaks, medição de produtividade ou de falsos positivos reais.**`,
  concepts: [
    { term: 'Triagem automatizada', def: 'Classificação e roteamento de issues ou tickets por IA.' },
    { term: 'Modo sugestão', def: 'Automação que propõe e deixa a decisão com uma pessoa.' },
    { term: 'pull_request_target', def: 'Gatilho do GitHub Actions que roda com segredos no contexto do repositório base.' },
    { term: 'Permissões mínimas', def: 'Token do pipeline com apenas os escopos necessários.' },
    { term: 'Injeção de shell', def: 'Interpolar entrada não confiável em um script de linha de comando.' },
    { term: 'Falso positivo', def: 'Apontamento da automação que não era um problema real.' },
    { term: 'Idempotência de automação', def: 'Reexecutar não duplica comentários nem ações.' },
    { term: 'Concorrência de workflow', def: 'Configuração que cancela execuções antigas do mesmo grupo.' },
    { term: 'Teste de mutação', def: 'Verifica se os testes falham quando o código é alterado de propósito.' }
  ],
  examples: R`**Analogia:** **um revisor júnior incansável que lê todo PR e deixa comentários, mas não tem direito de aprovar nem de entrar em produção: ele economiza o tempo dos seniores nos lembretes e não substitui o julgamento deles.**

**Exemplo concreto:** **triagem de issues: um modelo sugere rótulo e responsável; as sugestões entram como comentário. Após 4 semanas, compara-se com os rótulos humanos (F1 por rótulo): se o F1 de "bug" for alto e o de "segurança" for baixo, automatiza-se o primeiro e mantém-se revisão humana no segundo.**`,
  code: [{ title: 'Trecho do workflow do laboratório (validado pelo actionlint)', lang: 'yaml', code: R`on:
  pull_request:
    types: [opened, synchronize]
permissions:
  contents: read
  pull-requests: write
jobs:
  revisar:
    timeout-minutes: 10
    if: github.event.pull_request.head.repo.full_name == github.repository
    steps:
      - name: Gerar o diff limitado
        env:
          BASE: DOLAR{{ github.event.pull_request.base.sha }}
        run: git diff "$BASE"...HEAD | head -c 60000 > diff.txt`, notes: [{ l: 2, t: 'pull_request, não pull_request_target.' }, { l: 4, t: 'Permissões explícitas e mínimas.' }, { l: 9, t: 'Não roda em PRs de forks (sem segredos).' }, { l: 13, t: 'Valor passado por env, nunca interpolado direto no script.' }] }],
  bestPractices: ['Comece em modo sugestão e meça.', 'Mantenha testes e linters como portões reais.', 'Permissões e tokens mínimos; sem segredos em PRs de forks.', 'Trate textos de issues e PRs como não confiáveis.', 'Limite tamanho, tempo, custo e frequência.', 'Publique comentários, não aprovações.', 'Tenha um interruptor de desligamento.'],
  mistakes: ['pull_request_target com checkout do PR.', 'Interpolar entrada do usuário no script.', 'IA como único gate.', 'Aprovação automática.', 'Sem medir falsos positivos.', 'Comentários duplicados a cada execução.', 'Automatizar sem responsável.'],
  market: R`**Automatizações de engenharia com IA (revisão, triagem, migrações) estão entrando em plataformas internas; quem as desenha com segurança e métricas é o profissional que as equipes de plataforma e DevEx procuram.**`,
  summary: R`Use IA em triagem, resumos, revisão assistida, documentação e testes, sempre como etapa probabilística dentro de um pipeline determinístico: modo sugestão, portões reais, menor privilégio, dados tratados como não confiáveis, limites de tamanho, tempo e custo, idempotência e registro. O workflow do lab (permissões mínimas, pull_request, sem forks, timeout, comentário) passou no actionlint (código 0), sem ter sido executado no GitHub. Meça precisão, falsos positivos e economia antes de ampliar.`,
  refs: [REF.actionsSec, REF.actionlint, REF.claudeCode, REF.anthropicAgents, REF.owaspLlm, REF.nistAi],
  cards: [
    { q: 'Por que evitar pull_request_target com código do PR?', a: 'Ele roda com segredos no contexto do repositório base; executar código do PR ali permite exfiltrar segredos.' },
    { q: 'Por que a revisão por IA deve ser comentário e não aprovação?', a: 'Para preservar a revisão humana como controle e evitar falsa segurança.' },
    { q: 'Como saber se a triagem automática está boa?', a: 'Comparando com rótulos humanos (precisão, revocação e F1 por rótulo) antes de ampliar a autonomia.' },
    { q: 'Que limites toda automação com IA deve ter?', a: 'Tamanho de entrada, tempo, custo, frequência e um interruptor de desligamento.' }
  ]
})
];
