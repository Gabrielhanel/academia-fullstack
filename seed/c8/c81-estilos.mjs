// Curso C8.1 da C8: Estilos arquiteturais (disciplina: styles).
import { makeCourse } from '../courses/_lib.mjs';
import { REF, lessonsA } from './c81-a.mjs';
import { lessonsB } from './c81-b.mjs';
import { exsets, assessment, project } from './c81-ex.mjs';

const R = String.raw;
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB]);
const ex = dolar(exsets);

export const TOPICS = ['Layered Architecture', 'Modular Monolith', 'Clean Architecture', 'Hexagonal Architecture', 'DDD tático', 'DDD estratégico', 'Monólito vs microsserviços'];
export const COVER = { 'Layered Architecture': ['sty-01'], 'Modular Monolith': ['sty-02'], 'Clean Architecture': ['sty-03'], 'Hexagonal Architecture': ['sty-04'], 'DDD tático': ['sty-05'], 'DDD estratégico': ['sty-06'], 'Monólito vs microsserviços': ['sty-07'] };

const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'ADR', def: 'Registro de decisão arquitetural, com contexto, decisão e consequências.' },
  { term: 'Acoplamento', def: 'Grau de dependência entre módulos; baixo acoplamento facilita mudanças isoladas.' },
  { term: 'Coesão', def: 'Grau em que as partes de um módulo pertencem ao mesmo propósito.' },
  { term: 'Fitness function', def: 'Verificação automática de uma propriedade arquitetural, como a regra de dependência.' },
  { term: 'Idempotência', def: 'Propriedade de uma operação poder ser repetida sem efeito adicional.' },
  { term: 'Backend for Frontend', def: 'Camada de servidor adaptada às necessidades de um tipo de cliente.' },
  { term: 'Strangler Fig', def: 'Migração incremental que redireciona funcionalidades do sistema antigo para o novo.' },
  { term: 'Raiz do agregado', def: 'Entidade pela qual todo acesso externo ao agregado passa.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);

const course = {
  id: 'styles', disciplineId: 'styles', areaId: 'arch', requires: [],
  title: 'Estilos arquiteturais: camadas, monólito modular, clean, hexagonal, DDD e monólito versus microsserviços',
  description: 'Escolher, implementar e verificar estilos arquiteturais com um mesmo sistema de pedidos em três estruturas (Node 26.13.1, dados sintéticos): camadas (3 arquivos, 20 linhas), monólito modular (4 módulos, 8 arquivos, 34 linhas) e hexagonal/clean (6 arquivos, 71 linhas, domínio rico); verificador estático de regras de dependência (0 violações no código; 2, 1 e 1 nas amostras deliberadas); paridade de comportamento em 4 variantes, inclusive com dois adaptadores de repositório (memória e arquivo JSON, 0 arquivos de domínio alterados); DDD tático (Dinheiro, Pedido, eventos) e estratégico (mapa de contextos e camada anticorrupção); e monólito versus microsserviços medidos em loopback (≈ 61 ns contra p50 de 125 µs por HTTP, ≈ 2.000x; 102 reservas órfãs sem compensação, 11 com saga de uma tentativa, 0 com compensação idempotente e retentativas). Projeto: monólito modular. Rede real, bancos por módulo, mensageria e ferramentas de boundaries não foram executados.',
  objectives: ['Comparar camadas, monólito modular, clean e hexagonal e escolher conforme o contexto', 'Definir e verificar automaticamente regras de dependência e fronteiras de módulos', 'Modelar o domínio com objetos de valor, agregados, eventos e contextos delimitados', 'Isolar sistemas legados com camada anticorrupção', 'Decidir sobre microsserviços com custos medidos e critérios'],
  level: 'A', prereqs: ['Clean Code, SOLID e Design Patterns (C5.1 e C5.2)', 'Documentação arquitetural e ADRs (C5.3)', 'Node.js 22 ou superior (o curso usa 26.13.1)'], hours: 11,
  syllabus: 'Camadas; monólito modular; Clean Architecture; arquitetura hexagonal; DDD tático; DDD estratégico; monólito versus microsserviços; projeto de monólito modular.',
  versions: 'Node.js 26.13.1 (node:test, node:http), em 2026-11-26 (laboratório em seed/c8/labs/estilos/). Máquina de 8 núcleos sob carga variável, rede de loopback: valores absolutos variam, razões importam. Dados sintéticos. Achados: o hexagonal custa 71 linhas contra 20 das camadas; chamadas remotas custam ≈ 2.000x em loopback; sem compensação, 102 de 1.000 reservas ficam órfãs. Os desafios de código são em JavaScript e modelam a lógica. Não executados: rede real e multi-host, banco por módulo, mensageria, dependency-cruiser/ArchUnit/ESLint boundaries, orquestrador de saga com estado persistente, tracing distribuído, Event Storming, extração real de um módulo.',
  skills: ['Estilos arquiteturais', 'Regras de dependência e fronteiras', 'DDD tático e estratégico', 'Clean e hexagonal', 'Decisão monólito x microsserviços'],
  modules: [
    { id: 'm1', title: 'Camadas e monólito modular', lessons: ['sty-01', 'sty-02'] },
    { id: 'm2', title: 'Clean e hexagonal', lessons: ['sty-03', 'sty-04'] },
    { id: 'm3', title: 'DDD e distribuição', lessons: ['sty-05', 'sty-06', 'sty-07'] }
  ],
  materials: [REF.cleanArch, REF.hexagonal, REF.fowlerMonolithFirst, REF.fowlerMicroservices, REF.dddReference].map((r) => ({ ...r })),
  projectIds: ['monolito-modular'],
  supplement: {
    glossary,
    cheatsheet: R`### Estilos
Camadas: apresentação → negócio → dados (estrita ou relaxada); risco: anêmico, vazamento · Monólito modular: módulos por capacidade, API pública (index), interior privado, dados exclusivos, um deploy · Clean: anéis, dependências para dentro, casos de uso, raiz de composição · Hexagonal: portas (entrada/saída) e adaptadores; trocar adaptador sem tocar o núcleo

### DDD
Tático: objeto de valor (imutável) · entidade (identidade) · agregado (raiz, invariantes, pequeno, referência por id, 1 transação) · repositório · serviço de domínio · evento de domínio · Estratégico: contexto delimitado + linguagem ubíqua · subdomínios núcleo/apoio/genérico · mapa de contextos (customer-supplier, conformist, ACL, published language, shared kernel) · Event Storming

### Monólito x microsserviços (medido, loopback)
função ≈ 61 ns · HTTP keep-alive p50 125 µs (≈ 2.000x), p99 375 µs · nova conexão p50 263 µs · sem compensação 102/1.000 órfãs · saga 1 tentativa 11 · saga idempotente com retentativas 0 · série de 6 × 99,9% ≈ 99,4% · pré-requisitos: deploy automatizado, observabilidade, fronteiras estáveis · Strangler Fig · evitar monólito distribuído

### Verificação
Regras de dependência no CI (dependency-cruiser, ESLint boundaries, ArchUnit) · testes de paridade/contrato por adaptador · ADRs para decisões`,
    mistakes: ['Camadas por tipo técnico sem regra verificada.', 'Módulos que são apenas pastas e banco compartilhado.', 'Entidades do ORM no domínio e casos de uso que só repassam.', 'Portas que vazam detalhes da tecnologia.', 'Agregados gigantes e referências de objeto entre agregados.', 'Modelo canônico único e ausência de ACL.', 'Microsserviços sem automação e com banco compartilhado.', 'Ignorar falhas parciais e compensações não idempotentes.'],
    prereqMap: R`**Antes deste curso:** Clean Code/SOLID, Design Patterns e documentação arquitetural (C5), e noções de testes.

| Este curso prepara para | Por quê |
|---|---|
| Event-Driven, CQRS e Event Sourcing (C8.2) | eventos de domínio e agregados são a base |
| Resiliência e mensageria (C8.3 a C8.5) | falhas parciais entre serviços |
| System Design (C8.8 e C8.9) | escolhas arquiteturais em casos completos |

Ordem interna: camadas → modular → clean → hexagonal → DDD tático → DDD estratégico → monólito x microsserviços → projeto.`,
    officialRefs: [REF.fowlerLayering, REF.fowlerAnemic, REF.fowlerMonolithFirst, REF.fowlerMicroservices, REF.fowlerMicroPrereq, REF.fowlerConway, REF.fowlerStrangler, REF.cleanArch, REF.hexagonal, REF.fowlerBoundedContext, REF.fowlerDdd, REF.fowlerValueObject, REF.fowlerAggregate, REF.dddReference, REF.acl, REF.sagaPattern, REF.nodeTest],
    practice: ['Rode o verificador de dependências e crie uma violação de cada tipo.', 'Implemente um novo módulo com API pública mínima.', 'Escreva um terceiro adaptador de repositório e rode os testes de paridade.', 'Modele um agregado com invariantes e eventos.', 'Desenhe o mapa de contextos de um sistema seu e identifique a ACL necessária.', 'Meça a latência de uma chamada local x HTTP e discuta o resultado.', 'Faça o projeto integrador: monólito modular.']
  }
};

export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
