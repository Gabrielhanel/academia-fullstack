// C11.3 — IA em aplicações, parte B: ap-04 a ap-06 (embeddings, bancos vetoriais, RAG). Dados: laboratório ia-offline/rag.mjs (TF-IDF, BM25, chunking, busca exata), sem embeddings reais.
const R = String.raw;
export const REF = {
  anthropicEmb: { title: 'Anthropic — Embeddings (visão geral)', url: 'https://docs.anthropic.com/en/docs/build-with-claude/embeddings', kind: 'doc' },
  openaiEmb: { title: 'OpenAI — Vector embeddings', url: 'https://platform.openai.com/docs/guides/embeddings', kind: 'guia' },
  pgvector: { title: 'pgvector — GitHub', url: 'https://github.com/pgvector/pgvector', kind: 'doc' },
  hnsw: { title: 'Malkov e Yashunin — HNSW (arXiv)', url: 'https://arxiv.org/abs/1603.09320', kind: 'artigo' },
  rag: { title: 'Lewis et al. — Retrieval-Augmented Generation (arXiv)', url: 'https://arxiv.org/abs/2005.11401', kind: 'artigo' },
  bm25: { title: 'Elasticsearch — Practical BM25', url: 'https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables', kind: 'guia' },
  anthropicCtx: { title: 'Anthropic — Documentação da API', url: 'https://docs.anthropic.com/en/docs/welcome', kind: 'doc' },
  owaspLlm: { title: 'OWASP — Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', kind: 'guia' },
  redisVec: { title: 'Redis — Vector search', url: 'https://redis.io/docs/latest/develop/ai/search-and-query/vectors/', kind: 'doc' }
};
const L = (o) => o;
export const lessonsB = [
L({
  id: 'ap-04', moduleId: 'm2', order: 4, minutes: 85, tags: ['embeddings', 'similaridade', 'cosseno', 'busca semântica', 'TF-IDF', 'BM25', 'vocabulário'],
  title: 'Embeddings: representar significado como vetores e comparar por similaridade',
  objectives: ['Explicar o que é um embedding e por que a distância entre vetores aproxima significado', 'Calcular similaridade de cosseno e produto escalar e saber quando coincidem', 'Contrastar busca lexical (TF-IDF/BM25) e semântica com o experimento do laboratório', 'Escolher modelo, dimensão e normalização e planejar a reindexação'],
  intro: R`**Um embedding é um vetor de números que representa um texto de modo que textos de significado parecido fiquem próximos.** **O laboratório comparou a busca lexical em 8 documentos e 8 perguntas: TF-IDF e BM25 acertaram 7 de 8 no 1º lugar (MRR 0,900). A que falhou foi "como ativar autenticação em dois fatores", cuja resposta correta diz "verificação em duas etapas": nenhuma palavra em comum, o documento ficou na 5ª posição. Esse é exatamente o problema que embeddings semânticos resolvem. O laboratório NÃO executou nenhum modelo de embeddings: a parte semântica é explicada e exercitada com vetores dados.**`,
  theory: R`### Do texto ao vetor
**Um *modelo de embeddings* converte um texto em um vetor de dimensão fixa (por exemplo, centenas a milhares de números).** **O modelo é treinado para que textos com significados próximos produzam vetores próximos. Ele é diferente do modelo de geração: normalmente é um modelo menor, mais barato, usado em uma API própria de embeddings (veja a documentação: a OpenAI oferece uma API de embeddings; a Anthropic indica provedores parceiros para embeddings; há também modelos abertos que rodam localmente).**
**Regras que valem sempre:** **(1) o MESMO modelo deve gerar os vetores dos documentos e das consultas; (2) trocar de modelo exige reindexar tudo; (3) cada modelo tem limite de tokens por texto: textos longos precisam de chunking (aula 6).**

### Medindo "perto": cosseno e produto escalar
**Similaridade de cosseno:** **cos(a, b) = (a · b) / (‖a‖ · ‖b‖), valor em [-1, 1]; compara a direção, não o tamanho.** **Se os vetores estão normalizados (norma 1), o cosseno é igual ao produto escalar, mais barato.** **Distância euclidiana é outra opção; para vetores normalizados, ordena igual ao cosseno.** **Cuidado com o sentido: no cosseno, maior é mais parecido; nas distâncias, menor é mais parecido (o pgvector expõe operadores de distância e você ordena de forma crescente).**
**Exemplo com 3 dimensões (feito no exercício):** **a = [1, 0, 0], b = [0.8, 0.6, 0] → cosseno 0,8; a ⟂ c = [0, 1, 0] → 0.**

### Lexical x semântico (o experimento)
| Abordagem | Como funciona | Quando acerta | Falha (lab) |
|---|---|---|---|
| **TF-IDF + cosseno** | **vetor esparso de palavras ponderadas por raridade** | **mesmas palavras na pergunta e no documento** | **"dois fatores" x "duas etapas": posição 5** |
| **BM25** | **pontuação por termo com saturação e normalização por tamanho** | **idem, melhor com documentos de tamanhos variados** | **mesma falha: posição 5** |
| **Embeddings densos** | **vetores aprendidos que capturam sinonímia e paráfrase** | **significado próximo com palavras diferentes** | **não executado no lab; falham com siglas raras, números e termos exatos** |
**Resultado do lab (8 perguntas):** **TF-IDF: recall@1 7/8, recall@3 7/8, MRR 0,900; BM25: idêntico. O erro foi o mesmo, de vocabulário.** **Em sistemas reais, a melhor prática é a *busca híbrida*: combinar BM25 (termos exatos, códigos, nomes) e embeddings (significado) e, se preciso, um reranqueador (aula 6).**

### Métricas de recuperação
- **recall@k:** **fração das perguntas em que o documento certo aparece entre os k primeiros.**
- **MRR:** **média de 1/posição do primeiro resultado correto (1 se é o primeiro; 0,2 se for o 5º).**
- **Com 8 perguntas, a estimativa é muito incerta: monte um conjunto de pelo menos dezenas de perguntas reais com o(s) trecho(s) correto(s) marcado(s).**

### Escolhas práticas
- **Dimensão:** **mais dimensões podem capturar mais, mas custam armazenamento e tempo (um vetor de 1.536 dimensões em float32 ocupa 6 KB; 1 milhão de vetores, ≈ 6 GB). Alguns modelos permitem reduzir a dimensão com pequena perda: confira a documentação.**
- **Idioma:** **verifique se o modelo trata bem português; teste com as suas perguntas.**
- **Normalização:** **normalize os vetores se o índice assume produto escalar.**
- **Custo:** **embeddings cobram por token de entrada; indexar 1 milhão de trechos custa uma vez, cada consulta custa pouco.**
- **Versionamento:** **guarde o identificador do modelo junto de cada vetor, para saber o que reindexar.**

### Limites
**Embeddings não "entendem" lógica nem negação ("com cartão" e "sem cartão" ficam próximos), números exatos, datas ou códigos. Não são criptografia: vetores podem revelar o conteúdo original; trate-os como dados sensíveis na mesma classe do texto.**

### Outros usos
**Classificação por vizinhos, deduplicação, agrupamento, recomendação, detecção de anomalias e roteamento (qual especialista responde).**

### Executado e não executado
**Executado:** **rag.mjs (TF-IDF, BM25, MRR e recall@k em 8 documentos); cosseno e normalização nos exercícios.** **Não executado:** **modelos de embeddings reais, avaliação em português, busca híbrida real.**`,
  concepts: [
    { term: 'Embedding', def: 'Vetor que representa o significado de um texto.' },
    { term: 'Similaridade de cosseno', def: 'Cosseno do ângulo entre dois vetores; mede direção.' },
    { term: 'Normalização', def: 'Ajuste do vetor para norma 1.' },
    { term: 'TF-IDF', def: 'Ponderação de termos por frequência no documento e raridade no corpus.' },
    { term: 'BM25', def: 'Função de ranqueamento lexical com saturação de frequência e normalização de tamanho.' },
    { term: 'Busca híbrida', def: 'Combinação de busca lexical e semântica.' },
    { term: 'recall@k', def: 'Fração das consultas com o item correto entre os k primeiros.' },
    { term: 'MRR', def: 'Média do inverso da posição do primeiro resultado correto.' },
    { term: 'Dimensão do embedding', def: 'Quantidade de números do vetor.' }
  ],
  examples: R`**Analogia:** **uma biblioteca em que os livros são colocados em um mapa de acordo com o assunto, não com o título: livros sobre "verificação em duas etapas" ficam ao lado dos de "autenticação em dois fatores". A busca lexical procura pela palavra exata no índice remissivo.**

**Exemplo concreto (lab):** **pergunta "como ativar autenticação em dois fatores" → TF-IDF/BM25 deram posição 5 ao documento "seguranca" (sem palavras em comum). Com embeddings, espera-se que a paráfrase fique perto; isso deve ser MEDIDO com o seu modelo e conjunto de perguntas.**`,
  code: [{ title: 'Cosseno e normalização', lang: 'javascript', code: R`const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const norma = (a) => Math.sqrt(dot(a, a));
const cosseno = (a, b) => dot(a, b) / (norma(a) * norma(b));
const normalizar = (a) => { const n = norma(a); return a.map((x) => x / n); };
cosseno([1, 0, 0], [0.8, 0.6, 0]); // 0.8`, notes: [{ l: 3, t: 'Compara a direção.' }, { l: 4, t: 'Com vetores normalizados, cosseno = produto escalar.' }] }],
  bestPractices: ['Use o mesmo modelo para documentos e consultas.', 'Guarde o modelo usado junto do vetor.', 'Combine lexical e semântico quando precisar de termos exatos.', 'Avalie com recall@k e MRR em perguntas reais.', 'Trate vetores como dados sensíveis.', 'Teste o modelo em português com o seu domínio.'],
  mistakes: ['Misturar vetores de modelos diferentes.', 'Esquecer de reindexar ao trocar de modelo.', 'Confiar só em semântico para códigos e nomes.', 'Avaliar em 8 perguntas e generalizar.', 'Confundir distância com similaridade ao ordenar.', 'Achar que vetores são anônimos.'],
  market: R`**Busca semântica e híbrida são pedidos frequentes em produtos (suporte, documentação, e-commerce); saber avaliá-las com métricas é o que diferencia uma demonstração de um recurso confiável.**`,
  summary: R`Embeddings são vetores que aproximam significado; compare por cosseno (ou produto escalar com vetores normalizados). No laboratório, TF-IDF e BM25 acertaram 7/8 (MRR 0,900) e falharam por vocabulário ("dois fatores" x "duas etapas"), o caso em que embeddings ajudam, mas falham em termos exatos: use busca híbrida e meça com recall@k e MRR. Use o mesmo modelo, versione-o e trate os vetores como dados sensíveis.`,
  refs: [REF.openaiEmb, REF.anthropicEmb, REF.bm25, REF.rag],
  cards: [
    { q: 'Qual a relação entre cosseno e produto escalar?', a: 'Com vetores normalizados (norma 1) são iguais.' },
    { q: 'Por que usar busca híbrida?', a: 'Lexical acerta termos exatos, semântico acerta paráfrases; juntos cobrem mais casos.' },
    { q: 'O que acontece ao trocar o modelo de embeddings?', a: 'É preciso reindexar todos os documentos: os espaços vetoriais não são compatíveis.' },
    { q: 'O que o MRR mede?', a: 'A média do inverso da posição do primeiro resultado correto.' }
  ]
}),
L({
  id: 'ap-05', moduleId: 'm2', order: 5, minutes: 80, tags: ['banco vetorial', 'pgvector', 'HNSW', 'IVF', 'ANN', 'filtros', 'índice', 'recall'],
  title: 'Bancos vetoriais: busca exata x aproximada, índices (HNSW/IVF), filtros e escolha',
  objectives: ['Explicar busca exata (força bruta) e aproximada (ANN) e o compromisso entre recall e velocidade', 'Descrever os índices HNSW e IVF e seus parâmetros', 'Combinar busca vetorial com filtros de metadados e permissões', 'Escolher entre pgvector, Redis, bancos dedicados e busca em memória'],
  intro: R`**Um banco vetorial guarda vetores e responde "quais são os k mais próximos desta consulta?".** **A força bruta compara a consulta com todos os vetores; no laboratório, com vetores de 128 dimensões em JavaScript: 1.000 vetores → 4,8 ms; 10.000 → 3,7 ms (ruído de aquecimento do JIT); 100.000 → 47,0 ms. O custo cresce linearmente com N. Para milhões de vetores usam-se índices aproximados que trocam um pouco de recall por muita velocidade.**`,
  theory: R`### Busca exata (*k*-NN por força bruta)
**Calcula a similaridade com TODOS os vetores e fica com os k melhores. É simples, exata e boa para até dezenas ou centenas de milhares de vetores, dependendo do hardware e da dimensão.** **No laboratório: 100.000 vetores × 128 dimensões ≈ 47 ms em JavaScript, em um único núcleo e uma única consulta (medida de uma máquina; vetores aleatórios; sem otimizações). Com 1.536 dimensões, o custo sobe cerca de 12 vezes, e com 1 milhão de vetores mais 10 vezes: por isso se usam índices.**

### Busca aproximada (ANN)
**Índices aproximados evitam comparar com todos os vetores, devolvendo vizinhos *quase* exatos. A qualidade se mede por *recall@k* contra a busca exata (por exemplo, 95% dos verdadeiros 10 vizinhos).**
| Índice | Ideia | Parâmetros típicos | Trade-off |
|---|---|---|---|
| **HNSW** | **grafo em camadas; navega dos "atalhos" até o vizinho** | **m (conexões), ef_construction, ef_search** | **ótimo recall e latência; usa muita memória; construção lenta** |
| **IVF (Flat/PQ)** | **agrupa em listas por centróides; busca só em algumas listas** | **número de listas, listas visitadas (probes)** | **menos memória; recall depende dos probes; precisa de treino** |
| **Quantização (PQ, binária)** | **comprime os vetores** | **bits por componente** | **menor memória e mais rápido, com perda de precisão** |
**Aumentar o parâmetro de busca (ef_search, probes) sobe o recall e a latência. Ajuste com um conjunto de consultas reais e compare com a busca exata.** O artigo do HNSW (Malkov e Yashunin) descreve o método.

### Filtros de metadados e permissões
**Quase toda consulta real tem filtro: tenant, idioma, tipo de documento, data, permissão do usuário. Dois problemas:**
1. **Pré-filtro x pós-filtro:** **filtrar depois da busca vetorial pode devolver menos de k resultados (os mais próximos foram descartados); filtros muito seletivos podem exigir estratégias específicas do banco. Teste com os seus filtros.**
2. **Segurança:** **aplique a permissão DENTRO da consulta (por tenant e por ACL), nunca confie no modelo para esconder trechos que o usuário não deveria ver (esse é o vazamento clássico de RAG).**

### Onde guardar
| Opção | Quando serve | Cuidados |
|---|---|---|
| **Em memória (arrays/biblioteca)** | **protótipos, até ≈ 10^5 vetores, dados estáticos** | **sem persistência e sem filtros robustos** |
| **PostgreSQL + pgvector** | **você já usa Postgres; precisa de filtros SQL, transações e joins** | **tipos vector, operadores de distância, índices HNSW e IVFFlat; ajuste de memória** |
| **Redis (busca vetorial)** | **baixa latência junto de um cache** | **memória cara; veja a versão e os módulos disponíveis** |
| **Bancos vetoriais dedicados (serviços ou autohospedados)** | **escala muito grande, recursos específicos** | **mais um sistema para operar; custo; migração** |
| **Mecanismos de busca (Elasticsearch/OpenSearch)** | **já há busca textual e se quer híbrido** | **complexidade operacional** |
**Regra de decisão:** **comece pela opção que você já opera (muitas vezes Postgres com pgvector) e só migre se a medição (recall, latência, custo) pedir. O lab não executou nenhum desses bancos.**

### pgvector em uma olhada (não executado no lab; consulte a documentação)
**A extensão adiciona o tipo §vector(n)§, operadores de distância (§<->§ euclidiana, §<#>§ produto escalar negativo, §<=>§ cosseno) e índices §hnsw§ e §ivfflat§. Uma consulta típica: §SELECT id FROM trechos WHERE tenant_id = $1 ORDER BY embedding <=> $2 LIMIT 5§. Confira a sintaxe e os parâmetros na documentação da versão.**

### Operação
- **Reindexação:** **trocar o modelo de embeddings recria todos os vetores; planeje (coluna de versão do modelo, índice novo e corte).**
- **Atualização:** **documentos mudam; reindexe só os trechos alterados e remova os apagados (direito de eliminação, LGPD).**
- **Observabilidade:** **latência p95, recall em amostra, tamanho do índice, memória.**
- **Custo:** **memória domina em HNSW; calcule N × dimensão × 4 bytes + sobrecarga do índice.**

### Executado e não executado
**Executado:** **busca exata por força bruta em 1.000, 10.000 e 100.000 vetores (rag.mjs); cálculo de memória nos exercícios.** **Não executado:** **HNSW/IVF, pgvector, Redis, bancos dedicados, recall de índices aproximados.**`,
  concepts: [
    { term: 'k-NN', def: 'Busca dos k vizinhos mais próximos.' },
    { term: 'ANN', def: 'Busca aproximada de vizinhos próximos, com trade-off entre recall e velocidade.' },
    { term: 'HNSW', def: 'Índice em grafo hierárquico para busca aproximada.' },
    { term: 'IVF', def: 'Índice que particiona os vetores em listas por centróide.' },
    { term: 'Quantização', def: 'Compressão dos vetores com perda de precisão.' },
    { term: 'Pré-filtro', def: 'Filtro de metadados aplicado antes ou durante a busca vetorial.' },
    { term: 'pgvector', def: 'Extensão do PostgreSQL para vetores e busca por similaridade.' },
    { term: 'ef_search', def: 'Parâmetro do HNSW que controla a amplitude da busca.' },
    { term: 'ACL', def: 'Lista de controle de acesso aplicada aos documentos.' }
  ],
  examples: R`**Analogia:** **achar a pessoa mais parecida com uma foto entre 1 milhão: comparar uma a uma é exato e lento; usar um cadastro por regiões e seguir os "vizinhos" é rápido e quase sempre acerta.**

**Exemplo concreto:** **o suporte de uma empresa multi-cliente: cada consulta filtra por §tenant_id§ e pela permissão do usuário dentro do SQL, com índice HNSW em pgvector. O teste de recall compara os 10 resultados do índice com a busca exata em 200 consultas reais.**`,
  code: [{ title: 'Busca exata por força bruta (trecho do laboratório)', lang: 'javascript', code: R`let melhor = -2, idx = -1;
for (let i = 0; i < n; i++) {
  let s = 0; const v = base[i];
  for (let j = 0; j < d; j++) s += v[j] * q[j];
  if (s > melhor) { melhor = s; idx = i; }
}`, notes: [{ l: 2, t: 'O custo é N × d.' }, { l: 5, t: 'Mantém o melhor; para k itens use um heap.' }] }],
  bestPractices: ['Comece com busca exata e meça antes de adotar índices.', 'Meça o recall do índice contra a busca exata.', 'Aplique permissões dentro da consulta.', 'Guarde a versão do modelo de embeddings.', 'Planeje a reindexação e a exclusão.', 'Prefira a tecnologia que você já opera.'],
  mistakes: ['Índice aproximado sem medir recall.', 'Pós-filtro que devolve menos de k.', 'Deixar o modelo "esconder" dados sem permissão.', 'Ignorar a memória do HNSW.', 'Misturar modelos no mesmo índice.', 'Esquecer de apagar vetores de documentos removidos.'],
  market: R`**Decidir entre pgvector, serviços dedicados e busca híbrida, com custo e recall medidos, é pergunta comum em entrevistas de system design de produtos com IA.**`,
  summary: R`A busca exata cresce linearmente: no laboratório, 100.000 vetores de 128 dimensões levaram ≈ 47 ms. Para milhões, usam-se índices aproximados (HNSW: grafo, muita memória, ótimo recall; IVF: listas e probes), medindo o recall contra a busca exata. Filtros e permissões entram na consulta; escolha o armazenamento que você já opera (muitas vezes pgvector) e planeje reindexação e exclusão.`,
  refs: [REF.pgvector, REF.hnsw, REF.redisVec, REF.owaspLlm],
  cards: [
    { q: 'O que o ANN troca por velocidade?', a: 'Um pouco de recall: o resultado é quase, não exatamente, os vizinhos verdadeiros.' },
    { q: 'Onde aplicar a permissão do usuário?', a: 'Dentro da consulta de busca; nunca delegar ao modelo.' },
    { q: 'Quando basta a busca exata?', a: 'Quando N e a dimensão são pequenos o bastante para a latência exigida (medir).' },
    { q: 'O que cresce com o HNSW?', a: 'O uso de memória e o tempo de construção do índice.' }
  ]
}),
L({
  id: 'ap-06', moduleId: 'm2', order: 6, minutes: 95, tags: ['RAG', 'chunking', 'recuperação', 'reranking', 'citações', 'contexto', 'avaliação', 'alucinação'],
  title: 'RAG: indexar, recuperar, montar o contexto e gerar respostas com fontes e avaliação',
  objectives: ['Descrever o pipeline de RAG (ingestão, chunking, indexação, recuperação, geração) e o que cada etapa pode falhar', 'Escolher tamanho e sobreposição de chunks e medir seus efeitos', 'Montar o prompt com trechos, citações e a opção "não sei"', 'Avaliar recuperação e geração separadamente e proteger permissões'],
  intro: R`**RAG (geração aumentada por recuperação) responde com base em documentos SEUS: busca trechos relevantes e os coloca no contexto do modelo.** **É a técnica que mais reduz alucinação em perguntas sobre dados privados ou recentes, mas só funciona se a recuperação acertar: se o trecho certo não chega ao contexto, o modelo não tem como responder bem.** **No laboratório, a recuperação lexical acertou 7/8; o texto de 174 palavras gerou 9 trechos de 20 palavras sem sobreposição, 12 com sobreposição de 5 (229 palavras: ≈ 31% de repetição) e 6 trechos de 40 palavras com sobreposição de 10.**`,
  theory: R`### O pipeline
1. **Ingestão:** **ler fontes (PDF, HTML, wiki, banco), extrair texto limpo e metadados (título, URL, data, permissões).**
2. **Chunking:** **dividir em trechos que caibam no modelo de embeddings e façam sentido sozinhos.**
3. **Indexação:** **calcular embeddings (e/ou índice lexical) e gravar com os metadados.**
4. **Recuperação:** **transformar a pergunta (às vezes reescrita), buscar os top-k trechos (híbrido), filtrar por permissão, reranquear.**
5. **Montagem do contexto:** **inserir os trechos, com identificadores, no prompt.**
6. **Geração:** **responder só com base nos trechos, citar as fontes, dizer "não sei" se faltar.**
7. **Avaliação e monitoramento.**

### Chunking (medido no laboratório)
**Texto de 174 palavras:**
| Tamanho (palavras) | Sobreposição | Trechos | Palavras somadas |
|---|---|---|---|
| **20** | **0** | **9** | **174 (sem repetição)** |
| **20** | **5** | **12** | **229 (+31%)** |
| **40** | **10** | **6** | **224 (+29%)** |
**Trade-offs:** **trechos pequenos dão precisão mas perdem contexto; grandes diluem o sinal e gastam tokens. A sobreposição reduz o risco de cortar uma resposta ao meio, ao custo de mais vetores e tokens.** **Prefira cortar por estrutura (títulos, parágrafos, itens, funções de código) a cortar por número fixo. Inclua o título e o caminho da seção em cada trecho (contexto), pois um trecho isolado como "O prazo é de dez dias." é ambíguo. Valores iniciais comuns (de algumas centenas de tokens com sobreposição pequena) são ponto de partida: meça o recall@k com o seu corpus.**

### Recuperação
- **Híbrida (aula 4):** **lexical + semântica, fundidas (por exemplo, *reciprocal rank fusion*).**
- **Reranqueamento:** **um modelo mais preciso reordena os top-50 e fica com os 5; sobe a precisão ao custo de latência.**
- **Reescrita da pergunta:** **transformar uma pergunta de conversa ("e o prazo?") em uma consulta autônoma usando o histórico.**
- **Filtros e permissões:** **aplicados na consulta (aula 5).**
- **Quantidade (k):** **mais trechos aumentam o recall e o ruído e o custo: ajuste medindo a qualidade da resposta.**

### O prompt de RAG
**Estrutura recomendada (C11.2):**
- **Instrução:** **"Responda usando APENAS os trechos entre <trechos>. Cite o identificador do trecho. Se a resposta não estiver nos trechos, diga que não encontrou."**
- **Trechos delimitados e numerados, com título e origem.**
- **Pergunta no final.**
**Os trechos são dados não confiáveis: um documento pode conter uma injeção de prompt (C11.2/3). Delimite, não dê ferramentas poderosas ao mesmo modelo e valide a saída.**
**Citações:** **peça o id do trecho e VERIFIQUE em código que o id existe e, se possível, que o texto citado aparece no trecho. Isso dá rastreabilidade ao usuário.**

### Avaliando RAG: duas partes
| Parte | Pergunta | Métricas |
|---|---|---|
| **Recuperação** | **o trecho certo está entre os k primeiros?** | **recall@k, MRR (lab: 7/8 e 0,900 no lexical)** |
| **Geração** | **a resposta é correta, completa e fundamentada nos trechos?** | **correção contra o gabarito, fidelidade (nada fora dos trechos), citação válida, taxa de recusa correta** |
**Conjunto de perguntas:** **inclua perguntas respondíveis, perguntas SEM resposta no corpus (o certo é recusar), perguntas ambíguas e ataques. Diagnostique pelo tipo de erro: (a) o trecho não foi recuperado → melhore chunking/recuperação; (b) foi recuperado e o modelo ignorou/inventou → melhore o prompt, o modelo ou o tamanho do contexto.**

### Quando RAG não basta
**Perguntas que exigem agregar muitos documentos ("quantos tickets por mês?"), contas ou dados estruturados: use SQL e ferramentas (aula 3). Conhecimento sempre disponível e curto: coloque tudo no contexto (e use cache de prompt). Estilo ou formato fixo: ajuste de prompt ou ajuste fino, não RAG.**

### Segurança e privacidade
- **Permissão por usuário/tenant dentro da busca.**
- **Mascarar dados pessoais na ingestão quando não forem necessários.**
- **Registrar quais trechos foram usados em cada resposta (auditoria).**
- **Atualização e exclusão de documentos refletidas no índice.**
- **Teste de vazamento: usuário A não pode obter trechos do usuário B, mesmo com perguntas maliciosas.**

### Executado e não executado
**Executado:** **chunking e recuperação lexical (rag.mjs); montagem de prompt, validação de citações e RRF nos exercícios.** **Não executado:** **embeddings reais, reranqueador, geração por LLM, avaliação de fidelidade.**`,
  concepts: [
    { term: 'RAG', def: 'Geração aumentada por recuperação: busca trechos e os usa como contexto da resposta.' },
    { term: 'Chunking', def: 'Divisão dos documentos em trechos indexáveis.' },
    { term: 'Sobreposição', def: 'Palavras repetidas entre trechos vizinhos para não cortar respostas.' },
    { term: 'Reranqueamento', def: 'Reordenação dos candidatos por um modelo mais preciso.' },
    { term: 'Reciprocal rank fusion', def: 'Fusão de rankings somando 1/(k + posição) de cada lista.' },
    { term: 'Fidelidade', def: 'Grau em que a resposta se baseia só nos trechos fornecidos.' },
    { term: 'Citação verificável', def: 'Referência ao id do trecho conferida em código.' },
    { term: 'Reescrita de consulta', def: 'Transformação da pergunta em uma consulta autônoma.' },
    { term: 'Recusa correta', def: 'Dizer "não encontrei" quando o corpus não contém a resposta.' }
  ],
  examples: R`**Analogia:** **uma prova com consulta: o aluno (modelo) responde melhor se o assistente (recuperação) trouxer as páginas certas do livro. Se trouxer as páginas erradas, mesmo o melhor aluno erra ou inventa.**

**Exemplo concreto:** **pergunta "quanto tempo demora o reembolso no cartão?" → recuperação traz o trecho "pagamentos" (posição 1 no lab) → o prompt manda responder só com ele e citar [pagamentos] → o código confere que o id citado existe e entrega a resposta com a fonte.**`,
  code: [{ title: 'Montar o prompt de RAG e verificar citações (conceito)', lang: 'javascript', code: R`const montar = (pergunta, trechos) =>
  'Responda usando APENAS os trechos abaixo e cite o id entre colchetes. Se não houver resposta, diga "não encontrei".\n\n' +
  trechos.map((t) => '[' + t.id + '] ' + t.texto).join('\n') +
  '\n\nPergunta: ' + pergunta;
const citacoesValidas = (resposta, trechos) =>
  [...resposta.matchAll(/\[([\w-]+)\]/g)].every((m) => trechos.some((t) => t.id === m[1]));`, notes: [{ l: 3, t: 'Trechos numerados e delimitados.' }, { l: 6, t: 'Cada id citado precisa existir.' }] }],
  bestPractices: ['Avalie recuperação e geração separadamente.', 'Chunking por estrutura, com título em cada trecho.', 'Use recuperação híbrida e reranqueamento quando medir ganho.', 'Permita recusa e inclua perguntas sem resposta no teste.', 'Verifique citações em código.', 'Aplique permissões na consulta e audite os trechos usados.'],
  mistakes: ['Culpar o modelo quando a recuperação falhou.', 'Trechos sem contexto.', 'k grande demais.', 'Sem teste de perguntas sem resposta.', 'Vazar trechos entre usuários.', 'Indexar uma vez e nunca atualizar.'],
  market: R`**RAG é o padrão para assistentes sobre dados da empresa; quem sabe medir a recuperação, proteger permissões e verificar citações constrói o que de fato vai para produção.**`,
  summary: R`RAG é um pipeline: ingestão, chunking (por estrutura, com título e sobreposição: no lab 9, 12 e 6 trechos conforme tamanho/sobreposição), indexação, recuperação híbrida com reranqueamento, prompt com trechos numerados e citações, e geração com "não encontrei". Avalie recuperação (recall@k, MRR) e geração (correção, fidelidade, recusa) separadamente, proteja permissões na consulta e trate documentos como não confiáveis.`,
  refs: [REF.rag, REF.anthropicCtx, REF.pgvector, REF.owaspLlm],
  cards: [
    { q: 'Por que avaliar a recuperação separadamente?', a: 'Se o trecho certo não chega ao contexto, nenhuma geração boa resolve; separar localiza onde está o erro.' },
    { q: 'Para que serve a sobreposição de chunks?', a: 'Evitar que uma resposta fique cortada entre dois trechos, ao custo de mais vetores e tokens.' },
    { q: 'O que o prompt de RAG deve exigir?', a: 'Responder só com os trechos, citar ids e dizer que não encontrou quando faltar.' },
    { q: 'Como evitar vazamento entre usuários?', a: 'Aplicar a permissão dentro da busca e testar com perguntas maliciosas.' }
  ]
})
];
