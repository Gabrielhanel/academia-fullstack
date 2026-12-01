// C10.2 — React Native e Expo. Aulas rn-01 a rn-12. Medições: Expo SDK 58, React Native 0.88.1, React 19.3.1 (Node 26, jest-expo); sem dispositivo.
const R = String.raw;
export const REF = {
  rn: { title: 'React Native — Documentação', url: 'https://reactnative.dev/docs/getting-started', kind: 'doc' },
  rnCore: { title: 'React Native — Core Components and APIs', url: 'https://reactnative.dev/docs/components-and-apis', kind: 'doc' },
  rnStyle: { title: 'React Native — Style', url: 'https://reactnative.dev/docs/style', kind: 'doc' },
  rnFlatList: { title: 'React Native — FlatList', url: 'https://reactnative.dev/docs/flatlist', kind: 'doc' },
  rnPerf: { title: 'React Native — Performance Overview', url: 'https://reactnative.dev/docs/performance', kind: 'guia' },
  rnArch: { title: 'React Native — About the New Architecture', url: 'https://reactnative.dev/architecture/landing-page', kind: 'guia' },
  rnNative: { title: 'React Native — Turbo Native Modules', url: 'https://reactnative.dev/docs/turbo-native-modules-introduction', kind: 'guia' },
  expo: { title: 'Expo — Documentação', url: 'https://docs.expo.dev/', kind: 'doc' },
  expoRouter: { title: 'Expo Router — Introduction', url: 'https://docs.expo.dev/router/introduction/', kind: 'guia' },
  expoSqlite: { title: 'Expo — SQLite', url: 'https://docs.expo.dev/versions/latest/sdk/sqlite/', kind: 'doc' },
  expoSecure: { title: 'Expo — SecureStore', url: 'https://docs.expo.dev/versions/latest/sdk/securestore/', kind: 'doc' },
  expoNotifications: { title: 'Expo — Notifications', url: 'https://docs.expo.dev/versions/latest/sdk/notifications/', kind: 'doc' },
  expoAuth: { title: 'Expo — Authentication', url: 'https://docs.expo.dev/develop/authentication/', kind: 'guia' },
  eas: { title: 'Expo — EAS Build', url: 'https://docs.expo.dev/build/introduction/', kind: 'guia' },
  easSubmit: { title: 'Expo — EAS Submit', url: 'https://docs.expo.dev/submit/introduction/', kind: 'guia' },
  easUpdate: { title: 'Expo — EAS Update', url: 'https://docs.expo.dev/eas-update/introduction/', kind: 'guia' },
  reactNavigation: { title: 'React Navigation', url: 'https://reactnavigation.org/docs/getting-started', kind: 'doc' },
  asyncStorage: { title: 'AsyncStorage (repositório oficial)', url: 'https://github.com/react-native-async-storage/async-storage', kind: 'doc' },
  rntl: { title: 'React Native Testing Library', url: 'https://callstack.github.io/react-native-testing-library/', kind: 'doc' },
  reactDocs: { title: 'React — Documentação', url: 'https://react.dev/', kind: 'doc' },
  hermes: { title: 'React Native — Using Hermes', url: 'https://reactnative.dev/docs/hermes', kind: 'doc' }
};
const L = (o) => o;
export const lessonsA = [
L({
  id: 'rn-01', moduleId: 'm1', order: 1, minutes: 75, tags: ['componentes core', 'View', 'Text', 'FlatList', 'StyleSheet', 'Flexbox', 'React.memo'],
  title: 'Componentes core e estilização: View, Text, FlatList, StyleSheet e o custo de renderizar listas, medidos',
  objectives: ['Usar os componentes core (View, Text, Pressable, Image, ScrollView, FlatList) e o Flexbox do React Native', 'Estilizar com StyleSheet, arrays de estilos e Platform.select', 'Escolher entre ScrollView e FlatList e medir quantos itens cada um renderiza', 'Evitar re-renderizações com React.memo e testar componentes com a Testing Library'],
  intro: R`**React Native descreve a interface com componentes React (JavaScript) que viram *views nativas* (UIView/android.view.View): não há WebView nem DOM.** **Medido em testes (jest-expo, RN 0.88.1, React 19.3.1; sem dispositivo): uma §FlatList§ com 10.000 itens chamou §renderItem§ apenas **10 vezes** (padrão §initialNumToRender=10§) e **50** quando configurada com 50; um §ScrollView§ com 2.000 filhos renderizou **2.000**; e em 10 atualizações do pai o filho comum renderizou **11 vezes** contra **1** do §React.memo§.**`,
  theory: R`### Componentes e o modelo de renderização
**Em RN o JavaScript (motor Hermes) executa a árvore de componentes React; o React Native a traduz em uma árvore de *views nativas* (Fabric, na nova arquitetura: aula 9).** **Componentes core: §View§ (contêiner, como um div), §Text§ (TODO texto precisa estar em §Text§), §Image§, §ScrollView§, §FlatList§/§SectionList§ (listas virtualizadas), §Pressable§/§TouchableOpacity§, §TextInput§, §Switch§, §ActivityIndicator§, §Modal§, §SafeAreaView§ (via react-native-safe-area-context).** **JSX e hooks (§useState§, §useEffect§, §useMemo§, §useCallback§, §useRef§) são os do React (react.dev).** **Diferenças do web: sem CSS cascata nem seletores; estilos são objetos JS; unidades sem px (densidade independente, como dp); Flexbox com §flexDirection: 'column'§ por padrão.**

### Estilos
§§§
const styles = StyleSheet.create({ cartao: { padding: 8, color: 'red' }, destaque: { color: 'blue' } });
<View style={[styles.cartao, styles.destaque, { margin: 4 }]} />
§§§
**Arrays de estilos mesclam da esquerda para a direita (o último vence). Medido: §StyleSheet.flatten([a, b, {margin: 4}])§ → §{"padding":8,"color":"blue","margin":4}§.** **§Platform.select({ ios, android, default })§ e §Platform.OS§ (medido no teste: §ios§ no preset jest-expo; §select§ devolveu "iOS").** **Layout: §flex§, §flexDirection§, §justifyContent§ (eixo principal), §alignItems§ (transversal), §gap§, §position: 'absolute'§; dimensões por §useWindowDimensions§, não por números fixos (acessibilidade e telas variadas: C10.1/03).** **Tema e modo escuro: §useColorScheme()§; texto escala com a fonte do sistema (§allowFontScaling§).**

### ScrollView x FlatList (medido)
| Componente | O que renderiza | Medido |
|---|---|---|
| **§ScrollView§** | **TODOS os filhos de uma vez** | **2.000 filhos → 2.000 componentes renderizados** |
| **§FlatList§ (padrão)** | **uma janela: §initialNumToRender§ (10) + janelas ao rolar** | **10.000 itens → §renderItem§ chamado 10 vezes** |
| **§FlatList§ com §initialNumToRender=50§** | **50 na primeira renderização** | **50 chamadas** |
**§FlatList§ virtualiza: itens fora da janela não existem (pouca memória), mas isso custa células "brancas" em rolagem rápida; ajuste §windowSize§, §maxToRenderPerBatch§, §removeClippedSubviews§ e dê §getItemLayout§ se as alturas forem fixas.** **Chaves estáveis (§keyExtractor§): sem elas, o React reaproveita células pela posição (o mesmo problema das chaves do Flutter: C10.7/1).** **Para listas muito grandes e rolagem fluida, bibliotecas como FlashList reciclam células (não executadas aqui).**

### Re-renderização e React.memo (medido)
**Quando um pai renderiza, TODOS os filhos renderizam, a menos que memoizados.** **Medido: um pai com um estado atualizado 10 vezes: o filho comum renderizou **11** vezes (1 inicial + 10) e o filho com §React.memo§ e props iguais renderizou **1**.** **§React.memo§ compara props rasamente: funções/objetos novos a cada render quebram a memoização (use §useCallback§/§useMemo§ ou o React Compiler, que automatiza isso quando habilitado: não executado).** **Mesma lição do §const§ no Flutter (1 build contra 11).** **Meça antes de memoizar tudo: memoização tem custo.**

### Testando componentes
**§@testing-library/react-native§ renderiza em um ambiente de teste sem dispositivo (jest-expo): §render§, §screen.getByText§, §fireEvent.press§.** **Na versão usada, as funções são assíncronas (§await render(...)§, §await fireEvent.press(...)§): sem o §await§ o primeiro rascunho do laboratório mostrou 0 renderizações (erro real).** **O teste do App mostrou "Cliques: 2" após 2 toques.** **O que o teste NÃO cobre: layout real em tela, desempenho de rolagem, gestos nativos e comportamento de plataforma (exigem dispositivo).** **13 testes passaram em ≈ 3 s.**

### Boas práticas
- **Listas: FlatList com keyExtractor estável; ScrollView só para conteúdo pequeno.**
- **Estilos em StyleSheet; dimensões responsivas; respeitar a escala de fonte.**
- **Memoize onde houver custo medido; callbacks estáveis.**
- **Componentes pequenos e puros; lógica em hooks testáveis.**
- **Teste com a Testing Library (await) e meça em dispositivo.**

### Executado e não executado
**Executado:** **render, flatten, Platform.select, FlatList/ScrollView, React.memo (Jest).** **Não executado:** **renderização nativa, FlashList, React Compiler, medição de rolagem em dispositivo.**`,
  concepts: [
    { term: 'View', def: 'Componente contêiner básico do React Native que vira uma view nativa.' },
    { term: 'StyleSheet', def: 'API para declarar estilos como objetos JavaScript.' },
    { term: 'FlatList', def: 'Lista virtualizada que renderiza só os itens próximos à janela visível.' },
    { term: 'initialNumToRender', def: 'Número de itens renderizados na primeira passada de uma FlatList.' },
    { term: 'React.memo', def: 'Função que evita re-renderizar um componente quando as props são iguais.' },
    { term: 'Hermes', def: 'Motor JavaScript do React Native que executa bytecode pré-compilado.' },
    { term: 'Pressable', def: 'Componente que detecta toques e fornece estados de pressionado.' },
    { term: 'Platform.select', def: 'Função que escolhe valores por plataforma.' }
  ],
  examples: R`**Analogia:** **o editor de revistas.** **O ScrollView imprime todas as páginas antes de abrir a revista; a FlatList imprime só as páginas que você está vendo e mais algumas à frente (10 de 10.000). O React.memo é o revisor que diz "essa página não mudou, não reimprima".**

**Exemplo concreto (executado):** **FlatList: 10 de 10.000 itens; ScrollView: 2.000 de 2.000; memo: 1 render contra 11.**`,
  code: [
    { title: 'Lista virtualizada com chave estável', lang: 'javascript', code: R`<FlatList
  data={dados} keyExtractor={(x) => x.id}
  initialNumToRender={10} windowSize={5}
  renderItem={({ item }) => <Linha item={item} />}   // Linha = React.memo(...)
/>`, notes: [{ l: 2, t: 'Sem chave estável, células são reaproveitadas pela posição.' }, { l: 4, t: 'Memo evita re-render por pai.' }] },
    { title: 'Teste de componente (async nesta versão)', lang: 'javascript', code: R`await render(<App />);
await fireEvent.press(screen.getByText('Somar'));
expect(screen.getByTestId('n').props.children.join('')).toBe('Cliques: 1');`, notes: [{ l: 1, t: 'Sem await, nada renderizou no primeiro rascunho.' }] }
  ],
  bestPractices: ['FlatList com keyExtractor estável para listas.', 'Estilos em StyleSheet e dimensões responsivas.', 'Memoize com medição; callbacks estáveis.', 'Componentes pequenos e hooks testáveis.', 'Respeite a escala de fonte.', 'Teste com a Testing Library e meça em dispositivo.', 'Evite ScrollView com muitos itens.'],
  mistakes: ['ScrollView para listas grandes.', 'Texto fora de Text.', 'Dimensões fixas em pixels.', 'Funções novas a cada render quebrando o memo.', 'Esquecer o await nos testes.', 'Chaves por índice em listas dinâmicas.', 'Otimizar sem medir.'],
  market: R`**Listas e re-renderizações são onde a maioria dos problemas de desempenho de RN aparece;** **explicar FlatList, chaves e memo com números** **é diferencial em entrevistas.**`,
  summary: R`React Native traduz componentes React em views nativas (Fabric). Estilos são objetos (StyleSheet; arrays mesclam, o último vence: flatten → {padding:8, color:"blue", margin:4}) e o layout é Flexbox. Medido em Jest (RN 0.88.1, sem dispositivo): FlatList com 10.000 itens chamou renderItem 10 vezes (50 com initialNumToRender=50); ScrollView com 2.000 filhos renderizou 2.000; um filho comum renderizou 11 vezes em 10 atualizações do pai contra 1 do React.memo. Testes com a Testing Library são assíncronos nesta versão (sem await nada renderizou). 13 testes passaram em ≈ 3 s. Renderização nativa, FlashList, React Compiler e rolagem em dispositivo não foram executados.`,
  refs: [REF.rnCore, REF.rnStyle, REF.rnFlatList, REF.reactDocs, REF.rntl],
  cards: [
    { q: 'Por que FlatList em vez de ScrollView para listas grandes?', a: 'A FlatList virtualiza (10 de 10.000 itens renderizados); o ScrollView renderiza todos (2.000 de 2.000).' },
    { q: 'O que o React.memo evita?', a: 'Re-renderizar o filho quando as props são iguais (1 contra 11 renders no teste).' },
    { q: 'Como estilos em array são resolvidos?', a: 'Mesclados da esquerda para a direita; o último vence.' },
    { q: 'O que mudou nos testes da Testing Library?', a: 'render e fireEvent são assíncronos: use await.' }
  ]
}),
L({
  id: 'rn-02', moduleId: 'm1', order: 2, minutes: 70, tags: ['Expo', 'Metro', 'Hermes', 'bundle', 'app.json', 'expo-doctor', 'Expo Go', 'development build'],
  title: 'Expo e o fluxo de desenvolvimento: SDK, Metro, bundle Hermes, expo-doctor e development builds, medidos',
  objectives: ['Explicar o que o Expo adiciona ao React Native (SDK, CLI, Metro, EAS, Expo Router)', 'Criar e configurar um projeto (app.json/app.config.js) e instalar dependências compatíveis com expo install', 'Medir o bundle de produção (bytecode Hermes) e o tempo de empacotamento', 'Distinguir Expo Go, development build e build de produção'],
  intro: R`**Expo é a plataforma e o conjunto de ferramentas sobre o React Native que a documentação oficial recomenda para iniciar projetos.** **Medido (Expo SDK 58, RN 0.88.1): §npm install§ de expo, react e react-native levou **47 s** (452 pacotes); o §expo export§ gerou o bundle de Android em **14,9 s** (591 módulos) com **1,49 MB** de bytecode Hermes e o de iOS com 593 módulos e **1,49 MB**; e o §expo-doctor§ apontou **1 verificação com falha** (versão de patch do React).**`,
  theory: R`### O que é o Expo
**O Expo reúne: o *SDK* (módulos nativos prontos: câmera, arquivos, notificações, SQLite, SecureStore...), a *CLI* (§npx expo§), o empacotador *Metro*, o *Expo Router* (rotas por arquivos: aula 3), serviços (*EAS*: Build, Submit, Update: aulas 11 e 12), e o app *Expo Go* para testar rapidamente.** **Cada SDK fixa versões compatíveis de React Native e dos módulos: no laboratório, **SDK 58** (§expo@58.1.0§) com **RN 0.88.1** e **React 19.3.1**.** **§npx expo install <pacote>§ escolhe a versão compatível com o SDK (medido: instalou jest-expo, Testing Library, AsyncStorage, expo-sqlite, React Navigation e outros em **50 s**, adicionando o plugin de configuração do expo-sqlite).**

### Projeto e configuração
**§app.json§/§app.config.js§: nome, slug, versão, ícones, *bundle identifier* (iOS) e *package* (Android), permissões, plugins de configuração (aula 9).** **No laboratório: §bundleIdentifier§ e §package§ = §lab.academia.rn§.** **Config dinâmica em §app.config.js§ lê variáveis de ambiente por *flavor* (dev/staging/prod: C10.8/5).** **Variáveis §EXPO_PUBLIC_*§ entram no bundle: NÃO são segredos (C10.7/20).** **O código nativo (pastas §android/§ e §ios/§) é gerado sob demanda por *prebuild* (§npx expo prebuild§: não executado), mantendo o repositório só com JavaScript e configuração (*Continuous Native Generation*).**

### Metro, bundle e Hermes (medido)
**O Metro empacota o JavaScript (resolve módulos, transforma com Babel, minifica) e o Expo exporta (§npx expo export --platform android§): o Hermes compila para *bytecode* (§.hbc§), o que acelera a partida (não há parsing do JS no dispositivo).** **Medido:**
| Plataforma | Módulos | Bundle (bytecode Hermes) | Tempo do comando |
|---|---|---|---|
| **Android** | **591** | **1.491.911 bytes (1,49 MB)** | **17,5 s (bundling: 14,9 s)** |
| **iOS** | **593** | **1.486.947 bytes (1,49 MB)** | **17,2 s (bundling: 14,7 s)** |
**É o app mínimo (um contador e uma FlatList); o tamanho cresce com as dependências (cada pacote entra no bundle). Compare com Flutter: o motor nativo é o maior item (libflutter.so 11,6 MB em arm64: C10.7/17); em RN o motor (Hermes) e as bibliotecas nativas fazem parte do binário do app, enquanto o JS vai no bundle: os tamanhos de APK/IPA de RN NÃO foram medidos aqui (exigem o build nativo: EAS/Android SDK).** **Para analisar o conteúdo: §npx expo-atlas§ / source-map-explorer (não executados).**

### expo-doctor
**§npx expo-doctor§ verifica a saúde do projeto (versões, configuração, dependências duplicadas, esquema do app.json).** **Medido: 1 verificação com falha: "Patch version mismatches: react esperado 19.3.0, encontrado 19.3.1" (a instalação pegou uma versão de patch mais nova que a validada pelo SDK); correção sugerida: §npx expo install --check§.** **Lição: rode o doctor no CI; versões fora do esperado causam bugs sutis.**

### Expo Go, development build e produção
| Modo | O que é | Limites |
|---|---|---|
| **Expo Go** | **app pronto da loja que carrega seu JS** | **só módulos nativos que já vêm no Expo Go; ótimo para começar** |
| **Development build** | **seu app com o *dev client* (expo-dev-client), contendo seus módulos nativos** | **exige um build nativo (EAS ou local)** |
| **Produção** | **build assinado para as lojas (EAS Build)** | **aula 11** |
**Fast Refresh preserva estado ao editar (equivalente ao hot reload do Flutter).** **Nada disso foi executado aqui (sem dispositivo e sem conta).**

### Custos do ecossistema
**Atualizar o SDK (a cada ~4 meses) exige migrar RN e módulos: leia as notas de versão; use o §expo-doctor§ e testes.** **Dependências nativas fora do Expo exigem *config plugins* ou desenvolvimento nativo (aula 9).** **node_modules pesa: 672 MB no laboratório (só desenvolvimento; não vai ao app).**

### Boas práticas
- **expo install para versões compatíveis; expo-doctor no CI.**
- **Configuração por app.config.js e flavors; sem segredos em EXPO_PUBLIC_.**
- **Prefira o fluxo gerenciado (CNG) e config plugins a editar pastas nativas.**
- **Meça o bundle a cada versão e remova dependências pesadas.**
- **Use development builds quando precisar de módulos nativos próprios.**

### Executado e não executado
**Executado:** **instalação, expo install, expo export (Android e iOS), expo-doctor.** **Não executado:** **Expo Go, development build, prebuild, EAS, medição de tamanho de APK/IPA.**`,
  concepts: [
    { term: 'Expo SDK', def: 'Conjunto versionado de módulos e ferramentas do Expo compatível com uma versão do React Native.' },
    { term: 'Metro', def: 'Empacotador JavaScript do React Native.' },
    { term: 'Bytecode Hermes', def: 'Representação compilada do JavaScript executada pelo Hermes, que acelera a partida.' },
    { term: 'expo-doctor', def: 'Ferramenta que verifica a saúde e as versões de um projeto Expo.' },
    { term: 'Development build', def: 'Build do app com o cliente de desenvolvimento e seus módulos nativos.' },
    { term: 'Prebuild', def: 'Geração das pastas nativas a partir da configuração do Expo.' },
    { term: 'Config plugin', def: 'Plugin que altera a configuração nativa do projeto durante o prebuild.' },
    { term: 'Fast Refresh', def: 'Atualização do código em execução preservando o estado do app.' }
  ],
  examples: R`**Analogia:** **o kit de montagem versionado.** **O SDK do Expo é uma caixa de peças que foram testadas juntas (RN 0.88.1 + módulos): trocar uma peça por uma versão diferente (react 19.3.1 em vez de 19.3.0) acende a luz de aviso do doctor.**

**Exemplo concreto (executado):** **expo export Android: 591 módulos, 1,49 MB de bytecode, 17,5 s; expo-doctor: 1 falha (patch do react).**`,
  code: [{ title: 'Comandos do fluxo (executados no laboratório)', lang: 'bash', code: R`npm install expo react react-native
npx expo install jest-expo @react-navigation/native-stack react-native-screens
npx expo export --platform android --output-dir dist     # bundle Hermes (.hbc)
npx expo-doctor                                          # verifica versões e configuração`, notes: [{ l: 2, t: 'expo install escolhe versões compatíveis com o SDK.' }, { l: 4, t: 'Rode no CI.' }] }],
  bestPractices: ['expo install em vez de npm install para módulos do ecossistema.', 'expo-doctor no CI.', 'Configuração por app.config.js; sem segredos em variáveis públicas.', 'Prefira CNG e config plugins.', 'Meça o bundle a cada versão.', 'Use development builds para módulos nativos próprios.', 'Planeje as atualizações de SDK.'],
  mistakes: ['Misturar versões fora do SDK.', 'Segredos em EXPO_PUBLIC_.', 'Editar android/ios à mão sem necessidade.', 'Ignorar o expo-doctor.', 'Confundir Expo Go com o app de produção.', 'Bundle sem monitoramento.', 'Adiar o upgrade do SDK por anos.'],
  market: R`**Expo é o ponto de partida padrão de projetos RN novos;** **conhecer SDK, Metro/Hermes e o doctor** **evita os problemas clássicos de versão.**`,
  summary: R`O Expo adiciona ao React Native o SDK, a CLI, o Metro, o Expo Router e o EAS, com versões compatíveis por SDK (aqui SDK 58, RN 0.88.1, React 19.3.1). Medido: npm install em 47 s (452 pacotes) e expo install em 50 s; expo export gerou o bundle Hermes de Android em 14,9 s (591 módulos, 1,49 MB) e o de iOS com 593 módulos e 1,49 MB; o expo-doctor falhou em 1 verificação (react 19.3.1 contra 19.3.0 esperado). Expo Go serve para começar, development builds para módulos nativos e EAS Build para produção. Execução em dispositivo, prebuild, EAS e tamanho de APK/IPA não foram medidos.`,
  refs: [REF.expo, REF.hermes, REF.rn],
  cards: [
    { q: 'O que o expo install faz de diferente do npm install?', a: 'Escolhe a versão do pacote compatível com o SDK do Expo.' },
    { q: 'Qual o tamanho do bundle mínimo no laboratório?', a: '1,49 MB de bytecode Hermes (Android e iOS), com 591–593 módulos.' },
    { q: 'O que o expo-doctor encontrou?', a: 'Uma diferença de versão de patch do react (19.3.1 contra 19.3.0 esperado).' },
    { q: 'Quando usar um development build em vez do Expo Go?', a: 'Quando o app precisa de módulos nativos que não vêm no Expo Go.' }
  ]
}),
L({
  id: 'rn-03', moduleId: 'm2', order: 3, minutes: 75, tags: ['React Navigation', 'Expo Router', 'pilha', 'abas', 'deep links', 'parâmetros', 'rotas por arquivos'],
  title: 'Navegação: React Navigation (pilha, parâmetros) e Expo Router (rotas por arquivos), executados em testes',
  objectives: ['Navegar com React Navigation (stack, tabs), parâmetros e goBack', 'Entender o Expo Router: rotas definidas pelo sistema de arquivos, parâmetros e layouts', 'Tratar deep links e proteção de rotas', 'Testar a navegação sem dispositivo'],
  intro: R`**Navegação em RN é uma pilha de telas com transições nativas, e o ecossistema tem duas camadas: React Navigation (biblioteca) e Expo Router (rotas por arquivos sobre o React Navigation).** **Executado em Jest: partindo de §Home§, §navigate('Detalhe', { id: 42 })§ deixou a pilha em §["Home","Detalhe{\"id\":42}"]§, a tela mostrou o parâmetro e o §goBack()§ voltou a **1** rota.**`,
  theory: R`### React Navigation
§§§
const Stack = createNativeStackNavigator();
<NavigationContainer><Stack.Navigator>
  <Stack.Screen name="Home" component={Home} /><Stack.Screen name="Detalhe" component={Detalhe} />
</Stack.Navigator></NavigationContainer>
§§§
**Navegadores: *native stack* (transições e gestos nativos: o recomendado), *bottom tabs*, *drawer*, *material top tabs*.** **Cada tela recebe §navigation§ e §route§: §navigation.navigate('Detalhe', { id: 42 })§, §navigation.goBack()§, §navigation.push§ (empilha mesmo se já existe), §navigation.replace§; §route.params.id§ lê o parâmetro; hooks §useNavigation§, §useRoute§, §useFocusEffect§ (executa quando a tela ganha foco: carregar dados ao voltar).** **Medido (§navegacao.test.js§): pilha após navigate = §["Home","Detalhe{\"id\":42}"]§; texto "Detalhe 42" visível; após §goBack§: **1 rota**.** **Parâmetros devem ser pequenos e serializáveis (ids, filtros); objetos grandes e funções quebram deep links e persistência de estado: passe o id e busque o dado na tela.** **Tipos com TypeScript: um §ParamList§ por navegador dá segurança às chamadas.**

### Expo Router: rotas por arquivos
**O diretório §app/§ define as rotas: §app/index.js§ → §/§; §app/produto/[id].js§ → §/produto/:id§ (parâmetro dinâmico, lido com §useLocalSearchParams()§); §app/(tabs)/_layout.js§ → layout de abas (grupos em parênteses não aparecem na URL); §_layout.js§ define navegadores aninhados; §+not-found§ trata rotas inexistentes.** **Vantagens: URLs/deep links automáticos (cada tela tem um caminho), tipagem de rotas, a mesma estrutura em web, carregamento preguiçoso.** **Navegação: §<Link href="/produto/42">§ e §router.push('/produto/42')§.** **É construído sobre o React Navigation (mesmos conceitos).** **(Não executado: o Expo Router em execução exige o app; nos exercícios você implementa o mapeamento arquivo → rota.)**

### Deep links
**Esquema próprio (§meuapp://§), *Universal Links* (iOS) e *App Links* (Android) com domínio verificado (C10.7/5).** **Configuração: §scheme§ no app.json e arquivos de verificação no domínio; React Navigation (§linking§) ou Expo Router fazem o mapeamento URL → tela.** **Parâmetros de URL são entrada externa: valide-os (como o payload de push: C10.7/18).** **Não executado (exige dispositivo/domínio).**

### Proteção de rotas e autenticação
**Padrão: dois grupos de rotas (§(auth)§ e §(app)§) e um redirecionamento condicional pelo estado de autenticação (no Expo Router: §<Redirect href="/login" />§ ou protegendo no layout; no React Navigation: renderizar condicionalmente as telas do navegador).** **A navegação protege o CLIENTE; a segurança real é o servidor (C10.7/5).**

### Estado e ciclo de navegação
**Cada tela empilhada permanece montada (mantém estado) até ser removida: muitas telas empilhadas consomem memória (como no Navigator do Flutter).** **§useFocusEffect§ x §useEffect§: o efeito de montagem não repete ao voltar.** **Botão voltar do Android e gesto do iOS são tratados pelo navegador; intercepte com §beforeRemove§ para confirmar saída.**

### Testando
**Em testes, renderize o navegador dentro de §NavigationContainer§ e use a Testing Library para navegar (como no laboratório); capture o estado via §onStateChange§.** **Verifique pilha, parâmetros e voltar.** **Transições e gestos nativos não são testados sem dispositivo.**

### Boas práticas
- **Native stack; parâmetros pequenos e tipados.**
- **Dados pelo id na tela destino, não pelo objeto.**
- **Valide parâmetros vindos de deep links.**
- **Rotas protegidas por grupos e redirecionamento; autorização no servidor.**
- **useFocusEffect para recarregar dados ao voltar.**
- **Teste a pilha e os parâmetros.**

### Executado e não executado
**Executado:** **React Navigation com native stack em Jest (navigate, params, goBack).** **Não executado:** **Expo Router em execução, tabs/drawer, deep links, transições nativas.**`,
  concepts: [
    { term: 'NavigationContainer', def: 'Componente raiz que mantém o estado de navegação do React Navigation.' },
    { term: 'Native stack', def: 'Navegador de pilha que usa transições e gestos nativos da plataforma.' },
    { term: 'Parâmetros de rota', def: 'Dados serializáveis passados a uma tela na navegação.' },
    { term: 'Expo Router', def: 'Biblioteca de rotas por arquivos baseada no React Navigation.' },
    { term: 'useFocusEffect', def: 'Hook que executa um efeito quando a tela ganha foco.' },
    { term: 'Grupo de rotas', def: 'Pasta entre parênteses que organiza rotas sem alterar a URL.' },
    { term: 'Deep link', def: 'Link que abre diretamente uma tela do app.' },
    { term: 'beforeRemove', def: 'Evento que permite interceptar a saída de uma tela.' }
  ],
  examples: R`**Analogia:** **o baralho de cartas e o mapa de endereços.** **A pilha é o baralho de telas: navigate coloca uma carta por cima, goBack a retira. O Expo Router é um mapa em que cada arquivo da pasta é um endereço: app/produto/[id].js responde por /produto/qualquer-coisa.**

**Exemplo concreto (executado):** **pilha ["Home","Detalhe{\"id\":42}"], tela "Detalhe 42" e, após goBack, 1 rota.**`,
  code: [{ title: 'Navegar com parâmetros (navegacao.test.js)', lang: 'javascript', code: R`function Home({ navigation }) { return <Button title="Abrir" onPress={() => navigation.navigate('Detalhe', { id: 42 })} />; }
function Detalhe({ route, navigation }) { return (<><Text>Detalhe DOLAR{route.params.id}</Text><Button title="Voltar" onPress={() => navigation.goBack()} /></>); }`, notes: [{ l: 1, t: 'Parâmetros pequenos e serializáveis.' }] }],
  bestPractices: ['Native stack e parâmetros tipados.', 'Passe ids, não objetos.', 'Valide deep links.', 'Redirecionamento para rotas protegidas; autorização no servidor.', 'useFocusEffect para atualizar ao voltar.', 'Teste pilha e parâmetros.', 'Cuidado com telas empilhadas sem fim.'],
  mistakes: ['Passar objetos grandes ou funções como parâmetro.', 'Esquecer useFocusEffect.', 'Confiar no cliente para segurança.', 'Empilhar telas sem limite.', 'Deep links sem validação.', 'Misturar Expo Router e React Navigation sem critério.', 'Não tratar o botão voltar do Android.'],
  market: R`**Navegação e deep links são requisitos de qualquer app real;** **conhecer os dois modelos (imperativo e por arquivos)** **é esperado em vagas de RN.**`,
  summary: R`React Navigation mantém uma pilha de telas (native stack, tabs, drawer) com navigate, push, goBack e parâmetros serializáveis; Expo Router mapeia arquivos em rotas (app/produto/[id].js → /produto/:id) sobre o mesmo núcleo. Em Jest, navigate('Detalhe', {id: 42}) deixou a pilha em ["Home","Detalhe{\"id\":42}"], exibiu "Detalhe 42" e o goBack retornou a 1 rota. Deep links e proteção de rotas protegem o cliente; a segurança é do servidor. Expo Router em execução, tabs/drawer e transições nativas não foram executados.`,
  refs: [REF.reactNavigation, REF.expoRouter, REF.rntl],
  cards: [
    { q: 'O que passar como parâmetro de rota?', a: 'Dados pequenos e serializáveis (ids, filtros); busque o objeto na tela destino.' },
    { q: 'Como o Expo Router define rotas?', a: 'Pelo sistema de arquivos em app/ (ex.: [id].js é um parâmetro dinâmico).' },
    { q: 'Para que serve o useFocusEffect?', a: 'Executar um efeito sempre que a tela ganha foco, como recarregar dados ao voltar.' },
    { q: 'A proteção de rotas no cliente basta?', a: 'Não: a autorização real é do servidor.' }
  ]
}),
L({
  id: 'rn-04', moduleId: 'm2', order: 4, minutes: 75, tags: ['estado', 'useState', 'useReducer', 'Context', 'Zustand', 'Redux Toolkit', 'TanStack Query', 're-render'],
  title: 'Gerenciamento de estado: useState, useReducer, Context, stores e estado de servidor, com os re-renders medidos',
  objectives: ['Escolher entre estado local, reducer, Context e stores globais', 'Entender por que o Context reconstrói todos os consumidores e como limitar', 'Separar estado de servidor (cache de dados) de estado de UI', 'Testar reducers sem UI'],
  intro: R`**Estado em React Native é estado em React: a decisão é onde ele mora e quem reage.** **Medido: com §Context§ + §useReducer§, 10 mudanças no campo §b§ re-renderizaram o consumidor do campo §a§ **11 vezes** (1 inicial + 10), igual ao do §b§ — o Context notifica todos os consumidores do valor; o mesmo cenário teve 12 contra 2 builds com §select§ no Provider/Riverpod/Bloc do Flutter (C10.7/6–8). O reducer foi testado sem nenhuma UI: §{"a":1,"b":2}§.**`,
  theory: R`### Onde mora o estado
| Tipo | Ferramenta | Exemplos |
|---|---|---|
| **Local/efêmero** | **§useState§, §useReducer§** | **campo de texto, aba aberta, modal** |
| **Compartilhado por poucos componentes** | **levantar o estado ao ancestral comum + props** | **filtros de uma tela** |
| **Compartilhado pela árvore (pouca mudança)** | **Context** | **tema, usuário, idioma** |
| **Global com muitas atualizações** | **store externa: Zustand, Redux Toolkit, Jotai** | **carrinho, preferências** |
| **Estado de servidor (dados remotos)** | **TanStack Query (React Query), SWR, RTK Query** | **listas e detalhes vindos da API** |
| **Persistido** | **store + AsyncStorage/SQLite** | **rascunhos, sessão** |
**Regra: use o mais simples que resolve; separe estado de servidor (cache, revalidação, tentativas) de estado de UI (abas, modais).**

### Reducers: lógica pura testável
§§§
function reducer(s, a) { switch (a.t) { case 'a': return { ...s, a: s.a + 1 }; case 'b': return { ...s, b: s.b + 1 }; default: return s; } }
§§§
**Medido: o reducer testado sem componentes: a sequência §a, b, b, x§ (a última desconhecida) deu §{"a":1,"b":2}§.** **Funções puras e imutáveis são o que torna o estado previsível, depurável (Redux DevTools) e testável (C9.4/1).** **§useReducer§ organiza transições complexas; Redux Toolkit e Zustand levam a ideia para fora da árvore.**

### Context: o custo (medido)
**§Context.Provider value={...}§ re-renderiza TODOS os consumidores quando o valor muda (compara por identidade).** **Medido: dois consumidores (um lê §a§, outro §b§) sob um Provider com §useReducer§: após 10 mudanças em §b§, **ambos renderizaram 11 vezes**.** **Mitigações: dividir em vários Contexts (um por domínio), separar estado e dispatch (o dispatch é estável), memoizar o valor (§useMemo§), ou usar uma store com *seletores* (Zustand: §useStore(s => s.a)§ só re-renderiza quando §a§ muda; Redux: §useSelector§), equivalentes ao §select§ do Provider/Riverpod (C10.7).** **Context é ótimo para dados que mudam pouco (tema, usuário).**

### Estado de servidor
**Dados remotos têm preocupações próprias: cache, deduplicação de requisições, revalidação em foco/reconexão, paginação, mutações otimistas, tentativas e estados de carregando/erro.** **Bibliotecas (TanStack Query) as resolvem: §useQuery({ queryKey, queryFn })§ devolve §{ data, isLoading, error, refetch }§; as chaves identificam o cache.** **Evite copiar dados do servidor para uma store global só para exibi-los: duplica a "verdade" (C10.8/2).** **Não executado aqui.**

### Efeitos, derivados e armadilhas
- **Estado derivado: calcule no render (ou §useMemo§) em vez de guardar duplicado.**
- **Atualizações imutáveis: nunca mutar o estado (o React não detecta).**
- **Atualizações funcionais (§setN(n => n + 1)§) em lotes.**
- **§useEffect§ para sincronizar com sistemas externos, não para derivar estado; dependências corretas; limpeza (cancelar assinaturas).**
- **React 19: *actions* e §useOptimistic§/§useActionState§ para fluxos assíncronos de formulário (não executados).**

### Testando
**Reducers e stores como funções puras; componentes com a Testing Library (await); store externa: resetar entre testes.** **Testes de contagem de renders (como no laboratório) mostram o efeito de Context/seletores.**

### Boas práticas
- **Comece local; levante o estado quando necessário; use stores para o realmente global.**
- **Separe estado de servidor de estado de UI.**
- **Estado imutável e reducers puros.**
- **Divida Contexts e use seletores para limitar re-renders.**
- **Derive em vez de duplicar.**
- **Teste reducers sem UI.**

### Executado e não executado
**Executado:** **Context + useReducer com contagem de renders, reducer puro, React.memo (rn-01).** **Não executado:** **Zustand, Redux Toolkit, TanStack Query, React Compiler.**`,
  concepts: [
    { term: 'useReducer', def: 'Hook que gerencia estado por meio de uma função reducer e ações.' },
    { term: 'Context', def: 'Mecanismo do React para passar valores pela árvore sem props.' },
    { term: 'Store externa', def: 'Objeto de estado fora dos componentes, como Zustand ou Redux.' },
    { term: 'Seletor', def: 'Função que extrai uma parte do estado para limitar re-renders.' },
    { term: 'Estado de servidor', def: 'Dados remotos que exigem cache, revalidação e tratamento de erros.' },
    { term: 'TanStack Query', def: 'Biblioteca que gerencia o estado de servidor em React.' },
    { term: 'Imutabilidade', def: 'Prática de criar novos objetos em vez de alterar os existentes.' },
    { term: 'Estado derivado', def: 'Valor calculado a partir de outro estado em vez de armazenado.' }
  ],
  examples: R`**Analogia:** **o quadro de avisos do prédio com sino.** **O Context toca o sino para todos os moradores a cada aviso (11 re-renders mesmo para o que não lhes diz respeito). Uma store com seletor avisa só quem assinou aquele assunto.**

**Exemplo concreto (executado):** **Context + useReducer: 10 mudanças em b → consumidor de a renderizou 11 vezes; reducer puro: {"a":1,"b":2}.**`,
  code: [{ title: 'Reducer e Context com dispatch separado', lang: 'javascript', code: R`function reducer(s, a) { switch (a.t) { case 'a': return { ...s, a: s.a + 1 }; case 'b': return { ...s, b: s.b + 1 }; default: return s; } }
const EstadoCtx = createContext(null); const DispatchCtx = createContext(null);   // dispatch estável: não reconstrói quem só dispara
function Prov({ children }) { const [s, d] = useReducer(reducer, { a: 0, b: 0 }); return <DispatchCtx.Provider value={d}><EstadoCtx.Provider value={s}>{children}</EstadoCtx.Provider></DispatchCtx.Provider>; }`, notes: [{ l: 2, t: 'Contexts separados limitam as notificações.' }] }],
  bestPractices: ['Estado local primeiro; levante e use stores quando preciso.', 'Separe estado de servidor.', 'Reducers puros e imutáveis.', 'Divida Contexts; use seletores.', 'Derive em vez de duplicar.', 'Cuidado com dependências de useEffect.', 'Teste reducers sem UI.'],
  mistakes: ['Context único com tudo.', 'Mutar estado.', 'Duplicar dados de servidor em stores.', 'useEffect para derivar estado.', 'Dependências erradas.', 'Estado global para tudo.', 'Não medir re-renders.'],
  market: R`**Gerenciamento de estado é pergunta recorrente de entrevistas React/RN;** **justificar Context x store com números de re-render** **mostra experiência real.**`,
  summary: R`Estado em RN é estado em React: local (useState/useReducer), compartilhado (levantar, Context), global (Zustand, Redux Toolkit) e de servidor (TanStack Query), mantendo reducers puros e imutáveis. Medido: com Context + useReducer, 10 mudanças em b re-renderizaram o consumidor de a 11 vezes (todos os consumidores são notificados); o reducer foi testado sem UI ({"a":1,"b":2}). Limite com Contexts separados, dispatch estável e seletores de store. Zustand, Redux, TanStack Query e o React Compiler não foram executados.`,
  refs: [REF.reactDocs, REF.rn, REF.rntl],
  cards: [
    { q: 'Por que o Context reconstruiu o consumidor de a?', a: 'Todos os consumidores do valor re-renderizam quando ele muda (11 renders em 10 mudanças de b).' },
    { q: 'Como limitar re-renders de estado global?', a: 'Store com seletores, Contexts divididos e dispatch estável.' },
    { q: 'O que é estado de servidor?', a: 'Dados remotos com cache, revalidação e erros; use TanStack Query em vez de copiar para uma store.' },
    { q: 'Como testar um reducer?', a: 'Como função pura, sem componentes.' }
  ]
}),
L({
  id: 'rn-05', moduleId: 'm2', order: 5, minutes: 80, tags: ['fetch', 'APIs', 'timeout', 'AbortController', 'retentativa', 'JSON', 'erros HTTP'],
  title: 'Consumo de APIs: fetch, status HTTP, prazos, retentativas e JSON grande, contra um servidor local real',
  objectives: ['Usar fetch corretamente: r.ok, status, corpo e erros de rede', 'Implementar prazo com AbortController e retentativa apenas para falhas retentáveis', 'Validar o formato do JSON e tratar JSON malformado', 'Entender o custo do parsing de JSON grande e o papel do estado de servidor'],
  intro: R`**§fetch§ não rejeita em 404/503: só em falha de rede ou cancelamento; é preciso olhar §r.ok§.** **Executado contra um servidor HTTP local real: §/ok§ → lista de 2 itens; §/nada§ → "HTTP 404"; §/quebrado§ → "JSON inválido"; §/lento§ com prazo de 100 ms → "timeout"; um §/instavel§ (503, 503, 200) recuperado em **3 chamadas**; e §JSON.parse§ de 5,0 MB (100.000 itens) em **41–43 ms** (V8; o Hermes não foi medido).**`,
  theory: R`### fetch e seus erros
§§§
const r = await fetch(url, { signal });
if (!r.ok) return { ok: false, motivo: 'HTTP ' + r.status };
const dados = await r.json();   // pode lançar se o corpo não for JSON
§§§
**O §fetch§ do RN segue o padrão WHATWG: devolve uma §Response§ para QUALQUER resposta HTTP (inclusive 404/500) e só *rejeita* (§TypeError: Network request failed§) em falha de rede, DNS, TLS ou abort.** **Por isso: §if (!r.ok)§ é obrigatório; §r.json()§ também pode falhar (medido: corpo "{ nao e json" → "JSON inválido").** **Observação do laboratório: no Jest o §fetch§ do RN é um *mock* (devolveu §r.ok§ indefinido no primeiro rascunho); os testes usam §undici§ (mesma API WHATWG) contra um servidor HTTP local.**

### Prazo e cancelamento
**§AbortController§ cancela requisições: §const ac = new AbortController(); setTimeout(() => ac.abort(), ms); fetch(url, { signal: ac.signal })§ → rejeita com §AbortError§ (medido: prazo de 100 ms contra uma resposta de 300 ms → "timeout").** **Cancele também ao desmontar o componente ou ao chegar uma busca mais nova (evita "corrida": a resposta antiga sobrescrevendo a nova) e limpe no §useEffect§ (§return () => ac.abort()§).** **O fetch não tem prazo por padrão: sempre defina um.**

### Retentativa com critério (medido)
**Mesma regra da C10.1/05 e C10.7/9: retente 5xx e timeout (com backoff e jitter), nunca 4xx; só operações idempotentes (ou com chave de idempotência).** **Medido: §/instavel§ respondeu 503, 503, 200: a função de retentativa devolveu sucesso após **3 chamadas**; o 404 não é retentado.** **Bibliotecas: TanStack Query e axios-retry implementam isso.**

### JSON: formato e custo
**Valide o formato (campos e tipos) antes de usar: TypeScript não valida em tempo de execução; use *schemas* (Zod, Valibot) ou validadores manuais.** **Para o parsing: §JSON.parse§ de **5,0 MB (100.000 itens)** levou **41–43 ms** no V8/Node; no celular roda em Hermes (mais lento e com menos memória): não medido; cargas grandes bloqueiam a thread de JS (a UI ainda desenha na thread nativa, mas as interações respondem pela thread de JS: gestos e toques atrasam).** **Mitigações: paginação, compressão (gzip é automático no sistema HTTP), formatos mais compactos, processar fora da thread de JS (workers/módulos nativos: aula 9) e evitar transformar listas gigantes em estado.**

### Camadas de acesso
**Componente → hook (§useProdutos§) → repositório/cliente (§api.js§) → fetch.** **O cliente centraliza URL base, cabeçalhos (token), prazo, mapeamento de erros e retentativa.** **TanStack Query cuida de cache e estados (aula 4).** **Autenticação: token no cabeçalho e renovação em 401 (aula 8).** **GraphQL: Apollo Client/urql; lembrar que HTTP 200 pode trazer §errors§ (C10.7/9).**

### Redes móveis
**A conectividade falha (túneis, modo avião, portais cativos): NetInfo informa o tipo de rede, mas "conectado" não garante internet: confirme com a requisição e use o padrão offline-first (C10.1/05).** **No iOS, HTTP sem TLS é bloqueado por padrão (ATS); no Android, texto claro exige configuração (§usesCleartextTraffic§): use HTTPS.**

### Boas práticas
- **Sempre checar r.ok e tratar erros de json.**
- **Prazo com AbortController e cancelamento no cleanup.**
- **Retentativa só em 5xx/timeout, com backoff; idempotência.**
- **Validar o JSON com schemas.**
- **Cliente centralizado; estado de servidor com TanStack Query.**
- **HTTPS sempre; offline-first quando fizer sentido.**

### Executado e não executado
**Executado:** **fetch (undici) contra servidor local: 200, 404, JSON inválido, timeout, retentativa; JSON.parse de 5 MB.** **Não executado:** **fetch do RN em dispositivo, NetInfo, Hermes, Zod, TanStack Query, GraphQL, TLS/ATS.**`,
  concepts: [
    { term: 'fetch', def: 'API padrão para requisições HTTP que devolve uma Response mesmo para status de erro.' },
    { term: 'AbortController', def: 'Objeto que permite cancelar requisições e outras operações assíncronas.' },
    { term: 'Response.ok', def: 'Propriedade verdadeira para status HTTP de 200 a 299.' },
    { term: 'Backoff', def: 'Aumento progressivo da espera entre tentativas.' },
    { term: 'Schema de validação', def: 'Descrição dos campos e tipos esperados usada para validar dados em execução.' },
    { term: 'Condição de corrida', def: 'Situação em que o resultado depende da ordem de respostas assíncronas.' },
    { term: 'ATS', def: 'App Transport Security, exigência do iOS de conexões seguras por padrão.' },
    { term: 'Idempotência', def: 'Propriedade de uma operação poder ser repetida sem efeitos duplicados.' }
  ],
  examples: R`**Analogia:** **o entregador que sempre volta com uma resposta.** **O fetch só desiste quando a estrada some (falha de rede); se o endereço não existe (404), ele volta dizendo "não existe", e você precisa ler o recado (r.ok). O AbortController é o despertador que manda ele voltar após 100 ms.**

**Exemplo concreto (executado):** **/nada → HTTP 404 (sem rejeitar); /quebrado → JSON inválido; /lento (100 ms) → timeout; 503, 503, 200 → ok em 3 chamadas.**`,
  code: [{ title: 'Cliente com prazo e erros tipados (api.test.js)', lang: 'javascript', code: R`async function pegar(path, ms = 2000) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(base + path, { signal: ac.signal }); if (!r.ok) return { ok: false, motivo: 'HTTP ' + r.status };
        try { return { ok: true, dados: await r.json() }; } catch { return { ok: false, motivo: 'JSON inválido' }; } }
  catch (e) { return { ok: false, motivo: e.name === 'AbortError' ? 'timeout' : 'rede: ' + e.name }; } finally { clearTimeout(t); }
}`, notes: [{ l: 2, t: 'Prazo por abort.' }, { l: 3, t: 'fetch não rejeita em 404.' }] }],
  bestPractices: ['Checar r.ok e tratar json inválido.', 'Prazo e cancelamento no cleanup.', 'Retentativa com critério e idempotência.', 'Validar o formato com schemas.', 'Cliente centralizado.', 'HTTPS.', 'Evitar parsing gigante na thread de JS.'],
  mistakes: ['Supor que fetch rejeita em 404.', 'Sem timeout.', 'Retentar 4xx.', 'Corrida de buscas.', 'Confiar em tipos TypeScript como validação.', 'Parsing de listas enormes no JS.', 'Usar HTTP sem TLS.'],
  market: R`**Quase todo app RN consome APIs; tratar os erros de fetch** **é o que separa demos de apps robustos.**`,
  summary: R`O fetch devolve uma Response para qualquer status e só rejeita em falha de rede ou abort: é preciso checar r.ok e tratar JSON inválido; prazos usam AbortController e retentativas valem só para 5xx/timeout. Contra um servidor local real: 200 → lista, 404 → "HTTP 404", corpo malformado → "JSON inválido", resposta de 300 ms com prazo de 100 ms → "timeout" e 503, 503, 200 recuperado em 3 chamadas. JSON.parse de 5,0 MB levou 41–43 ms no V8 (Hermes não medido). No Jest o fetch do RN é mock. NetInfo, Zod, TanStack Query, GraphQL e TLS não foram executados.`,
  refs: [REF.rn, REF.reactDocs],
  cards: [
    { q: 'O fetch rejeita em 404?', a: 'Não: só em falha de rede ou abort; verifique r.ok.' },
    { q: 'Como definir um prazo no fetch?', a: 'AbortController com setTimeout; o abort rejeita com AbortError.' },
    { q: 'Quais falhas retentar?', a: '5xx e timeout, com backoff; nunca 4xx.' },
    { q: 'Por que validar o JSON em execução?', a: 'Tipos TypeScript não existem em execução; o servidor pode devolver formatos inesperados.' }
  ]
}),
L({
  id: 'rn-06', moduleId: 'm3', order: 6, minutes: 75, tags: ['AsyncStorage', 'SQLite', 'SecureStore', 'persistência', 'migração', 'segredos'],
  title: 'Armazenamento local: AsyncStorage, SQLite e SecureStore e quando usar cada um (com migração testada)',
  objectives: ['Escolher entre AsyncStorage, SQLite e SecureStore conforme o dado', 'Usar AsyncStorage com serialização e versionar/migrar o formato', 'Conhecer o expo-sqlite e as regras de transação e consultas parametrizadas', 'Guardar segredos no armazenamento seguro e entender os limites do que foi executado'],
  intro: R`**Persistência local sustenta o offline-first (C10.1/05): escolha pelo tipo e sensibilidade do dado.** **Executado com o mock oficial do AsyncStorage: §getItem§ devolve **string** mesmo para um número serializado (§typeof§ = §string§), chave ausente → §null§, §getAllKeys§ lista as chaves e §removeItem§ apaga; e uma migração de formato §1→2§ adicionou o campo §tema: "claro"§ ao usuário salvo. SQLite nativo e SecureStore NÃO foram executados (módulos nativos exigem dispositivo).**`,
  theory: R`### O que usar
| Dado | Solução | Observações |
|---|---|---|
| **Preferências e pequenos blobs** | **AsyncStorage (chave-valor assíncrono, só strings)** | **sem criptografia; limite prático de tamanho; sem consultas** |
| **Dados relacionais e consultas** | **§expo-sqlite§ (SQLite), WatermelonDB, Realm, op-sqlite** | **transações, índices, migrações** |
| **Segredos (tokens, chaves)** | **§expo-secure-store§ / Keychain (iOS) / Keystore (Android)** | **limites de tamanho; só valores pequenos** |
| **Arquivos grandes** | **§expo-file-system§; guarde o caminho no banco** | **cache de imagens** |
| **Rápido e síncrono** | **MMKV** | **chave-valor nativo, muito mais rápido que AsyncStorage** |

### AsyncStorage (medido com o mock)
**API: §setItem(chave, string)§, §getItem§, §removeItem§, §multiSet§/§multiGet§, §getAllKeys§, §clear§.** **Tudo é string: serialize com §JSON.stringify§ e leia com §JSON.parse§.** **Medido: §setItem('n', JSON.stringify(3))§ e depois §typeof await getItem('n')§ → "string"; chave inexistente → §null§; §getAllKeys§ → §["a","b","n","tema"]§; após §removeItem('tema')§ → §null§.** **O AsyncStorage é assíncrono e não transacional: duas gravações concorrentes na mesma chave podem se sobrepor (a última vence); para estruturas inteiras, serialize um único objeto.**

### Versionar e migrar formatos (medido)
**O dado salvo sobrevive às versões do app: guarde uma chave de versão (§v§) e migre ao iniciar.** **Medido: com §v = 1§ e §usuario = {"nome":"Ana"}§, a migração para 2 aplicou §1→2§ e acrescentou §tema: "claro"§ → §{"nome":"Ana","tema":"claro"}§.** **Regras: migrações em ordem e idempotentes, nunca editar migrações publicadas, testar a partir de cada versão anterior e tratar JSON corrompido (try/catch com valor padrão).** **A mesma lógica vale para SQLite (§PRAGMA user_version§).**

### SQLite com expo-sqlite
**§expo-sqlite§ oferece uma API assíncrona e síncrona sobre o SQLite nativo: §openDatabaseAsync§, §execAsync§, §runAsync§, §getAllAsync§, §withTransactionAsync§.** **As regras são as da C10.7/10: transações/lotes para gravar muitas linhas (medido no Flutter: 5.826 ms uma a uma, 245 ms em transação e 32 ms em batch), consultas PARAMETRIZADAS (§?§: a concatenação devolveu todos os usuários no teste de injeção) e migrações por versão.** **Não executado aqui: depende do módulo nativo (o pacote foi instalado e o plugin de configuração adicionado, mas não carregado em Jest).**

### SecureStore e segredos
**§SecureStore.setItemAsync(chave, valor)§ guarda em Keychain/Keystore; use para tokens de acesso/renovação e chaves derivadas, não para dados grandes.** **Não coloque segredos em AsyncStorage, em variáveis §EXPO_PUBLIC_§ nem no código (C10.7/20).** **Biometria: §requireAuthentication§ (não executado).** **Backup e migração entre dispositivos: o Keychain pode ou não sincronizar; planeje o login após restauração.**

### Estado persistido
**Stores (Zustand/Redux) têm *middlewares* de persistência (§persist§) sobre AsyncStorage/MMKV: hidrate antes de renderizar (tela de carregamento) e versione o estado persistido.** **Cuidado com dados sensíveis na persistência da store.**

### Testes
**AsyncStorage: o mock oficial (§jest/async-storage-mock§) em memória; SQLite: banco em memória de teste (node:sqlite ou better-sqlite3 para lógica de SQL) ou integração em dispositivo; SecureStore: mock.** **Teste migrações e dados corrompidos.**

### Boas práticas
- **Escolha o armazenamento pelo dado; segredos só no seguro.**
- **Serialize e valide ao ler; trate JSON corrompido.**
- **Versione e teste migrações.**
- **Transações e consultas parametrizadas no SQLite.**
- **Considere MMKV para caminhos quentes.**
- **Evite persistir dados sensíveis em stores.**

### Executado e não executado
**Executado:** **AsyncStorage (mock), migração de formato 1→2, JWT puro (rn-08).** **Não executado:** **expo-sqlite e SecureStore nativos, MMKV, persist de stores, biometria.**`,
  concepts: [
    { term: 'AsyncStorage', def: 'Armazenamento chave-valor assíncrono e não criptografado do React Native.' },
    { term: 'expo-sqlite', def: 'Módulo do Expo que fornece o SQLite nativo.' },
    { term: 'SecureStore', def: 'Módulo do Expo que guarda valores no Keychain ou no Keystore.' },
    { term: 'MMKV', def: 'Armazenamento chave-valor nativo rápido e síncrono.' },
    { term: 'Migração', def: 'Alteração versionada do formato ou esquema dos dados persistidos.' },
    { term: 'Hidratação', def: 'Carregamento do estado persistido ao iniciar o app.' },
    { term: 'Keychain/Keystore', def: 'Armazenamentos seguros de segredos do iOS e do Android.' },
    { term: 'Consulta parametrizada', def: 'Consulta em que os valores são passados separadamente do texto SQL.' }
  ],
  examples: R`**Analogia:** **o armário, o arquivo e o cofre.** **AsyncStorage é o armário de bilhetes (tudo vira texto); SQLite é o arquivo com fichas e índices; SecureStore é o cofre pequeno. Mudar o formato dos bilhetes entre versões exige a "migração" para os antigos continuarem legíveis.**

**Exemplo concreto (executado):** **getItem devolveu string; ausente → null; migração 1→2 → {"nome":"Ana","tema":"claro"}.**`,
  code: [{ title: 'Persistência versionada (armazenamento.test.js)', lang: 'javascript', code: R`async function migrar(alvo) {
  let v = Number(await AsyncStorage.getItem('v') || 0);
  while (v < alvo) { v++; if (v === 2) { const u = JSON.parse(await AsyncStorage.getItem('usuario')); u.tema = 'claro'; await AsyncStorage.setItem('usuario', JSON.stringify(u)); } await AsyncStorage.setItem('v', String(v)); }
}`, notes: [{ l: 3, t: 'Uma migração por versão.' }] }],
  bestPractices: ['Armazenamento pelo tipo de dado.', 'Segredos no SecureStore.', 'Serialize, valide e trate corrupção.', 'Versione e teste migrações.', 'Transações e parâmetros no SQLite.', 'MMKV para leituras quentes.', 'Hidrate antes de renderizar.'],
  mistakes: ['Tokens no AsyncStorage.', 'Objetos grandes em chave-valor.', 'Sem migração entre versões.', 'JSON.parse sem try/catch.', 'Gravações concorrentes na mesma chave.', 'Concatenar SQL.', 'Persistir tudo da store.'],
  market: R`**Persistência e segurança local aparecem em toda revisão de app com login;** **distinguir os três armazenamentos** **é pergunta frequente.**`,
  summary: R`AsyncStorage guarda strings sem criptografia (o número serializado voltou como string; ausente → null; getAllKeys listou as chaves), SQLite (expo-sqlite) atende dados relacionais com transações e consultas parametrizadas, e o SecureStore guarda segredos pequenos no Keychain/Keystore. Uma migração de formato 1→2 adicionou tema: "claro" ao usuário salvo. Versione e teste migrações e trate JSON corrompido. expo-sqlite e SecureStore nativos, MMKV e biometria não foram executados.`,
  refs: [REF.asyncStorage, REF.expoSqlite, REF.expoSecure, REF.expo],
  cards: [
    { q: 'O que getItem devolve no AsyncStorage?', a: 'Sempre string (ou null se ausente): serialize e desserialize.' },
    { q: 'Onde guardar um token?', a: 'No SecureStore (Keychain/Keystore), nunca no AsyncStorage.' },
    { q: 'Como evitar perda de dados entre versões?', a: 'Chave de versão e migrações ordenadas e testadas.' },
    { q: 'Quando preferir SQLite?', a: 'Para dados relacionais com consultas, índices e transações.' }
  ]
}),
L({
  id: 'rn-07', moduleId: 'm3', order: 7, minutes: 70, tags: ['push', 'expo-notifications', 'FCM', 'APNs', 'token', 'permissões', 'canais'],
  title: 'Push Notifications com Expo: tokens, permissões, canais e tratamento seguro de payloads (modelo executado)',
  objectives: ['Explicar a cadeia de push (token, serviço de push da Expo, FCM/APNs) e os tipos de mensagem', 'Pedir permissão no momento certo e configurar canais no Android', 'Tratar payloads e rotas como entrada externa, com deduplicação', 'Saber o que depende de dispositivo, conta e credenciais'],
  intro: R`**O push móvel é entregue por FCM (Android) e APNs (iOS); o Expo oferece um serviço intermediário e a biblioteca §expo-notifications§.** **NADA da entrega foi executado aqui (sem dispositivo, sem credenciais FCM/APNs, sem conta Expo).** **O que vale em qualquer pilha (e já foi executado em Dart puro na C10.7/18) é o tratamento seguro do payload: validar o formato, aceitar só rotas internas e deduplicar por §messageId§ (4 entregas → 2 processadas).**`,
  theory: R`### A cadeia
**1. O app pede permissão e obtém um *token*: §Notifications.getExpoPushTokenAsync()§ (token Expo) ou o token nativo do dispositivo (§getDevicePushTokenAsync§). 2. Envia o token ao SEU servidor. 3. O servidor envia a mensagem ao serviço de push da Expo (§https://exp.host/--/api/v2/push/send§) ou diretamente ao FCM/APNs. 4. O serviço entrega ao dispositivo. 5. O app trata em primeiro plano, segundo plano ou ao tocar.** **Credenciais: chaves FCM (Google) e APNs (Apple) configuradas no EAS; o simulador iOS não recebe push remoto (precisa de dispositivo físico). Nada disso foi executado.**

### Permissão (C10.1/04)
**Android 13+: §POST_NOTIFICATIONS§ em tempo de execução; iOS: autorização uma única vez.** **§Notifications.requestPermissionsAsync()§ no momento do contexto, explicando o benefício, com alternativa (central de mensagens no app).** **Canais (Android 8+): §setNotificationChannelAsync('pedidos', { name, importance })§: o usuário silencia por canal; crie os canais antes de pedir o token.**

### Tipos de mensagem e entrega
**Notificação (título/corpo: o sistema exibe em segundo plano) e dados (o app trata; no iOS, silenciosas têm restrições e sem garantia).** **Prioridade normal x alta; TTL; colapso por chave; limite de payload (≈ 4 KB).** **Push é *gatilho*, não transporte confiável: sincronize os dados no app (C10.1/05).** **Handler em primeiro plano: §Notifications.setNotificationHandler§ decide se mostra alerta/som; listeners: §addNotificationReceivedListener§ (chegada) e §addNotificationResponseReceivedListener§ (toque do usuário).**

### Tratamento seguro do payload (executado na C10.7/18 e aqui como regra)
**Todo payload é entrada externa não confiável: (1) valide o formato; (2) aceite só rotas internas (§/pedido/42§), nunca URLs arbitrárias; (3) deduplique por id (4 entregas → 2 processadas); (4) não coloque dados sensíveis no corpo (tela de bloqueio): envie um id e busque o conteúdo autenticado; (5) ao abrir por toque, navegue pelo mesmo roteador com proteção de rotas (aula 3).** **Credenciais do serviço de envio ficam só no servidor.**

### Notificações locais
**§scheduleNotificationAsync§ agenda notificações locais (lembretes) sem servidor; permissão idêntica; úteis para offline.** **Limites de agendamento do sistema (iOS: 64 notificações pendentes: verifique a documentação atual).** **Não executadas.**

### Testes sem dispositivo
**Teste o tratamento do payload (função pura), o roteamento e a deduplicação; mocke §expo-notifications§ para o fluxo de permissão e listeners; o envio real: console/ferramenta de push da Expo e dispositivos físicos (não executados).**

### Checklist de uma implementação de push
- **A permissão é pedida em contexto, com alternativa dentro do app?**
- **O token é enviado ao servidor e atualizado; tokens inválidos são removidos?**
- **O canal do Android existe antes de pedir o token?**
- **O handler decide se exibe em primeiro plano; o toque navega por uma rota validada?**
- **O servidor usa credenciais só no backend e trata erros por código (token inválido, limite de taxa)?**
- **Há deduplicação por id e nenhum dado sensível no corpo?**

### Boas práticas
- **Peça permissão no contexto; ofereça alternativa.**
- **Payload é entrada externa: valide, restrinja rotas, deduplique.**
- **Push como gatilho de sincronização.**
- **Canais por categoria (Android).**
- **Sem dados sensíveis no corpo.**
- **Credenciais só no servidor; remova tokens inválidos.**

### Executado e não executado
**Executado:** **nenhuma entrega; regras de tratamento de payload (modelo da C10.7/18).** **Não executado:** **expo-notifications, tokens, FCM/APNs, canais, notificações locais, dispositivos.**`,
  concepts: [
    { term: 'Token de push', def: 'Identificador do app em um dispositivo usado para endereçar notificações.' },
    { term: 'Serviço de push da Expo', def: 'Intermediário que encaminha mensagens ao FCM e ao APNs.' },
    { term: 'Canal de notificação', def: 'Categoria do Android configurável pelo usuário.' },
    { term: 'Notification handler', def: 'Função que decide como exibir notificações recebidas em primeiro plano.' },
    { term: 'Mensagem de dados', def: 'Push tratado pelo app que pode não exibir nada.' },
    { term: 'Deduplicação', def: 'Descarte de mensagens repetidas por id.' },
    { term: 'TTL', def: 'Tempo de vida de uma mensagem antes de expirar.' },
    { term: 'Notificação local', def: 'Notificação agendada pelo próprio app sem servidor.' }
  ],
  examples: R`**Analogia:** **o carteiro e a campainha.** **O push é o carteiro tocando a campainha (ou deixando um bilhete): pode tocar duas vezes pelo mesmo aviso, atrasar ou se perder; você confere remetente e endereço antes de abrir e não deixa documentos sensíveis à vista.**

**Exemplo concreto (modelo, executado em Dart na C10.7/18):** **notificação com rota /pedido/42 → aceita; rota externa → ignorada; 4 entregas com 2 ids → 2 processadas.**`,
  code: [{ title: 'Handler e listener (conceitual, não executado)', lang: 'javascript', code: R`Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }) });
Notifications.addNotificationResponseReceivedListener((resp) => {
  const rota = resp.notification.request.content.data?.rota;
  if (typeof rota === 'string' && rota.startsWith('/')) router.push(rota);   // só rotas internas
});`, notes: [{ l: 4, t: 'Payload é entrada externa.' }] }],
  bestPractices: ['Permissão no contexto.', 'Validar payload e restringir rotas.', 'Deduplicar por id.', 'Push como gatilho.', 'Canais Android por categoria.', 'Sem dados sensíveis no corpo.', 'Credenciais no servidor.'],
  mistakes: ['Pedir permissão na abertura.', 'Navegar para qualquer URL do payload.', 'Assumir entrega garantida.', 'Dados sensíveis na notificação.', 'Credenciais no app.', 'Não remover tokens inválidos.', 'Esquecer os canais no Android.'],
  market: R`**Push é central em retenção, mas também é superfície de ataque;** **tratar o payload como entrada externa** **é sinal de maturidade.**`,
  summary: R`Push em Expo: o app obtém um token (expo-notifications), envia-o ao servidor, que envia ao serviço da Expo/FCM/APNs; a permissão exige contexto (POST_NOTIFICATIONS no Android 13+, uma única chance no iOS) e canais no Android. Mensagens de dados e de notificação são gatilhos sem garantia de entrega. O payload é entrada externa: validar, aceitar só rotas internas, deduplicar (4 entregas → 2) e não incluir dados sensíveis. Nada foi executado com FCM/APNs, tokens, canais ou dispositivos.`,
  refs: [REF.expoNotifications, REF.eas, REF.expo],
  cards: [
    { q: 'O push é transporte confiável?', a: 'Não: é gatilho sem garantia; sincronize os dados no app.' },
    { q: 'Como tratar a rota do payload?', a: 'Aceitar só rotas internas e validar; o payload é entrada externa.' },
    { q: 'Para que servem os canais do Android?', a: 'Categorias que o usuário pode silenciar individualmente.' },
    { q: 'O simulador iOS recebe push remoto?', a: 'Não: exige dispositivo físico.' }
  ]
}),
L({
  id: 'rn-08', moduleId: 'm3', order: 8, minutes: 80, tags: ['autenticação', 'OAuth', 'PKCE', 'JWT', 'tokens', 'refresh', 'SecureStore', 'expo-auth-session'],
  title: 'Autenticação: OAuth 2.0 com PKCE, JWT, renovação de tokens e armazenamento seguro (lógica executada)',
  objectives: ['Explicar o fluxo OAuth 2.0 Authorization Code com PKCE para apps móveis', 'Decodificar JWTs e tratar expiração com margem, sabendo que a verificação é do servidor', 'Projetar a renovação de tokens e o logout, guardando segredos no armazenamento seguro', 'Distinguir o que foi executado (lógica de token) do que depende de provedores e dispositivo'],
  intro: R`**Autenticação em apps móveis segue o padrão: abrir o navegador do sistema no provedor de identidade, receber um código e trocá-lo por tokens, guardados no armazenamento seguro.** **Executado (Jest, lógica pura): um JWT de teste foi decodificado (§sub = u1§); com expiração em 60 s e margem de 30 s, o token era válido no instante inicial e **estava expirado após 40 s** (margem aplicada); um token malformado foi rejeitado ("JWT malformado"). O fluxo OAuth real, o SecureStore e o provedor NÃO foram executados.**`,
  theory: R`### OAuth 2.0 + PKCE em apps
**Em apps públicos (que não guardam segredo) o fluxo recomendado é *Authorization Code com PKCE* (RFC 7636): (1) o app gera um *code_verifier* aleatório e o *code_challenge* (SHA-256 do verifier); (2) abre o navegador do sistema (§expo-auth-session§/§expo-web-browser§, ASWebAuthenticationSession/Custom Tabs) na URL de autorização com o challenge; (3) o usuário autentica no provedor; (4) o provedor redireciona ao app (deep link/redirect URI) com um *code*; (5) o app troca o code + verifier por *access token* e *refresh token*.** **NÃO use WebViews embutidas para login (phishing e bloqueio dos provedores) nem o fluxo implícito.** **Provedores: Auth0, Okta, Keycloak, Cognito, Firebase Auth, Google/Apple (Sign in with Apple é exigido quando há logins sociais no iOS).** **Nada executado.**

### JWT: o que o cliente pode e não pode fazer (executado)
**Um JWT tem três partes (§cabeçalho.payload.assinatura§, base64url).** **O cliente pode DECODIFICAR o payload (ex.: §sub§, §exp§) para decidir quando renovar; NUNCA deve confiar nele para autorização (qualquer um pode forjar um token com assinatura falsa: o teste usou "assinatura-falsa"): quem VERIFICA a assinatura é o servidor.** **Medido (§auth.test.js§): decodificação → §sub = u1§; §exp = agora + 60§ com margem de 30 s: expirado no instante inicial? **false**; após 40 s? **true**; §decodificar('abc')§ → "JWT malformado".** **A margem evita enviar um token que expira "no caminho".**

### Renovação de tokens
**Access token de vida curta (minutos) + refresh token de vida longa.** **Padrões: renovar proativamente (antes de expirar, com margem) ou reativamente (na resposta 401, tentar o refresh UMA vez e repetir a requisição).** **Cuidado com corridas: várias requisições simultâneas com 401 não devem disparar vários refreshes (serialize com uma promessa compartilhada).** **Refresh token *rotativo* (cada uso gera um novo e invalida o anterior) reduz o risco de roubo; falha de refresh → logout e volta ao login.**

### Armazenamento e logout
**Tokens em SecureStore/Keychain/Keystore (aula 6), nunca em AsyncStorage ou em stores persistidas em texto.** **Logout: apagar tokens, limpar caches pessoais, cancelar requisições, descartar o escopo da sessão (C10.8/5), e, quando houver, revogar o refresh token no servidor.** **Biometria para desbloquear o app (não substitui a autenticação do servidor).** **Dados em cache de um usuário não podem vazar para o seguinte.**

### Segurança
- **PKCE sempre; state e nonce contra CSRF e replay; redirect URIs registradas exatas.**
- **Escopos mínimos; tokens de vida curta; TLS.**
- **Não logue tokens; cuidado com capturas de tela e backups.**
- **Autorização no servidor em toda requisição (BOLA/IDOR: C7).**
- **Detecção de root/jailbreak é parcial: não substitui o servidor.**
- **Segredos do cliente OAuth não existem em apps públicos.**

### Testando
**Teste a lógica de token (decodificação, expiração, serialização de refresh) com funções puras e relógio injetado (como feito); mocke o provedor para o fluxo; o login real e o armazenamento seguro exigem dispositivo e conta (não executados).**

### Boas práticas
- **Authorization Code + PKCE no navegador do sistema.**
- **Cliente apenas decodifica; o servidor verifica.**
- **Renovar com margem e uma única renovação concorrente.**
- **Tokens no armazenamento seguro; logout completo.**
- **Escopos mínimos e state/nonce.**
- **Testar a lógica de token com relógio injetado.**

### Executado e não executado
**Executado:** **decodificação e expiração de JWT, token malformado.** **Não executado:** **OAuth/PKCE, expo-auth-session, SecureStore, provedores, biometria, refresh rotativo.**`,
  concepts: [
    { term: 'PKCE', def: 'Extensão do OAuth que protege o fluxo do código de autorização em clientes públicos.' },
    { term: 'JWT', def: 'Token em três partes base64url com claims e assinatura.' },
    { term: 'Access token', def: 'Credencial de vida curta usada nas requisições à API.' },
    { term: 'Refresh token', def: 'Credencial de vida longa usada para obter novos access tokens.' },
    { term: 'Redirect URI', def: 'Endereço para o qual o provedor devolve o usuário após a autenticação.' },
    { term: 'Refresh rotativo', def: 'Esquema em que cada renovação gera um novo refresh token e invalida o anterior.' },
    { term: 'state / nonce', def: 'Valores aleatórios que protegem contra CSRF e reprodução no OAuth.' },
    { term: 'Sign in with Apple', def: 'Login da Apple exigido quando o app oferece outros logins sociais no iOS.' }
  ],
  examples: R`**Analogia:** **o ingresso do show.** **O JWT é o ingresso impresso: você pode ler a data e a poltrona (decodificar), mas só a portaria (servidor) sabe se não é falsificado. Ele vale por poucos minutos; o cartão de sócio (refresh token) fica no cofre e renova o ingresso quando a portaria recusa.**

**Exemplo concreto (executado):** **sub = u1; exp = agora+60 com margem 30: expirado? false; após 40 s: true; "abc" → JWT malformado.**`,
  code: [{ title: 'Decodificar e checar expiração (auth.test.js)', lang: 'javascript', code: R`function decodificar(t) { const p = t.split('.'); if (p.length !== 3) throw new Error('JWT malformado'); return JSON.parse(Buffer.from(p[1], 'base64url').toString()); }
function expirado(t, agora, margem = 30) { return decodificar(t).exp - margem <= agora; }   // só para decidir quando renovar`, notes: [{ l: 2, t: 'Não confie no conteúdo para autorização.' }] }],
  bestPractices: ['Code + PKCE no navegador do sistema.', 'Só o servidor verifica o token.', 'Renovação com margem e sem concorrência.', 'Tokens no armazenamento seguro.', 'Logout completo e escopos mínimos.', 'state e nonce.', 'Testar com relógio injetado.'],
  mistakes: ['Login em WebView embutida.', 'Confiar no JWT decodificado no cliente.', 'Tokens em AsyncStorage.', 'Vários refreshes simultâneos.', 'Logout sem limpar caches.', 'Segredo de cliente no app.', 'Logar tokens.'],
  market: R`**Autenticação segura em mobile é requisito de vagas e de revisões de segurança;** **explicar PKCE e o papel do cliente com JWT** **é pergunta comum.**`,
  summary: R`Apps móveis usam Authorization Code com PKCE no navegador do sistema e guardam access e refresh tokens no armazenamento seguro; o cliente só decodifica o JWT para decidir a renovação, e o servidor o verifica. Executado (lógica pura): sub = u1; com exp = agora+60 e margem de 30 s o token estava válido no início e expirado após 40 s; um token malformado foi rejeitado. A renovação deve ser proativa ou reativa com uma única renovação concorrente, o logout limpa tudo. OAuth real, expo-auth-session, SecureStore e provedores não foram executados.`,
  refs: [REF.expoAuth, REF.expoSecure, REF.rn],
  cards: [
    { q: 'Qual o fluxo OAuth recomendado para apps móveis?', a: 'Authorization Code com PKCE, no navegador do sistema.' },
    { q: 'O cliente pode confiar no payload do JWT?', a: 'Não para autorização: ele só decodifica para saber quando renovar; o servidor verifica.' },
    { q: 'Por que usar margem na expiração?', a: 'Para não enviar um token que expira durante a requisição (expirado após 40 s com margem de 30 s).' },
    { q: 'Onde guardar os tokens?', a: 'No SecureStore (Keychain/Keystore).' }
  ]
}),
L({
  id: 'rn-09', moduleId: 'm4', order: 9, minutes: 85, tags: ['nova arquitetura', 'Fabric', 'TurboModules', 'JSI', 'módulos nativos', 'Codegen', 'config plugins', 'Expo Modules'],
  title: 'Módulos nativos e a nova arquitetura do React Native: JSI, Fabric, TurboModules, Expo Modules e config plugins',
  objectives: ['Explicar a arquitetura antiga (ponte assíncrona) e a nova (JSI, Fabric, TurboModules)', 'Escolher entre bibliotecas existentes, Expo Modules e TurboModules próprios', 'Usar config plugins para alterar a configuração nativa sem editar pastas', 'Reconhecer o que só um build nativo e um dispositivo verificam'],
  intro: R`**O React Native evoluiu de uma *ponte* assíncrona (JSON serializado entre JS e nativo) para a *nova arquitetura*: JSI (o JavaScript chama código C++/nativo diretamente), Fabric (renderizador) e TurboModules (módulos nativos carregados sob demanda e tipados).** **No laboratório (RN 0.88.1) a versão usada já traz a nova arquitetura como padrão, mas NADA foi executado em dispositivo: esta aula é baseada na documentação oficial e o que foi medido é o empacotamento (bundle Hermes de 1,49 MB com 591 módulos).**`,
  theory: R`### Arquitetura antiga x nova
| | Antiga | Nova |
|---|---|---|
| **Comunicação JS ↔ nativo** | **ponte assíncrona que serializa mensagens em JSON** | **JSI: referências diretas a objetos C++ (síncrono possível), sem serialização** |
| **UI** | **renderizador antigo com ponte** | **Fabric: árvore de renderização em C++ compartilhada, renderização síncrona quando preciso (concorrência do React 18/19)** |
| **Módulos nativos** | **todos carregados na partida (NativeModules)** | **TurboModules: carregados sob demanda, tipados por Codegen** |
| **Contratos** | **strings e convenções** | **especificações tipadas (TypeScript/Flow) → código gerado** |
**Ganhos documentados: partida mais rápida (módulos sob demanda), chamadas nativas síncronas e sem serialização, melhor integração com recursos concorrentes do React (transições, Suspense).** **Custo: bibliotecas precisam suportar a nova arquitetura (a maioria das populares já suporta); migração de módulos próprios.** **Não medido aqui (exige dispositivo e builds nativos).**

### Hermes
**Hermes é o motor JS padrão: o bundle é compilado em *bytecode* no build (medido: §.hbc§ de 1.491.911 bytes para Android e 1.486.947 bytes para iOS), eliminando o parse do JS na partida e reduzindo memória.** **Para depurar: Hermes debugger (Chrome DevTools) e profiler (não executados).**

### Três caminhos para código nativo
1. **Biblioteca pronta (a primeira opção):** **Expo SDK e comunidade: câmera, mapas, arquivos... verifique manutenção e suporte à nova arquitetura.**
2. **Expo Modules API:** **escrever módulos em Kotlin e Swift com uma API declarativa (definições de funções, eventos e views), sem tocar no Codegen nem no C++; multiplataforma e compatível com a nova arquitetura; exige development build.**
3. **TurboModule/Fabric Component próprios:** **especificação tipada (§NativeMeuModulo.ts§) → Codegen gera as interfaces C++/Java/ObjC; você implementa em Kotlin/Java e Swift/ObjC++; máxima flexibilidade e mais cerimônia.**
**Comparação com Flutter: lá o equivalente são platform channels (C10.7/19: MethodChannel simulado em teste, Kotlin compilado no APK) e Pigeon/FFI. Em RN, o JS chama o módulo pelo JSI.** **Não executados aqui.**

### Config plugins e Continuous Native Generation
**Um *config plugin* é uma função (§withInfoPlist§, §withAndroidManifest§...) que altera os arquivos nativos durante o §expo prebuild§: permissões (§NSCameraUsageDescription§, §<uses-permission>§), esquemas de URL, *entitlements*, serviços do Firebase, etc.** **Assim as pastas §android/§ e §ios/§ são geradas e descartáveis (CNG), e as customizações vivem em JavaScript versionável.** **No laboratório o §npx expo install expo-sqlite§ adicionou o plugin ao §app.json§ ("Added config plugin: expo-sqlite").** **Quando editar as pastas nativas diretamente: integrações muito específicas (e então o projeto vira "bare").**

### Threads, tarefas pesadas e JSI
**A thread de JS executa o React e seu código; a thread da UI desenha; módulos nativos podem usar outras threads.** **Trabalho pesado de JS (parsing de 5 MB levou 41–43 ms no V8) bloqueia eventos e toques: mova para módulos nativos assíncronos, *worklets* (Reanimated: animações e gestos na thread de UI, sem a thread de JS) ou chunks.** **Não existem "isolates" como no Dart (C10.6/7) no JS padrão do RN; há bibliotecas de workers (react-native-worklets, threads) não executadas.**

### Verificação e testes
**O código nativo exige build nativo (EAS Build ou Android Studio/Xcode) e dispositivo; testes de unidade nativos (JUnit/XCTest) para a lógica; no JS, mocke o módulo (§jest.mock§) e teste o uso.** **Verifique a compatibilidade de bibliotecas com a nova arquitetura e o SDK (§expo-doctor§: medido, apontou a diferença de patch do react).**

### Boas práticas
- **Prefira bibliotecas mantidas; avalie Expo Modules antes de TurboModules.**
- **Use config plugins em vez de editar pastas nativas.**
- **Mantenha o SDK/RN atualizados e rode expo-doctor.**
- **Evite trabalho pesado na thread de JS; use módulos assíncronos e worklets.**
- **Mocke módulos nativos nos testes de JS; teste a lógica nativa com testes nativos.**

### Executado e não executado
**Executado:** **empacotamento (bundle Hermes), expo-doctor, plugin do expo-sqlite adicionado.** **Não executado:** **build nativo, JSI/Fabric/TurboModules em execução, Expo Modules, Codegen, Hermes profiler.**`,
  concepts: [
    { term: 'JSI', def: 'Interface que permite ao JavaScript chamar código nativo diretamente, sem a ponte serializada.' },
    { term: 'Fabric', def: 'Renderizador da nova arquitetura do React Native.' },
    { term: 'TurboModule', def: 'Módulo nativo da nova arquitetura carregado sob demanda e tipado.' },
    { term: 'Codegen', def: 'Gerador de código a partir das especificações tipadas de módulos e componentes.' },
    { term: 'Expo Modules API', def: 'API para escrever módulos nativos em Kotlin e Swift de forma declarativa.' },
    { term: 'Config plugin', def: 'Função que altera a configuração nativa durante o prebuild.' },
    { term: 'CNG', def: 'Continuous Native Generation: pastas nativas geradas a partir da configuração.' },
    { term: 'Worklet', def: 'Função JavaScript executada na thread de UI por bibliotecas como o Reanimated.' }
  ],
  examples: R`**Analogia:** **o telefone entre dois departamentos versus a sala compartilhada.** **A ponte antiga é escrever bilhetes e entregar de um departamento ao outro (serialização). O JSI é uma sala compartilhada em que os dois lados veem os mesmos objetos. O TurboModule é chamar o especialista só quando precisa, em vez de manter todos de plantão na partida.**

**Exemplo concreto (executado, só o empacotamento):** **bundle Hermes de 1.491.911 bytes (Android) com 591 módulos; plugin do expo-sqlite adicionado ao app.json.**`,
  code: [{ title: 'Config plugin no app.json (resultado do expo install)', lang: 'json', code: R`{ "expo": { "name": "lab-rn", "plugins": ["expo-sqlite"], "ios": { "bundleIdentifier": "lab.academia.rn" }, "android": { "package": "lab.academia.rn" } } }`, notes: [{ l: 1, t: 'O plugin altera a configuração nativa no prebuild.' }] }],
  bestPractices: ['Bibliotecas mantidas primeiro; Expo Modules antes de TurboModules.', 'Config plugins e CNG.', 'Mantenha SDK e RN atualizados; rode expo-doctor.', 'Trabalho pesado fora da thread de JS.', 'Mocke módulos nativos em testes de JS.', 'Teste a lógica nativa com testes nativos.', 'Verifique o suporte à nova arquitetura.'],
  mistakes: ['Editar android/ios à mão por hábito.', 'Bibliotecas sem manutenção.', 'Trabalho pesado na thread de JS.', 'Misturar versões incompatíveis.', 'Achar que o JS substitui testes nativos.', 'Ignorar a nova arquitetura ao migrar.', 'Módulos próprios sem especificação tipada.'],
  market: R`**Saber quando escrever código nativo e como integrá-lo é o que diferencia times de RN maduros;** **JSI, Fabric e TurboModules são tema de entrevistas.**`,
  summary: R`A nova arquitetura do React Native troca a ponte serializada por JSI (chamadas diretas), Fabric (renderizador) e TurboModules (módulos sob demanda tipados por Codegen); o Hermes compila o JS em bytecode (medido: 1.491.911 bytes e 591 módulos). Para código nativo: bibliotecas prontas, Expo Modules API (Kotlin/Swift) ou TurboModules próprios; config plugins e CNG evitam editar pastas nativas (o expo install adicionou o plugin do expo-sqlite). Trabalho pesado de JS bloqueia a thread de JS: use módulos assíncronos e worklets. Builds nativos, JSI/Fabric em execução, Expo Modules e Codegen não foram executados.`,
  refs: [REF.rnArch, REF.rnNative, REF.hermes, REF.expo],
  cards: [
    { q: 'O que o JSI muda em relação à ponte antiga?', a: 'O JS chama código nativo diretamente, sem serializar mensagens em JSON.' },
    { q: 'O que é um config plugin?', a: 'Função que altera a configuração nativa durante o prebuild, evitando editar as pastas android/ios.' },
    { q: 'Qual a ordem de preferência para código nativo?', a: 'Biblioteca mantida, Expo Modules API e só então TurboModules próprios.' },
    { q: 'Qual o papel do Hermes?', a: 'Executar o JS como bytecode pré-compilado: partida mais rápida e menos memória.' }
  ]
}),
L({
  id: 'rn-10', moduleId: 'm4', order: 10, minutes: 85, tags: ['performance', 'FlatList', 'Hermes', 'Reanimated', 'memo', 'thread de JS', 'bundle', 'profiling'],
  title: 'Performance mobile em React Native: thread de JS, listas, re-renders, animações e tamanho do bundle, com o que foi medido',
  objectives: ['Entender as duas threads (JS e UI) e o que bloqueia cada uma', 'Otimizar listas, re-renders e animações com ferramentas adequadas', 'Medir o bundle e o custo de parsing e saber o que exige dispositivo e profiler', 'Aplicar um roteiro de diagnóstico baseado em medição'],
  intro: R`**Desempenho em RN depende de manter a thread de JS livre e a de UI fluida.** **Medido sem dispositivo: a §FlatList§ renderizou 10 de 10.000 itens (a §ScrollView§, 2.000 de 2.000); o §React.memo§ cortou 11 renders para 1; um contexto sem seletores re-renderizou o consumidor de §a§ 11 vezes em 10 mudanças de §b§; e o bundle Hermes de Android tem **1,49 MB** (591 módulos, 14,9 s de empacotamento). Fluidez real (quadros por segundo), memória e partida em dispositivo NÃO foram medidas.**`,
  theory: R`### As threads
- **Thread de JS:** **executa React, seu código, regras e callbacks de toques (nas versões atuais, parte dos eventos passa por ela).** **Se ficar ocupada (> 16 ms por quadro a 60 Hz), a interface "engasga": toques atrasam e animações dirigidas por JS perdem quadros.**
- **Thread de UI (principal):** **desenha views nativas e roda animações nativas; não deve ser bloqueada por código nativo pesado.**
- **Threads de módulos nativos e de renderização (Fabric).**
**Orçamento: ≈ 16,7 ms por quadro a 60 Hz (≈ 8,3 ms a 120 Hz): mesma conta do Flutter (C10.7/17).**

### O que mais custa (e o que foi medido)
1. **Re-renders desnecessários:** **medido: filho comum 11 renders x 1 com React.memo (10 atualizações do pai); Context sem seletores: 11 renders do consumidor não interessado.** **Ferramentas: React DevTools Profiler ("why did this render"), React Compiler (memoização automática; não executado), §useMemo§/§useCallback§ com critério, seletores de store, dividir componentes.**
2. **Listas:** **FlatList (10 de 10.000) com §keyExtractor§, §getItemLayout§ (alturas fixas), §initialNumToRender§ (50 renderizou 50), §windowSize§, §removeClippedSubviews§, itens leves e memoizados; evite ScrollView com muitos filhos (2.000 → 2.000); FlashList recicla células (não executado).** **Imagens: tamanho e cache adequados (expo-image), evitar imagens enormes.**
3. **Animações:** **use Reanimated (worklets na thread de UI) e o §useNativeDriver§ do Animated: a animação não depende da thread de JS e continua fluida mesmo com JS ocupado; gestos com react-native-gesture-handler.** **Não executados (exigem dispositivo).**
4. **Trabalho pesado de JS:** **parsing de JSON (5,0 MB: 41–43 ms no V8; no Hermes de um celular, maior, não medido), ordenações e filtros em listas grandes: mova para fora do caminho de renderização (§useMemo§ com dependências corretas, paginação, módulos nativos, workers).**
5. **Partida:** **bundle em bytecode Hermes (medido 1,49 MB); evite importar bibliotecas grandes na partida, use *lazy loading* de telas (Expo Router faz por rota) e inline requires; splash enquanto carrega.** **Tempo de partida a frio em dispositivo: não medido.**
6. **Memória:** **listas virtualizadas, imagens redimensionadas, limpar listeners (useEffect cleanup), cuidado com closures que retêm dados.**

### Tamanho do app e do bundle
**Medido: bundle JS (Hermes) de 1,49 MB com 591 módulos (app mínimo); cada dependência acrescenta (verifique com §expo-atlas§/source-map-explorer: não executados).** **O tamanho do APK/IPA inclui o runtime nativo (Hermes e bibliotecas do RN) e as ABIs; não medido neste laboratório (sem build nativo): não compare com os 15,3 MB do APK arm64 do Flutter (C10.7/17) sem medir um app equivalente (a C10.5 declara essa limitação).** **Reduza: remova dependências, imagens otimizadas, App Bundle/split por ABI no Android.**

### Medir de verdade
**Ferramentas oficiais (não executadas): React DevTools Profiler, Hermes sampling profiler, Flipper/Perf Monitor (FPS de JS e UI), Android Studio Profiler, Instruments (iOS), *systrace*; monitore *crash-free* e métricas reais (Sentry/Firebase Performance).** **Sempre em build de release, em dispositivo modesto: o modo de desenvolvimento é muito mais lento (verificações e bundle sem otimização).** **Os testes de Jest contam renders, não medem fluidez.**

### Roteiro de diagnóstico
1. **Reproduzir em build de release num aparelho modesto.**
2. **Perf Monitor: quadros de JS ou de UI abaixo do esperado?**
3. **JS: Profiler/Hermes: quais componentes renderizam e por quê? Reduza renders (memo, seletores, divisão); mova trabalho pesado.**
4. **UI: listas (virtualização), imagens, sombras e transparências em excesso; animações nativas (Reanimated).**
5. **Medir antes e depois; guardar o orçamento (bundle, partida, quadros) no CI.**

### Boas práticas
- **Meça em release, em dispositivo modesto.**
- **Listas virtualizadas com chaves e itens leves.**
- **Memoize com evidência; seletores; divida componentes.**
- **Animações e gestos fora da thread de JS.**
- **Controle o bundle e o trabalho de partida.**
- **Automatize métricas e orçamentos.**

### Executado e não executado
**Executado:** **contagens de renders (FlatList, ScrollView, memo, Context), bundle Hermes (1,49 MB), JSON.parse (V8).** **Não executado:** **FPS em dispositivo, Hermes profiler, Reanimated, FlashList, React Compiler, memória e partida reais.**`,
  concepts: [
    { term: 'Thread de JS', def: 'Thread que executa o código React e a lógica do app no React Native.' },
    { term: 'Thread de UI', def: 'Thread principal que desenha as views nativas.' },
    { term: 'Reanimated', def: 'Biblioteca de animações que executa worklets na thread de UI.' },
    { term: 'useNativeDriver', def: 'Opção do Animated que delega a animação à camada nativa.' },
    { term: 'React Compiler', def: 'Compilador que aplica memoização automática em componentes React.' },
    { term: 'getItemLayout', def: 'Função que informa o tamanho fixo dos itens para acelerar a FlatList.' },
    { term: 'Perf Monitor', def: 'Indicador de quadros por segundo das threads de JS e de UI.' },
    { term: 'Bundle splitting', def: 'Divisão do código em partes carregadas sob demanda.' }
  ],
  examples: R`**Analogia:** **a cozinha com dois cozinheiros.** **O cozinheiro de JS prepara os pedidos (lógica); o da UI monta os pratos na mesa (desenho). Se o primeiro se atola cortando uma montanha de cebolas (JSON de 5 MB), os pedidos atrasam mesmo com o segundo livre; animações nativas são pratos que o segundo cozinheiro monta sozinho.**

**Exemplo concreto (executado):** **FlatList: 10 de 10.000; ScrollView: 2.000 de 2.000; memo: 1 contra 11 renders; bundle: 1,49 MB, 591 módulos.**`,
  code: [{ title: 'Lista otimizada', lang: 'javascript', code: R`const Linha = React.memo(({ item }) => <Text>{item.nome}</Text>);
<FlatList data={dados} keyExtractor={(x) => x.id} renderItem={({ item }) => <Linha item={item} />}
  getItemLayout={(_, i) => ({ length: 56, offset: 56 * i, index: i })} initialNumToRender={12} windowSize={7} />`, notes: [{ l: 1, t: 'memo + chave estável.' }, { l: 3, t: 'Alturas fixas aceleram o layout.' }] }],
  bestPractices: ['Medir em release no dispositivo.', 'FlatList com chaves, getItemLayout e itens leves.', 'Memo e seletores com evidência.', 'Animações na thread de UI.', 'Controlar bundle e partida.', 'Mover trabalho pesado para fora da thread de JS.', 'Orçamentos no CI.'],
  mistakes: ['Medir em modo de desenvolvimento.', 'ScrollView com milhares de filhos.', 'Memoizar tudo sem medir.', 'Animar com JS.', 'Parsing gigante na thread de JS.', 'Importar bibliotecas pesadas na partida.', 'Ignorar a memória.'],
  market: R`**Desempenho de listas e re-renders é o tema técnico mais cobrado em RN;** **medir com profiler e justificar com números** **separa seniores.**`,
  summary: R`Em RN a fluidez depende de manter a thread de JS livre (orçamento de ≈ 16 ms por quadro) e a de UI desenhando. Medido sem dispositivo: FlatList renderizou 10 de 10.000 itens (ScrollView 2.000 de 2.000), React.memo reduziu 11 renders a 1, o Context sem seletores re-renderizou o consumidor desinteressado 11 vezes e o bundle Hermes de Android tem 1,49 MB (591 módulos, 14,9 s). Otimize listas (keyExtractor, getItemLayout), renders (memo, seletores, React Compiler), animações (Reanimated, driver nativo) e o trabalho pesado de JS, sempre medindo em release num aparelho modesto. FPS, profilers, Reanimated, FlashList, memória e partida reais não foram executados.`,
  refs: [REF.rnPerf, REF.rnFlatList, REF.hermes, REF.reactDocs],
  cards: [
    { q: 'Por que não medir desempenho em modo de desenvolvimento?', a: 'Ele é muito mais lento (verificações e bundle sem otimização); meça em release em dispositivo modesto.' },
    { q: 'Como manter animações fluidas com a thread de JS ocupada?', a: 'Rodá-las na thread de UI (Reanimated worklets, useNativeDriver).' },
    { q: 'Quantos itens a FlatList renderizou de 10.000?', a: '10 (padrão) ou 50 com initialNumToRender=50; o ScrollView renderiza todos.' },
    { q: 'O que o React.memo evita?', a: 'Re-renders com props iguais (1 contra 11 no teste).' }
  ]
}),
L({
  id: 'rn-11', moduleId: 'm5', order: 11, minutes: 80, tags: ['EAS Build', 'EAS Submit', 'perfis', 'assinatura', 'credenciais', 'lojas', 'eas.json'],
  title: 'Publicação nas lojas com EAS: eas.json, perfis de build, credenciais e submissão (configuração validada, sem conta)',
  objectives: ['Configurar perfis de build (development, preview, production) em eas.json', 'Entender como o EAS gerencia credenciais (keystore, certificados, perfis) e o que cada loja exige', 'Versionar o app (version, buildNumber, versionCode) e automatizar o incremento', 'Separar o que foi verificado localmente (configuração) do que exige conta, nuvem e lojas'],
  intro: R`**EAS (Expo Application Services) constrói na nuvem os binários nativos (Android AAB/APK, iOS IPA), gerencia credenciais e envia às lojas.** **NENHUM build, credencial ou envio foi executado aqui (exige conta Expo, nuvem paga/limitada e, no iOS, conta Apple Developer): o laboratório validou apenas a configuração local (§app.json§ com identificadores e o bundle JS de 1,49 MB que o EAS empacotaria).** **A teoria vem da documentação oficial e se complementa com a publicação do Flutter (C10.7/20), cujos artefatos Android foram construídos e verificados.**`,
  theory: R`### O que o EAS faz
**§eas build§ (compila na nuvem; Linux para Android, macOS para iOS), §eas submit§ (envia à Play Console e ao App Store Connect), §eas update§ (atualizações OTA: aula 12), §eas credentials§ (gerencia chaves), *EAS Workflows*/§eas.json§ (automação).** **Alternativa: build local (§eas build --local§, Android Studio/Xcode) e CI próprio (aula 12).**

### eas.json: perfis
§§§
{ "cli": { "version": ">= 16.0.0", "appVersionSource": "remote" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "autoIncrement": true }
  },
  "submit": { "production": {} } }
§§§
- **§development§: development client (módulos nativos próprios), distribuição interna (instalação direta/ad hoc).**
- **§preview§: APK/IPA internos para testadores sem passar pela loja.**
- **§production§: AAB (Android) e IPA (iOS) para as lojas; §autoIncrement§ incrementa §versionCode§/§buildNumber§ (com §appVersionSource: remote§ o EAS guarda o número).**
**Variáveis de ambiente por perfil (§env§), canais de update por perfil (§channel§) e imagens de build (§image§) completam. Segredos: variáveis secretas do EAS, não no repositório (C10.7/20).**

### Identificadores e versionamento
**§ios.bundleIdentifier§ e §android.package§ (medido no laboratório: §lab.academia.rn§ em ambos) são permanentes: identificam o app nas lojas.** **§version§ (nome visível: 1.2.3) e §ios.buildNumber§/§android.versionCode§ (inteiro crescente por envio; a Play exige crescimento a cada upload: C10.7/20).** **Mantenha o versionamento semântico e automatize o número de build.**

### Credenciais
- **Android:** **keystore de *upload*; recomendado Play App Signing (a Google guarda a chave final). O EAS pode gerar e guardar o keystore; faça backup (§eas credentials§).**
- **iOS:** **certificado de distribuição, perfil de provisionamento, chave de push (APNs) e a *App Store Connect API key*; o EAS gerencia automaticamente se você der acesso à conta Apple (exige conta paga).**
- **Nunca versionar keystores e senhas; limitar acesso e rotacionar.**
- **Lição do Flutter (C10.7/20, medida): o APK de release saiu assinado com o certificado de depuração (CN=Android Debug), que a Play rejeita: confirme a assinatura final (§apksigner verify§ no Android).**

### Fluxo das lojas
**Google Play: conta de desenvolvedor, app e ficha, política de privacidade, Data safety coerente com o app e SDKs (C10.1/04), trilhas interna/fechada/aberta/produção (testes obrigatórios para contas novas: verifique a política vigente), AAB, liberação em etapas.** **App Store: conta Apple Developer, App Store Connect, TestFlight, ficha, *privacy nutrition labels*, textos de uso de permissões (Info.plist/expo config), login social exige Sign in with Apple, revisão.** **Políticas mudam: leia as vigentes.** **§eas submit§ automatiza o envio com a chave de serviço da Play e a chave da App Store Connect.**

### Checklist de lançamento
- **Identificadores e versão definidos; ícone e splash por plataforma; permissões mínimas.**
- **Variáveis de produção e URLs corretas (sem segredos no bundle: EXPO_PUBLIC_ é público).**
- **Build testado em dispositivos reais (perfil preview) e crash reporting (Sentry/Crashlytics) com source maps/símbolos enviados.**
- **Servidor compatível com versões antigas e política de atualização forçada (C10.1/06).**
- **Liberação em etapas e monitoramento; plano de OTA para correções de JS (aula 12).**

### O que foi verificado aqui
**Local: §app.json§ com identificadores; o bundle Hermes de produção (§expo export§: 1,49 MB) que seria incluído no binário; §expo-doctor§.** **Não executado: eas build/submit, credenciais, contas, lojas, TestFlight, assinatura.**

### Boas práticas
- **Perfis development/preview/production com variáveis por perfil.**
- **autoIncrement e versionamento semântico.**
- **Credenciais gerenciadas e com backup; Play App Signing.**
- **Teste builds preview em dispositivos reais; envie source maps ao monitor de erros.**
- **Siga as políticas das lojas e libere em etapas.**

### Executado e não executado
**Executado:** **configuração local e empacotamento JS.** **Não executado:** **EAS Build/Submit, credenciais, Play Console, App Store Connect, TestFlight.**`,
  concepts: [
    { term: 'EAS Build', def: 'Serviço do Expo que compila binários nativos na nuvem.' },
    { term: 'eas.json', def: 'Arquivo de configuração dos perfis de build e submissão do EAS.' },
    { term: 'Perfil de build', def: 'Configuração nomeada de build, como development, preview ou production.' },
    { term: 'EAS Submit', def: 'Serviço que envia binários à Google Play e à App Store Connect.' },
    { term: 'autoIncrement', def: 'Opção que incrementa automaticamente o número de build a cada build.' },
    { term: 'Bundle identifier', def: 'Identificador único do app no iOS (e package no Android).' },
    { term: 'Distribuição interna', def: 'Instalação de builds de teste fora das lojas.' },
    { term: 'Play App Signing', def: 'Serviço em que a Google guarda a chave de assinatura final do app.' }
  ],
  examples: R`**Analogia:** **a gráfica com três linhas de produção.** **A linha "development" imprime cópias de bancada com marcações de teste; a "preview" imprime exemplares para o time; a "production" imprime a edição final com a numeração sempre crescente para a livraria.**

**Exemplo concreto (verificado localmente):** **bundleIdentifier e package lab.academia.rn; bundle de produção Hermes de 1,49 MB; nada enviado ao EAS ou às lojas.**`,
  code: [{ title: 'Perfis de build (eas.json)', lang: 'json', code: R`{ "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "autoIncrement": true } } }`, notes: [{ l: 2, t: 'Dev client para módulos nativos.' }, { l: 4, t: 'Número de build sempre crescente.' }] }],
  bestPractices: ['Perfis separados e variáveis por perfil.', 'autoIncrement.', 'Credenciais gerenciadas com backup.', 'Preview em dispositivos reais.', 'Source maps e símbolos no monitor de erros.', 'Seguir as políticas das lojas.', 'Liberação em etapas.'],
  mistakes: ['Publicar com a chave de debug.', 'Perder o keystore.', 'Esquecer de incrementar o build.', 'Segredos em EXPO_PUBLIC_.', 'Só testar em simulador.', 'Declarações de privacidade incoerentes.', 'Sem plano de reversão.'],
  market: R`**EAS é o caminho padrão de publicação de apps Expo;** **entender perfis, credenciais e versionamento** **economiza dias a cada lançamento.**`,
  summary: R`O EAS compila na nuvem (eas build), gerencia credenciais (eas credentials) e envia às lojas (eas submit), configurado por perfis em eas.json (development com dev client, preview interno, production com autoIncrement). Identificadores (bundleIdentifier e package, aqui lab.academia.rn) são permanentes; versionCode/buildNumber precisam crescer a cada envio. A Play usa Play App Signing e o iOS exige conta Apple, certificados e TestFlight. No laboratório foram verificados só a configuração local e o bundle Hermes de 1,49 MB; builds, credenciais, contas e lojas não foram executados.`,
  refs: [REF.eas, REF.easSubmit, REF.expo],
  cards: [
    { q: 'Para que serve cada perfil do eas.json?', a: 'development (dev client), preview (testadores) e production (lojas, com autoIncrement).' },
    { q: 'Por que o número de build precisa crescer?', a: 'A Play (versionCode) e a App Store exigem builds crescentes a cada envio.' },
    { q: 'O que não vai no repositório?', a: 'Keystores, senhas e segredos; use credenciais gerenciadas e variáveis secretas.' },
    { q: 'O que foi executado neste laboratório sobre publicação?', a: 'Só a configuração local e o empacotamento JS; nada no EAS ou nas lojas.' }
  ]
}),
L({
  id: 'rn-12', moduleId: 'm5', order: 12, minutes: 85, tags: ['OTA', 'EAS Update', 'runtimeVersion', 'CI/CD', 'GitHub Actions', 'canais', 'rollback'],
  title: 'Atualizações OTA e CI/CD: EAS Update, runtimeVersion, canais, regras das lojas e pipeline de qualidade',
  objectives: ['Explicar como as atualizações OTA funcionam (bundle JS novo sem nova versão da loja) e seus limites', 'Usar runtimeVersion e canais para garantir compatibilidade e fazer rollout/rollback', 'Montar um pipeline de CI (lint, testes, doctor, export) e de entrega para um app Expo', 'Reconhecer as regras das lojas sobre OTA'],
  intro: R`**OTA (over-the-air) permite corrigir o JavaScript e os assets de um app já instalado sem passar pela revisão das lojas, mas só até onde o binário nativo permite.** **Executado localmente: os passos de CI que um pipeline Expo rodaria: 13 testes Jest em ≈ 3 s, §expo-doctor§ (1 verificação com falha: patch do react) e §expo export§ de Android e iOS (≈ 17 s cada, bundles de 1,49 MB). O EAS Update, os canais e o CI na nuvem NÃO foram executados (sem conta).**`,
  theory: R`### Como funciona o OTA
**Ao iniciar, o app (com o módulo §expo-updates§) consulta o servidor de updates: se houver um *update* compatível mais novo para seu *canal* e *runtimeVersion*, baixa o bundle (JS em bytecode + assets) e o aplica no próximo carregamento (ou imediatamente, conforme a política).** **Uma publicação: §eas update --channel production --message "..."§ (CI: após os testes).** **Há um bundle *embutido* no binário como fallback: se o update falhar, o app volta ao embutido (e pode reverter automaticamente em falhas de inicialização).** **Medido localmente: o bundle JS de produção que seria publicado tem 1,49 MB (Hermes), o que dá uma ideia do que trafega a cada update de um app mínimo; a EAS Update só envia a diferença de assets (não medido).**

### runtimeVersion: o contrato com o binário nativo
**Um update só pode conter JS/assets compatíveis com o CÓDIGO NATIVO instalado.** **§runtimeVersion§ (em §app.json§: política §appVersion§, §nativeVersion§, §fingerprint§ ou texto fixo) identifica essa compatibilidade: o servidor só entrega a um binário os updates com o MESMO runtimeVersion.** **Mudou um módulo nativo, o RN ou o SDK? Muda o runtimeVersion → exige novo build nativo e envio às lojas.** ***Fingerprint* calcula um hash das fontes nativas e da configuração: evita publicar um update incompatível por engano (recomendado).** **O que PODE ir por OTA: JS, estilos, imagens, textos, regras de negócio. O que NÃO: novas permissões, módulos nativos, mudanças de SDK/RN, ícone, splash, configuração nativa.**

### Canais, rollout e rollback
**Canais (§production§, §staging§, §preview§) ligados a perfis de build (aula 11): o binário olha o canal e recebe só os updates dele.** **Estratégias: publicar em *staging* primeiro; *rollout* percentual (parte dos usuários); *rollback* republicando o update anterior ou apontando o canal; mensagens e identificação do commit.** **Combine com *feature flags* (C10.1/06) para desligar funcionalidades sem update.** **Monitoramento: taxas de crash por versão e por update (Sentry/Crashlytics) e *kill switch*.**

### Regras das lojas
**Apple (App Store Review Guidelines) e Google (políticas) permitem OTA de JS/assets desde que NÃO mudem o propósito principal do app nem burlem a revisão (verifique o texto vigente); mudanças de funcionalidades relevantes e novas capacidades nativas exigem nova versão pela loja.** **O app não pode baixar código executável que mude o comportamento substancialmente.** **Não executado: dependência de política vigente.**

### Pipeline de CI para um app Expo
**Etapas (todas executáveis localmente; medidas):**
| Etapa | Comando | Medido |
|---|---|---|
| **instalar** | **§npm ci§** | **≈ 47–50 s (sem cache) para os pacotes principais** |
| **qualidade** | **§npx expo-doctor§** | **1 falha (patch do react)** |
| **testes** | **§npx jest§** | **13 testes em ≈ 3 s** |
| **empacotamento** | **§npx expo export --platform android§ e §ios§** | **≈ 17,5 s e 17,2 s; bundles 1,49 MB** |
**Depois: lint (ESLint), tipos (§tsc --noEmit§), auditoria de dependências, cache do npm/Metro; em PR rode tudo; na main, publique update em *staging* (§eas update§) e, para mudanças nativas (fingerprint diferente), dispare §eas build§ e §eas submit§.** **Segredos (§EXPO_TOKEN§) no cofre do CI; PRs de forks sem segredos.** **GitHub Actions: §expo/expo-github-action§ configura o EAS; o mesmo desenho da C10.7/21 (workflow validado com actionlint).**

### Estratégia de entrega
- **Mudança só de JS: PR → CI → update em staging → validar → promover/ publicar em production em etapas.**
- **Mudança nativa: novo build, TestFlight/trilha interna, liberação em etapas na loja; versão mínima exigida pelo servidor.**
- **Compatibilidade da API com versões antigas e OTA que dependam de novos campos.**
- **Observabilidade e reversão rápida.**

### Boas práticas
- **Fingerprint como runtimeVersion; nunca publicar update incompatível.**
- **Staging antes de production; rollout gradual; rollback ensaiado.**
- **CI: doctor, lint, tipos, testes, export; segredos protegidos.**
- **Respeitar as políticas das lojas.**
- **Monitorar crashes por update.**
- **Feature flags para desligar sem update.**

### Executado e não executado
**Executado:** **testes, expo-doctor e expo export (os passos de CI) com tempos.** **Não executado:** **eas update, canais, expo-updates em dispositivo, EAS Build/Submit, CI na nuvem.**`,
  concepts: [
    { term: 'OTA', def: 'Atualização de JavaScript e assets de um app instalado sem nova versão da loja.' },
    { term: 'EAS Update', def: 'Serviço do Expo para publicar e entregar updates OTA.' },
    { term: 'runtimeVersion', def: 'Identificador de compatibilidade entre updates e o código nativo instalado.' },
    { term: 'Fingerprint', def: 'Hash das fontes nativas e da configuração usado como runtimeVersion.' },
    { term: 'Canal', def: 'Rótulo que liga builds a updates, como production ou staging.' },
    { term: 'Rollback', def: 'Retorno a uma versão anterior após um problema.' },
    { term: 'expo-updates', def: 'Módulo que baixa e aplica atualizações OTA no app.' },
    { term: 'Kill switch', def: 'Chave remota que desliga uma funcionalidade defeituosa.' }
  ],
  examples: R`**Analogia:** **o software do carro e o chassi.** **O OTA atualiza o software de bordo (JS) sem trocar o motor (código nativo). Se mudar o motor, é preciso levar o carro à oficina (loja). O runtimeVersion é o número do modelo do motor: o software só serve para carros do mesmo modelo.**

**Exemplo concreto (executado localmente):** **13 testes em ≈ 3 s; expo-doctor com 1 falha; expo export Android e iOS em ≈ 17 s, bundles de 1,49 MB.**`,
  code: [
    { title: 'Política de runtimeVersion e canal (app.json / eas.json)', lang: 'json', code: R`{ "expo": { "runtimeVersion": { "policy": "fingerprint" }, "updates": { "url": "https://u.expo.dev/<projeto>" } } }
{ "build": { "production": { "channel": "production" }, "preview": { "channel": "staging" } } }`, notes: [{ l: 1, t: 'Hash das fontes nativas.' }, { l: 2, t: 'Binário e update se encontram pelo canal.' }] },
    { title: 'Passos de CI (executados localmente)', lang: 'bash', code: R`npm ci
npx expo-doctor
npx jest --runInBand
npx expo export --platform android && npx expo export --platform ios`, notes: [{ l: 2, t: 'Verifica versões e configuração.' }, { l: 4, t: 'Garante que o bundle de produção compila.' }] }
  ],
  bestPractices: ['Fingerprint como runtimeVersion.', 'Staging, rollout gradual e rollback ensaiado.', 'CI com doctor, lint, tipos, testes e export.', 'Segredos no cofre do CI.', 'Seguir as políticas das lojas.', 'Monitorar crashes por update.', 'Feature flags para desligar sem update.'],
  mistakes: ['Publicar update incompatível com o binário.', 'OTA para mudanças nativas.', 'Sem staging.', 'Sem plano de rollback.', 'Segredos expostos em PRs de forks.', 'Violar as políticas das lojas.', 'Ignorar versões antigas do app.'],
  market: R`**OTA e CI/CD diferenciam times de RN maduros: corrigir um bug de JS em horas em vez de dias, com segurança.**`,
  summary: R`O OTA (EAS Update, expo-updates) entrega JavaScript e assets novos a apps instalados, só quando o runtimeVersion (de preferência por fingerprint) é compatível com o código nativo e pelo canal do build; mudanças nativas exigem novo build e as lojas. Staging, rollout gradual e rollback fazem parte da estratégia, respeitando as regras das lojas. O pipeline local foi executado: 13 testes em ≈ 3 s, expo-doctor (1 falha de versão de patch) e expo export de Android e iOS em ≈ 17 s com bundles de 1,49 MB. eas update, canais, builds na nuvem e CI real não foram executados.`,
  refs: [REF.easUpdate, REF.eas, REF.easSubmit, REF.expo],
  cards: [
    { q: 'O que pode e o que não pode ir por OTA?', a: 'JS e assets podem; módulos nativos, permissões, mudança de SDK/RN e configuração nativa exigem novo build.' },
    { q: 'Para que serve o runtimeVersion?', a: 'Garantir que o update seja compatível com o código nativo instalado.' },
    { q: 'Como reduzir o risco de um update ruim?', a: 'Staging, rollout gradual, monitoramento de crashes e rollback ensaiado.' },
    { q: 'Quais passos de CI foram executados localmente?', a: 'Testes (13 em ≈ 3 s), expo-doctor e expo export de Android e iOS.' }
  ]
})
];
