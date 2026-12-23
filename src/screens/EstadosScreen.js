import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { buscarEstados } from '../services/api';

export default function EstadosScreen({ navigation }) {
  const [estados, setEstados] = useState([]);

  // carrega os estados quando a tela abre
  useEffect(() => {
    buscarEstados().then(setEstados).catch(() => {});
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={estados}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate('Municipios', { uf: item.sigla })}
          >
            <Text style={styles.nome}>{item.nome} ({item.sigla})</Text>
            <Text style={styles.sub}>{item.regiao.nome}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#f2f2f2' },
  item: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 8 },
  nome: { fontSize: 15, fontWeight: 'bold' },
  sub: { fontSize: 13, color: '#666' },
});
