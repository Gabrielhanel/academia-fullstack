import React from 'react';
import { View, Text, FlatList, StyleSheet, Platform, Pressable } from 'react-native';
import { render, fireEvent, screen } from '@testing-library/react-native';
import App from '../App';

test('App: estado e interação', async () => {
  await render(<App />);
  expect(screen.getByTestId('n').props.children.join('')).toBe('Cliques: 0');
  await fireEvent.press(screen.getByText('Somar')); await fireEvent.press(screen.getByText('Somar'));
  console.log('RESULTADO App: após 2 toques →', screen.getByTestId('n').props.children.join(''));
});

test('StyleSheet.flatten, Platform.select e estilos em array', async () => {
  const s = StyleSheet.create({ a: { padding: 8, color: 'red' }, b: { color: 'blue' } });
  console.log('RESULTADO flatten([a, b, {margin: 4}]) →', JSON.stringify(StyleSheet.flatten([s.a, s.b, { margin: 4 }])), '; Platform.OS no teste =', Platform.OS, '; select =', Platform.select({ ios: 'iOS', android: 'Android', default: 'outro' }));
});

test('FlatList virtualiza: 10.000 itens, quantos são renderizados?', async () => {
  let renders = 0;
  const data = Array.from({ length: 10000 }, (_, i) => ({ id: String(i) }));
  await render(<FlatList data={data} keyExtractor={(x) => x.id} renderItem={({ item }) => { renders++; return <Text>{item.id}</Text>; }} />);
  const ing = renders;
  let renders2 = 0;
  await render(<FlatList data={data} keyExtractor={(x) => x.id} initialNumToRender={50} renderItem={({ item }) => { renders2++; return <Text>{item.id}</Text>; }} />);
  console.log('RESULTADO FlatList com 10.000 itens: renderItem chamado', ing, 'vezes (padrão initialNumToRender=10); com initialNumToRender=50:', renders2);
});

test('ScrollView renderiza tudo; memo evita re-render', async () => {
  const { ScrollView } = require('react-native');
  let linhas = 0; const Linha = ({ i }) => { linhas++; return <Text>{i}</Text>; };
  await render(<ScrollView>{Array.from({ length: 2000 }, (_, i) => <Linha key={i} i={i} />)}</ScrollView>);
  console.log('RESULTADO ScrollView com 2.000 filhos: componentes Linha renderizados =', linhas);
  let b1 = 0, b2 = 0;
  const Normal = ({ v }) => { b1++; return <Text>{v}</Text>; };
  const Memo = React.memo(({ v }) => { b2++; return <Text>{v}</Text>; });
  function Pai() { const [n, setN] = React.useState(0); return (<View><Pressable testID="p" onPress={() => setN(n + 1)}><Text>{n}</Text></Pressable><Normal v="x" /><Memo v="x" /></View>); }
  await render(<Pai />);
  for (let i = 0; i < 10; i++) await fireEvent.press(screen.getAllByTestId('p').at(-1));
  console.log('RESULTADO 10 atualizações do pai: filho comum renderizou', b1, 'vezes; React.memo com props iguais renderizou', b2);
});
