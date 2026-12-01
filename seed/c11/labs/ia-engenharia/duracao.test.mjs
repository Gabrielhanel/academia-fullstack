// Testes que o ENGENHEIRO escreveu antes de aceitar qualquer sugestão de código: duracao('1h30m') → segundos.
import test from 'node:test';
import assert from 'node:assert/strict';
const impl = await import(process.env.IMPL || './duracao-correta.mjs');
const d = impl.duracao;
test('horas e minutos', () => assert.equal(d('1h30m'), 5400));
test('só segundos', () => assert.equal(d('45s'), 45));
test('dias', () => assert.equal(d('2d'), 172800));
test('espaços e caixa', () => assert.equal(d(' 1H 5M '), 3900));
test('vazio é erro', () => assert.throws(() => d(''), /inválida/));
test('unidade desconhecida é erro', () => assert.throws(() => d('3x'), /inválida/));
test('ordem repetida é erro', () => assert.throws(() => d('1h1h'), /inválida/));
