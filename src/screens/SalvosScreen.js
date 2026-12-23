import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { listarSalvos } from '../services/api';

export default function SalvosScreen() {
  const [lista, setLista] = useState([]);
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(async () => {
    setAtualizando(true);
    try {
      setLista(await listarSalvos());
    } catch (e) {
      // backend fora do ar: melhor mostrar a lista vazia do que quebrar a tela
      setLista([]);
    }
    setAtualizando(false);
  }, []);

  // recarrega a lista sempre que o usuario entra na aba
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={lista}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={carregar} />}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum registro salvo.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nome}>{item.municipio} - {item.uf}</Text>
            <Text>Codigo IBGE: {item.codigoIbge || '-'}</Text>
            <Text>GPS: {Number(item.latitude).toFixed(5)}, {Number(item.longitude).toFixed(5)}</Text>
            <Text style={styles.data}>{new Date(item.data).toLocaleString('pt-BR')}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#f2f2f2' },
  vazio: { textAlign: 'center', marginTop: 30, color: '#666' },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 8 },
  nome: { fontSize: 15, fontWeight: 'bold' },
  data: { fontSize: 11, color: '#888', marginTop: 4 },
});
