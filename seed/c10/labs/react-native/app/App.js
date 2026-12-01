import React, { useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet } from 'react-native';
export default function App() {
  const [n, setN] = useState(0);
  return (
    <View style={styles.c}>
      <Text testID="n">Cliques: {n}</Text>
      <Button title="Somar" onPress={() => setN(n + 1)} />
      <FlatList data={Array.from({ length: 3 }, (_, i) => ({ id: String(i) }))} keyExtractor={(x) => x.id} renderItem={({ item }) => <Text>Item {item.id}</Text>} />
    </View>
  );
}
const styles = StyleSheet.create({ c: { flex: 1, padding: 16 } });
