// C11.1 — Fundamentos de IA e ML. Aulas af-01 a af-03. Dados: laboratório seed/c11/labs/ia-offline (ml.mjs, rag.mjs), sem LLM real, sem rede.
const R = String.raw;
export const REF = {
  mlCrash: { title: 'Google — Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', kind: 'curso' },
  sklearnMetrics: { title: 'scikit-learn — Metrics and scoring', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html', kind: 'doc' },
  attention: { title: 'Vaswani et al. — Attention Is All You Need (arXiv)', url: 'https://arxiv.org/abs/1706.03762', kind: 'artigo' },
  anthropicDocs: { title: 'Anthropic — Documentação da API', url: 'https://docs.anthropic.com/en/docs/welcome', kind: 'doc' },
  openaiDocs: { title: 'OpenAI — Documentação da API', url: 'https://platform.openai.com/docs/overview', kind: 'doc' },
  nistAi: { title: 'NIST — AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'guia' },
  hfCourse: { title: 'Hugging Face — LLM Course', url: 'https://huggingface.co/learn/llm-course/chapter1/1', kind: 'curso' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'af-01', moduleId: 'm1', order: 1, minutes: 80, tags: ['IA', 'machine learning', 'deep learning', 'treino e teste', 'overfitting', 'k-NN', 'regressão logística'],
  title: 'IA, Machine Learning e Deep Learning: o que cada termo significa, com um modelo treinado do zero',
  objectives: ['Distinguir IA, aprendizado de máquina, aprendizado profundo e IA generativa', 'Explicar aprendizado supervisionado, não supervisionado e por reforço com exemplos', 'Reconhecer overfitting pela diferença entre erro de treino e de teste', 'Ler um experimento simples (k-NN e regressão logística) e decidir se o modelo generaliza'],
  intro: R`**Os termos "IA", "ML" e "deep learning" são usados como sinônimos no marketing, mas são conjuntos aninhados.** **O laboratório da aula treinou, sem nenhuma biblioteca, dois modelos reais em 400 amostras sintéticas: o k-NN com k=1 acertou 100% no treino e 74,2% no teste; com k=25, 85,0% no teste; a regressão logística teve 85,0% no teste. Essa diferença entre treino e teste é a ideia mais importante do aprendizado de máquina.**`,
  theory: R`### Conjuntos aninhados
**Inteligência artificial** é o campo amplo: qualquer técnica que faça um sistema executar tarefas que associamos a inteligência (busca, planejamento, regras, aprendizado). **Aprendizado de máquina (ML)** é o subconjunto em que o comportamento sai de **dados** em vez de regras escritas à mão. **Aprendizado profundo (deep learning)** usa redes neurais com muitas camadas. **IA generativa** são modelos que produzem texto, imagem, áudio ou código; os grandes modelos de linguagem (LLMs, aula 2) são redes profundas treinadas para prever o próximo pedaço de texto.

| Termo | Ideia | Exemplo |
|---|---|---|
| **IA simbólica / regras** | **conhecimento escrito por humanos** | **sistema especialista, filtro de spam por palavras** |
| **Machine learning** | **o modelo ajusta parâmetros a partir de dados** | **prever cancelamento de clientes** |
| **Deep learning** | **redes com muitas camadas aprendem representações** | **reconhecimento de imagem e fala** |
| **IA generativa** | **gera conteúdo novo** | **assistente de texto, geração de imagem** |

### Tipos de aprendizado
- **Supervisionado:** **há exemplos com resposta (rótulo). Classificação (spam ou não) e regressão (preço de um imóvel).** O laboratório é supervisionado.
- **Não supervisionado:** **sem rótulos; o modelo agrupa (clusterização) ou reduz dimensões.**
- **Por reforço:** **um agente age, recebe recompensas e aprende uma política (jogos, robótica).**
- **Autossupervisionado:** **o rótulo vem do próprio dado (prever a palavra seguinte); é como os LLMs são pré-treinados.**

### O ciclo de um projeto de ML
**1) Definir o problema e a métrica. 2) Coletar e limpar dados. 3) Dividir em treino, validação e teste. 4) Treinar. 5) Avaliar no conjunto de teste, que o modelo nunca viu. 6) Implantar e monitorar.** **O erro clássico é avaliar no mesmo dado em que se treinou.**

### Treino x teste e overfitting (o que o laboratório mediu)
**Dados sintéticos com semente fixa: 400 amostras de duas classes sobrepostas com 10% de rótulos ruidosos; 280 para treino e 120 para teste.**

| Modelo | Acurácia no treino | Acurácia no teste |
|---|---|---|
| **k-NN, k=1** | **1,000** | **0,742** |
| **k-NN, k=5** | **0,900** | **0,833** |
| **k-NN, k=25** | **0,900** | **0,850** |
| **Regressão logística** | **0,893** | **0,850** |

**O k-NN com k=1 "decora" cada ponto, inclusive o ruído: perfeito no treino, pior no teste. Isso é *overfitting* (sobreajuste). O oposto, *underfitting*, é um modelo simples demais, ruim nos dois. O objetivo é **generalizar**: bom em dados novos.** Remédios para overfitting: mais dados, modelo mais simples, regularização, validação cruzada, parada antecipada.

### Viés e variância
**Modelo muito flexível: baixo viés, alta variância (muda muito com os dados de treino). Modelo rígido: alto viés, baixa variância.** **O ajuste ideal equilibra os dois, e é medido no conjunto de validação, nunca no de treino.**

### Redes neurais em uma frase
**Cada neurônio calcula uma soma ponderada das entradas e aplica uma função não linear; o treino ajusta os pesos por descida de gradiente (a regressão logística da aula é a menor rede possível: um neurônio com a função sigmoide).** **O deep learning empilha camadas, o que exige muito mais dados e computação.**

### Quando NÃO usar ML
**Quando uma regra clara resolve (validar CPF, calcular imposto), quando não há dados rotulados suficientes, quando o erro é inaceitável e inexplicável (decisões jurídicas sem supervisão), ou quando o problema muda mais rápido que o retreino.** **Um bom engenheiro começa por uma linha de base simples (regra ou regressão) e só depois usa algo mais complexo.**

### Dados e vazamento
**A qualidade dos dados limita o modelo. *Vazamento de dados* é quando informação do teste (ou do futuro) entra no treino: normalizar com a média de TODO o conjunto antes de dividir, ou usar uma coluna que só existe depois do evento. O resultado parece ótimo e falha em produção.**

### Executado e não executado
**Executado:** **ml.mjs (k-NN, regressão logística, matriz de confusão) em Node, com dados sintéticos.** **Não executado:** **redes profundas, GPUs, bibliotecas de ML, dados reais.**`,
  concepts: [
    { term: 'Aprendizado supervisionado', def: 'Treino com exemplos que trazem a resposta correta (rótulo).' },
    { term: 'Overfitting', def: 'Modelo que decora o treino e generaliza mal.' },
    { term: 'Underfitting', def: 'Modelo simples demais, ruim em treino e teste.' },
    { term: 'Conjunto de teste', def: 'Dados nunca vistos no treino, usados só para a avaliação final.' },
    { term: 'Generalização', def: 'Capacidade de acertar em dados novos.' },
    { term: 'Vazamento de dados', def: 'Informação do teste ou do futuro contaminando o treino.' },
    { term: 'Linha de base', def: 'Solução simples que o modelo precisa superar.' },
    { term: 'Descida de gradiente', def: 'Ajuste iterativo dos pesos na direção que reduz o erro.' }
  ],
  examples: R`**Analogia:** **estudar para uma prova decorando as respostas do simulado. Você tira 10 no simulado (treino) e vai mal na prova (teste) se as questões mudam.** **Um aluno que entendeu o assunto generaliza.**

**Exemplo concreto (medido):** **com k=1, treino 1,000 e teste 0,742; com k=25, teste 0,850.** **A escolha de k foi feita olhando o teste aqui só para ensinar; num projeto real escolhe-se k em um conjunto de validação separado.**`,
  code: [{ title: 'Regressão logística treinada à mão (trecho do laboratório)', lang: 'javascript', code: R`let w = [0, 0], b = 0;
for (let e = 0; e < 200; e++) for (const p of treino) {
  const z = w[0] * p.x[0] + w[1] * p.x[1] + b;
  const q = 1 / (1 + Math.exp(-z));
  const g = q - p.y;
  w[0] -= 0.1 * g * p.x[0]; w[1] -= 0.1 * g * p.x[1]; b -= 0.1 * g;
}`, notes: [{ l: 3, t: 'Soma ponderada.' }, { l: 4, t: 'Sigmoide: probabilidade da classe 1.' }, { l: 5, t: 'Gradiente do erro (entropia cruzada).' }, { l: 6, t: 'Atualização dos pesos.' }] }],
  bestPractices: ['Separe treino, validação e teste antes de qualquer transformação.', 'Comece por uma linha de base simples.', 'Compare erro de treino e de teste.', 'Fixe sementes para reproduzir.', 'Desconfie de resultados bons demais.'],
  mistakes: ['Avaliar no treino.', 'Vazar dados do teste.', 'Escolher o modelo pelo teste repetidamente.', 'Usar ML onde uma regra resolve.', 'Ignorar o ruído nos rótulos.'],
  market: R`**Saber a diferença entre treino e teste, e por que um número isolado de acurácia não basta, é a base para avaliar propostas de IA, fornecedores e relatórios de equipes de dados.**`,
  summary: R`IA contém ML, que contém deep learning; IA generativa produz conteúdo. Há aprendizado supervisionado, não supervisionado, por reforço e autossupervisionado. No laboratório (400 amostras sintéticas), k-NN k=1 teve treino 1,000 e teste 0,742 (overfitting); k=25 e a regressão logística chegaram a 0,850 no teste. Avalie sempre em dados nunca vistos e evite vazamento.`,
  refs: [REF.mlCrash, REF.sklearnMetrics, REF.hfCourse],
  cards: [
    { q: 'O que é overfitting?', a: 'O modelo decora o treino (inclusive o ruído) e erra em dados novos; aparece como erro de treino baixo e de teste alto.' },
    { q: 'Qual a relação entre IA, ML e deep learning?', a: 'ML é um subconjunto da IA; deep learning é um subconjunto do ML baseado em redes profundas.' },
    { q: 'O que é vazamento de dados?', a: 'Informação do teste ou do futuro entrando no treino, o que superestima o desempenho.' },
    { q: 'Por que começar por uma linha de base?', a: 'Para saber se a complexidade extra de um modelo se justifica.' }
  ]
}),
L({
  id: 'af-02', moduleId: 'm1', order: 2, minutes: 85, tags: ['LLM', 'token', 'transformer', 'atenção', 'janela de contexto', 'temperatura', 'alucinação', 'treinamento'],
  title: 'Como LLMs funcionam: tokens, atenção, contexto, amostragem e por que alucinam',
  objectives: ['Explicar tokenização, embeddings, atenção e geração token a token', 'Prever o efeito da temperatura e de top-p na amostragem', 'Usar a janela de contexto e o custo por token com consciência', 'Explicar alucinação e o que reduz o risco (contexto, ferramentas, verificação)'],
  intro: R`**Um LLM é uma função que recebe uma sequência de tokens e devolve uma distribuição de probabilidade sobre o PRÓXIMO token; o texto sai de repetir isso.** **Entender essa frase explica por que ele escreve bem, por que inventa fatos com segurança, por que custa por token e por que o mesmo prompt pode dar respostas diferentes.** **O laboratório não chamou nenhum LLM real: as ideias abaixo são verificadas na documentação oficial e as contas (softmax, custo) são feitas em código nos exercícios.**`,
  theory: R`### Da frase ao token
**Um *token* é um pedaço de texto (palavra, parte de palavra, pontuação, espaço). O *tokenizador* converte texto em uma lista de inteiros (ids) de um vocabulário fixo, e cada modelo tem o seu: o mesmo texto vira quantidades de tokens diferentes em modelos diferentes.** **Como regra grosseira, texto em português usa mais tokens por palavra que em inglês; a contagem exata vem do tokenizador ou da API, nunca de adivinhação.** **Preço, limite de contexto e latência são medidos em tokens.**

### Embeddings, atenção e a arquitetura transformer
1. **Cada id vira um *vetor* (embedding) aprendido.**
2. **Camadas de *atenção* deixam cada posição "olhar" as outras e ponderar o que importa: para resolver "ela" numa frase, o modelo atribui peso à pessoa mencionada antes.** A atenção calcula pesos por softmax sobre produtos escalares de vetores (consulta, chave e valor).
3. **Camadas feed-forward transformam cada posição; empilhar dezenas de blocos dá o transformer (Vaswani et al., 2017).**
4. **A última camada produz uma pontuação (logit) para cada token do vocabulário.**

### Gerar texto = repetir "prever o próximo token"
**Os logits viram probabilidades com *softmax*. O sistema escolhe um token (amostragem), anexa à entrada e repete até um token de parada ou o limite de saída.** Por isso a API devolve texto aos poucos (*streaming*, C11.3) e por isso o custo da saída é maior que o da entrada em muitos planos: cada token de saída exige um passo do modelo.

### Amostragem: temperatura e top-p
- **Temperatura:** **divide os logits antes do softmax. T baixa (perto de 0) torna a distribuição "pontuda": quase sempre o token mais provável (respostas estáveis). T alta achata: mais variedade, mais risco.**
- **Top-p (nucleus):** **mantém só os tokens mais prováveis cuja soma de probabilidades alcança p.**
- **Top-k:** **mantém os k mais prováveis.**
**Exemplo numérico (feito no exercício):** **logits [2, 1, 0]: com T=1, as probabilidades são ≈ [0,665; 0,245; 0,090]; com T=0,5, ≈ [0,867; 0,117; 0,016].** **Mesmo com temperatura baixa, o resultado de duas execuções pode diferir (arredondamentos numéricos, mudanças do provedor): não trate a saída como determinística.**

### Janela de contexto
**É o máximo de tokens que o modelo enxerga de uma vez: instruções + histórico + documentos + a resposta que ele escreve. O que passa do limite é cortado ou rejeitado.** **Nada persiste entre chamadas: o modelo "lembra" só do que você reenviar.** Contexto longo custa mais e o modelo pode usar mal o que está no meio de textos muito longos: posicione as instruções importantes com clareza e teste com o seu caso.

### Como o modelo é treinado (visão geral)
1. **Pré-treinamento:** **prever o próximo token em enormes volumes de texto (autossupervisionado) dá conhecimento da linguagem e do mundo, congelado na data de corte dos dados.**
2. **Ajuste fino por instruções e preferências humanas (ou de outros modelos):** **ensina a seguir instruções, recusar o que é inseguro e manter um estilo.**
**Consequências para quem constrói:** **o modelo não sabe o que aconteceu depois do corte, não conhece os seus dados privados e não "consulta a internet" sozinho: isso exige ferramentas e RAG (C11.3).**

### Por que alucinam
**O modelo é treinado para produzir texto plausível, não para verificar fatos. Sem a informação, ele pode completar com algo coerente e falso (alucinação), com tom confiante.** **Reduzem o risco: fornecer a fonte no contexto e mandar responder só com base nela (RAG), permitir "não sei", usar ferramentas para fatos e cálculos, pedir citações verificáveis, validar a saída com código e manter um humano onde o erro custa caro.** **Nenhuma técnica elimina o risco: avaliação contínua é obrigatória (aula 3 e C11.3/9).**

### Modelos de linguagem pequenos, grandes e multimodais
**Modelos maiores costumam ser melhores em tarefas difíceis e mais caros e lentos; modelos menores atendem classificação, extração e roteamento a custo menor.** **Há modelos multimodais (texto, imagem, áudio). Escolha pelo menor modelo que passa na sua avaliação, não pelo maior.**

### Conta de custo (feita à mão)
**custo = (tokens de entrada × preço de entrada) + (tokens de saída × preço de saída), ambos por milhão de tokens. Os preços mudam: leia a página oficial do provedor no dia.** Exercício da aula: a função de custo com preços recebidos por parâmetro.

### Executado e não executado
**Executado:** **o cálculo de softmax com temperatura e de custo nos exercícios (JavaScript).** **Não executado:** **qualquer LLM, tokenizador real, treinamento, medição de latência ou de qualidade.**`,
  concepts: [
    { term: 'Token', def: 'Unidade de texto processada pelo modelo; preço e limites se medem nela.' },
    { term: 'Embedding', def: 'Vetor que representa um token ou texto.' },
    { term: 'Atenção', def: 'Mecanismo que pondera a relevância das outras posições da sequência.' },
    { term: 'Logit', def: 'Pontuação bruta de cada token antes do softmax.' },
    { term: 'Temperatura', def: 'Parâmetro que achata ou afina a distribuição de probabilidades.' },
    { term: 'Janela de contexto', def: 'Máximo de tokens (entrada e saída) que o modelo trata de uma vez.' },
    { term: 'Alucinação', def: 'Texto plausível e falso gerado pelo modelo.' },
    { term: 'Data de corte', def: 'Limite temporal do conhecimento do pré-treinamento.' },
    { term: 'Pré-treinamento', def: 'Fase de aprendizado autossupervisionado em grande volume de texto.' }
  ],
  examples: R`**Analogia:** **o teclado do celular que sugere a próxima palavra, em escala gigantesca e com a frase inteira como contexto.** **Ele sugere o plausível, não consulta uma enciclopédia.**

**Exemplo concreto:** **pedir "qual o prazo de estorno da minha loja?" a um LLM sem contexto: ele inventará um prazo plausível. Enviando o trecho da política junto (§contexto§) e instruindo "responda só com base no trecho; se não houver, diga que não sabe", a resposta passa a ser verificável. É o RAG da C11.3.**`,
  code: [{ title: 'Softmax com temperatura (conta da aula)', lang: 'javascript', code: R`const softmax = (logits, T = 1) => {
  const e = logits.map((x) => Math.exp(x / T));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
softmax([2, 1, 0], 1);   // ≈ [0.665, 0.245, 0.090]
softmax([2, 1, 0], 0.5); // ≈ [0.867, 0.117, 0.016]`, notes: [{ l: 2, t: 'Dividir por T antes do exponencial.' }, { l: 7, t: 'T baixa concentra a probabilidade no maior logit.' }] }],
  bestPractices: ['Conte tokens com a API/tokenizador, não por palavras.', 'Reenvie o contexto necessário em toda chamada.', 'Use temperatura baixa para extração e classificação.', 'Dê a fonte e permita "não sei".', 'Valide a saída com código.', 'Escolha o menor modelo que passa na sua avaliação.'],
  mistakes: ['Achar que o modelo lembra de conversas anteriores sozinho.', 'Tratar a saída como determinística.', 'Confiar em fatos sem fonte.', 'Esquecer o custo dos tokens de saída.', 'Estourar a janela de contexto.', 'Usar o maior modelo por padrão.'],
  market: R`**Quem entende tokens, contexto e amostragem estima custo e latência, projeta prompts e explica as limitações do produto a clientes e gestores.**`,
  summary: R`Um LLM prevê o próximo token a partir do contexto; o texto sai de repetir isso. Tokens definem preço e limites; a atenção do transformer pondera o contexto; a temperatura e o top-p controlam a variedade. Não há memória entre chamadas e o conhecimento tem data de corte. Alucinações são esperadas: reduza-as com fontes no contexto, ferramentas, validação em código e supervisão.`,
  refs: [REF.attention, REF.anthropicDocs, REF.openaiDocs, REF.hfCourse],
  cards: [
    { q: 'O que o LLM calcula a cada passo?', a: 'Uma distribuição de probabilidade sobre o próximo token, dado o contexto.' },
    { q: 'O que faz a temperatura?', a: 'Divide os logits antes do softmax: baixa torna a escolha quase determinística; alta aumenta a variedade.' },
    { q: 'Por que o modelo não sabe dados privados ou eventos recentes?', a: 'O conhecimento vem do pré-treinamento até a data de corte; o resto precisa vir no contexto (RAG, ferramentas).' },
    { q: 'Como reduzir alucinações?', a: 'Dar a fonte no contexto, permitir "não sei", usar ferramentas, validar a saída e manter supervisão humana.' }
  ]
}),
L({
  id: 'af-03', moduleId: 'm2', order: 3, minutes: 85, tags: ['avaliação', 'precisão', 'revocação', 'F1', 'matriz de confusão', 'desbalanceamento', 'LLM-as-judge', 'conjunto de avaliação'],
  title: 'Avaliação de modelos: métricas, desbalanceamento e como avaliar saídas de LLMs',
  objectives: ['Calcular precisão, revocação, F1 e acurácia a partir de uma matriz de confusão', 'Explicar por que acurácia engana em classes raras', 'Montar um conjunto de avaliação para tarefas com LLM e escolher o tipo de verificação', 'Registrar limites, riscos e a necessidade de avaliação contínua'],
  intro: R`**"O modelo acerta 98%" pode significar que ele nunca encontra o que importa.** **No laboratório, em 1.000 casos com 2% de positivos, o modelo que responde sempre "negativo" tem acurácia de 0,98 e revocação zero.** **Esta aula ensina as métricas e o método de avaliação, inclusive para LLMs, onde não há uma "resposta certa" única.**`,
  theory: R`### Matriz de confusão
**Para classificação binária, cada previsão cai em um de quatro quadrantes: VP (verdadeiro positivo), FP (falso positivo), FN (falso negativo), VN (verdadeiro negativo).** **No laboratório (120 casos de teste, regressão logística): VP 51, FP 9, FN 9, VN 51.**

### As métricas
| Métrica | Fórmula | Pergunta que responde |
|---|---|---|
| **Acurácia** | **(VP+VN) / total** | **Quantos acertei no geral?** |
| **Precisão** | **VP / (VP+FP)** | **Dos que marquei como positivos, quantos eram?** |
| **Revocação (recall)** | **VP / (VP+FN)** | **Dos positivos reais, quantos achei?** |
| **F1** | **2·P·R / (P+R)** | **Média harmônica de precisão e revocação** |
**No laboratório: precisão 51/60 = 0,850, revocação 51/60 = 0,850, F1 = 0,850, acurácia (51+51)/120 = 0,850.**

### Por que a acurácia engana
**Com 2% de positivos (20 em 1.000), "sempre negativo" acerta 980: acurácia 0,98, revocação 0. Em fraude, doenças e incidentes, o importante é a classe rara.** **Escolha a métrica pelo custo do erro: um filtro de fraude tolera FP (revisão manual) mas não FN, então prioriza revocação; um alerta que acorda pessoas à noite prioriza precisão.** **Mude o *limiar* de decisão para trocar precisão por revocação; a curva precisão-revocação (ou ROC) mostra o compromisso.**

### Validação cruzada e intervalos de confiança
**Com poucos dados, divida em k partes (k-fold), treine k vezes e olhe a média e a variação. Um conjunto de teste de 120 casos tem incerteza grande: 0,850 pode ser 0,78 ou 0,91 por azar.** **Compare modelos com a mesma divisão e desconfie de diferenças de um ponto percentual em teste pequeno.**

### Avaliar sistemas com LLM
**A saída é texto livre, mas o método é o mesmo: um *conjunto de avaliação* (casos de entrada e o que se espera), uma regra de correção e um número que acompanha a evolução.**
1. **Verificações determinísticas, as melhores: o JSON é válido? Contém os campos? A resposta cita um documento permitido? O código gerado passa nos testes? O número bate com a conta?**
2. **Correspondência com a resposta esperada:** **igualdade, regex, extração e comparação de campos.**
3. **Avaliação por outro modelo (*LLM-as-judge*) com rubrica:** **útil quando não há regra, mas tem viés (favorece respostas longas e do próprio estilo) e precisa ser calibrada contra amostras humanas.**
4. **Avaliação humana:** **padrão-ouro e cara; use em amostras e nos casos difíceis.**
**No laboratório (modelo simulado, só para mostrar o método), a versão de prompt vaga teve 0/5 saídas válidas em JSON e a versão com formato fechado, 5/5: a primeira métrica de um sistema com LLM costuma ser "a saída é válida?".**

### Montando o conjunto de avaliação
- **Casos reais e representativos (inclusive os que dão errado), com dados sem pessoas identificáveis.**
- **Casos de borda e de ataque (entradas vazias, longas, prompt injection).**
- **Separe um conjunto para ajustar prompts e outro, intocado, para a medição final: o mesmo vazamento do treino acontece com prompts.**
- **Versione o conjunto e registre versão do modelo, prompt, parâmetros e data de cada execução, pois provedores atualizam modelos.**

### Riscos além da métrica
**Viés e justiça (desempenho diferente por grupo: meça por subgrupo), privacidade (dados pessoais em prompts: LGPD), segurança (injeção de prompt, vazamento), dependência de provedor e custo. O NIST AI RMF organiza a gestão desses riscos em governar, mapear, medir e gerenciar.** **A avaliação não termina na entrega: monitore em produção (amostras revisadas, reclamações, desvio dos dados).**

### Executado e não executado
**Executado:** **ml.mjs (matriz de confusão e métricas) e prompts-eval.mjs (modelo simulado).** **Não executado:** **avaliação de um LLM real, LLM-as-judge, estudo com humanos, medição de viés.**`,
  concepts: [
    { term: 'Matriz de confusão', def: 'Tabela de VP, FP, FN e VN de um classificador.' },
    { term: 'Precisão', def: 'Fração dos positivos previstos que são realmente positivos.' },
    { term: 'Revocação', def: 'Fração dos positivos reais que o modelo encontrou.' },
    { term: 'F1', def: 'Média harmônica entre precisão e revocação.' },
    { term: 'Limiar', def: 'Ponto de corte da probabilidade que define a classe prevista.' },
    { term: 'Validação cruzada', def: 'Treino e avaliação em k partições para estimar a variação.' },
    { term: 'LLM-as-judge', def: 'Uso de um modelo com rubrica para avaliar saídas de outro.' },
    { term: 'Conjunto de avaliação', def: 'Casos versionados com o resultado esperado ou critério de correção.' },
    { term: 'Desbalanceamento', def: 'Classes com frequências muito diferentes.' }
  ],
  examples: R`**Analogia:** **um detector de metais no aeroporto: precisão é "quando apita, é mesmo metal?"; revocação é "ele pega todo o metal?".** **Aumentar a sensibilidade pega mais metal (revocação) e apita por moedas (menos precisão).**

**Exemplo concreto:** **uma classificação de tickets de suporte com LLM: o conjunto de avaliação tem 200 tickets rotulados por pessoas; a verificação é a igualdade da categoria; a métrica é a F1 por categoria; cada mudança de prompt ou de modelo reexecuta os 200 casos antes de ir para produção.**`,
  code: [{ title: 'Métricas a partir da matriz (conta da aula)', lang: 'javascript', code: R`const metricas = ({ vp, fp, fn, vn }) => {
  const precisao = vp / (vp + fp);
  const revocacao = vp / (vp + fn);
  const f1 = (2 * precisao * revocacao) / (precisao + revocacao);
  const acuracia = (vp + vn) / (vp + fp + fn + vn);
  return { precisao, revocacao, f1, acuracia };
};
metricas({ vp: 51, fp: 9, fn: 9, vn: 51 }); // tudo 0.85`, notes: [{ l: 2, t: 'Evite divisão por zero em produção.' }, { l: 4, t: 'F1 é zero se precisão ou revocação for zero.' }] }],
  bestPractices: ['Escolha a métrica pelo custo do erro.', 'Reporte precisão e revocação, não só acurácia.', 'Separe os dados de ajuste e de medição final.', 'Prefira verificações determinísticas.', 'Versione modelo, prompt, parâmetros e conjunto.', 'Monitore em produção.'],
  mistakes: ['Usar só acurácia em classes raras.', 'Comparar modelos em teste minúsculo.', 'Ajustar prompts no mesmo conjunto da medição final.', 'Confiar em LLM-as-judge sem calibrar.', 'Não registrar a versão do modelo.', 'Ignorar subgrupos.'],
  market: R`**Equipes que sabem montar um conjunto de avaliação trocam de modelo e de prompt com segurança e medem o retorno de projetos de IA, uma das habilidades mais valorizadas em funções de IA aplicada.**`,
  summary: R`A matriz de confusão (VP, FP, FN, VN) gera acurácia, precisão, revocação e F1; no laboratório todas deram 0,850. A acurácia engana em classes raras (0,98 com revocação 0). Para LLMs use um conjunto de avaliação versionado, verificações determinísticas primeiro, LLM-as-judge calibrado e amostras humanas. Gerencie riscos de viés, privacidade e segurança e monitore em produção.`,
  refs: [REF.sklearnMetrics, REF.mlCrash, REF.nistAi, REF.anthropicDocs],
  cards: [
    { q: 'Quando priorizar revocação?', a: 'Quando perder um positivo custa mais que um alarme falso (fraude, doença).' },
    { q: 'Por que acurácia 98% pode ser inútil?', a: 'Em classe rara, responder sempre "negativo" já dá 98% e encontra zero positivos.' },
    { q: 'Qual a primeira verificação de um sistema com LLM?', a: 'Se a saída é válida e no formato esperado (por exemplo JSON com os campos).' },
    { q: 'Por que separar o conjunto de ajuste do de medição final?', a: 'Para evitar o vazamento: ajustar prompts no conjunto de medição superestima o desempenho.' }
  ]
})
];
