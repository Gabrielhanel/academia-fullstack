// Curso C10.1 da C10: Fundamentos mobile (disciplina: mob-fund, área: mobile).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c101-a.mjs';
import { exsets, assessment, project } from './c101-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Ciclo de vida de apps', 'Nativo, híbrido e cross-platform', 'Guidelines (Material Design, Human Interface)', 'Permissões', 'Offline-first e sincronização', 'Arquitetura mobile em escala'];
export const COVER = { 'Ciclo de vida de apps': ['mf-01'], 'Nativo, híbrido e cross-platform': ['mf-02'], 'Guidelines (Material Design, Human Interface)': ['mf-03'], 'Permissões': ['mf-04'], 'Offline-first e sincronização': ['mf-05'], 'Arquitetura mobile em escala': ['mf-06'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'APK / AAB', def: 'Formatos de pacote de apps Android: APK instalável e Android App Bundle para a Play Store.' },
  { term: 'IPA', def: 'Arquivo de app iOS distribuído pela App Store ou por outros canais.' },
  { term: 'Deep link', def: 'Link que abre uma tela específica do app.' },
  { term: 'Push notification', def: 'Mensagem enviada pelo servidor ao dispositivo por FCM ou APNs.' },
  { term: 'Sideloading', def: 'Instalação de apps fora das lojas oficiais.' },
  { term: 'SDK', def: 'Kit de desenvolvimento com bibliotecas e ferramentas de uma plataforma.' },
  { term: 'Emulador / simulador', def: 'Programa que reproduz um dispositivo móvel no computador.' },
  { term: 'Sincronização incremental', def: 'Troca apenas das mudanças desde o último cursor conhecido.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'mob-fund', disciplineId: 'mob-fund', areaId: 'mobile', requires: [],
  title: 'Fundamentos mobile: ciclo de vida, abordagens, guidelines, permissões, offline-first e arquitetura em escala',
  description: 'A base comum de qualquer app móvel: ciclo de vida e morte do processo, nativo x WebView x cross-platform, Material Design e Human Interface com contraste calculado (#777 sobre branco = 4,48:1, abaixo do AA), permissões como máquina de estados, offline-first com outbox em SQLite (1.000 gravações: 3.904 ms em autocommit x 5 ms em uma transação; 2.000 operações: 42,3 s em lote de 1 x 93 ms em lote de 500; idempotência; conflitos; backoff com jitter) e arquitetura de apps em escala (camadas, modularização, release em etapas, compatibilidade). Sem dispositivos: o que não foi executado está declarado.',
  objectives: ['Entender o ciclo de vida e a morte do processo e projetar a persistência de estado', 'Classificar as abordagens móveis e montar uma matriz de critérios', 'Aplicar guidelines de plataforma e verificar contraste e acessibilidade', 'Projetar permissões, sincronização offline-first e arquitetura de apps em escala'],
  level: 'I', prereqs: ['Programação básica', 'HTTP e APIs (C1/C4)', 'Git (C1.3)'], hours: 8,
  syllabus: 'Ciclo de vida; nativo, híbrido e cross-platform; guidelines; permissões; offline-first e sincronização; arquitetura mobile em escala; projeto de plano de app offline-first.',
  versions: 'Node 26.13.1 (node:sqlite) e PostgreSQL não usado; laboratório em seed/c10/labs/fundamentos/, executado em 2026-11-30 em máquina de 8 núcleos. Medições reais: SQLite em disco, servidor HTTP local, cálculo de contraste. Modelos e simulações (rotulados): conflitos entre dois clientes e tempestade de retentativas. Não executados: dispositivos e emuladores Android/iOS, SDKs, WorkManager, BGTaskScheduler, rede móvel real, permissões reais, lojas, Crashlytics. Documentação oficial citada: Android Developers, Apple Developer, Material Design 3, WCAG 2.2.',
  skills: ['Ciclo de vida', 'Permissões', 'Offline-first', 'Acessibilidade', 'Arquitetura mobile'],
  modules: [
    { id: 'm1', title: 'Plataforma e interface', lessons: ['mf-01', 'mf-02', 'mf-03'] },
    { id: 'm2', title: 'Privacidade, dados e escala', lessons: ['mf-04', 'mf-05', 'mf-06'] }
  ],
  materials: [REF.androidLifecycle, REF.iosLifecycle, REF.material3, REF.hig, REF.offlineFirst, REF.androidArch].map((r) => ({ ...r })),
  projectIds: ['plano-app-offline-first'],
  supplement: {
    glossary,
    cheatsheet: R`### Ciclo de vida
Android: onCreate → onStart → onResume ↔ onPause → onStop → onDestroy (não garantido) · iOS: inativo/ativo/segundo plano/suspenso · rotação: ViewModel · morte do processo: SavedStateHandle + banco · nunca salvar só em onDestroy

### Abordagens
nativa · WebView (Capacitor) · RN (views nativas) · Flutter (motor próprio) · KMP (lógica compartilhada) · sempre específico: permissões, assinatura, push, builds

### Guidelines
alvo 48 dp / 44 pt · contraste AA 4,5:1 (normal) e 3:1 (grande) · #777 = 4,48 (falha), #767676 = 4,54 · rotular controles · fonte escalável

### Permissões
just-in-time · menor privilégio · estados: desconhecido, concedida, parcial, negada, negada-permanente, restrita · iOS: texto no Info.plist, diálogo uma vez

### Offline-first
banco local = verdade · outbox na mesma transação · lotes · chave de idempotência · cursor + tombstones · sem relógio do cliente · backoff exponencial + jitter

### Medidos
1.000 gravações 3.904 x 5 ms · 2.000 ops: 42.348 / 852 / 93 ms (lotes 1/50/500) · 200 x 100 aplicados (sem/com chave) · pico 1.000 x 159 req/s (sem/com jitter)`,
    mistakes: ['Guardar dados do usuário só em memória.', 'Pedir todas as permissões na abertura.', 'Contraste insuficiente em texto secundário.', 'Retentar sem idempotência e sem jitter.', 'Ordenar conflitos pelo relógio do cliente.', 'Lançar para 100% sem etapas.', 'Escolher a abordagem por moda.', 'Ignorar as versões antigas do app.'],
    prereqMap: R`**Antes deste curso:** programação básica, HTTP e APIs (C1/C4), Git (C1.3).

| Este curso prepara para | Por quê |
|---|---|
| React Native e Expo (C10.2) | ciclo de vida, permissões e offline em JS |
| Kotlin e Android (C10.3) | Activity, ViewModel, Room e WorkManager aplicados |
| Swift e iOS (C10.4) | scenePhase e concorrência em Swift |
| Dart e Flutter (C10.6–C10.8) | AppLifecycleState, persistência e arquitetura |
| Escolha de tecnologia (C10.5) | a matriz de critérios e o ADR |

Ordem interna: ciclo de vida → abordagens → guidelines → permissões → offline-first → arquitetura.`,
    officialRefs: [REF.androidLifecycle, REF.androidProcess, REF.iosLifecycle, REF.material3, REF.hig, REF.wcagContrast, REF.androidPerms, REF.androidPermsBP, REF.offlineFirst, REF.workManager, REF.idempotencyKey, REF.awsBackoff, REF.crdt, REF.androidArch, REF.androidModular, REF.playPolicy, REF.appStoreGuidelines],
    practice: ['Reproduza a morte do processo e a rotação em um app de exemplo (quando tiver emulador).', 'Calcule o contraste de todas as cores do seu tema.', 'Modele os estados de uma permissão e a UI de cada um.', 'Meça gravação com e sem transação em SQLite.', 'Envie uma outbox em lotes e compare os tempos.', 'Simule uma queda e compare estratégias de retentativa.', 'Desenhe a modularização de um app e as regras de dependência.', 'Faça o projeto integrador: plano de app offline-first.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
