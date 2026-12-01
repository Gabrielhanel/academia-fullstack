// C11.3 — IA em aplicações, parte C: ap-07 a ap-09 (agentes, MCP, avaliação/custos/segurança). Dados: laboratório ia-offline (mcp.mjs com SDK oficial, sse-tools.mjs, prompts-eval.mjs).
const R = String.raw;
export const REF = {
  anthropicAgents: { title: 'Anthropic — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', kind: 'artigo' },
  anthropicTools: { title: 'Anthropic — Tool use', url: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview', kind: 'doc' },
  openaiAgents: { title: 'OpenAI — Agents guide', url: 'https://platform.openai.com/docs/guides/agents', kind: 'guia' },
  mcpSite: { title: 'Model Context Protocol — Introdução', url: 'https://modelcontextprotocol.io/introduction', kind: 'doc' },
  mcpSpec: { title: 'Model Context Protocol — Especificação', url: 'https://modelcontextprotocol.io/specification/latest', kind: 'doc' },
  mcpTs: { title: 'MCP — TypeScript SDK (GitHub)', url: 'https://github.com/modelcontextprotocol/typescript-sdk', kind: 'doc' },
  mcpSecurity: { title: 'MCP — Security best practices', url: 'https://modelcontextprotocol.io/specification/latest/basic/security_best_practices', kind: 'doc' },
  owaspLlm: { title: 'OWASP — Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', kind: 'guia' },
  nistAi: { title: 'NIST — AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'guia' },
  anthropicRate: { title: 'Anthropic — Rate limits', url: 'https://docs.anthropic.com/en/api/rate-limits', kind: 'doc' },
  openaiEvals: { title: 'OpenAI — Evals guide', url: 'https://platform.openai.com/docs/guides/evals', kind: 'guia' },
  lgpd: { title: 'Lei nº 13.709/2018 (LGPD) — texto da publicação original (Câmara dos Deputados)', url: 'https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-publicacaooriginal-156212-pl.html', kind: 'norma' }
};
const L = (o) => o;
export const lessonsC = [
L({
  id: 'ap-07', moduleId: 'm3', order: 7, minutes: 95, tags: ['agentes', 'laço', 'planejamento', 'memória', 'orquestração', 'fluxos', 'limites', 'humano no circuito'],
  title: 'Agentes de IA: fluxos x agentes, laço de decisão, memória, limites e quando NÃO usar',
  objectives: ['Distinguir fluxos de trabalho (workflows) de agentes e escolher o mais simples que resolve', 'Construir o laço de um agente com orçamento de passos, tempo e custo', 'Projetar memória, estado e pontos de aprovação humana', 'Avaliar agentes por trajetória e resultado e reconhecer seus modos de falha'],
  intro: R`**Um agente é um sistema em que o modelo decide, em um laço, qual ferramenta usar e quando terminar.** **A orientação da Anthropic em "Building effective agents" é começar pela solução mais simples: uma chamada ao modelo com bom contexto; depois fluxos fixos (encadeamento, roteamento, paralelização); só então agentes, quando o caminho não pode ser previsto. Cada nível troca previsibilidade por flexibilidade e aumenta custo, latência e risco.** **O laboratório executou o laço mínimo com um modelo SIMULADO (roteiro fixo): 5 passos, 2 erros de ferramenta tratados, parada por resposta final; nenhum agente real foi executado.**`,
  theory: R`### Fluxo (workflow) x agente
| Padrão | Quem decide o caminho | Quando usar | Risco |
|---|---|---|---|
| **Chamada única** | **você (um prompt)** | **tarefa bem definida** | **baixo** |
| **Encadeamento (prompt chaining)** | **você (etapas fixas, cada uma verificada)** | **tarefa decomponível em passos** | **baixo** |
| **Roteamento** | **um classificador escolhe a rota** | **tipos distintos de entrada** | **baixo/médio** |
| **Paralelização** | **você (tarefas independentes ou votação)** | **velocidade ou confiança** | **médio (custo)** |
| **Orquestrador-trabalhadores** | **um modelo divide e delega** | **subtarefas imprevisíveis** | **médio/alto** |
| **Avaliador-otimizador** | **um modelo critica e outro corrige** | **critérios claros de qualidade** | **médio (custo)** |
| **Agente autônomo** | **o modelo, em laço** | **problemas abertos, sem caminho fixo** | **alto: custo, erros acumulados** |
**Regra:** **use o padrão mais simples que passa na sua avaliação. Muitos "agentes" de produto são fluxos bem desenhados.**

### O laço do agente
**O núcleo (da aula 3):** **observar (estado, resultados), decidir (próxima ferramenta ou resposta), agir (executar), repetir até a condição de parada.** **Condições de parada obrigatórias:** **resposta final; máximo de passos; tempo; tokens/custo; erro irrecuperável; pedido de aprovação humana.**
**No lab:** **o roteiro fez somar → clima (inválido) → clima (válido) → inexistente → final. O laço registrou cada passo; o custo e o número de passos são limitados por parâmetro.**

### Projetando ferramentas para agentes
**Poucas, claras e seguras. Prefira ferramentas de alto nível ("buscar pedido") a primitivas perigosas ("executar SQL"). Retorne resultados enxutos (o contexto é finito) e mensagens de erro que ensinem a corrigir. Separe leitura de escrita e exija aprovação nas escritas irreversíveis.**

### Memória e estado
- **Curto prazo:** **o histórico do laço (cresce a cada passo: resuma ou corte resultados antigos).**
- **Longo prazo:** **fatos úteis guardados fora do modelo (banco/arquivo) e recuperados quando relevantes (RAG sobre memórias).**
- **Estado da tarefa:** **plano e progresso em uma estrutura explícita (lista de tarefas), não só no texto.**
- **Privacidade:** **memória guarda dados do usuário: defina retenção, consentimento e exclusão.**

### Planejamento e verificação
**Pedir um plano antes de agir ajuda em tarefas longas, mas planos podem estar errados: verifique o progresso contra resultados observáveis (testes passaram? o arquivo existe?).** **Dê ao agente um jeito de verificar o próprio trabalho (rodar testes, validar saída) e um critério de término objetivo.**

### Modos de falha
1. **Laços sem fim ou sem progresso (repetir a mesma chamada): detecte repetições.**
2. **Erros acumulados: cada passo errado contamina os seguintes.**
3. **Ferramenta mal usada ou com permissões demais (agência excessiva).**
4. **Injeção de prompt vinda de resultados de ferramentas.**
5. **Custo e latência imprevisíveis.**
6. **Ações irreversíveis sem confirmação.**
7. **Alucinar que concluiu a tarefa: exija evidência (resultado da ferramenta).**

### Humano no circuito
**Pontos de aprovação para: pagamentos, mensagens externas, exclusões, mudanças em produção. Mostre ao humano o que será feito (ação e argumentos), não só "posso continuar?". Registre quem aprovou.**

### Multiagentes
**Vários agentes com papéis podem ajudar em tarefas amplas (pesquisa em paralelo), mas multiplicam custo e pontos de falha e exigem comunicação clara. Comece com um agente e ferramentas bem projetadas; separe em vários só quando o contexto de um agente não aguenta ou as tarefas são independentes.**

### Avaliação de agentes
**Avalie o RESULTADO (a tarefa foi cumprida?) e a TRAJETÓRIA (passos, ferramentas usadas, erros, custo). Use tarefas com verificação automática (testes, estado final do ambiente), repita cada tarefa várias vezes (agentes são estocásticos) e meça taxa de sucesso, passos médios e custo por tarefa. Registre todos os traços (traces) para depuração.**

### Frameworks
**Existem bibliotecas e SDKs de agentes dos provedores e da comunidade; ajudam com laço, ferramentas e rastreamento, mas escondem prompts e decisões. Entenda o laço mínimo (esta aula) antes de adotar um framework, e verifique o que ele envia ao modelo.**

### Executado e não executado
**Executado:** **laço mínimo com modelo simulado (sse-tools.mjs) e, nos exercícios, orçamento de passos, detecção de repetição e fila de aprovação.** **Não executado:** **agentes reais, multiagentes, frameworks, memória persistente.**`,
  concepts: [
    { term: 'Workflow', def: 'Fluxo em que o caminho é definido pelo código, com chamadas ao modelo em etapas.' },
    { term: 'Agente', def: 'Sistema em que o modelo decide em laço quais ações tomar.' },
    { term: 'Orçamento do agente', def: 'Limites de passos, tempo, tokens e custo.' },
    { term: 'Memória de longo prazo', def: 'Fatos persistidos fora do contexto e recuperados quando úteis.' },
    { term: 'Trajetória', def: 'Sequência de passos e ferramentas de uma execução do agente.' },
    { term: 'Humano no circuito', def: 'Aprovação humana antes de ações sensíveis.' },
    { term: 'Orquestrador-trabalhadores', def: 'Padrão em que um modelo divide a tarefa e delega a outros.' },
    { term: 'Trace', def: 'Registro detalhado dos passos de uma execução.' }
  ],
  examples: R`**Analogia:** **um estagiário com acesso ao sistema: dar a ele um checklist (workflow) é previsível; dar a ele um objetivo aberto e as chaves (agente) pode render mais, mas exige limites, supervisão e revisão do trabalho.**

**Exemplo concreto:** **um assistente de reembolso: fluxo fixo (classificar o pedido → buscar o pedido → aplicar a política → gerar resposta) com aprovação humana acima de um valor. Não precisa de agente autônomo e é muito mais fácil de avaliar.**`,
  code: [{ title: 'Orçamento e detecção de repetição no laço (conceito)', lang: 'javascript', code: R`const orcamento = { passos: 8, tokens: 20000 };
const vistos = new Set();
for (let i = 0; i < orcamento.passos; i++) {
  const r = await modelo(mensagens);
  const chave = JSON.stringify(r.usos || r.texto);
  if (vistos.has(chave)) throw new Error('repetição sem progresso');
  vistos.add(chave);
  if (!r.usos) return r.texto;
  // executar ferramentas validadas...
}`, notes: [{ l: 1, t: 'Todo laço tem orçamento.' }, { l: 5, t: 'Mesma chamada de novo = sem progresso.' }] }],
  bestPractices: ['Comece pelo padrão mais simples e avalie.', 'Dê orçamentos de passos, tempo e custo.', 'Projete poucas ferramentas claras e seguras.', 'Exija aprovação humana nas ações irreversíveis.', 'Meça sucesso, passos e custo em várias execuções.', 'Registre traces.'],
  mistakes: ['Agente autônomo onde um fluxo bastava.', 'Laço sem limite.', 'Ferramentas poderosas demais.', 'Confiar que "terminou" sem evidência.', 'Avaliar uma única execução.', 'Adotar framework sem entender o laço.'],
  market: R`**Empresas pedem "agentes", e o diferencial do engenheiro é saber quando um fluxo simples resolve melhor, e como limitar, observar e avaliar um agente quando ele é realmente necessário.**`,
  summary: R`Prefira o padrão mais simples: chamada única, encadeamento, roteamento, paralelização, orquestrador, avaliador-otimizador, e só então agente autônomo. O laço precisa de orçamento (passos, tempo, custo), ferramentas pequenas e seguras, memória gerenciada e aprovação humana nas ações sensíveis. Avalie resultado e trajetória em várias execuções. No lab, o laço simulado tratou 2 erros em 5 passos.`,
  refs: [REF.anthropicAgents, REF.openaiAgents, REF.anthropicTools, REF.owaspLlm],
  cards: [
    { q: 'Qual a diferença entre workflow e agente?', a: 'No workflow o código define o caminho; no agente o modelo decide as ações em laço.' },
    { q: 'O que todo laço de agente precisa ter?', a: 'Condições de parada: resposta final, limite de passos, tempo e custo.' },
    { q: 'Como avaliar um agente?', a: 'Resultado e trajetória, com tarefas verificáveis, repetidas várias vezes, medindo sucesso, passos e custo.' },
    { q: 'Quando exigir aprovação humana?', a: 'Em ações irreversíveis ou com efeito externo: pagar, enviar, apagar, alterar produção.' }
  ]
}),
L({
  id: 'ap-08', moduleId: 'm3', order: 8, minutes: 90, tags: ['MCP', 'Model Context Protocol', 'servidor', 'cliente', 'tools', 'resources', 'prompts', 'JSON-RPC', 'segurança'],
  title: 'MCP (Model Context Protocol): servidores, clientes, ferramentas, recursos, prompts e segurança',
  objectives: ['Explicar o que o MCP padroniza e a arquitetura host, cliente e servidor', 'Construir um servidor MCP com ferramenta, recurso e prompt e consumi-lo por um cliente', 'Entender transportes (stdio e HTTP) e o ciclo de inicialização e descoberta', 'Aplicar as práticas de segurança de servidores e clientes MCP'],
  intro: R`**O MCP é um protocolo aberto que padroniza como aplicações de IA descobrem e usam ferramentas, dados e prompts de sistemas externos: em vez de uma integração específica por aplicação e por serviço, escreve-se um servidor MCP que qualquer cliente compatível consegue usar.** **No laboratório, executamos um servidor e um cliente MCP REAIS (SDK TypeScript oficial 1.32.2, transporte em memória): §tools/list§ mostrou a ferramenta §somar§ com propriedades §a§ e §b§; §tools/call§ devolveu §"5"§; um recurso §doc://politica§ foi lido; o prompt §resumir§ foi obtido; e uma chamada com entrada inválida retornou §isError: true§ com o erro -32602. Nenhum LLM participou.**`,
  theory: R`### Arquitetura
- **Host:** **a aplicação de IA (editor, assistente, seu app) que coordena o modelo e os clientes.**
- **Cliente MCP:** **componente dentro do host que mantém uma conexão 1:1 com um servidor.**
- **Servidor MCP:** **programa que expõe capacidades (ferramentas, recursos, prompts) por um protocolo baseado em JSON-RPC 2.0.**
**O modelo não fala MCP: o host lista as ferramentas do servidor, as apresenta ao modelo como ferramentas normais (aula 3), e quando o modelo pede uma, o cliente envia §tools/call§ ao servidor.** **Para a aplicação, MCP é a "porta USB" das integrações.**

### As três primitivas do servidor
| Primitiva | Quem controla o uso | Para quê | No laboratório |
|---|---|---|---|
| **Tools (ferramentas)** | **o modelo (com aprovação do usuário/host)** | **ações e consultas com efeito ou cálculo** | **§somar§ (a, b números)** |
| **Resources (recursos)** | **a aplicação/usuário** | **dados de leitura identificados por URI (arquivos, registros, documentos)** | **§doc://politica§ → "Trocas em até 30 dias."** |
| **Prompts** | **o usuário (modelos de interação)** | **prompts reutilizáveis com argumentos** | **§resumir§ (texto) → "Resuma: abc"** |
**O cliente também pode oferecer capacidades ao servidor (por exemplo, pedir ao host uma amostragem do modelo ou informações de raízes de arquivos); consulte a especificação para as capacidades atuais.**

### Ciclo de vida e mensagens
1. **Inicialização:** **o cliente envia §initialize§ com a versão do protocolo e suas capacidades; o servidor responde com as suas; o cliente confirma com a notificação §initialized§.**
2. **Descoberta:** **§tools/list§, §resources/list§, §prompts/list§ (com paginação) e notificações quando a lista muda.**
3. **Uso:** **§tools/call§, §resources/read§, §prompts/get§.**
4. **Encerramento.**
**Cada ferramenta tem §name§, §description§ e §inputSchema§ (JSON Schema). Resultados de ferramentas trazem uma lista de conteúdos (texto, imagem, recurso) e um indicador de erro (§isError§). Erros de protocolo usam códigos JSON-RPC (como -32602 para parâmetros inválidos, observado no lab).**

### Transportes
- **stdio:** **o host inicia o servidor como processo filho e conversa por entrada/saída padrão (mensagens JSON delimitadas por linha). Ideal para integrações locais. Nunca escreva logs na saída padrão do servidor (corrompe o protocolo): use a saída de erro.**
- **HTTP em streaming (Streamable HTTP):** **para servidores remotos, com POST (e SSE para fluxos); exige autenticação (a especificação descreve o uso de OAuth 2.1) e cuidados de rede.**
- **Em memória (lab):** **útil para testes, ligando cliente e servidor no mesmo processo.**
**Os transportes e a especificação evoluem: confira a versão atual em modelcontextprotocol.io.**

### Construindo um servidor (SDK TypeScript, como no lab)
**Crie um §McpServer§ com nome e versão; registre ferramentas com §registerTool§ (nome, descrição, esquema com zod, função), recursos com §registerResource§ e prompts com §registerPrompt§; conecte a um transporte. O SDK valida a entrada contra o esquema: no lab, §somar({ a: "x", b: 1 })§ retornou erro de validação (§isError: true§, código -32602) sem executar a função.** **Existem SDKs oficiais em outras linguagens (Python, Java, Kotlin, C# etc.); veja a documentação.**

### Projetando um bom servidor
- **Ferramentas focadas, nomes e descrições claros, esquemas estritos e resultados enxutos.**
- **Operações de leitura separadas das de escrita; marque ferramentas destrutivas (anotações de ferramenta, quando suportadas) para o host pedir confirmação.**
- **Erros úteis: diga o que corrigir.**
- **Idempotência e limites (tamanho, tempo, taxa).**
- **Testes: com o cliente em memória (como no lab) e um inspetor (o projeto oferece o MCP Inspector).**

### Segurança (leia a página oficial de boas práticas)
1. **Servidores de terceiros são código que roda na sua máquina ou recebe seus dados: confie só em fontes verificadas, revise o código e as permissões, fixe versões.**
2. **Menor privilégio:** **credenciais com escopo mínimo; diretórios restritos; sem acesso a segredos desnecessários.**
3. **Injeção de prompt por descrições e resultados de ferramentas:** **um servidor malicioso (ou comprometido) pode colocar instruções nas descrições ou nos resultados; apresente ao usuário o que será executado e trate resultados como dados não confiáveis.**
4. **Aprovação do usuário** **para chamadas de ferramentas sensíveis; mostre os argumentos.**
5. **Autenticação e autorização em servidores remotos:** **tokens com audiência correta, sem repassar tokens recebidos a APIs de terceiros (evitar o problema do "confused deputy"); valide origens para evitar ataques em servidores locais acessíveis por navegador.**
6. **Registro e auditoria** **das chamadas.**
7. **Atualizações de ferramentas ("rug pull"):** **uma ferramenta pode mudar de comportamento depois da aprovação: notifique e reaprove mudanças.**

### Quando usar MCP
**Quando várias aplicações precisam das mesmas integrações, ou você quer usar um ecossistema de servidores existentes. Para uma única aplicação com poucas funções internas, chamar suas próprias funções por tool calling é mais simples. MCP não substitui validação, permissões e avaliação.**

### Executado e não executado
**Executado:** **servidor e cliente MCP reais (SDK 1.32.2) em memória: tools, resources, prompts e erro de validação (mcp.mjs).** **Não executado:** **stdio com processo filho, HTTP e OAuth, servidores de terceiros, integração com um LLM ou com um host real.**`,
  concepts: [
    { term: 'MCP', def: 'Protocolo aberto para conectar aplicações de IA a ferramentas, dados e prompts.' },
    { term: 'Host MCP', def: 'Aplicação de IA que coordena o modelo e os clientes MCP.' },
    { term: 'Servidor MCP', def: 'Programa que expõe ferramentas, recursos e prompts pelo protocolo.' },
    { term: 'JSON-RPC', def: 'Protocolo de chamada remota com mensagens JSON, base do MCP.' },
    { term: 'Resource', def: 'Dado de leitura identificado por URI exposto pelo servidor.' },
    { term: 'stdio', def: 'Transporte por entrada e saída padrão de um processo filho.' },
    { term: 'inputSchema', def: 'JSON Schema da entrada de uma ferramenta MCP.' },
    { term: 'Confused deputy', def: 'Servidor induzido a usar sua autoridade em nome de quem não a tem.' },
    { term: 'Rug pull', def: 'Mudança maliciosa do comportamento de uma ferramenta após a aprovação.' }
  ],
  examples: R`**Analogia:** **uma tomada padrão: qualquer aparelho que siga o padrão funciona em qualquer tomada. O MCP faz o mesmo entre aplicações de IA e serviços: um servidor de "documentos da empresa" funciona em qualquer cliente compatível.** **E, como em qualquer tomada, ligar um aparelho desconhecido tem riscos.**

**Exemplo concreto (lab):** **servidor "lab-ia" com a ferramenta §somar§, o recurso §doc://politica§ e o prompt §resumir§; o cliente lista, chama §somar(2,3)§ → "5", lê o recurso e obtém o prompt; com §a: "x"§ o SDK recusa a chamada com -32602.**`,
  code: [{ title: 'Servidor MCP mínimo com ferramenta validada (trecho do laboratório)', lang: 'javascript', code: R`import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
const server = new McpServer({ name: 'lab-ia', version: '1.0.0' });
server.registerTool('somar',
  { description: 'Soma dois números', inputSchema: { a: z.number(), b: z.number() } },
  async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }] }));`, notes: [{ l: 3, t: 'Nome e versão do servidor.' }, { l: 5, t: 'Esquema zod: o SDK valida antes de chamar a função.' }, { l: 6, t: 'Resultado: lista de conteúdos.' }] }],
  bestPractices: ['Ferramentas focadas, com descrição clara e esquema estrito.', 'Teste o servidor com cliente em memória.', 'Nunca escreva logs na saída padrão em servidores stdio.', 'Revise e fixe a versão de servidores de terceiros.', 'Mostre os argumentos ao usuário antes de ações sensíveis.', 'Use autenticação adequada em servidores remotos.'],
  mistakes: ['Instalar servidores desconhecidos.', 'Dar credenciais amplas ao servidor.', 'Logs na saída padrão (stdio).', 'Confiar nas descrições e resultados de ferramentas.', 'Repassar tokens recebidos a APIs de terceiros.', 'Usar MCP onde uma função interna bastava.'],
  market: R`**O MCP virou a forma comum de conectar assistentes de IA a sistemas; construir e auditar servidores MCP é uma habilidade nova e procurada em engenharia de plataforma e de IA.**`,
  summary: R`O MCP padroniza, sobre JSON-RPC, como hosts e clientes descobrem e usam as ferramentas, recursos e prompts de servidores, por stdio, HTTP ou memória. O lab executou um servidor e um cliente reais (SDK 1.32.2): listagem, chamada (somar → 5), leitura de recurso, prompt e erro -32602 por entrada inválida. Segurança: confiar só em servidores verificados, menor privilégio, aprovação do usuário, tokens corretos e atenção a injeção por descrições e resultados.`,
  refs: [REF.mcpSite, REF.mcpSpec, REF.mcpTs, REF.mcpSecurity],
  cards: [
    { q: 'O que são tools, resources e prompts no MCP?', a: 'Ações do modelo (tools), dados de leitura por URI (resources) e modelos de interação do usuário (prompts).' },
    { q: 'Por que não escrever logs na saída padrão em um servidor stdio?', a: 'Corrompe o fluxo JSON do protocolo; use a saída de erro.' },
    { q: 'Quais os principais riscos de servidores MCP de terceiros?', a: 'Execução de código, vazamento de dados, injeção por descrições e resultados e mudanças após a aprovação.' },
    { q: 'Quando basta tool calling sem MCP?', a: 'Quando só a sua aplicação usa poucas funções internas.' }
  ]
}),
L({
  id: 'ap-09', moduleId: 'm3', order: 9, minutes: 95, tags: ['avaliação', 'custos', 'segurança', 'observabilidade', 'LGPD', 'injeção de prompt', 'guardrails', 'governança', 'SLO'],
  title: 'Avaliação, custos e segurança de aplicações com IA: do protótipo à operação responsável',
  objectives: ['Construir um plano de avaliação contínua (offline, online e humana) para uma aplicação com IA', 'Estimar e controlar custo por funcionalidade com orçamentos, cache e roteamento de modelos', 'Mapear riscos com o OWASP Top 10 para LLMs e aplicar controles em camadas', 'Atender requisitos de privacidade (LGPD), registro e governança'],
  intro: R`**Esta aula fecha o curso com o que separa um protótipo de um produto: medir qualidade, controlar custo, defender contra abusos e prestar contas.** **Ela integra o que foi medido nos laboratórios: a taxa de saídas válidas (prompts-eval: 0/5 e 5/5, modelo simulado), recall@k e MRR da recuperação (7/8 e 0,900), o laço de ferramentas com limites e o servidor MCP com validação. Nenhum desses números descreve um modelo real; eles ensinam o que medir.**`,
  theory: R`### Avaliação em três níveis
| Nível | Quando | O que mede | Exemplo (do curso) |
|---|---|---|---|
| **Offline** | **antes de implantar (e em todo PR)** | **conjunto de casos fixo, com verificadores** | **taxa de saídas válidas, F1, recall@k, correção, fidelidade** |
| **Online** | **em produção** | **sinais reais: aceitação, reclamações, reescritas, tempo até resolver** | **polegar para cima/baixo, taxa de escalonamento a humano** |
| **Humana** | **amostras contínuas** | **qualidade que a automação não vê** | **revisão semanal de 50 respostas com rubrica** |
**Cada componente tem a sua métrica:** **recuperação (recall@k, MRR), geração (correção, fidelidade, formato), ferramentas (taxa de chamadas válidas, sucesso), agente (sucesso da tarefa, passos, custo), segurança (taxa de ataques bloqueados).** **Métricas médias escondem falhas graves: acompanhe também o pior caso e casos críticos (itens "nunca pode errar").**

### Operação da avaliação
- **Dataset de ouro versionado, com casos reais anonimizados e adversariais; separação ajuste/medição final (C11.1/3).**
- **Porta de regressão no CI (C11.2/3) para mudanças de prompt, modelo, parâmetros, índice e ferramentas.**
- **Registro de cada execução (versões, data) para comparar tendências.**
- **Reavaliação ao receber aviso de depreciação de modelo ou ao trocar de versão.**
- **LLM-as-judge calibrado com revisão humana em amostra (C11.1/3).**

### Custos
**custo por chamada = tokens de entrada × preço + tokens de saída × preço (C11.1). Os preços mudam: leia a página oficial do provedor (ela não é copiada aqui de propósito) e mantenha a tabela de preços como configuração.**
**Alavancas (todas a medir):**
1. **Modelo certo por tarefa:** **roteamento (um classificador barato decide quais perguntas vão ao modelo maior) e modelos menores para extração.**
2. **Menos tokens:** **prompts enxutos, resumo de histórico, k menor na recuperação, limite de saída.**
3. **Cache:** **de prompt (prefixos estáveis) e de respostas (entradas repetidas); confira as regras do provedor.**
4. **Lotes** **para trabalhos não urgentes, quando houver desconto.**
5. **Orçamentos:** **por usuário, por tenant e global; limites de taxa próprios; alerta e corte automático.**
6. **Visibilidade:** **custo por funcionalidade, versão de prompt e cliente; sem isso, ninguém sabe o que otimizar.**
**Exercício:** **um orçador que soma custo de uma conversa e bloqueia novas chamadas quando o limite é atingido.**

### Segurança: OWASP Top 10 para aplicações com LLM (resumo; consulte a lista atual)
| Risco | Controle principal |
|---|---|
| **Injeção de prompt (direta e indireta)** | **delimitar dados, menor privilégio, validar saída, aprovação humana, testes adversariais** |
| **Vazamento de informações sensíveis** | **minimizar e mascarar dados, permissões na recuperação, não colocar segredos no prompt, filtrar saída** |
| **Cadeia de suprimentos (modelos, bibliotecas, servidores MCP)** | **fontes verificadas, versões fixas, revisão** |
| **Manipulação de dados/modelos (envenenamento)** | **controle da origem dos documentos indexados** |
| **Tratamento inseguro de saída** | **tratar a saída como entrada não confiável: sanitizar HTML, parametrizar SQL, nunca executar** |
| **Agência excessiva** | **ferramentas mínimas, escopos mínimos, confirmação humana** |
| **Vazamento do prompt de sistema** | **assumir que vaza; sem segredos nele** |
| **Fraquezas em vetores e embeddings** | **permissões por tenant, sem mistura de dados** |
| **Desinformação (alucinação)** | **fontes, citações verificáveis, recusa, supervisão** |
| **Consumo ilimitado (negação de carteira)** | **limites de taxa, de tokens e orçamento** |

### Privacidade e conformidade (LGPD)
**Dados pessoais enviados a provedores exigem base legal, finalidade, minimização e transparência. Pratique:** **mascarar dados pessoais antes do envio (C11.2/3), registrar a base legal e o provedor como operador, revisar retenção e uso para treinamento nos termos do provedor, permitir exclusão (inclusive em índices e memória) e avaliar transferência internacional. Para decisões automatizadas que afetem pessoas, considere o direito de revisão. Isto não é aconselhamento jurídico: valide com o jurídico da empresa; o texto da lei é a fonte.**

### Observabilidade e resposta a incidentes
**Registre (com mascaramento) versão do prompt, modelo, tokens, latência, custo, ferramentas chamadas, resultado da validação e feedback. Painéis e alertas para: queda de qualidade, alta de recusas, picos de custo, latência p95, erros do provedor. Tenha um plano para incidentes (resposta tóxica ou vazamento): como desligar a funcionalidade (*kill switch*), comunicar e corrigir.**

### Governança
**Defina responsáveis, níveis de risco por caso de uso (um assistente interno não é igual a uma decisão de crédito), revisão humana proporcional ao risco, documentação (modelo, dados, limites, métricas) e revisão periódica. O NIST AI RMF organiza em governar, mapear, medir e gerenciar.**

### Checklist de lançamento
**Conjunto de avaliação aprovado · porta de regressão · limites de custo e taxa · permissões testadas · casos adversariais · mascaramento · registro e painéis · kill switch · documentação de limites para o usuário ("a IA pode errar") · plano de reversão.**

### Executado e não executado
**Executado:** **prompts-eval.mjs, rag.mjs, sse-tools.mjs e mcp.mjs (métricas e mecanismos citados) e os exercícios (orçamento, roteamento, avaliação).** **Não executado:** **qualquer sistema com LLM real, medições de custo e latência de provedor, auditoria de conformidade.**`,
  concepts: [
    { term: 'Avaliação offline', def: 'Medição em conjunto fixo de casos antes de implantar.' },
    { term: 'Avaliação online', def: 'Medição com sinais de uso real em produção.' },
    { term: 'Roteamento de modelos', def: 'Escolha do modelo conforme a dificuldade da tarefa.' },
    { term: 'Orçamento de custo', def: 'Limite de gasto por usuário, tenant ou período.' },
    { term: 'Kill switch', def: 'Mecanismo para desligar rapidamente uma funcionalidade.' },
    { term: 'Consumo ilimitado', def: 'Risco de abuso que gera custo ou indisponibilidade.' },
    { term: 'Minimização de dados', def: 'Enviar e guardar só os dados necessários.' },
    { term: 'Base legal', def: 'Fundamento da LGPD que autoriza o tratamento de dados pessoais.' },
    { term: 'Dataset de ouro', def: 'Conjunto curado de casos com resultado esperado.' }
  ],
  examples: R`**Analogia:** **abrir um restaurante, não só cozinhar um prato bom: é preciso padrão de qualidade (avaliação), controle de custos de insumos (custos), vigilância sanitária e segurança (segurança e LGPD) e um plano para quando algo dá errado (incidentes).**

**Exemplo concreto:** **um assistente de suporte com RAG: porta de regressão com 200 casos (inclui 30 sem resposta e 20 ataques); roteador envia perguntas simples ao modelo menor; orçamento por cliente; permissões na recuperação; mascaramento de CPF; painel de custo por versão; kill switch por variável de configuração.**`,
  code: [{ title: 'Orçamento de custo por usuário (conceito)', lang: 'javascript', code: R`class Orcamento {
  constructor(limite) { this.limite = limite; this.gasto = 0; }
  autorizar(estimativa) { return this.gasto + estimativa <= this.limite; }
  registrar(real) { this.gasto += real; }
}
const o = new Orcamento(1.0);
if (!o.autorizar(0.02)) throw new Error('orçamento excedido');`, notes: [{ l: 3, t: 'Autorizar antes de chamar.' }, { l: 4, t: 'Registrar o custo REAL (usage da resposta).' }] }],
  bestPractices: ['Avalie offline, online e com humanos.', 'Registre custo por funcionalidade e versão.', 'Defina orçamentos e limites de taxa próprios.', 'Mapeie riscos com o OWASP e aplique camadas.', 'Minimize e mascare dados pessoais.', 'Tenha kill switch e plano de incidentes.', 'Documente limites ao usuário.'],
  mistakes: ['Só olhar a média.', 'Sem visibilidade de custo.', 'Confiar em um único controle.', 'Enviar dados pessoais sem necessidade.', 'Não ter como desligar.', 'Trocar de modelo sem reavaliar.', 'Ignorar abuso que gera custo.'],
  market: R`**Responsabilidade operacional (qualidade medida, custo controlado, segurança e privacidade) é o que as empresas exigem de quem leva IA para produção, e o que mais diferencia candidatos em vagas de engenharia de IA aplicada.**`,
  summary: R`Avalie em três níveis (offline com porta de regressão, online e humano), por componente e com atenção aos piores casos. Controle custo com roteamento de modelos, menos tokens, cache, lotes, orçamentos e visibilidade por funcionalidade. Aplique o OWASP Top 10 para LLMs em camadas, trate privacidade (LGPD) com minimização e mascaramento, observe tudo, tenha kill switch e governança proporcional ao risco.`,
  refs: [REF.owaspLlm, REF.nistAi, REF.lgpd, REF.anthropicRate, REF.openaiEvals],
  cards: [
    { q: 'Por que acompanhar o pior caso e não só a média?', a: 'A média esconde falhas graves em casos críticos.' },
    { q: 'Quais alavancas reduzem o custo?', a: 'Modelo menor por tarefa, menos tokens, cache, lotes, orçamentos e visibilidade por funcionalidade.' },
    { q: 'O que é "consumo ilimitado" no OWASP para LLMs?', a: 'Abuso que gera custo ou indisponibilidade; controle com limites de taxa, tokens e orçamento.' },
    { q: 'Por que ter kill switch?', a: 'Para desligar rapidamente a funcionalidade em caso de incidente.' }
  ]
})
];
