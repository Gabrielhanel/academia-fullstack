// C11.5 — Entrevistas e System Design. Aulas iv-01 a iv-04. Dados: laboratório seed/c11/labs/entrevistas (algoritmos.mjs com timings, capacidade.mjs com aritmética), sem entrevistas reais nem dados de mercado.
const R = String.raw;
export const REF = {
  mapMdn: { title: 'MDN — Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map', kind: 'doc' },
  setMdn: { title: 'MDN — Set', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set', kind: 'doc' },
  perfHooks: { title: 'Node.js — perf_hooks', url: 'https://nodejs.org/api/perf_hooks.html', kind: 'doc' },
  nodeTest: { title: 'Node.js — Test runner', url: 'https://nodejs.org/api/test.html', kind: 'doc' },
  sdPrimer: { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', kind: 'guia' },
  sreBook: { title: 'Google — Site Reliability Engineering (livro)', url: 'https://sre.google/sre-book/table-of-contents/', kind: 'livro' },
  buildersLib: { title: 'Amazon Builders\' Library', url: 'https://aws.amazon.com/builders-library/', kind: 'guia' },
  c4: { title: 'C4 model', url: 'https://c4model.com/', kind: 'guia' },
  adr: { title: 'Architectural Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guia' },
  devDocsStyle: { title: 'Google — Developer documentation style guide', url: 'https://developers.google.com/style', kind: 'guia' },
  usEmployment: { title: 'USCIS — Working in the United States (exemplo de fonte oficial)', url: 'https://www.uscis.gov/working-in-the-united-states', kind: 'oficial' },
  europass: { title: 'Europass — Create your CV (exemplo de formato internacional)', url: 'https://europass.europa.eu/en/create-europass-cv', kind: 'guia' },
  starMethod: { title: 'Atlassian — Team Playbook (retrospectivas e comunicação)', url: 'https://www.atlassian.com/team-playbook', kind: 'guia' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'iv-01', moduleId: 'm1', order: 1, minutes: 90, tags: ['resolução de problemas', 'algoritmos', 'complexidade', 'estruturas de dados', 'padrões', 'testes', 'comunicação'],
  title: 'Resolução de problemas: método, padrões de algoritmos, complexidade medida e testes',
  objectives: ['Aplicar um método fixo (entender, exemplos, força bruta, otimizar, codar, testar) a problemas novos', 'Reconhecer padrões (mapa/conjunto, dois ponteiros, janela deslizante, busca binária, BFS/DFS, programação dinâmica, heap)', 'Estimar e verificar complexidade de tempo e espaço, inclusive com medições', 'Testar a própria solução com casos de borda antes de declarar pronto'],
  intro: R`**Resolver problemas é uma habilidade treinável com método, não um dom.** **O laboratório mediu, no Node 26.13.1 desta máquina, o mesmo problema resolvido com complexidades diferentes: "existe um par com soma alvo?" com n = 20.000: O(n²) levou 261,3 ms e O(n) com §Set§ 8,94 ms; janela deslizante em n = 200.000 e k = 1.000: 274,6 ms (ingênua, O(n·k)) contra 2,99 ms (O(n)); busca em 5.000.000 elementos ordenados: linear 11,08 ms contra binária 0,1335 ms. Todas as variantes deram o mesmo resultado. Os tempos dependem de máquina e de versão; a lição é a ordem de grandeza e o método.**`,
  theory: R`### O método (o mesmo para qualquer problema)
1. **Entender:** **reescreva o problema com suas palavras; pergunte sobre entrada (tipos, tamanho, ordenada? duplicatas? negativos? vazia?), saída e restrições (tempo e memória esperados).**
2. **Exemplos:** **faça 2 a 3 exemplos à mão, incluindo um de borda; eles viram testes.**
3. **Força bruta primeiro:** **descreva a solução óbvia e sua complexidade. Uma solução correta e lenta é um ponto de partida (e, em entrevista, mostra que você entendeu).**
4. **Otimizar:** **procure o gargalo (qual trabalho se repete? o que dá para guardar? a ordem ajuda?) e aplique um padrão.**
5. **Implementar** **com nomes claros e funções pequenas, falando o que faz.**
6. **Testar** **com os exemplos e com bordas, simulando linha a linha. Ache seus próprios bugs antes de o entrevistador achar.**
7. **Analisar** **complexidade de tempo e espaço e alternativas.**

### Complexidade (notação O)
**Descreve como o custo cresce com o tamanho da entrada, ignorando constantes: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ).** **Regras práticas:** **um laço sobre n = O(n); laços aninhados sobre n = O(n²); dividir ao meio a cada passo = O(log n); ordenar = O(n log n); operações de §Map§/§Set§ em média O(1).** **Considere também o espaço extra (a solução O(n) com §Set§ usa O(n) de memória: troca espaço por tempo).**
**Medições do laboratório:**
| Problema | Solução lenta | Solução rápida | Medido (esta máquina) |
|---|---|---|---|
| **Par com soma alvo (n=2.000)** | **O(n²)** | **O(n) com Set** | **6,4 ms x 0,76 ms** |
| **Par com soma alvo (n=20.000)** | **O(n²)** | **O(n) com Set** | **261,3 ms x 8,94 ms** |
| **Maior soma de janela (n=200.000, k=1.000)** | **O(n·k)** | **O(n), janela deslizante** | **274,6 ms x 2,99 ms** |
| **Busca em vetor ordenado (n=5.000.000)** | **O(n) linear** | **O(log n) binária** | **11,08 ms x 0,1335 ms** |
**Ao multiplicar n por 10 (2.000 → 20.000), o O(n²) subiu ≈ 41 vezes (próximo de 100 esperado, com ruído de aquecimento e cache) e o O(n) ≈ 12 vezes. Microbenchmarks têm ruído: repita e interprete a tendência, não o valor exato.**

### Padrões que resolvem a maior parte dos problemas
| Padrão | Sinal no enunciado | Ideia |
|---|---|---|
| **Mapa/conjunto (hash)** | **"já vi isto?", contagem, par/complemento, duplicatas** | **guardar o que já viu em O(1)** |
| **Dois ponteiros** | **vetor ordenado, pares, palíndromo, partição** | **dois índices que se aproximam ou avançam juntos** |
| **Janela deslizante** | **subvetor/substring contígua com restrição** | **atualizar a soma/contagem ao mover a janela** |
| **Busca binária** | **ordenado, ou "menor valor que satisfaz uma condição monotônica"** | **descartar metade a cada passo** |
| **Pilha** | **parênteses, "próximo maior elemento", desfazer** | **último a entrar, primeiro a sair** |
| **Fila / BFS** | **menor caminho em grafo sem pesos, níveis de árvore** | **explorar por camadas** |
| **DFS / recursão** | **árvores, caminhos, combinações, ciclos** | **explorar em profundidade com marcação de visitados** |
| **Heap (fila de prioridade)** | **k maiores, mesclar listas ordenadas, agendamento** | **extrair o menor/maior em O(log n)** |
| **Programação dinâmica** | **subproblemas repetidos, "quantas maneiras", mínimo/máximo** | **definir o estado, a recorrência, memoizar** |
| **Ordenar primeiro** | **intervalos, agrupar, comparar vizinhos** | **muitas vezes simplifica tudo** |
| **Grafo (ordem topológica, união-busca)** | **dependências, componentes** | **modelar como nós e arestas** |

### Estruturas de dados: o que cada uma garante
**Vetor (acesso por índice O(1); inserir no meio O(n)); lista ligada; pilha/fila; tabela hash (média O(1); pior caso O(n)); árvore binária de busca balanceada (O(log n) e ordem); heap; trie (prefixos); grafo (lista de adjacência).** **Saiba o que a sua linguagem oferece e o custo de cada operação (por exemplo, §array.shift()§ pode ser O(n); §Map§ e §Set§ são hash).**

### Bordas que reprovam soluções
**Entrada vazia ou de um elemento; duplicatas; valores negativos ou zero; overflow (em JavaScript, números seguros até 2⁵³−1); strings com acentos e emojis; ciclos em grafos; entradas já ordenadas ou em ordem reversa; limites exatos (off-by-one).** **No laboratório de ae-01 (C11.4), a sugestão que passava o caso feliz falhava nas bordas: o mesmo vale aqui.**

### Testando a própria solução
**Transforme os exemplos em testes automatizados (§node:test§), compare a solução rápida com a força bruta em entradas aleatórias pequenas (teste diferencial: no lab, todas as variantes deram o mesmo resultado) e meça o tempo em tamanhos grandes.** **Em entrevista, "dry run" manual com um exemplo e uma borda cumpre o papel.**

### Como treinar
- **Poucos problemas, bem estudados:** **resolva, reescreva dias depois sem consultar, explique em voz alta.**
- **Por padrão, não por quantidade:** **cinco problemas de janela deslizante ensinam mais que cinco aleatórios.**
- **Limite o tempo antes de ver a solução (por exemplo 30 a 40 minutos), depois estude e refaça.**
- **Registre erros recorrentes e revise.**
- **Pratique com as ferramentas permitidas (editor simples, sem autocompletar com IA se a entrevista proibir).**

### Executado e não executado
**Executado:** **algoritmos.mjs (Node 26.13.1) com timings de quatro pares de soluções e comparação de resultados; exercícios de código com testes.** **Não executado:** **plataformas de prática, entrevistas reais, outras linguagens.**`,
  concepts: [
    { term: 'Complexidade de tempo', def: 'Como o tempo de execução cresce com o tamanho da entrada.' },
    { term: 'Notação O', def: 'Limite superior assintótico do crescimento do custo.' },
    { term: 'Janela deslizante', def: 'Técnica que mantém uma soma ou contagem ao mover uma janela contígua.' },
    { term: 'Dois ponteiros', def: 'Técnica com dois índices que percorrem a estrutura em conjunto.' },
    { term: 'Busca binária', def: 'Busca que descarta metade do espaço a cada passo.' },
    { term: 'Programação dinâmica', def: 'Resolução de subproblemas repetidos com memorização.' },
    { term: 'Teste diferencial', def: 'Comparar uma solução otimizada com uma simples em entradas aleatórias.' },
    { term: 'Caso de borda', def: 'Entrada nos limites ou atípica que costuma revelar bugs.' },
    { term: 'Troca espaço-tempo', def: 'Usar mais memória para reduzir o tempo.' }
  ],
  examples: R`**Analogia:** **procurar um nome em uma lista telefônica: folhear página por página é O(n); abrir ao meio e decidir o lado é O(log n). O método é o mesmo; o padrão muda o custo.**

**Exemplo concreto (lab):** **"existe par que soma alvo?" em 20.000 elementos: dois laços (261,3 ms) x um §Set§ com o complemento (8,94 ms). A mudança de pensamento: em vez de procurar o par, guardar o que já foi visto e perguntar "o complemento já apareceu?".**`,
  code: [{ title: 'Two-sum linear e janela deslizante (do laboratório)', lang: 'javascript', code: R`const parLinear = (a, alvo) => {
  const vistos = new Set();
  for (const x of a) { if (vistos.has(alvo - x)) return true; vistos.add(x); }
  return false;
};
const janela = (a, k) => {
  let s = 0; for (let i = 0; i < k; i++) s += a[i];
  let m = s;
  for (let i = k; i < a.length; i++) { s += a[i] - a[i - k]; m = Math.max(m, s); }
  return m;
};`, notes: [{ l: 3, t: 'Pergunta ao conjunto em O(1).' }, { l: 9, t: 'Entra o novo elemento e sai o antigo: sem recalcular a soma.' }] }],
  bestPractices: ['Siga o método: entender, exemplos, força bruta, otimizar, codar, testar.', 'Pergunte as restrições antes de decidir a técnica.', 'Declare a complexidade de tempo e espaço.', 'Teste com bordas e compare com a força bruta.', 'Treine por padrões e refaça sem consultar.', 'Explique em voz alta.'],
  mistakes: ['Codar sem entender o problema.', 'Pular a força bruta.', 'Ignorar bordas.', 'Não analisar o espaço.', 'Decorar soluções sem o padrão.', 'Concluir de um único microbenchmark.'],
  market: R`**Resolver e explicar problemas com método é o que muitos processos seletivos avaliam; as mesmas habilidades (complexidade, bordas, testes) aparecem no dia a dia de revisão de código e desempenho.**`,
  summary: R`Use um método fixo: entender, exemplos, força bruta, otimizar, implementar, testar, analisar. Padrões (hash, dois ponteiros, janela, busca binária, pilha, BFS/DFS, heap, DP) resolvem a maioria dos problemas. No laboratório, o mesmo resultado levou 261,3 ms (O(n²)) x 8,94 ms (O(n)) com n = 20.000, 274,6 x 2,99 ms na janela e 11,08 x 0,1335 ms na busca. Teste bordas e compare com a força bruta.`,
  refs: [REF.mapMdn, REF.setMdn, REF.perfHooks, REF.nodeTest],
  cards: [
    { q: 'Por que começar pela força bruta?', a: 'Garante uma solução correta, mostra o entendimento e revela o gargalo a otimizar.' },
    { q: 'Qual padrão resolve "existe par com soma alvo" em O(n)?', a: 'Guardar os valores vistos em um Set e perguntar se o complemento já apareceu.' },
    { q: 'Como validar uma otimização?', a: 'Teste diferencial contra a força bruta em entradas aleatórias pequenas e medição em tamanhos grandes.' },
    { q: 'Quais bordas testar?', a: 'Vazio, um elemento, duplicatas, negativos, limites exatos, entradas ordenadas e reversas.' }
  ]
}),
L({
  id: 'iv-02', moduleId: 'm1', order: 2, minutes: 85, tags: ['entrevista técnica', 'live coding', 'take-home', 'comportamental', 'STAR', 'comunicação', 'feedback', 'preparação'],
  title: 'Entrevistas técnicas: formatos, como se comunicar, perguntas comportamentais e como se preparar',
  objectives: ['Distinguir formatos (triagem, live coding, take-home, system design, comportamental, pairing) e o que cada um avalia', 'Estruturar respostas comportamentais com situação, tarefa, ação e resultado', 'Comunicar o raciocínio, pedir esclarecimentos e lidar com travas', 'Montar um plano de preparação e usar feedback e simulados'],
  intro: R`**A entrevista técnica avalia, ao mesmo tempo, conhecimento, raciocínio, comunicação e como você trabalha com outras pessoas.** **Não há dados de mercado aqui: processos variam muito por empresa, país e nível, e qualquer estatística genérica envelheceria rápido. O que é estável é o método: entender o formato, preparar por competência, praticar em voz alta e aprender com o feedback. A aula 1 deu o método de resolução; esta cuida de tudo em volta dele.**`,
  theory: R`### Formatos e o que avaliam
| Formato | O que costuma avaliar | Como se preparar |
|---|---|---|
| **Triagem (recrutador)** | **motivação, experiência, expectativa, idioma, disponibilidade** | **resumo de 1–2 minutos da sua trajetória e do que busca** |
| **Triagem técnica (teste online ou conversa)** | **base de programação e de problemas** | **método da aula 1; tempo curto** |
| **Live coding** | **raciocínio, código limpo, comunicação, testes** | **praticar em voz alta, no editor permitido** |
| **Take-home** | **qualidade de código, testes, README, decisões** | **entregar pequeno, correto e bem explicado** |
| **Pairing / código do projeto** | **colaboração, leitura de código, depuração** | **pensar em voz alta, aceitar dicas** |
| **System design** | **requisitos, trade-offs, escalabilidade (aula 3)** | **framework e prática** |
| **Comportamental** | **colaboração, conflito, liderança, aprendizado, ownership** | **histórias preparadas (STAR)** |
| **Conversa com gestor/time** | **alinhamento, expectativas, cultura** | **perguntas boas sobre o trabalho real** |
**Pergunte ao recrutador o formato, a duração, as linguagens permitidas e o que será avaliado: processos sérios respondem.**

### Durante o live coding
1. **Repita o problema e pergunte as restrições (não é fraqueza: é o que engenheiros fazem).**
2. **Diga o plano antes de codar ("primeiro força bruta em O(n²); depois um Set para O(n)") e peça concordância.**
3. **Codifique de forma legível, nomeie bem, narre decisões.**
4. **Teste com um exemplo e uma borda; corrija sem pânico.**
5. **Se travar:** **diga onde está, volte a um exemplo pequeno, simplifique (resolva um caso mais fácil), proponha a força bruta e peça uma dica se for razoável. Entrevistadores avaliam como você se recupera.**
6. **Fim:** **analise complexidade, cite melhorias e o que testaria com mais tempo.**

### Take-home
**Leia o escopo e o tempo sugerido; entregue pouco e bem: testes, README (como rodar, decisões e o que ficou de fora), commits claros, tratamento de erros e bordas. Não gaste dias a mais que o pedido: documente o que melhoraria. Não use código confidencial de empregadores anteriores; informe o uso de assistentes de IA se o processo pedir e siga as regras do processo (C11.4).**

### Perguntas comportamentais: método STAR
**Situação (contexto), Tarefa (sua responsabilidade), Ação (o que VOCÊ fez, no singular), Resultado (efeito mensurável e aprendizado).** **Prepare 6 a 8 histórias reais e reutilizáveis:** **um projeto de que se orgulha; um erro seu e o que mudou; um conflito técnico resolvido; um prazo apertado; liderar sem cargo; aprender algo rápido; feedback difícil recebido; priorização sob incerteza.** **Cada história com números verdadeiros e sem exageros; "nós" demais esconde a sua contribuição, "eu" demais esconde o time.**
**Exemplo de estrutura (fictício):** **S: a API de pagamentos tinha 2% de timeouts na Black Friday. T: eu respondia pelo serviço. A: medi o gargalo no banco, adicionei índice e cache e um teste de carga; negociei uma janela de deploy com o time. R: timeouts caíram para menos de 0,2% e documentei o runbook.** **(Números ilustrativos: use os seus.)**

### Perguntas que você deve fazer
**"Como é um dia típico? Como é feita a revisão de código? Como o time lida com incidentes? Como são definidas as prioridades? O que o sucesso significa nos primeiros 6 meses? Quais os maiores desafios técnicos atuais?"** **Mostram critério e ajudam a avaliar a empresa também: entrevista é mão dupla.**

### Preparação por competência (plano de 8 semanas, exemplo)
| Semanas | Foco | Entrega |
|---|---|---|
| **1–2** | **base: estruturas de dados, complexidade, linguagem escolhida** | **checklist e 10 problemas revisados** |
| **3–4** | **padrões (aula 1) com tempo limitado** | **2 problemas por padrão, refeitos sem consulta** |
| **5–6** | **system design (aula 3) e projetos da sua experiência** | **3 desenhos completos, explicados em voz alta** |
| **7** | **comportamental e perguntas à empresa** | **histórias STAR gravadas e revisadas** |
| **8** | **simulados completos** | **2 simulados com feedback** |
**Ajuste a seu prazo e nível. O que importa é consistência e feedback.**

### Simulados e feedback
**Faça simulados com colegas, mentores ou plataformas, com tempo real e voz alta; grave e reveja. Peça feedback específico (comunicação, bordas, ritmo). Depois de cada entrevista real, anote perguntas, o que foi bem e o que melhorar, mesmo sem aprovação: é dado para a próxima.**

### Ética e postura
**Seja honesto sobre experiência (verificável por referências), não receba perguntas do processo de terceiros nem as divulgue se houver acordo de confidencialidade, e trate com respeito qualquer entrevistador. Se o processo exigir algo desproporcional (tarefas longas sem remuneração), é legítimo negociar o escopo.**

### Executado e não executado
**Executado:** **os exercícios de código (validador de histórias STAR e planejador de estudos) como modelos de lógica.** **Não executado:** **entrevistas reais, simulados, dados de mercado (propositalmente ausentes).**`,
  concepts: [
    { term: 'Live coding', def: 'Resolver um problema escrevendo código em tempo real diante de um entrevistador.' },
    { term: 'Take-home', def: 'Exercício de programação feito fora da entrevista, com prazo.' },
    { term: 'STAR', def: 'Estrutura de resposta: Situação, Tarefa, Ação, Resultado.' },
    { term: 'Pairing', def: 'Programação em dupla.' },
    { term: 'Triagem', def: 'Primeira filtragem de candidatos.' },
    { term: 'Simulado de entrevista', def: 'Ensaio completo com tempo real e feedback.' },
    { term: 'Dry run', def: 'Simulação manual da execução do código com um exemplo.' },
    { term: 'Pensar em voz alta', def: 'Narrar o raciocínio durante a resolução.' }
  ],
  examples: R`**Analogia:** **um ensaio de teatro: você pode saber o texto, mas fala em voz alta, com tempo, diante de alguém e recebendo notas. Quem só estuda lendo chega à estreia sem ter ensaiado a apresentação.**

**Exemplo concreto:** **candidato trava no live coding: diz "estou tentando achar a otimização; vou fazer a versão O(n²) primeiro para ter algo correto", escreve a força bruta, testa e, ao explicar o gargalo (verificar o complemento), o entrevistador sugere um conjunto; o candidato conclui O(n). A recuperação conta tanto quanto a solução.**`,
  code: [{ title: 'Modelo de histórias STAR em dados (conceito)', lang: 'javascript', code: R`const historia = {
  titulo: 'Timeouts na Black Friday',
  situacao: 'API de pagamentos com 2% de timeouts no pico',
  tarefa: 'Eu respondia pelo serviço',
  acao: 'Medi o gargalo, criei índice e cache, fiz teste de carga',
  resultado: 'Timeouts abaixo de 0,2%; runbook publicado',
  competencias: ['ownership', 'desempenho']
};`, notes: [{ l: 5, t: 'A ação deve ser sua, no singular.' }, { l: 6, t: 'Resultado verificável.' }] }],
  bestPractices: ['Pergunte o formato antes da entrevista.', 'Narre o raciocínio e peça esclarecimentos.', 'Prepare 6 a 8 histórias STAR com números verdadeiros.', 'Faça simulados com tempo e voz alta.', 'Entregue pouco e bem em take-homes.', 'Faça perguntas boas sobre o trabalho real.', 'Registre o aprendizado de cada processo.'],
  mistakes: ['Codar em silêncio.', 'Não perguntar restrições.', 'Histórias sem resultado ou com exagero.', 'Estudar só lendo.', 'Take-home gigante sem README.', 'Ignorar a comunicação.', 'Não pedir feedback.'],
  market: R`**Quem prepara histórias, pratica em voz alta e aprende com o feedback tem processos mais previsíveis; essas mesmas competências valem na vida real, em revisões e decisões técnicas.**`,
  summary: R`Entrevistas têm formatos distintos (triagem, live coding, take-home, pairing, system design, comportamental); descubra o formato e prepare por competência. No live coding: esclareça, planeje, narre, teste e recupere-se de travas. Nas perguntas comportamentais use STAR com histórias reais e mensuráveis. Pratique em simulados com tempo e voz alta, peça feedback e registre o aprendizado.`,
  refs: [REF.nodeTest, REF.devDocsStyle, REF.starMethod],
  cards: [
    { q: 'O que significa STAR?', a: 'Situação, Tarefa, Ação e Resultado: estrutura para respostas comportamentais.' },
    { q: 'O que fazer quando trava no live coding?', a: 'Dizer onde está, simplificar com um exemplo menor, propor a força bruta e pedir uma dica razoável.' },
    { q: 'O que entregar em um take-home?', a: 'Código correto e pequeno, testes, README com decisões e o que ficou de fora.' },
    { q: 'Por que fazer perguntas ao entrevistador?', a: 'Mostram critério e ajudam você a avaliar a empresa.' }
  ]
}),
L({
  id: 'iv-03', moduleId: 'm2', order: 3, minutes: 100, tags: ['system design', 'requisitos', 'estimativa de capacidade', 'API', 'modelo de dados', 'cache', 'filas', 'trade-offs', 'gargalos'],
  title: 'System Design em entrevista e na prática: roteiro, estimativas e trade-offs (com um exemplo calculado)',
  objectives: ['Aplicar um roteiro de 6 etapas (requisitos, estimativas, API, dados, arquitetura, aprofundamento e gargalos)', 'Fazer estimativas de capacidade com premissas explícitas e conferir a ordem de grandeza', 'Escolher componentes (cache, filas, replicação, particionamento) justificando trade-offs', 'Comunicar o desenho com diagramas simples e registrar decisões'],
  intro: R`**Uma questão de system design não tem resposta única: avalia como você transforma um problema vago em requisitos, estima, escolhe componentes e defende trade-offs.** **A aula usa um exemplo calculado em código: um encurtador de URLs hipotético com 100 milhões de novas URLs por mês, leitura 100 vezes maior que a escrita, 500 bytes por registro, retenção de 5 anos e pico 3 vezes a média. O cálculo (capacidade.mjs, aritmética, não medição de sistema real) deu 38,6 escritas/s e 3.858 leituras/s em média (pico ≈ 11.574/s), 6 bilhões de registros e ≈ 3 TB em 5 anos, ≈ 74 Mbps de saída no pico e 6 caracteres base62 bastando para os 6 bilhões de ids. Todas as premissas são inventadas e declaradas: o valor está em mostrar o raciocínio.**`,
  theory: R`### O roteiro (45 minutos, ajustável)
1. **Requisitos (5–8 min):** **funcionais (o que o sistema faz) e não funcionais (latência, disponibilidade, consistência, durabilidade, escala, custo, segurança). Pergunte e escreva. Defina o que está FORA de escopo.**
2. **Estimativas (5 min):** **usuários, requisições por segundo (média e pico), armazenamento, banda. Premissas explícitas e contas simples.**
3. **API e modelo de dados (5–8 min):** **endpoints principais, entidades, chaves, índices, e o padrão de acesso (leitura x escrita).**
4. **Arquitetura de alto nível (10 min):** **cliente, balanceador, serviços, armazenamento, cache, filas; um diagrama simples (C4 nível 1–2) e o fluxo das requisições principais.**
5. **Aprofundamento (10–15 min):** **os pontos difíceis do problema (geração de ids, consistência, hot keys, fan-out, ordenação), onde o entrevistador conduzir.**
6. **Gargalos, falhas e evolução (5 min):** **pontos únicos de falha, escalabilidade, monitoramento, o que mudaria com 10x mais carga.**
**Conecte com os cursos C8.8 (fundamentos) e C8.9 (casos): números de latência, CAP, replicação, particionamento, cache e filas já foram estudados lá.**

### Estimativas de capacidade: o exemplo do encurtador
**Premissas (declaradas):** **100 milhões de novas URLs por mês; leitura:escrita = 100:1; 500 bytes por registro; retenção de 5 anos; pico = 3 × média; 800 bytes por resposta HTTP.**
| Grandeza | Conta | Resultado (capacidade.mjs) |
|---|---|---|
| **Escritas por segundo (média)** | **100e6 / (30 × 24 × 3600)** | **≈ 38,6/s** |
| **Leituras por segundo (média)** | **38,6 × 100** | **≈ 3.858/s** |
| **Leituras por segundo (pico)** | **× 3** | **≈ 11.574/s** |
| **Registros em 5 anos** | **100e6 × 12 × 5** | **6,0 × 10⁹** |
| **Armazenamento (dados)** | **6e9 × 500 B** | **≈ 3 TB (sem réplicas e índices)** |
| **Banda de saída no pico** | **11.574 × 800 B × 8** | **≈ 74 Mbps** |
| **Tamanho do id (base62)** | **62⁶ ≈ 5,7 × 10¹⁰ > 6 × 10⁹** | **6 caracteres bastam (7 dão folga: 62⁷ ≈ 3,5 × 10¹²)** |
**O que isso diz:** **3,9 mil leituras por segundo cabem em poucas máquinas com cache; 3 TB cabem em um único banco moderno com réplicas, mas o crescimento sugere particionar por chave no futuro; escrever 39 vezes por segundo é fácil. O gargalo é a leitura e a latência: cache na frente. Estimativas servem para decidir o que precisa de complexidade (aqui, pouca) e o que não.**
**Dicas:** **arredonde (1 dia ≈ 10⁵ segundos), converta para a mesma unidade, mostre as contas, confira a ordem de grandeza e diga o que muda se a premissa mudar.**

### Componentes e quando usá-los
| Componente | Resolve | Custo/risco |
|---|---|---|
| **Balanceador de carga** | **distribuir tráfego, tolerar falha de instâncias** | **ponto de falha (replicar), sessões** |
| **Cache (Redis/CDN)** | **leituras repetidas e latência** | **invalidação, consistência, avalanche** |
| **Réplicas de leitura** | **escalar leitura** | **atraso de replicação (consistência eventual)** |
| **Particionamento (sharding)** | **escalar escrita e armazenamento** | **hot keys, consultas entre partições, rebalanceamento** |
| **Fila/stream (Kafka, RabbitMQ)** | **desacoplar, absorver picos, processamento assíncrono** | **ordenação, duplicidade, idempotência** |
| **Banco relacional x NoSQL** | **conforme acesso, consistência e esquema** | **ver C3 e C8** |
| **Armazenamento de objetos + CDN** | **arquivos grandes e estáticos** | **latência da primeira leitura, custo de saída** |
| **Índices de busca** | **consultas textuais** | **atraso de indexação** |
**Regra:** **só acrescente um componente se uma exigência ou número o justificar. "Microsserviços, Kafka e Kubernetes" sem motivo é sinal de falta de critério.**

### Trade-offs que se discute em quase todo desenho
- **Consistência x disponibilidade/latência (CAP e PACELC, C8).**
- **Leitura rápida x escrita rápida (índices, desnormalização).**
- **Simples x escalável (comece simples, evolua com métricas).**
- **Custo x desempenho x complexidade operacional.**
- **Síncrono x assíncrono (fila): latência de resposta x garantia de processamento.**
**Diga sempre: "escolho X porque a exigência é Y; o custo é Z; revisaria se W."**

### Falhas e resiliência
**O que acontece se um nó cair? Se o cache sumir (carga no banco)? Se uma região cair? Se uma fila acumular? Fale de replicação, timeouts, *retries* com recuo e jitter, idempotência, circuit breaker, filas de mensagens mortas (C8.4/8.5), degradação graciosa e backups com teste de restauração.**

### Observabilidade e segurança
**Métricas (taxa, erros, latência p95/p99, saturação), logs estruturados, rastreamento distribuído, alertas por SLO. Autenticação, autorização, limitação de taxa, validação de entrada, criptografia em trânsito e em repouso, privacidade (C7).**

### Exemplo resolvido em resumo (encurtador de URLs)
**Requisitos:** **criar link curto, redirecionar rápido, links não adivinháveis em série, análise de cliques opcional (fora do escopo do núcleo).** **API:** **POST /links {urlLonga} → {curto}; GET /{id} → 301/302.** **Dados:** **tabela links (id, urlLonga, criadoEm, expiraEm); chave primária id.** **Geração de id:** **contador distribuído em faixas por servidor e codificação base62 (sequencial é adivinhável: opcionalmente permutar bits ou usar ids aleatórios com verificação de colisão).** **Leitura:** **cache com Redis (hit esperado alto: poucos links concentram a maioria dos acessos), CDN para links populares, réplicas de leitura.** **Escrita:** **banco com réplica; particionar por hash do id quando passar de alguns TB.** **Cliques:** **eventos em fila para processamento assíncrono (não bloqueia o redirecionamento).** **Gargalos:** **cache frio, hot keys, abuso (limite de taxa, bloqueio de URLs maliciosas).**
**Este é um desenho possível, não "o" desenho: o que se avalia é o raciocínio.**

### Comunicação
**Desenhe simples (caixas e setas, fluxos numerados); nomeie as decisões; peça confirmação antes de aprofundar; aceite correções do entrevistador como informação (mudou requisito? ajuste o desenho). Registre decisões como ADR curto quando for na prática (C5/8).**

### Executado e não executado
**Executado:** **capacidade.mjs (aritmética do exemplo) e exercícios de cálculo e escolha de componentes.** **Não executado:** **qualquer sistema distribuído real, testes de carga, bancos, CDN.**`,
  concepts: [
    { term: 'Requisito não funcional', def: 'Qualidade exigida do sistema (latência, disponibilidade, consistência, escala).' },
    { term: 'Estimativa de capacidade', def: 'Cálculo aproximado de carga, armazenamento e banda a partir de premissas.' },
    { term: 'Hot key', def: 'Chave muito mais acessada que as demais, sobrecarregando uma partição.' },
    { term: 'Sharding', def: 'Divisão dos dados em partições por chave.' },
    { term: 'Réplica de leitura', def: 'Cópia do banco usada para atender leituras.' },
    { term: 'Consistência eventual', def: 'Réplicas convergem com atraso.' },
    { term: 'Base62', def: 'Codificação com 62 símbolos (0–9, a–z, A–Z) usada em ids curtos.' },
    { term: 'SLO', def: 'Objetivo de nível de serviço medido por indicadores.' },
    { term: 'Degradação graciosa', def: 'Manter o essencial funcionando quando partes falham.' }
  ],
  examples: R`**Analogia:** **projetar um prédio: antes de desenhar as plantas, pergunte quantas pessoas vão usar, para quê, quanto pode custar e quais as normas. Depois o esboço geral, e só então o detalhe das partes críticas (fundação, elevadores).**

**Exemplo concreto:** **no encurtador, a conta mostrou 39 escritas e 3,9 mil leituras por segundo: o desenho não precisa de sharding no início, mas precisa de cache e de uma estratégia de ids; o armazenamento de 3 TB recomenda planejar o particionamento. As contas guiaram o desenho.**`,
  code: [{ title: 'Estimativa de capacidade (trecho do laboratório)', lang: 'javascript', code: R`const seg = 30 * 24 * 3600;
const escritasQps = 100e6 / seg;           // ≈ 38,6
const leiturasQps = escritasQps * 100;     // ≈ 3.858
const pico = leiturasQps * 3;              // ≈ 11.574
const registros = 100e6 * 12 * 5;          // 6e9
const tb = registros * 500 / 1e12;         // ≈ 3 TB
const caracteres = Math.ceil(Math.log(registros) / Math.log(62)); // 6`, notes: [{ l: 2, t: 'Premissas explícitas: 100 milhões por mês.' }, { l: 7, t: 'Tamanho do id em base62.' }] }],
  bestPractices: ['Siga o roteiro: requisitos, estimativas, API/dados, arquitetura, aprofundamento, gargalos.', 'Declare as premissas e confira a ordem de grandeza.', 'Justifique cada componente por uma exigência.', 'Fale dos trade-offs e do custo de cada escolha.', 'Considere falhas, observabilidade e segurança.', 'Desenhe simples e confirme com o entrevistador.'],
  mistakes: ['Começar a desenhar sem requisitos.', 'Estimativas sem premissas.', 'Componentes por moda.', 'Ignorar falhas e gargalos.', 'Dizer "é só usar X" sem trade-offs.', 'Desenho gigante sem fluxo claro.'],
  market: R`**System design aparece em entrevistas de níveis intermediário e sênior e, principalmente, no trabalho real de revisão de arquitetura; quem raciocina com números e trade-offs é visto como mais maduro.**`,
  summary: R`Use o roteiro: requisitos, estimativas, API e dados, arquitetura, aprofundamento e gargalos. No exemplo calculado (premissas inventadas e declaradas), o encurtador teve ≈ 38,6 escritas/s, ≈ 3.858 leituras/s (pico ≈ 11.574), 6 × 10⁹ registros e ≈ 3 TB em 5 anos, ≈ 74 Mbps e ids de 6 caracteres base62. Escolha componentes só quando exigências justificarem, discuta trade-offs, falhas, observabilidade e segurança.`,
  refs: [REF.sdPrimer, REF.sreBook, REF.buildersLib, REF.c4, REF.adr],
  cards: [
    { q: 'Qual a primeira etapa do roteiro de system design?', a: 'Requisitos funcionais e não funcionais, com o que está fora do escopo.' },
    { q: 'Para que servem as estimativas?', a: 'Para decidir quanta complexidade o desenho exige, a partir de premissas explícitas e ordens de grandeza.' },
    { q: 'Quando acrescentar um componente?', a: 'Quando uma exigência ou um número o justificar, dizendo o custo e o risco.' },
    { q: 'O que sempre discutir ao fim?', a: 'Gargalos, falhas, observabilidade, segurança e como o desenho evolui com 10x de carga.' }
  ]
}),
L({
  id: 'iv-04', moduleId: 'm2', order: 4, minutes: 80, tags: ['vagas internacionais', 'remoto', 'contratação', 'inglês', 'currículo', 'fuso horário', 'negociação', 'documentação'],
  title: 'Preparação para vagas internacionais: processo, currículo, idioma, contratos e riscos',
  objectives: ['Entender as etapas e modalidades de contratação internacional (empregado local, contratado, empregador de registro, relocação)', 'Adaptar currículo, perfil público e portfólio ao mercado-alvo, sem inventar informações', 'Preparar-se linguística e culturalmente (inglês técnico, comunicação assíncrona, fusos)', 'Avaliar ofertas e riscos (impostos, benefícios, vistos, golpes) usando fontes oficiais e profissionais'],
  intro: R`**Vagas internacionais misturam três decisões diferentes: onde você mora, quem é o seu empregador legal e onde você paga impostos. Cada combinação traz regras próprias, e erros custam caro.** **Este curso não fornece dados de salário, taxas de aprovação nem estatísticas de mercado (mudam rápido, variam por fonte e podem enganar), nem aconselhamento jurídico, tributário ou de imigração: ensina o processo, a preparação e a verificação em fontes oficiais, e quando buscar contador e advogado.**`,
  theory: R`### Modalidades (conceitos, não aconselhamento)
| Modalidade | Em essência | Pontos a verificar |
|---|---|---|
| **Remoto para empresa estrangeira, como pessoa jurídica ou contratada** | **você presta serviço e fatura; sem vínculo empregatício no seu país, em geral** | **tributação no seu país, emissão de nota/invoice, recebimento de câmbio, direitos e benefícios (férias, 13º), riscos de enquadramento** |
| **Empregador de registro (EOR) ou plataforma de contratação** | **uma entidade local emprega você em nome da empresa estrangeira** | **contrato, benefícios, taxas, proteção legal conforme o país** |
| **Empregado de uma subsidiária local** | **contrato de trabalho comum no seu país** | **legislação trabalhista do país** |
| **Relocação (mudar de país)** | **visto/autorização de trabalho e moradia no país da vaga** | **elegibilidade, prazos, patrocínio do empregador, dependentes, custos** |
| **Contratos temporários ou projetos (freelance)** | **entregas por projeto** | **escopo, propriedade intelectual, pagamento, rescisão** |
**A mesma vaga pode existir em várias modalidades; pergunte qual é a oferecida.**

### Etapas típicas do processo
1. **Pesquisa e filtro** **(país, modalidade, fuso, idioma, tecnologia, nível). Prefira sites da própria empresa e canais verificáveis.**
2. **Candidatura** **(currículo, perfil, carta ou mensagem curta).**
3. **Triagem com o recrutador** **(em inglês, em muitos casos): trajetória, expectativas, modalidade, prazos, autorização de trabalho.**
4. **Etapas técnicas** **(aulas 1 a 3), comportamentais e conversa com o gestor.**
5. **Referências e verificação de antecedentes** **(prepare contatos e documentos).**
6. **Oferta e negociação** **(componentes, moeda, prazo, rescisão).**
7. **Contratação e início** **(documentos, contrato, equipamento, fuso e comunicação).**

### Currículo e presença profissional
- **Uma página (duas se muito experiente), em inglês quando a vaga for em inglês; reverso cronológico; foco em IMPACTO verificável ("reduzi o tempo de resposta da API de 800 ms para 200 ms"), tecnologias, e não lista de tarefas.**
- **Sem dados pessoais desnecessários (em muitos países não se inclui foto, idade, estado civil: veja o padrão do mercado-alvo e modelos oficiais como o Europass, para a Europa).**
- **Links verificáveis:** **GitHub com projetos cuidados e README claros (C11.6), portfólio, perfil profissional atualizado e coerente com o currículo.**
- **Honestidade:** **nunca invente cargos, datas, certificações nem níveis de idioma; verificações de referência existem e a inconsistência elimina candidaturas.**
- **Adapte a cada vaga:** **destaque o que a descrição pede, com evidências, e não repita palavras-chave artificialmente.**
- **Uso de IA para redigir:** **permitido como revisão de texto, mas você assina cada afirmação; confira se o texto soa como você e não contém erros (C11.4).**

### Idioma e comunicação
- **Inglês técnico (C11.6):** **leitura de documentação e issues, escrita clara e curta, vocabulário de reuniões e de incidentes.**
- **Entrevista:** **treine apresentar-se, contar o projeto, explicar um problema técnico e pedir que repitam ou reformulem sem constrangimento ("Could you rephrase that?").**
- **Comunicação assíncrona:** **empresas remotas dependem de escrita: documentos de decisão, descrições de PR, atualizações curtas e claras.**
- **Fuso horário:** **combine janelas de sobreposição, rituais e expectativas de resposta; deixe isso claro na negociação.**
- **Cultura:** **diferenças de direto/indireto, de hierarquia e de feedback; pergunte e observe.**

### Avaliando uma oferta
**Compare sempre o total e o risco, não só o número:** **moeda e variação cambial, periodicidade e forma de pagamento, impostos e contribuições, benefícios (saúde, férias, licenças, equipamento), bônus e opções de ações (e quando você as recebe de fato), cláusulas de rescisão e de não concorrência, propriedade intelectual, horário e fuso, custos de câmbio e de contabilidade, e estabilidade da empresa (financiamento, tempo de mercado).** **Negocie com informação e educação: pergunte a faixa, justifique com valor entregue e peça por escrito.**

### Riscos e golpes
**Sinais de golpe em vagas:** **pedem pagamento ou "taxa", pedem dados bancários/documentos antes de uma oferta formal, comunicação só por aplicativos de mensagens e e-mails de domínios genéricos, urgência extrema, pagamento por cheque/transferência estranha e "compra de equipamento" com reembolso.** **Verifique a empresa em fontes independentes e o recrutador pelo site corporativo; nunca envie dados sensíveis antes de um contrato verificável; nunca devolva "excesso" de um pagamento.** **Esse tipo de fraude é comum; desconfie do que parece bom demais.**
**Riscos legais e fiscais:** **vínculo disfarçado ou enquadramento incorreto, bitributação, falta de proteção trabalhista, dependência de uma única empresa.** **Consulte um contador e, em oferta de relocação ou de contrato complexo, um advogado.**

### Vistos e relocação (apenas orientação de método)
**Regras de imigração mudam, variam por país e por perfil, e são decididas por autoridades. Procure SEMPRE o site oficial do governo do país-alvo (por exemplo, a página "Working in the United States" do USCIS, como exemplo de fonte oficial) e, quando necessário, assessoria jurídica credenciada. Desconfie de promessas de aprovação garantida ou de intermediários que pedem pagamento adiantado.**

### Plano de ação (exemplo)
**Mês 1:** **definir a modalidade-alvo, ajustar currículo e perfil, estudar inglês técnico, criar 3 projetos de portfólio com README em inglês.** **Mês 2:** **candidaturas direcionadas (poucas e bem feitas), simulados em inglês, rede de contatos.** **Mês 3:** **entrevistas, feedback, ajuste do plano.** **Em paralelo:** **reserva financeira, conhecimento dos impostos da modalidade e documentos em ordem.**

### Executado e não executado
**Executado:** **exercícios de código (verificador de currículo por regras, conversor de faixas de fuso, comparador de ofertas por valor líquido simulado com premissas).** **Não executado:** **candidaturas, contratos, dados de mercado, aconselhamento legal ou tributário.**`,
  concepts: [
    { term: 'EOR (Employer of Record)', def: 'Entidade local que emprega o trabalhador em nome de uma empresa estrangeira.' },
    { term: 'Pessoa jurídica (contratado)', def: 'Prestação de serviço por empresa do próprio profissional, sem vínculo empregatício.' },
    { term: 'Relocação', def: 'Mudança de país para trabalhar.' },
    { term: 'Comunicação assíncrona', def: 'Trabalho por mensagens e documentos sem exigir resposta imediata.' },
    { term: 'Sobreposição de fuso', def: 'Janela de horas comuns de trabalho entre fusos diferentes.' },
    { term: 'Bitributação', def: 'Tributação do mesmo rendimento em dois países.' },
    { term: 'Golpe de recrutamento', def: 'Falsa oferta de emprego para obter dinheiro ou dados.' },
    { term: 'Opções de ações', def: 'Direito de comprar ações a preço fixado, sujeito a prazos de aquisição.' },
    { term: 'Verificação de antecedentes', def: 'Checagem de referências e dados informados.' }
  ],
  examples: R`**Analogia:** **mudar de cidade para trabalhar tem fases: pesquisar o bairro, visitar, conferir o contrato de aluguel e só então mudar. Uma vaga internacional é igual, com mais papéis: não pule a verificação por pressa.**

**Exemplo concreto:** **duas ofertas de 6.000 em moedas diferentes não se comparam pelo número: é preciso converter pela taxa que você realmente obterá, descontar impostos e custos de contabilidade e câmbio, e somar benefícios. O exercício calcula um valor líquido simulado a partir de premissas que você escolhe.**`,
  code: [{ title: 'Comparar ofertas por valor líquido simulado (conceito)', lang: 'javascript', code: R`const liquidoMensal = ({ bruto, cambio, aliquota, custosFixos, beneficios }) =>
  bruto * cambio * (1 - aliquota) - custosFixos + beneficios;
liquidoMensal({ bruto: 6000, cambio: 5.0, aliquota: 0.2, custosFixos: 1500, beneficios: 800 });`, notes: [{ l: 2, t: 'Todas as premissas são suas; use a taxa que você realmente obtém e a alíquota informada pelo contador.' }] }],
  bestPractices: ['Descubra a modalidade de contratação antes de tudo.', 'Verifique a empresa e o recrutador em fontes independentes.', 'Currículo honesto, com impacto verificável.', 'Compare ofertas pelo valor líquido e pelos riscos.', 'Use fontes oficiais para impostos e vistos e consulte profissionais.', 'Treine inglês técnico e comunicação assíncrona.'],
  mistakes: ['Pagar taxas a "recrutadores".', 'Enviar documentos antes de uma oferta verificada.', 'Inventar experiência ou idioma.', 'Comparar salários sem converter e descontar.', 'Ignorar impostos e enquadramento.', 'Confiar em promessas de visto garantido.'],
  market: R`**O trabalho remoto e global amplia as opções, mas exige disciplina de verificação e comunicação clara; profissionais que combinam competência técnica, escrita em inglês e cuidado contratual têm mais escolha.**`,
  summary: R`Em vagas internacionais, distinga onde você mora, quem é o empregador legal e onde paga impostos; conheça as modalidades (contratado, EOR, subsidiária, relocação). Currículo honesto e focado em impacto, inglês técnico e comunicação assíncrona, fuso combinado. Avalie ofertas pelo líquido e pelos riscos, desconfie de golpes e use fontes oficiais, contador e advogado para impostos e vistos. Nenhum dado de mercado é afirmado aqui.`,
  refs: [REF.europass, REF.usEmployment, REF.devDocsStyle],
  cards: [
    { q: 'Que três decisões se misturam em uma vaga internacional?', a: 'Onde você mora, quem é o empregador legal e onde você paga impostos.' },
    { q: 'Quais sinais indicam golpe de recrutamento?', a: 'Cobrança de taxa, pedido precoce de dados bancários, urgência, comunicação só por mensageiros e pagamentos estranhos.' },
    { q: 'Por que não comparar ofertas pelo número bruto?', a: 'Câmbio, impostos, custos e benefícios mudam o valor líquido e o risco.' },
    { q: 'Onde obter informação confiável sobre vistos?', a: 'Nos sites oficiais do governo do país-alvo e, quando necessário, com assessoria jurídica credenciada.' }
  ]
})
];
