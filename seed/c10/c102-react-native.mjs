// Curso C10.2 da C10: React Native e Expo (disciplina: rn, área: mobile).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c102-a.mjs';
import { exsets, assessment, project } from './c102-ex.mjs';
const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);
export const TOPICS = ['Componentes core e estilização', 'Expo e fluxo de desenvolvimento', 'Navegação (React Navigation, Expo Router)', 'Gerenciamento de estado', 'Consumo de APIs', 'Armazenamento local (AsyncStorage, SQLite, SecureStore)', 'Push Notifications', 'Autenticação', 'Módulos nativos e nova arquitetura', 'Performance mobile', 'Publicação nas lojas (EAS)', 'Atualizações OTA e CI/CD'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['rn-' + String(i + 1).padStart(2, '0')]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Expo Go', def: 'App que carrega projetos Expo para testes rápidos sem build nativo.' },
  { term: 'Metro', def: 'Empacotador JavaScript do React Native.' },
  { term: 'Hermes', def: 'Motor JavaScript do React Native que executa bytecode.' },
  { term: 'EAS', def: 'Expo Application Services: build, submit e update na nuvem.' },
  { term: 'Prebuild', def: 'Geração das pastas nativas a partir da configuração.' },
  { term: 'Fast Refresh', def: 'Atualização de código preservando o estado durante o desenvolvimento.' },
  { term: 'Hook', def: 'Função do React que dá acesso a estado e ciclo de vida em componentes de função.' },
  { term: 'jest-expo', def: 'Preset do Jest para projetos Expo e React Native.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'rn', disciplineId: 'rn', areaId: 'mobile', requires: [],
  title: 'React Native e Expo: componentes, navegação, estado, rede, armazenamento, segurança, nova arquitetura, performance e entrega (Expo SDK 58)',
  description: 'React Native com Expo SDK 58 (RN 0.88.1, React 19.3.1), tudo o que dá para executar sem dispositivo, executado: FlatList (10 de 10.000 itens) contra ScrollView (2.000 de 2.000); React.memo (1 contra 11 renders); Context re-renderizando 11 vezes; navegação com pilha e parâmetros; fetch contra servidor local (404, JSON inválido, timeout, 503→200 em 3 chamadas); AsyncStorage e migração; lógica de JWT; expo export (bundle Hermes de 1,49 MB com 591 módulos em 17,5 s) e expo-doctor. Push, OAuth real, módulos nativos, EAS, OTA e lojas são cobertos pela documentação oficial e NÃO foram executados (sem dispositivo, contas ou lojas).',
  objectives: ['Construir interfaces com componentes core, navegação e estado e medir re-renders', 'Consumir APIs, persistir dados e proteger tokens com critério', 'Entender a nova arquitetura, a performance e a integração nativa', 'Planejar publicação, OTA e CI/CD separando o executado do documentado'],
  level: 'A', prereqs: ['Fundamentos mobile (C10.1)', 'React e TypeScript (C2)', 'Docker básico (C6.1)'], hours: 16,
  syllabus: 'Componentes core; Expo; navegação; estado; APIs; armazenamento; push; autenticação; módulos nativos e nova arquitetura; performance; publicação com EAS; OTA e CI/CD; projeto de app Expo completo.',
  versions: 'Expo SDK 58 (expo 58.1.0), React Native 0.88.1, React 19.3.1, jest-expo, @testing-library/react-native, React Navigation 7, @react-native-async-storage/async-storage, expo-sqlite (instalado, não carregado), undici (testes de rede), Node 26 no host, executados em 2026-11-30 (laboratório em seed/c10/labs/react-native/; node_modules removido antes de commitar). Medições: Jest (13 testes em ≈ 3 s), expo export Android/iOS, expo-doctor. Não executados: dispositivos, emuladores, Expo Go, Expo Router em execução, expo-sqlite/SecureStore nativos, push, OAuth, builds nativos, EAS Build/Submit/Update, FPS e partida reais, tamanho de APK/IPA. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['React Native', 'Expo', 'Navegação e estado', 'APIs e armazenamento', 'Performance', 'Publicação e OTA'],
  modules: [
    { id: 'm1', title: 'Fundamentos e ferramentas', lessons: ['rn-01', 'rn-02'] },
    { id: 'm2', title: 'Navegação, estado e rede', lessons: ['rn-03', 'rn-04', 'rn-05'] },
    { id: 'm3', title: 'Dados, notificações e segurança', lessons: ['rn-06', 'rn-07', 'rn-08'] },
    { id: 'm4', title: 'Plataforma e desempenho', lessons: ['rn-09', 'rn-10'] },
    { id: 'm5', title: 'Entrega', lessons: ['rn-11', 'rn-12'] }
  ],
  materials: [REF.rn, REF.expo, REF.reactNavigation, REF.rnPerf, REF.eas].map((r) => ({ ...r })),
  projectIds: ['app-expo-completo'],
  supplement: {
    glossary,
    cheatsheet: R`### Núcleo
View/Text/Pressable · FlatList (10 de 10.000) x ScrollView (todos) · estilos: array, o último vence · React.memo 1 x 11 renders · Testing Library: await render/fireEvent

### Expo
expo install · expo-doctor · Metro → bytecode Hermes (1,49 MB, 591 módulos, ≈ 17 s) · Expo Go x dev build x produção · app.config + flavors; EXPO_PUBLIC_ é público

### Navegação e estado
native stack, params pequenos (id) · Expo Router: [id].js → /:id, (grupo), _layout · redirect só protege o cliente · Context re-renderiza todos (11) → dividir/seletores · estado de servidor com TanStack Query

### Dados e segurança
fetch não rejeita em 404: r.ok · AbortController · retentativa só 5xx/timeout · AsyncStorage só string, versione e migre · segredos no SecureStore · OAuth: Code + PKCE no navegador do sistema · JWT: cliente decodifica, servidor verifica · push: payload é entrada externa, rotas internas, deduplicar

### Plataforma e entrega
JSI/Fabric/TurboModules, Expo Modules, config plugins · performance: thread de JS livre, medir em release · EAS: eas.json (development/preview/production), credenciais, autoIncrement · OTA: runtimeVersion (fingerprint) + canais; nativo exige novo build`,
    mistakes: ['ScrollView para listas grandes.', 'Contexto único com tudo.', 'Supor que fetch rejeita em 404.', 'Tokens em AsyncStorage.', 'Segredos em EXPO_PUBLIC_.', 'Medir desempenho em desenvolvimento.', 'OTA para mudança nativa.', 'Publicar sem conferir a assinatura.'],
    prereqMap: R`**Antes deste curso:** Fundamentos mobile (C10.1), React e TypeScript (C2), Docker básico (C6.1).

| Este curso prepara para | Por quê |
|---|---|
| Escolha de tecnologia mobile (C10.5) | RN como candidato com números medidos |
| IA e carreira (C11) | portfólio de apps |

Ordem interna: fundamentos → navegação, estado e rede → dados e segurança → plataforma e desempenho → entrega.`,
    officialRefs: [REF.rn, REF.rnCore, REF.rnStyle, REF.rnFlatList, REF.rnPerf, REF.rnArch, REF.rnNative, REF.expo, REF.expoRouter, REF.reactNavigation, REF.asyncStorage, REF.expoSqlite, REF.expoSecure, REF.expoNotifications, REF.expoAuth, REF.eas, REF.easSubmit, REF.easUpdate, REF.hermes, REF.rntl],
    practice: ['Conte renders de FlatList e ScrollView.', 'Meça o efeito do React.memo e do Context.', 'Construa e teste um cliente de API com servidor local.', 'Escreva e teste uma migração do AsyncStorage.', 'Rode expo export e expo-doctor e registre os números.', 'Escreva o tratamento seguro de push e a lógica de tokens.', 'Monte eas.json, o plano de OTA e o pipeline de CI.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
