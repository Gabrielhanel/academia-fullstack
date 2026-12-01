// Curso C10.8 da C10: Arquitetura de apps Flutter (disciplina: flutter-arch, área: flutter-dart).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c108-a.mjs';
import { exsets, assessment, project } from './c108-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA]);
const ex = dolar(exsets);

export const TOPICS = ['Organização por features', 'Separação entre UI, estado e dados', 'Clean Architecture com Flutter', 'Repositórios e casos de uso', 'Injeção de dependências', 'Modularização de apps grandes e monorepos com Melos'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['fa-0' + (i + 1)]]));

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'ADR', def: 'Registro de decisão arquitetural com contexto, alternativas e consequências.' },
  { term: 'Package by feature', def: 'Agrupar o código por funcionalidade de negócio.' },
  { term: 'Bounded context', def: 'Fronteira do DDD dentro da qual um modelo e uma linguagem são consistentes.' },
  { term: 'Lint', def: 'Regra de análise estática que aponta problemas de estilo ou arquitetura.' },
  { term: 'Dependency graph', def: 'Grafo das dependências entre pacotes ou objetos.' },
  { term: 'Strangler', def: 'Estratégia de migração gradual substituindo partes de um sistema.' },
  { term: 'Fitness function', def: 'Teste automatizado que verifica uma propriedade arquitetural.' },
  { term: 'Monorepo tooling', def: 'Ferramentas que orquestram vários pacotes em um repositório.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'flutter-arch', disciplineId: 'flutter-arch', areaId: 'flutter-dart', requires: [],
  title: 'Arquitetura de apps Flutter: features, camadas, repositórios, injeção e monorepos com Melos, com verificações executadas',
  description: 'Como estruturar apps Flutter que escalam: organização por features com API pública, separação UI/estado/dados (PedidoCubit testado sem widgets), Clean Architecture proporcional ao contexto (domínio puro: 8 arquivos e 20 imports sem violação; detector com 2 violações sintéticas), repositórios com cache e resultados tipados, injeção com escopos e flavors, e modularização com pub workspaces e Melos 7 (pub get em 2,8 s, bootstrap de 3 pacotes; a violação de dependência apareceu só como info, exigindo --fatal-infos). Projeto: app em camadas e módulos.',
  objectives: ['Organizar apps por feature com fronteiras verificáveis', 'Separar UI, estado e dados e testar a lógica sem widgets', 'Projetar repositórios, casos de uso e injeção com escopos', 'Modularizar com workspaces e Melos e impor as regras no CI'],
  level: 'A', prereqs: ['Flutter (C10.7)', 'Dart (C10.6)', 'Clean Code/SOLID (C5)'], hours: 7,
  syllabus: 'Organização por features; UI, estado e dados; Clean Architecture; repositórios e casos de uso; injeção de dependências; modularização e monorepos com Melos; projeto.',
  versions: 'Flutter 3.44.0 (laboratório da C10.7, seed/c10/labs/flutter/) e Dart SDK 3.14.1 com Melos 7.x em dart:stable (workspace em seed/c10/labs/arquitetura-flutter/), executados em 2026-11-30. O workspace tem 3 pacotes minúsculos: os números mostram o mecanismo, não o ganho em apps grandes. Não executados: monorepo Flutter real com features, melos version e --diff, flavors, escopos de sessão em app com logout, medição de build em escala. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Arquitetura de apps', 'Camadas e fronteiras', 'Repositórios', 'Injeção de dependências', 'Monorepos'],
  modules: [
    { id: 'm1', title: 'Estrutura e responsabilidades', lessons: ['fa-01', 'fa-02'] },
    { id: 'm2', title: 'Camadas e dados', lessons: ['fa-03', 'fa-04'] },
    { id: 'm3', title: 'Composição e escala', lessons: ['fa-05', 'fa-06'] }
  ],
  materials: [REF.appArch, REF.appArchCase, REF.melos, REF.pubWorkspaces].map((r) => ({ ...r })),
  projectIds: ['app-flutter-em-camadas'],
  supplement: {
    glossary,
    cheatsheet: R`### Estrutura
feature-first + camadas internas · core e shared pequenos · API pública por feature · features sem dependência entre si · regras verificadas por teste/pacotes

### Camadas
View (desenha) → ViewModel (estado imutável/selado) → caso de uso (regra) → repositório (fonte única) → fontes (API/banco) · DTO só em dados · formatação na apresentação · domínio Dart puro

### Repositório
porta no domínio · cache-first/then-network/offline-first · TTL com relógio injetado · outbox + idempotência · teste de contrato

### DI
composition root · escopos app/sessão/tela · logout descarta sessão · flavors + --dart-define (sem segredos) · teste que resolve o grafo

### Monorepo
pub workspace + Melos (bootstrap, exec, --diff) · depend_on_referenced_packages + dart analyze --fatal-infos · medir antes/depois

### Medidos
20 imports, 0 violações (8 arquivos); detector: 2 sintéticas · workspace: pub get 2,8 s; 3 pacotes`,
    mistakes: ['Pastas por tipo em apps grandes.', 'Features importando internos de outras.', 'Regras de negócio em widgets.', 'DTO na UI.', 'Singletons com dados de sessão.', 'Segredos em --dart-define.', 'Fronteira sem lint no CI.', 'Modularizar sem medir.'],
    prereqMap: R`**Antes deste curso:** Flutter (C10.7), Dart (C10.6), Clean Code/SOLID (C5).

| Este curso prepara para | Por quê |
|---|---|
| Escolha de tecnologia mobile (C10.5) | critérios de manutenção e escala |
| IA e carreira (C11) | entrevistas de arquitetura |

Ordem interna: estrutura → camadas e dados → composição e escala.`,
    officialRefs: [REF.appArch, REF.appArchCase, REF.cleanArch, REF.melos, REF.pubWorkspaces, REF.dependOnReferenced, REF.getIt, REF.riverpod, REF.androidModular],
    practice: ['Escreva um verificador de imports entre features.', 'Refatore uma tela para ViewModel + repositório.', 'Implemente cache com TTL e relógio injetado.', 'Monte o grafo de DI e teste a resolução.', 'Crie um workspace com 3 pacotes e rode melos bootstrap.', 'Provoque uma violação e rode dart analyze --fatal-infos.', 'Faça o projeto integrador.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
