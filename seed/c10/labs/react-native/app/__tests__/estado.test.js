import React, { createContext, useContext, useReducer, useMemo } from 'react';
import { Text, Pressable, View } from 'react-native';
import { render, fireEvent, screen } from '@testing-library/react-native';

const Ctx = createContext(null);
function reducer(s, a) { switch (a.t) { case 'a': return { ...s, a: s.a + 1 }; case 'b': return { ...s, b: s.b + 1 }; default: return s; } }
let rendersA = 0, rendersB = 0;
function MostraA() { const { s } = useContext(Ctx); rendersA++; return <Text>a{s.a}</Text>; }
function MostraB() { const { s } = useContext(Ctx); rendersB++; return <Text>b{s.b}</Text>; }
function Prov({ children }) { const [s, d] = useReducer(reducer, { a: 0, b: 0 }); const v = useMemo(() => ({ s, d }), [s]); return <Ctx.Provider value={v}>{children}<Botoes /></Ctx.Provider>; }
function Botoes() { const { d } = useContext(Ctx); return (<View><Pressable testID="inc-b" onPress={() => d({ t: 'b' })}><Text>+b</Text></Pressable></View>); }

test('Context: todo consumidor re-renderiza a cada mudança (12 x 2 no Flutter)', async () => {
  await render(<Prov><MostraA /><MostraB /></Prov>);
  for (let i = 0; i < 10; i++) await fireEvent.press(screen.getByTestId('inc-b'));
  console.log('RESULTADO Context+useReducer: 10 mudanças em b → consumidor de a renderizou', rendersA, 'vezes (1 inicial + 10); consumidor de b', rendersB);
});

test('reducer puro, sem UI', () => {
  let s = { a: 0, b: 0 }; for (const t of ['a', 'b', 'b', 'x']) s = reducer(s, { t });
  console.log('RESULTADO reducer testado sem componentes:', JSON.stringify(s));
});
