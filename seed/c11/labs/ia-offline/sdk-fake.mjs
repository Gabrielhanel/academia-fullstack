// Constrói requisições com os SDKs oficiais, mas com fetch SUBSTITUÍDO: nada vai à rede; mostra o que seria enviado e como a resposta é lida.
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
const mostra = (nome) => async (url, init) => { const h = Object.fromEntries(new Headers(init.headers)); console.log(nome, init.method, new URL(url).pathname, '| headers:', ['anthropic-version', 'content-type', 'x-api-key', 'authorization'].filter((k) => h[k]).map((k) => k + (k.includes('key') || k === 'authorization' ? '=<oculto>' : '=' + h[k])).join(' '), '| body:', JSON.stringify(JSON.parse(init.body))); return nome === 'anthropic' ? new Response(JSON.stringify({ id: 'msg_x', type: 'message', role: 'assistant', model: 'm', content: [{ type: 'text', text: 'olá' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 2 } }), { headers: { 'content-type': 'application/json' } }) : new Response(JSON.stringify({ id: 'x', object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content: 'olá' }, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 } }), { headers: { 'content-type': 'application/json' } }); };
const a = new Anthropic({ apiKey: 'chave-falsa', fetch: mostra('anthropic') });
const ra = await a.messages.create({ model: 'modelo-exemplo', max_tokens: 100, system: 'Responda em uma frase.', messages: [{ role: 'user', content: 'Oi' }] });
console.log('→ resposta:', ra.content[0].text, '| stop_reason:', ra.stop_reason, '| usage:', JSON.stringify(ra.usage));
const o = new OpenAI({ apiKey: 'chave-falsa', fetch: mostra('openai') });
const ro = await o.chat.completions.create({ model: 'modelo-exemplo', messages: [{ role: 'system', content: 'Responda em uma frase.' }, { role: 'user', content: 'Oi' }] });
console.log('→ resposta:', ro.choices[0].message.content, '| finish_reason:', ro.choices[0].finish_reason, '| usage:', JSON.stringify(ro.usage));
