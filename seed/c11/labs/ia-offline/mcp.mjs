// MCP real (SDK oficial) com transporte em memória: servidor com ferramenta, recurso e prompt; cliente lista e chama.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { z } from 'zod';
const server = new McpServer({ name: 'lab-ia', version: '1.0.0' });
server.registerTool('somar', { description: 'Soma dois números', inputSchema: { a: z.number(), b: z.number() } }, async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }] }));
server.registerResource('politica', 'doc://politica', { title: 'Política de trocas', mimeType: 'text/plain' }, async (uri) => ({ contents: [{ uri: uri.href, text: 'Trocas em até 30 dias.' }] }));
server.registerPrompt('resumir', { description: 'Resume um texto', argsSchema: { texto: z.string() } }, ({ texto }) => ({ messages: [{ role: 'user', content: { type: 'text', text: 'Resuma: ' + texto } }] }));
const [ct, st] = InMemoryTransport.createLinkedPair();
const client = new Client({ name: 'cliente', version: '1.0.0' });
await Promise.all([server.connect(st), client.connect(ct)]);
console.log('tools:', JSON.stringify((await client.listTools()).tools.map((t) => ({ name: t.name, props: Object.keys(t.inputSchema.properties) }))));
console.log('somar(2,3):', JSON.stringify((await client.callTool({ name: 'somar', arguments: { a: 2, b: 3 } })).content));
console.log('recursos:', JSON.stringify((await client.listResources()).resources.map((r) => r.uri)), JSON.stringify((await client.readResource({ uri: 'doc://politica' })).contents[0].text));
console.log('prompts:', JSON.stringify((await client.listPrompts()).prompts.map((p) => p.name)), JSON.stringify((await client.getPrompt({ name: 'resumir', arguments: { texto: 'abc' } })).messages[0].content.text));
try { const r = await client.callTool({ name: 'somar', arguments: { a: 'x', b: 1 } }); console.log('entrada inválida → isError:', r.isError, JSON.stringify(r.content[0].text).slice(0, 80)); } catch (e) { console.log('entrada inválida → exceção:', String(e.message).slice(0, 80)); }
await client.close();
