import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { buscarMunicipios, salvarRegistro } from '../services/api';

// O Alert do react-native-web nao exibe nada; no navegador usamos o alert nativo.
function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') window.alert(`${titulo}\n\n${mensagem}`);
  else Alert.alert(titulo, mensagem);
}

export default function MunicipiosScreen({ route }) {
  const { uf } = route.params;
  const [municipios, setMunicipios] = useState([]);

  // busca os municipios da UF que veio da tela de estados
  useEffect(() => {
    buscarMunicipios(uf).then(setMunicipios).catch(() => {});
  }, [uf]);

  // pega a localizacao atual e salva o municipio tocado junto com ela
  async function salvarMunicipio(item) {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return avisar('Erro', 'Permissao de localizacao negada.');
      const pos = await Location.getCurrentPositionAsync({});
      await salvarRegistro({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        municipio: item.nome,
        uf,
        codigoIbge: String(item.id),
      });
      avisar('Ok', `${item.nome} salvo com sua localizacao!`);
    } catch (e) {
      avisar('Erro', 'Nao foi possivel salvar. Confira o backend e a permissao de localizacao.');
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={municipios}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => salvarMunicipio(item)}>
            <Text style={styles.nome}>{item.nome}</Text>
            <Text style={styles.sub}>Codigo IBGE: {item.id}</Text>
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
  sub: { fontSize: 12, color: '#666' },
});
