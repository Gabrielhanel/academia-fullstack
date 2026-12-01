# PLANO-C10 — Mobile: fundamentos, React Native, Kotlin/Android, iOS, Flutter/Dart e escolha de tecnologia

Data: 2026-11-30. Fonte: `docs/PLANO-ACADEMIA-V2.md` (linha C10) e `seed/seed.json` (área `mobile`: `mob-fund`, `rn`, `kotlin-android`, `ios`, `mob-compare`; área `flutter-dart`: `dart`, `flutter`, `flutter-arch`).

## Cursos (8 cursos, 73 aulas, uma por tópico do catálogo)
| Curso | Arquivo | Disciplina (área) | Aulas | Projeto |
|---|---|---|---|---|
| C10.1 Fundamentos mobile | c101-fundamentos-mobile | mob-fund (mobile) | 6 | `plano-app-offline-first` |
| C10.2 React Native e Expo | c102-react-native | rn (mobile) | 12 | `app-expo-completo` |
| C10.3 Kotlin e Android | c103-kotlin-android | kotlin-android (mobile) | 11 | `app-android-compose` |
| C10.4 Swift e iOS (complementar) | c104-swift-ios | ios (mobile) | 4 | `modulo-swift-concorrente` |
| C10.5 Escolha de tecnologia mobile | c105-escolha-mobile | mob-compare (mobile) | 3 | `adr-tecnologia-mobile` |
| C10.6 Dart | c106-dart | dart (flutter-dart) | 10 | `pacote-dart` |
| C10.7 Flutter | c107-flutter | flutter (flutter-dart) | 21 | `app-flutter-completo` |
| C10.8 Arquitetura de apps Flutter | c108-arquitetura-flutter | flutter-arch (flutter-dart) | 6 | `app-flutter-em-camadas` |
Ids de aula: `mf-`, `rn-`, `ka-`, `ios-`, `mc-`, `dt-`, `fl-`, `fa-`. Ordem de produção: C10.1, C10.6 (Dart, base do Flutter), C10.7, C10.8, C10.2, C10.3, C10.4, C10.5 (decisão por último, com as medições das outras). Cada curso é concluído (validado, registrado) antes do próximo.

## Ambiente e método (o que cada tecnologia permite executar sem dispositivo)
- **Sem Dart, Flutter, Android SDK nem Swift no host.** Contêineres oficiais: `dart:stable` (Dart: execução, `dart analyze`, `dart test`), `ghcr.io/cirruslabs/flutter:stable` (Flutter: `flutter analyze`, **testes de widget e de unidade headless** com `flutter test`, golden tests), `swift:6.0` (Swift **na linguagem**, em Linux: optionals, concorrência async/await, actors; SwiftUI/UIKit não existem em Linux). Imagens baixadas pela onda e removidas ao fim por nome exato.
- **React Native/Expo:** Node do host; `npm install` em diretório de laboratório (dentro do lab, removido o `node_modules` ao fim); testes de componente com `jest-expo`/React Native Testing Library e `expo export` (empacotamento Metro) executáveis sem dispositivo.
- **Android:** Kotlin da linguagem, coroutines/Flow e lógica de ViewModel/UDF/repositórios executam em JVM (contêiner Maven, como na C9.3); se viável, build com Gradle e Android SDK em contêiner (`ghcr.io/cirruslabs/android-sdk`); caso contrário, registra-se "não compilado (sem SDK)".
- **Não será possível** executar em emuladores/dispositivos reais, publicar nas lojas, usar push real, Firebase real, Xcode ou assinatura: ficam como "não executado" e os exemplos dessas partes são rotulados como conceituais; nenhuma medição de FPS, bateria ou tempo de inicialização em dispositivo será inventada.
- Código citado é compilado/analisado/testado quando o ambiente permitir; medições (tempo de build, tamanho de bundle, tempo de testes, análise estática) são reais e declaradas como do ambiente do laboratório.
- Exercícios `code` rodam só em JavaScript (Worker): simuladores e algoritmos que modelam a lógica (árvore de widgets, reconciliação, máquina de estados, reducers/Bloc, sincronização offline).
- Restrições: não alterar Onda 1, `seed/c1`–`c9`, `SEED_REV`, `seed/build.mjs`; nada publicado nem gravado no banco real; sem prune do Docker; dados sintéticos; referências abertas pelo `refs-check` antes de citar; sem ler ou usar contas, chaves ou lojas reais.

## Validação e progresso
`node seed/c10/validate.mjs [curso]`, `refs-check.mjs`, `browser-check.mjs`; progresso em `docs/PROGRESSO-C2-C11.md`.
