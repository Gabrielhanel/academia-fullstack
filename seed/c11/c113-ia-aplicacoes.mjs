// Curso C11.3 da C11: IA em aplicações (disciplina: ai-apps, área: ai).
import { makeCourse } from '../courses/_lib.mjs';
import { REF as RA, lessonsA } from './c113-a.mjs';
import { REF as RB, lessonsB } from './c113-b.mjs';
import { REF as RC, lessonsC } from './c113-c.mjs';
import { exsets, assessment, project } from './c113-ex.mjs';
const R = String.raw;
const REF = { ...RA, ...RB, ...RC };
const dolar = (v) => (typeof v === 'string' ? v.replace(/DOLAR\{/g, '${') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
const lessons = dolar([...lessonsA, ...lessonsB, ...lessonsC]);
const ex = dolar(exsets);
export const TOPICS = ['APIs da Anthropic e da OpenAI', 'Streaming de respostas', 'Tool calling', 'Embeddings', 'Vector databases', 'RAG', 'Agentes de IA', 'MCP (Model Context Protocol)', 'Avaliação, custos e segurança'];
export const COVER = Object.fromEntries(TOPICS.map((t, i) => [t, ['ap-0' + (i + 1)]]));
const glossary = lessons.flatMap((l) => l.concepts).concat([
  { term: 'Provedor de LLM', def: 'Empresa que oferece modelos por API.' },
  { term: 'TTFT', def: 'Tempo até o primeiro token.' },
  { term: 'Reranqueador', def: 'Modelo que reordena candidatos recuperados.' },
  { term: 'Guardrail', def: 'Controle que limita comportamentos indesejados do sistema.' },
  { term: 'Hallucination', def: 'Alucinação: texto plausível e falso.' },
  { term: 'Fine-tuning', def: 'Ajuste adicional de um modelo com dados específicos.' },
  { term: 'Janela de contexto', def: 'Máximo de tokens que o modelo processa de uma vez.' }
]).filter((g, i, a) => a.findIndex((x) => x.term === g.term) === i);
const course = {
  id: 'ai-apps', disciplineId: 'ai-apps', areaId: 'ai', requires: ['ai-fund', 'prompt'],
  title: 'IA em aplicações: APIs, streaming, tool calling, embeddings, RAG, agentes, MCP e operação responsável',
  description: 'Como construir aplicações com LLMs sem depender de mágica: APIs de mensagens (Anthropic e OpenAI) e a camada de abstração do backend; streaming SSE com parser incremental; tool calling com validação e permissões; embeddings e busca híbrida; bancos vetoriais (exata x aproximada, filtros, pgvector); RAG com chunking, citações verificáveis e avaliação separada; agentes e fluxos; MCP com servidor e cliente reais; avaliação, custos, segurança (OWASP) e privacidade (LGPD). Laboratório 100% offline: SDKs com fetch simulado, servidor SSE local, servidor MCP real em memória, TF-IDF/BM25 e busca exata, modelos simulados.',
  objectives: ['Integrar provedores de LLM com robustez, custo e segurança', 'Implementar streaming, tool calling e RAG com avaliação', 'Construir e consumir servidores MCP e decidir entre fluxo e agente', 'Operar aplicações com IA: avaliação contínua, custos, segurança e privacidade'],
  level: 'A', prereqs: ['Fundamentos de IA e ML (C11.1)', 'Engenharia de prompts (C11.2)', 'JavaScript/Node.js e APIs HTTP'], hours: 12,
  syllabus: 'APIs da Anthropic e da OpenAI; streaming; tool calling; embeddings; vector databases; RAG; agentes de IA; MCP; avaliação, custos e segurança; projeto integrador.',
  versions: 'Laboratório seed/c11/labs/ia-offline (Node 26, 2026-11-30, sem chaves e sem LLM): @anthropic-ai/sdk 7.66.0 e openai 1.15.0 com fetch SUBSTITUÍDO (requisições e respostas simuladas), servidor SSE local com parser incremental, laço de tool calling com modelo simulado, TF-IDF e BM25 em 8 documentos/8 perguntas (7/8; MRR 0,900), chunking, busca exata (1.000: 4,8 ms; 100.000: 47,0 ms, 128 dimensões, vetores aleatórios) e servidor/cliente MCP reais (@modelcontextprotocol/sdk 1.32.2, zod 4.6.7, transporte em memória). Não executado: chamadas a provedores reais, embeddings reais, pgvector/HNSW/IVF, reranqueadores, agentes reais, MCP por stdio/HTTP, medidas de custo e latência de provedores, auditoria de conformidade. Os preços e limites de provedores NÃO são copiados: mudam e devem ser lidos nas páginas oficiais. Os desafios de código são em JavaScript e modelam a lógica.',
  skills: ['Integração com LLMs', 'Streaming', 'Tool calling', 'RAG', 'MCP', 'Avaliação de sistemas com IA', 'Segurança de aplicações com LLM'],
  modules: [{ id: 'm1', title: 'Integração: API, streaming e ferramentas', lessons: ['ap-01', 'ap-02', 'ap-03'] }, { id: 'm2', title: 'Conhecimento: embeddings, vetores e RAG', lessons: ['ap-04', 'ap-05', 'ap-06'] }, { id: 'm3', title: 'Agentes, MCP e operação', lessons: ['ap-07', 'ap-08', 'ap-09'] }],
  materials: [REF.anthropicApi, REF.openaiApi, REF.mcpSite, REF.owaspLlm, REF.rag].map((r) => ({ ...r })),
  projectIds: ['assistente-com-rag-e-ferramentas'],
  supplement: {
    glossary,
    cheatsheet: R`### Medido no laboratório (offline, sem LLM real)
SSE: 6 eventos, 1º delta ≈ 50 ms (servidor local, 20 ms entre eventos)
Tool loop (modelo simulado): 5 passos, 2 erros tratados como resultados
TF-IDF = BM25: recall@1 7/8, MRR 0,900 (falha de vocabulário: "dois fatores" x "duas etapas")
Chunking (174 palavras): 20/0 → 9 · 20/5 → 12 (229 palavras) · 40/10 → 6
Busca exata 128 dim: 1.000 → 4,8 ms · 100.000 → 47,0 ms
MCP real (SDK 1.32.2): tools/list, tools/call (somar → 5), resources/read, prompts/get, entrada inválida → isError, -32602

### Regras
API sem estado: o backend reenvia o histórico · repetir só 429/5xx/rede com recuo + jitter · chave só no servidor
Tool calling: o código executa; validar argumentos; erro = resultado; limite de passos; confirmação humana
RAG: recuperação e geração avaliadas separadamente; permissão dentro da busca; citações verificadas; recusa correta
Agente: o padrão mais simples que passa na avaliação; orçamento de passos, tempo e custo
MCP: tools (modelo) · resources (aplicação) · prompts (usuário); stdio sem log em stdout; servidores de terceiros = risco
Operação: avaliação offline/online/humana · custo por funcionalidade · OWASP LLM · LGPD · kill switch`,
    mistakes: ['Chave no front-end.', 'Repetir erros 400/401.', 'Executar argumentos do modelo sem validar.', 'Misturar modelos de embeddings.', 'Vazamento entre usuários no RAG.', 'Agente autônomo onde um fluxo bastava.', 'Servidor MCP de terceiros sem revisão.', 'Sem orçamento de custo nem kill switch.'],
    prereqMap: R`**Antes deste curso:** C11.1 (tokens, contexto, avaliação), C11.2 (prompts, validação, injeção) e Node.js/HTTP.

| Este curso prepara para | Por quê |
|---|---|
| IA na engenharia de software (C11.4) | usar e automatizar com agentes e MCP |
| Entrevistas e System Design (C11.5) | desenho de sistemas com IA |

Ordem interna: integração → conhecimento (RAG) → agentes, MCP e operação.`,
    officialRefs: [REF.anthropicApi, REF.anthropicStream, REF.anthropicTools, REF.openaiApi, REF.openaiStream, REF.openaiTools, REF.openaiEmb, REF.pgvector, REF.rag, REF.anthropicAgents, REF.mcpSite, REF.mcpSpec, REF.mcpSecurity, REF.owaspLlm, REF.nistAi, REF.lgpd, REF.sse],
    practice: ['Rode sdk-fake.mjs e sse-tools.mjs e leia as requisições.', 'Implemente o parser SSE e teste cortes aleatórios.', 'Monte um RAG sobre seus documentos com avaliação.', 'Crie um servidor MCP com uma ferramenta e teste com cliente em memória.', 'Escreva 20 casos de avaliação com 5 sem resposta e 5 ataques.', 'Faça o projeto integrador.']
  }
};
export const COURSE = makeCourse({ course, lessons, exsets: ex, assessment, project });
