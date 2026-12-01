import React from 'react';
import { Text, Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { render, fireEvent, screen } from '@testing-library/react-native';

const Stack = createNativeStackNavigator();
function Home({ navigation }) { return (<><Text>Home</Text><Button title="Abrir" onPress={() => navigation.navigate('Detalhe', { id: 42 })} /></>); }
function Detalhe({ route, navigation }) { return (<><Text>Detalhe {route.params.id}</Text><Button title="Voltar" onPress={() => navigation.goBack()} /></>); }

test('React Navigation: pilha, parâmetros e voltar', async () => {
  let estado;
  await render(<NavigationContainer onStateChange={(s) => { estado = s; }}><Stack.Navigator><Stack.Screen name="Home" component={Home} /><Stack.Screen name="Detalhe" component={Detalhe} /></Stack.Navigator></NavigationContainer>);
  const a = !!screen.queryByText('Home');
  await fireEvent.press(screen.getByText('Abrir'));
  const rotas = estado.routes.map((r) => r.name + (r.params ? JSON.stringify(r.params) : ''));
  const textoDetalhe = !!screen.queryByText('Detalhe 42');
  await fireEvent.press(screen.getByText('Voltar'));
  console.log('RESULTADO navegação: Home visível =', a, '| pilha após navigate =', JSON.stringify(rotas), '| tela de detalhe com parâmetro =', textoDetalhe, '| pilha após goBack =', estado.routes.length, 'rota');
});
