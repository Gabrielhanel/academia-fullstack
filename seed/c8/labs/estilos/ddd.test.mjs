import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Dinheiro } from './hexagonal/dominio/Dinheiro.mjs';
import { Pedido } from './hexagonal/dominio/Pedido.mjs';
import { traduzirFornecedor, MAPA_DE_CONTEXTOS } from './contextos.mjs';

test('DDD tático: objeto de valor Dinheiro', () => {
  assert.equal(new Dinheiro(500).somar(new Dinheiro(250)).centavos, 750);
  assert.throws(() => new Dinheiro(-1), /valor inválido/); assert.throws(() => new Dinheiro(10.5), /valor inválido/);
  assert.equal(new Dinheiro(100).igual(new Dinheiro(100)), true);
  assert.throws(() => new Dinheiro(100).menos(new Dinheiro(200)), /valor inválido/);
  const d = new Dinheiro(100); assert.throws(() => { 'use strict'; d.x = 1; }, TypeError);   // imutável
  console.log('  Dinheiro: centavos inteiros, imutável (Object.freeze), sem valores negativos; igualdade por valor');
});
test('DDD tático: agregado Pedido, invariantes e eventos', () => {
  const p = new Pedido({ id: 1, clienteId: 1, descontoPercentual: 0.1 });
  assert.throws(() => p.confirmarCriacao(), /vazio/);
  p.adicionar('LIV-1', 2, new Dinheiro(5000)); p.confirmarCriacao();
  assert.equal(p.bruto.centavos, 10000); assert.equal(p.desconto.centavos, 1000); assert.equal(p.total.centavos, 9000);
  assert.throws(() => p.adicionar('X', 11, new Dinheiro(1)), /quantidade/);
  p.pagar(); assert.throws(() => p.adicionar('LIV-2', 1, new Dinheiro(7000)), /não pode ser alterado/); assert.throws(() => p.pagar(), /já pago/);
  const ev = p.puxarEventos(); assert.deepEqual(ev.map((e) => e.tipo), ['PedidoCriado', 'PedidoPago']); assert.deepEqual(p.puxarEventos(), []);
  console.log('  Pedido: invariantes (vazio, quantidade, alterar depois de pago) e eventos', ev.map((e) => e.tipo).join(' → '));
});
test('DDD estratégico: camada anticorrupção traduz o modelo do fornecedor', () => {
  assert.deepEqual(traduzirFornecedor({ cod_prod: 'LIV001', vlr: '50,00', und: 'UN' }), { sku: 'LIV-001', precoCentavos: 5000 });
  assert.deepEqual(traduzirFornecedor({ cod_prod: 'CAN07', vlr: '1.234,56', und: 'UN' }), { sku: 'CAN-07', precoCentavos: 123456 });
  assert.throws(() => traduzirFornecedor({ cod_prod: 'LIV001', vlr: 'abc', und: 'UN' }), /valor inválido do fornecedor/);
  assert.throws(() => traduzirFornecedor({ cod_prod: 'LIV001', vlr: '10,00', und: 'KG' }), /unidade não suportada/);
  assert.ok(MAPA_DE_CONTEXTOS.relacoes.some((r) => r.padrao === 'Anticorruption Layer'));
  console.log('  ACL: "50,00"/"LIV001" do fornecedor → { sku: "LIV-001", precoCentavos: 5000 }; unidade e valor inválidos recusados');
});
