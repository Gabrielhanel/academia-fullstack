import AsyncStorage from '@react-native-async-storage/async-storage';
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

test('AsyncStorage (mock): chave-valor assíncrono, só strings', async () => {
  await AsyncStorage.setItem('tema', 'escuro'); await AsyncStorage.setItem('n', JSON.stringify(3));
  await AsyncStorage.multiSet([['a', '1'], ['b', '2']]);
  const todas = (await AsyncStorage.getAllKeys()).sort();
  console.log('RESULTADO AsyncStorage: getItem("tema") =', await AsyncStorage.getItem('tema'), '| getItem("n") =', typeof (await AsyncStorage.getItem('n')), '| ausente =', await AsyncStorage.getItem('x'), '| chaves =', JSON.stringify(todas));
  await AsyncStorage.removeItem('tema'); console.log('RESULTADO após removeItem: tema =', await AsyncStorage.getItem('tema'));
});

test('migração de versão de esquema em chave-valor (lógica pura)', async () => {
  await AsyncStorage.setItem('v', '1'); await AsyncStorage.setItem('usuario', JSON.stringify({ nome: 'Ana' }));
  async function migrar(alvo) { let v = Number(await AsyncStorage.getItem('v') || 0); const log = []; while (v < alvo) { v++; if (v === 2) { const u = JSON.parse(await AsyncStorage.getItem('usuario')); u.tema = 'claro'; await AsyncStorage.setItem('usuario', JSON.stringify(u)); log.push('1→2'); } await AsyncStorage.setItem('v', String(v)); } return log; }
  console.log('RESULTADO migração:', JSON.stringify(await migrar(2)), JSON.stringify(JSON.parse(await AsyncStorage.getItem('usuario'))));
});
