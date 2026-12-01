import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { criarApp as camadas } from './camadas/apresentacao/controller.mjs';
import { criarApp as modular } from './modular/modulos/pedidos/index.mjs';
import { criarApp as hexagonal } from './hexagonal/raiz.mjs';
import { repositorioArquivo } from './hexagonal/adaptadores/arquivo.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-est-'));
const variantes = { camadas: () => camadas(), modular: () => modular(), 'hexagonal (memória)': () => hexagonal(), 'hexagonal (arquivo JSON)': () => hexagonal({ repositorio: repositorioArquivo(path.join(tmp, 'p' + Math.random() + '.json')) }) };
for (const [nome, fab] of Object.entries(variantes)) {
  test(`paridade de comportamento: ${nome}`, () => {
    const app = fab(); const antes = app.notificacoes().length;
    const ouro = app.criarPedido({ clienteId: 1, itens: [{ sku: 'LIV-1', qtd: 1 }, { sku: 'LIV-2', qtd: 1 }] });          // 12000 → desconto 10%
    assert.deepEqual([ouro.total, ouro.desconto], [10800, 1200]);
    const comum = app.criarPedido({ clienteId: 2, itens: [{ sku: 'LIV-1', qtd: 1 }, { sku: 'LIV-2', qtd: 1 }] });         // sem desconto
    assert.deepEqual([comum.total, comum.desconto], [12000, 0]);
    const pequeno = app.criarPedido({ clienteId: 1, itens: [{ sku: 'CAN-1', qtd: 2 }] });                                    // 3000 < 10000: sem desconto
    assert.deepEqual([pequeno.total, pequeno.desconto], [3000, 0]);
    assert.throws(() => app.criarPedido({ clienteId: 9, itens: [{ sku: 'LIV-1', qtd: 1 }] }), /cliente inexistente/);
    assert.throws(() => app.criarPedido({ clienteId: 1, itens: [{ sku: 'XXX', qtd: 1 }] }), /sku inexistente/);
    assert.throws(() => app.criarPedido({ clienteId: 1, itens: [{ sku: 'LIV-1', qtd: 11 }] }), /quantidade inválida/);
    app.pagar(ouro.id); assert.equal(app.obter(ouro.id).status, 'pago');
    assert.throws(() => app.pagar(ouro.id), /já pago/);
    assert.equal(app.notificacoes().length - antes, 1);
    assert.throws(() => app.pagar(99999), /inexistente/);
  });
}
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
