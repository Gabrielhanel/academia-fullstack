# Laboratório C10.2 — React Native e Expo

**Executado em 2026-11-30** no Node 26 do host, **sem dispositivo, emulador, Expo Go nem conta Expo/EAS**. Pilha instalada: **Expo SDK 58 (expo 58.1.0), React Native 0.88.1, React 19.3.1**, jest-expo, @testing-library/react-native, React Navigation 7 (native-stack), AsyncStorage, expo-sqlite (apenas instalado). `npm install` de expo+react+react-native: 47 s (452 pacotes); `npx expo install` dos demais: 50 s; `node_modules` ≈ 672 MB (removido antes de commitar).

## Conteúdo (`app/`)
- `App.js`, `index.js`, `app.json`: app mínimo.
- `__tests__/*.test.js`: 13 testes (6 suítes) em ≈ 3 s; saídas `saida-jest.txt` (linhas RESULTADO) e `saida-jest-completa.txt`. Rodar: `npm install && npx jest --runInBand --reporters=default`.
- `saida-expo.txt`: `expo export` Android e iOS (bundle Hermes) e `expo-doctor`.

## Resultados principais
FlatList com 10.000 itens chamou `renderItem` 10 vezes (padrão) e 50 com `initialNumToRender=50`; ScrollView com 2.000 filhos renderizou os 2.000; `React.memo` 1 render contra 11 do filho comum em 10 atualizações; Context + useReducer: consumidor de `a` renderizou 11 vezes com 10 mudanças em `b`; `fetch` contra servidor local: 404 → HTTP 404, JSON quebrado → "JSON inválido", prazo de 100 ms → timeout, 503/503/200 → ok em 3 chamadas; JSON.parse de 5,0 MB (100.000 itens) 41–43 ms no V8; `expo export`: bundle Android em 14,9 s (591 módulos) → **1,49 MB** de bytecode Hermes; iOS 593 módulos, 1,49 MB; `expo-doctor`: 1 verificação falhou (react 19.3.1 encontrado, 19.3.0 esperado).

## Não executado
App em dispositivo/emulador, Expo Go, Expo Router em execução, expo-sqlite e SecureStore (módulos nativos), push, OAuth, módulos nativos e a nova arquitetura em execução (Fabric/TurboModules), Hermes profiler, EAS Build/Submit/Update, CI. Em Jest o `fetch` do RN é um mock: os testes de rede usam `undici` (mesma API WHATWG).
