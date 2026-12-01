// C11.3 — IA em aplicações, parte A: ap-01 a ap-03 (APIs, streaming, tool calling). Dados: laboratório ia-offline (sdk-fake, sse-tools), sem LLM real.
const R = String.raw;
export const REF = {
  anthropicApi: { title: 'Anthropic — API Reference: Messages', url: 'https://docs.anthropic.com/en/api/messages', kind: 'doc' },
  anthropicDocs: { title: 'Anthropic — Documentação da API', url: 'https://docs.anthropic.com/en/docs/welcome', kind: 'doc' },
  anthropicStream: { title: 'Anthropic — Streaming Messages', url: 'https://docs.anthropic.com/en/docs/build-with-claude/streaming', kind: 'doc' },
  anthropicTools: { title: 'Anthropic — Tool use', url: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview', kind: 'doc' },
  anthropicErrors: { title: 'Anthropic — Errors', url: 'https://docs.anthropic.com/en/api/errors', kind: 'doc' },
  anthropicRate: { title: 'Anthropic — Rate limits', url: 'https://docs.anthropic.com/en/api/rate-limits', kind: 'doc' },
  openaiApi: { title: 'OpenAI — API Reference', url: 'https://platform.openai.com/docs/api-reference/introduction', kind: 'doc' },
  openaiStream: { title: 'OpenAI — Streaming responses', url: 'https://platform.openai.com/docs/guides/streaming-responses', kind: 'guia' },
  openaiTools: { title: 'OpenAI — Function calling', url: 'https://platform.openai.com/docs/guides/function-calling', kind: 'guia' },
  sse: { title: 'MDN — Using server-sent events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events', kind: 'guia' },
  fetchStreams: { title: 'MDN — Using readable streams', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams', kind: 'guia' },
  jsonSchema: { title: 'JSON Schema — Documentação', url: 'https://json-schema.org/understanding-json-schema', kind: 'doc' },
  owaspLlm: { title: 'OWASP — Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', kind: 'guia' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'ap-01', moduleId: 'm1', order: 1, minutes: 85, tags: ['API', 'Anthropic', 'OpenAI', 'Messages', 'tokens', 'erros', 'limite de taxa', 'SDK'],
  title: 'APIs da Anthropic e da OpenAI: requisição, resposta, erros e a camada de abstração do seu backend',
  objectives: ['Descrever o formato de uma chamada de mensagens (modelo, mensagens, sistema, limite de saída) e da resposta (conteúdo, motivo de parada, uso de tokens)', 'Tratar erros, limites de taxa e timeouts com recuo exponencial', 'Isolar o provedor atrás de uma interface do seu backend', 'Guardar chaves com segurança e nunca no front-end'],
  intro: R`**Chamar um LLM é uma chamada HTTP comum: um JSON entra, um JSON sai.** **O que muda de um provedor para outro são nomes de campos e detalhes; o desenho do seu backend (interface própria, tratamento de erro, observabilidade, custo) deve ser o mesmo.** **No laboratório, os SDKs oficiais (Anthropic 7.66.0 e OpenAI 1.15.0) foram executados com o §fetch§ SUBSTITUÍDO por uma função local: vimos exatamente o que seria enviado (§POST /v1/messages§ e §POST /v1/chat/completions§) e como a resposta simulada é lida. Nenhuma chamada real foi feita e nenhuma chave real foi usada.**`,
  theory: R`### Anatomia de uma chamada de mensagens
**Anthropic (Messages API):** **§POST /v1/messages§ com o cabeçalho §anthropic-version§ e a credencial; corpo com §model§, §max_tokens§ (obrigatório), §messages§ (lista de {role, content}), e opcionalmente §system§, §temperature§, §tools§, §stream§.** **A resposta traz §content§ (lista de blocos, por exemplo {type:"text", text:...}), §stop_reason§ (por exemplo §end_turn§, §max_tokens§, §tool_use§) e §usage§ (§input_tokens§ e §output_tokens§).**
**OpenAI (Chat Completions, e a API mais nova de Responses):** **§POST /v1/chat/completions§ com §model§ e §messages§ (o papel §system§ também entra na lista); a resposta traz §choices[0].message.content§, §finish_reason§ e §usage§ (§prompt_tokens§, §completion_tokens§). Consulte a documentação atual: a OpenAI recomenda a API de Responses para projetos novos e os formatos evoluem.**

**O que o laboratório observou (SDKs com §fetch§ simulado):**
| Provedor (SDK) | Rota | Corpo enviado | Campos lidos da resposta simulada |
|---|---|---|---|
| **Anthropic 7.66.0** | **POST /v1/messages** | **model, max_tokens, system, messages** | **content[0].text, stop_reason end_turn, usage {10, 2}** |
| **OpenAI 1.15.0** | **POST /v1/chat/completions** | **model, messages (system + user)** | **choices[0].message.content, finish_reason stop, usage {10, 2, 12}** |
**O SDK da Anthropic adicionou o cabeçalho §anthropic-version§; a credencial foi enviada no cabeçalho §authorization§ nesse SDK/versão (a documentação HTTP descreve a chave em §x-api-key§: confira a documentação da versão que usar). Os nomes dos modelos usados no lab ("modelo-exemplo") são fictícios: escolha o modelo atual na documentação do provedor, pois a lista muda.**

### Conversa é estado seu
**A API é sem estado: a cada chamada você reenvia o histórico (system + mensagens anteriores). O backend guarda a conversa (banco, cache) e decide o que reenviar, resumindo ou cortando para caber no contexto (C11.1).** **Cuidado com o custo: o histórico inteiro é cobrado como entrada a cada turno.**

### Erros e limites
| Situação | Como tratar |
|---|---|
| **400 (requisição inválida)** | **bug seu: não repetir; corrigir e registrar** |
| **401/403 (credencial/permissão)** | **não repetir; alertar; verificar chave e escopo** |
| **429 (limite de taxa)** | **respeitar o cabeçalho de espera (Retry-After, quando enviado); recuo exponencial com variação aleatória (*jitter*)** |
| **5xx e "sobrecarregado"** | **repetir com recuo, com limite de tentativas; considerar fallback** |
| **timeout/rede** | **timeout explícito e tentativa limitada; cuidado com chamadas já cobradas** |
| **resposta cortada (max_tokens)** | **tratar o motivo de parada: aumentar o limite ou continuar** |
**Exemplo do lab:** **o exercício calcula as esperas 500, 1000, 2000 e 3000 ms para 5 tentativas com teto de 3 s.** Leia as páginas oficiais de erros e de limites: os códigos e os cabeçalhos são documentados lá e podem mudar.

### Limites de taxa e custo
**Provedores limitam requisições e tokens por minuto, por conta/modelo. Em alta carga, use fila, controle de concorrência (como o limite de concorrência de C4) e orçamento por usuário. Meça tokens reais pela resposta (§usage§), não por estimativa, e acumule o custo por funcionalidade.**

### Uma camada de abstração
**Não espalhe chamadas do SDK pelo código. Crie uma interface do domínio (por exemplo §gerarResposta({ sistema, mensagens, formato, maxTokens })§) com um adaptador por provedor.** **Benefícios: trocar de provedor/modelo, testar com um adaptador simulado (como fizemos), centralizar timeout, recuo, registro e custo.** **Cuidado para não abstrair demais: recursos específicos (cache de prompt, ferramentas nativas, modo de raciocínio) vazam da abstração; modele o comum e permita extensões.**

### Chaves e segurança
- **A chave é um segredo do servidor: nunca no JavaScript do navegador, no app mobile nem no repositório (use variáveis de ambiente ou gerenciador de segredos).**
- **O front chama o seu backend, que autentica o usuário, limita uso e só então chama o provedor.**
- **Rotacione chaves e use chaves separadas por ambiente, com limite de gasto configurado no painel do provedor.**
- **Registre sem dados pessoais (C11.2/3) e revise a política de retenção e de treinamento do provedor.**

### Boas práticas de produção
- **Timeouts e tentativas limitadas; idempotência quando a chamada tiver efeito colateral.**
- **Registre versão do prompt, modelo, tokens, latência e custo.**
- **Teste com o adaptador simulado e deixe poucos testes de contrato (caros) contra o provedor.**
- **Planeje a degradação: mensagem clara quando o provedor falhar.**

### Executado e não executado
**Executado:** **sdk-fake.mjs (SDKs oficiais com §fetch§ substituído) e o cálculo das esperas de retry.** **Não executado:** **chamadas reais, limites de taxa reais, cobrança, latências de provedor.**`,
  concepts: [
    { term: 'API de mensagens', def: 'Endpoint que recebe o histórico de mensagens e devolve a próxima resposta do modelo.' },
    { term: 'stop_reason', def: 'Motivo pelo qual a geração parou (fim natural, limite de tokens, uso de ferramenta).' },
    { term: 'usage', def: 'Contagem de tokens de entrada e de saída da chamada.' },
    { term: 'Limite de taxa', def: 'Teto de requisições ou tokens por período imposto pelo provedor.' },
    { term: 'Recuo exponencial com jitter', def: 'Espera crescente com variação aleatória entre tentativas.' },
    { term: 'Adaptador de provedor', def: 'Camada que traduz a interface do seu domínio para o SDK de um provedor.' },
    { term: 'Chave de API', def: 'Segredo que identifica e cobra a conta; só no servidor.' },
    { term: 'API sem estado', def: 'O servidor não guarda a conversa; o cliente reenvia o contexto.' }
  ],
  examples: R`**Analogia:** **uma central de atendimento terceirizada: você manda a ficha completa a cada ligação (o atendente não lembra a anterior), paga por minuto, e há filas nos horários de pico.** **O seu backend é quem guarda o prontuário, decide o que enviar e como reagir quando a linha cai.**

**Exemplo concreto (lab):** **a chamada §messages.create({ model, max_tokens: 100, system, messages })§ virou um §POST /v1/messages§ com o corpo exatamente igual; a resposta simulada trouxe o texto, §end_turn§ e §usage {10, 2}§: o código de custo da C11.1 usa esses dois números.**`,
  code: [{ title: 'Interface do domínio com adaptador simulado e retry (conceito)', lang: 'javascript', code: R`async function comRetry(fn, esperas) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (!e.transitorio || i >= esperas.length) throw e;
      await new Promise((r) => setTimeout(r, esperas[i]));
    }
  }
}
const adaptadorSimulado = { async gerar({ mensagens }) { return { texto: 'olá', uso: { entrada: 10, saida: 2 } }; } };
const resposta = await comRetry(() => adaptadorSimulado.gerar({ mensagens: [] }), [500, 1000]);`, notes: [{ l: 4, t: 'Só repete erros transitórios (429, 5xx, rede).' }, { l: 5, t: 'Limite de tentativas = tamanho da lista de esperas.' }, { l: 10, t: 'O adaptador simulado permite testar sem rede.' }] }],
  bestPractices: ['Esconda o SDK atrás de uma interface sua.', 'Reenvie só o contexto necessário e controle o tamanho.', 'Repita só erros transitórios, com recuo e limite.', 'Guarde chaves no servidor e limite gastos.', 'Leia o usage da resposta para custo.', 'Teste com adaptador simulado.'],
  mistakes: ['Chave no front-end.', 'Repetir erros 400/401.', 'Sem timeout.', 'Histórico crescendo sem controle.', 'Estimar tokens em vez de ler o usage.', 'Acoplar o domínio ao SDK.'],
  market: R`**A integração com provedores de LLM, com tratamento de erro, custo e segurança, é a base das vagas de engenharia de IA aplicada e de backend com IA.**`,
  summary: R`Uma chamada de mensagens leva modelo, mensagens, sistema e limite de saída e devolve conteúdo, motivo de parada e uso de tokens. A API é sem estado: o backend guarda e reenvia o histórico. Trate 400/401 como bug, 429/5xx/rede com recuo e jitter limitados, e isole o provedor atrás de uma interface com adaptador simulado para testes. A chave fica só no servidor.`,
  refs: [REF.anthropicApi, REF.openaiApi, REF.anthropicErrors, REF.anthropicRate, REF.owaspLlm],
  cards: [
    { q: 'Por que a conversa é responsabilidade do seu backend?', a: 'A API é sem estado: você reenvia o histórico a cada chamada e é cobrado por ele.' },
    { q: 'Quais erros repetir?', a: 'Só os transitórios (429, 5xx, rede), com recuo exponencial, jitter e limite de tentativas.' },
    { q: 'Onde fica a chave de API?', a: 'No servidor, em variável de ambiente ou gerenciador de segredos, nunca no front-end.' },
    { q: 'Qual a vantagem de uma interface própria sobre o SDK?', a: 'Trocar de provedor, testar com adaptador simulado e centralizar timeout, retry, registro e custo.' }
  ]
}),
L({
  id: 'ap-02', moduleId: 'm1', order: 2, minutes: 80, tags: ['streaming', 'SSE', 'fetch', 'ReadableStream', 'cancelamento', 'latência', 'backpressure'],
  title: 'Streaming de respostas: SSE, parsing incremental, cancelamento e a experiência de chat',
  objectives: ['Explicar o formato Server-Sent Events e o fluxo de eventos de uma resposta em streaming', 'Escrever um parser incremental tolerante a quebras de bloco', 'Repassar o stream do provedor ao navegador com cancelamento e tratamento de erro', 'Medir o tempo até o primeiro token e o total'],
  intro: R`**Streaming entrega a resposta à medida que é gerada: o usuário vê texto em centenas de milissegundos em vez de esperar a resposta inteira.** **Na prática é uma resposta HTTP longa no formato Server-Sent Events (SSE).** **No laboratório, um servidor HTTP local emitiu 6 eventos (§start§, 4 §delta§ e §stop§) e um cliente com §fetch§ os leu de forma incremental: o primeiro §delta§ chegou em ≈ 50 ms e o total em ≈ 141 ms, com atrasos artificiais de 20 ms entre eventos. Isso mostra o mecanismo, não a latência de um provedor real.**`,
  theory: R`### Formato SSE
**Uma resposta com §Content-Type: text/event-stream§; cada evento é um bloco de linhas §campo: valor§ terminado por uma linha em branco: §event:§ (nome), §data:§ (conteúdo; várias linhas §data:§ são concatenadas com quebra de linha), §id:§, §retry:§. Linhas que começam com §:§ são comentários (usadas como *keep-alive*).** **Provedores usam SSE para o streaming de mensagens: a Anthropic envia eventos nomeados (por exemplo §message_start§, §content_block_delta§, §message_delta§, §message_stop§) e a OpenAI envia blocos §data:§ com fragmentos e um marcador final; consulte a documentação do formato atual.**

### Parser incremental
**Os bytes chegam em pedaços arbitrários: um evento pode vir cortado ao meio, e um caractere UTF-8 multibyte pode ser dividido entre dois pedaços.** **O parser do laboratório:** **(1) decodifica com §TextDecoder§ em modo §stream: true§ (para não corromper caracteres divididos); (2) acumula em um *buffer*; (3) procura a linha em branco (§\n\n§) para fechar eventos; (4) interpreta §event:§ e §data:§; (5) devolve os eventos completos e mantém o resto no buffer.**
**Resultado do lab:** **§start,delta,delta,delta,delta,stop§ e texto "Olá, mundo!"; no exercício você implementa o parser e testa com cortes em posições aleatórias.** **Aceite também §\r\n§ como quebra de linha (parte da especificação).**

### Do navegador ao provedor
**O navegador tem §EventSource§ (só GET, sem corpo e sem cabeçalhos personalizados). Para chat você usa §fetch§ (POST) e lê §response.body§ como stream, ou uma biblioteca. O seu backend normalmente fica no meio:**
1. **O front envia a pergunta ao backend (autenticada).**
2. **O backend chama o provedor com §stream: true§, lê os eventos e os traduz para o formato do seu front (um contrato estável independe do provedor).**
3. **O backend repassa os pedaços ao navegador (SSE ou fetch stream), desabilitando o buffer de proxies (cabeçalhos §Cache-Control: no-cache§ e, no Nginx, §X-Accel-Buffering: no§; veja C6).**
4. **No fim, registra o texto completo, os tokens e o custo.**

### Cancelamento e backpressure
- **Se o usuário fecha a aba ou clica em "parar", cancele a chamada ao provedor (§AbortController§ no §fetch§; no servidor, escute o evento de fechamento da conexão): continuar gerando custa dinheiro.**
- **Tokens de saída são cobrados mesmo que o usuário não os leia; um cancelamento oportuno reduz o custo (confirme a regra do provedor).**
- **Backpressure:** **se o cliente é lento, não acumule memória: use streams do Node (§pipeline§) que respeitam a pressão.**

### Erros no meio do stream
**O status HTTP já foi 200 quando o erro acontece. Provedores enviam um evento de erro no fluxo; o seu código trata eventos de erro, quedas de conexão (reconectar? em geral, não reenviar silenciosamente uma geração cobrada) e mostra ao usuário o texto parcial com um aviso. Valide a saída **depois** de completa: JSON parcial não é parseável.**

### Experiência e limites
- **Mostre o texto incrementalmente, mas renderize Markdown e HTML com sanitização (XSS: a saída do modelo é não confiável).**
- **Para saída estruturada, faça streaming só do texto e valide ao final; ou use um parser de JSON incremental com cuidado.**
- **Latência percebida cai muito (tempo até o primeiro token), mas o tempo total é o mesmo; meça os dois.**
- **Ferramentas (aula 3) interrompem o texto: o stream traz blocos de uso de ferramenta que você executa e devolve.**

### Medindo
**No lab, §t0§ antes do §fetch§, o instante do primeiro §delta§ e o final: 50 ms e 141 ms (servidor local com 20 ms entre eventos).** **Em produção registre TTFT (time to first token), tokens por segundo e total, por modelo; os valores dependem de carga, modelo e região.**

### Executado e não executado
**Executado:** **servidor SSE e cliente com fetch (sse-tools.mjs); parser nos exercícios.** **Não executado:** **streaming de provedores reais, proxies reais, navegadores com EventSource.**`,
  concepts: [
    { term: 'Server-Sent Events', def: 'Formato de texto sobre HTTP para o servidor enviar eventos ao cliente.' },
    { term: 'TTFT', def: 'Tempo até o primeiro token recebido.' },
    { term: 'Buffer', def: 'Área que guarda dados incompletos até haver um evento completo.' },
    { term: 'AbortController', def: 'API para cancelar uma requisição fetch.' },
    { term: 'Backpressure', def: 'Mecanismo para o consumidor lento frear o produtor.' },
    { term: 'Delta', def: 'Fragmento incremental de texto de uma resposta em streaming.' },
    { term: 'Keep-alive', def: 'Comentário periódico que mantém a conexão aberta.' },
    { term: 'Evento de erro em stream', def: 'Mensagem de erro entregue dentro do fluxo depois de um status 200.' }
  ],
  examples: R`**Analogia:** **ouvir uma palestra ao vivo em vez de esperar o livro ser impresso: você começa a ouvir logo, mas o tempo total da palestra é o mesmo.**

**Exemplo concreto (lab):** **servidor com §res.write('event: delta\ndata: {"text":"Olá"}\n\n')§ a cada 20 ms; o cliente soma os §text§ dos eventos §delta§ e mostra §Olá, mundo!§. O primeiro §delta§ chegou em ≈ 50 ms.**`,
  code: [{ title: 'Parser SSE incremental (trecho do laboratório)', lang: 'javascript', code: R`const dec = new TextDecoder(); let buf = '';
for await (const ch of resposta.body) {
  buf += dec.decode(ch, { stream: true });
  let k;
  while ((k = buf.indexOf('\n\n')) >= 0) {
    const bruto = buf.slice(0, k); buf = buf.slice(k + 2);
    const e = { event: 'message', data: '' };
    for (const l of bruto.split('\n')) {
      if (l.startsWith('event:')) e.event = l.slice(6).trim();
      else if (l.startsWith('data:')) e.data += l.slice(5).trim();
    }
    eventos.push(e);
  }
}`, notes: [{ l: 3, t: 'stream: true evita cortar caracteres multibyte.' }, { l: 5, t: 'Só fecha evento ao achar a linha em branco.' }, { l: 12, t: 'O resto incompleto permanece no buffer.' }] }],
  bestPractices: ['Use o parser com buffer e TextDecoder em modo stream.', 'Cancele a chamada ao provedor quando o cliente sair.', 'Desative buffering em proxies.', 'Sanitize a saída renderizada.', 'Meça TTFT e total.', 'Valide JSON só ao final.'],
  mistakes: ['Dividir por linha sem buffer.', 'Não cancelar a geração.', 'Proxy que acumula o stream.', 'Renderizar HTML do modelo sem sanitizar.', 'Reenviar geração cobrada silenciosamente após queda.', 'Parsear JSON parcial.'],
  market: R`**Interfaces de chat com streaming são o padrão esperado em produtos com IA; implementá-las com cancelamento e custo controlado é tarefa recorrente de equipes full stack.**`,
  summary: R`Streaming usa SSE: eventos de linhas campo: valor separados por linha em branco. O parser precisa de buffer e de decodificação em modo stream porque os pedaços chegam cortados. O backend traduz o stream do provedor para um contrato estável, desativa buffers de proxy, cancela a geração quando o cliente sai e trata erros no meio do fluxo. No laboratório, 6 eventos e primeiro delta em ≈ 50 ms.`,
  refs: [REF.sse, REF.fetchStreams, REF.anthropicStream, REF.openaiStream],
  cards: [
    { q: 'Por que o parser SSE precisa de buffer?', a: 'Os bytes chegam em pedaços arbitrários; um evento só está completo ao achar a linha em branco.' },
    { q: 'O que o cancelamento evita?', a: 'Continuar gerando (e pagando) tokens que ninguém vai ler.' },
    { q: 'Por que não parsear JSON no meio do stream?', a: 'O JSON parcial não é válido; valide depois de completo.' },
    { q: 'Por que sanitizar o texto renderizado?', a: 'A saída do modelo é não confiável e pode conter HTML ou scripts (XSS).' }
  ]
}),
L({
  id: 'ap-03', moduleId: 'm1', order: 3, minutes: 90, tags: ['tool calling', 'function calling', 'ferramentas', 'esquema', 'laço do agente', 'validação', 'permissões', 'idempotência'],
  title: 'Tool calling: dar ferramentas ao modelo com esquema, validação e controle de permissões',
  objectives: ['Descrever o ciclo de tool calling (o modelo propõe, o seu código executa, o resultado volta)', 'Definir ferramentas com esquema de entrada e validar os argumentos antes de executar', 'Tratar erros de ferramenta como resultados e limitar o número de passos', 'Aplicar menor privilégio, confirmação humana e idempotência'],
  intro: R`**Tool calling (ou function calling) NÃO executa nada no provedor: o modelo devolve um pedido estruturado ("chame §clima§ com cidade = Porto Alegre") e o SEU código decide se executa, executa e devolve o resultado, para o modelo continuar.** **No laboratório, um laço com um modelo SIMULADO (um roteiro fixo) chamou §somar§ (resultado 5), recebeu uma entrada inválida (§cidade: 7§ → erro), chamou de novo com entrada válida (§21 graus§), pediu uma ferramenta inexistente (erro) e terminou. Os erros viraram resultados, sem derrubar o laço.**`,
  theory: R`### O ciclo
1. **Você envia a pergunta e a lista de ferramentas (nome, descrição, esquema JSON da entrada).**
2. **O modelo responde ou com texto final, ou com um bloco "uso de ferramenta" (nome, id, argumentos); o motivo de parada indica isso (na Anthropic, §stop_reason: "tool_use"§; na OpenAI, §tool_calls§ na mensagem).**
3. **Seu código valida os argumentos, executa a função e devolve o resultado em uma nova mensagem ligada ao id da chamada.**
4. **O modelo continua, podendo chamar mais ferramentas, até produzir a resposta final.**
**Este é o "laço do agente" em sua forma mínima (aula 7).** **O modelo só vê a descrição e o esquema: escreva descrições claras (o que faz, quando usar, o que retorna).**

### Definindo ferramentas
**Cada ferramenta tem: §name§, §description§ e um esquema de entrada em JSON Schema (§type: object§, §properties§, §required§).** **Boas descrições dizem o que a ferramenta faz e NÃO faz, formato dos argumentos e unidades. Poucas ferramentas bem definidas funcionam melhor do que dezenas parecidas.**

### Validar antes de executar (obrigatório)
**Os argumentos vêm do modelo: são entrada não confiável.** **Valide contra o esquema (C11.2/2), rejeite campos extras, limite tamanhos e confira regras (o usuário tem permissão sobre este recurso?).** **No lab: §clima({ cidade: 7 })§ → "entrada inválida: cidade", devolvido ao modelo como resultado de erro, que pode corrigir a chamada.**

### Erros são resultados
**Falhas (entrada inválida, ferramenta inexistente, timeout, recurso não encontrado) viram uma mensagem de resultado com a descrição do erro (e, em APIs que permitem, um indicador de erro), para o modelo se adaptar. Não deixe uma exceção derrubar a conversa.**
**Limite o laço:** **número máximo de passos (por exemplo 8), de chamadas por turno, de tokens e de tempo; sem isso, um erro de raciocínio vira custo infinito.**

### Permissões e segurança (OWASP: "excessive agency")
- **Menor privilégio:** **ferramentas de leitura separadas das de escrita; credenciais da ferramenta com o escopo mínimo; o modelo age no nome do usuário, nunca com mais poder do que ele tem.**
- **Confirmação humana** **para ações irreversíveis ou com efeito externo (pagar, enviar e-mail, apagar).**
- **Idempotência:** **o modelo pode repetir uma chamada; use chaves de idempotência para não cobrar duas vezes.**
- **Injeção por resultado de ferramenta:** **o conteúdo devolvido (página, e-mail) também é não confiável (C11.2/3).**
- **Registro de auditoria:** **quem pediu, que ferramenta, argumentos (mascarados), resultado.**
- **Execução isolada** **de qualquer código gerado (sandbox, sem rede nem segredos).**

### Chamadas em paralelo e escolha forçada
**Alguns modelos pedem várias ferramentas de uma vez (execute em paralelo se forem independentes e devolva todos os resultados). Os provedores têm opções para forçar ou proibir ferramentas (por exemplo, exigir uma ferramenta específica para extrair dados estruturados). Veja a documentação do modelo em uso.**

### Ferramentas nativas dos provedores e MCP
**Além das suas funções, há ferramentas executadas pelo provedor (como busca na web ou execução de código, conforme o provedor). MCP (aula 8) padroniza como ferramentas e dados de terceiros são descobertos e chamados por aplicações de IA.**

### Testando
**Teste sem rede com um modelo simulado que devolve um roteiro (como no lab), cobrindo: entrada válida, inválida, ferramenta desconhecida, erro da ferramenta, laço sem fim (limite), duas chamadas paralelas. Depois, poucos testes de contrato contra o provedor real.**

### Executado e não executado
**Executado:** **sse-tools.mjs (laço com modelo simulado) e os exercícios (validação, despacho, limite de passos).** **Não executado:** **tool calling de provedores reais, ferramentas nativas, chamadas paralelas reais.**`,
  concepts: [
    { term: 'Tool calling', def: 'Mecanismo em que o modelo propõe a chamada de uma função e o seu código a executa.' },
    { term: 'Esquema da ferramenta', def: 'JSON Schema que descreve os argumentos aceitos.' },
    { term: 'Laço de ferramentas', def: 'Repetição de chamar o modelo, executar ferramentas e devolver resultados até a resposta final.' },
    { term: 'Agência excessiva', def: 'Dar ao modelo mais capacidades ou permissões do que a tarefa exige.' },
    { term: 'Confirmação humana', def: 'Aprovação de uma pessoa antes de ações irreversíveis.' },
    { term: 'Idempotência', def: 'Propriedade de repetir uma operação sem efeito adicional.' },
    { term: 'Resultado de erro', def: 'Mensagem devolvida ao modelo descrevendo a falha da ferramenta.' },
    { term: 'Limite de passos', def: 'Número máximo de iterações do laço.' }
  ],
  examples: R`**Analogia:** **o modelo é um gerente que escreve bilhetes pedindo tarefas a uma equipe (suas funções). Você lê cada bilhete, confere se é permitido e válido, executa e devolve o resultado por escrito.** **O gerente não tem as chaves do cofre.**

**Exemplo concreto (lab):** **roteiro [somar(2,3) → 5; clima({cidade: 7}) → erro de entrada; clima({cidade: "Porto Alegre"}) → 21 graus; inexistente() → erro; final "Fim."].** **Cinco passos, dois erros tratados, nenhuma exceção.**`,
  code: [{ title: 'Laço de ferramentas com validação e limite de passos (conceito)', lang: 'javascript', code: R`async function agente(modelo, ferramentas, mensagens, maxPassos = 8) {
  for (let i = 0; i < maxPassos; i++) {
    const r = await modelo(mensagens, ferramentas);
    if (!r.usos) return r.texto;
    for (const u of r.usos) {
      const f = ferramentas[u.nome];
      let resultado;
      if (!f) resultado = { erro: 'ferramenta desconhecida' };
      else { const p = validar(u.entrada, f.esquema); resultado = p.length ? { erro: p.join('; ') } : await f.executar(u.entrada); }
      mensagens.push({ papel: 'ferramenta', id: u.id, resultado });
    }
  }
  throw new Error('limite de passos');
}`, notes: [{ l: 2, t: 'O limite impede laços infinitos.' }, { l: 8, t: 'Argumentos do modelo são validados antes.' }, { l: 9, t: 'Erros voltam como resultado.' }] }],
  bestPractices: ['Valide os argumentos antes de executar.', 'Devolva erros como resultados.', 'Limite passos, tempo e tokens.', 'Separe ferramentas de leitura e de escrita.', 'Peça confirmação em ações irreversíveis.', 'Use chaves de idempotência.', 'Teste com um modelo simulado.'],
  mistakes: ['Executar o que o modelo pede sem validar.', 'Ferramentas com poder demais.', 'Laço sem limite.', 'Esquecer idempotência.', 'Ferramentas com descrições vagas.', 'Confiar no resultado das ferramentas.'],
  market: R`**Tool calling é a base de assistentes que agem em sistemas reais; saber limitá-lo com validação, permissões e auditoria é o que empresas exigem antes de liberar IA com acesso a dados e ações.**`,
  summary: R`No tool calling o modelo propõe e o seu código executa: esquema, validação dos argumentos, resultado (inclusive erros) devolvido ao modelo, e limite de passos. Aplique menor privilégio, confirmação humana, idempotência e auditoria e trate resultados de ferramentas como não confiáveis. No lab, o laço com modelo simulado tratou 2 erros em 5 passos sem exceção.`,
  refs: [REF.anthropicTools, REF.openaiTools, REF.jsonSchema, REF.owaspLlm],
  cards: [
    { q: 'Quem executa a ferramenta?', a: 'O seu código; o modelo só propõe a chamada com argumentos.' },
    { q: 'Por que validar os argumentos?', a: 'Vêm do modelo e são entrada não confiável.' },
    { q: 'Como tratar erro de ferramenta?', a: 'Devolver como resultado ao modelo, sem derrubar o laço, com limite de passos.' },
    { q: 'O que é agência excessiva?', a: 'Dar ao modelo mais ferramentas ou permissões do que a tarefa precisa.' }
  ]
})
];
