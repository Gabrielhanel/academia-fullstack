import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarBarramento } from './barramento.mjs';
test('eventos de domínio em memória: ordem, vários assinantes e isolamento de falhas', () => {
  const b = criarBarramento(), vistos = [];
  b.assinar('PedidoPago', (e) => vistos.push('notificacao:' + e.pedidoId));
  b.assinar('PedidoPago', () => { throw new Error('faturamento fora do ar'); });
  b.assinar('PedidoPago', (e) => vistos.push('estoque:' + e.pedidoId));
  b.publicar({ tipo: 'PedidoCriado', pedidoId: 1 }); b.publicar({ tipo: 'PedidoPago', pedidoId: 1 }); b.publicar({ tipo: 'PedidoPago', pedidoId: 2 });
  assert.deepEqual(vistos, ['notificacao:1', 'estoque:1', 'notificacao:2', 'estoque:2']);
  assert.equal(b.falhas().length, 2);
  console.log('  3 assinantes de PedidoPago: a falha de um não impediu os outros (', b.falhas().length, 'falhas registradas ); eventos sem assinantes são ignorados; ordem de publicação preservada');
});
test('o produtor não conhece os consumidores (desacoplamento)', () => {
  const b = criarBarramento(); let n = 0; b.publicar({ tipo: 'PedidoPago', pedidoId: 1 }); assert.equal(n, 0); b.assinar('PedidoPago', () => n++); b.publicar({ tipo: 'PedidoPago', pedidoId: 2 }); assert.equal(n, 1);
  console.log('  assinante novo adicionado depois recebe só os eventos posteriores (sem histórico): para reprocessar o passado é preciso um log (event store)');
});
