import React, { useState } from 'react';
import { ActivityIndicator, Alert, Button, Platform, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { buscarEstados, buscarMunicipios, limpar, salvarRegistro } from '../services/api';

// O Alert do react-native-web nao exibe nada; no navegador usamos o alert nativo.
function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') window.alert(`${titulo}\n\n${mensagem}`);
  else Alert.alert(titulo, mensagem);
}

// No celular usamos a geocodificacao reversa do expo-location.
// No navegador ela nao existe, entao usamos a API publica do OpenStreetMap (Nominatim).
async function obterCidadeEEstado(coords) {
  if (Platform.OS !== 'web') {
    const [end] = await Location.reverseGeocodeAsync(coords);
    return { estado: end?.region || '', cidade: end?.city || end?.subregion || '' };
  }

  const url =
    'https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&accept-language=pt-BR' +
    `&lat=${coords.latitude}&lon=${coords.longitude}`;
  const resposta = await fetch(url);
  const dados = await resposta.json();
  const endereco = dados.address || {};
  return {
    estado: endereco.state || '',
    cidade: endereco.city || endereco.town || endereco.village || endereco.municipality || '',
  };
}

export default function HomeScreen() {
  const [info, setInfo] = useState(null);
  const [carregando, setCarregando] = useState(false);

  async function pegarLocalizacao() {
    setCarregando(true);
    try {
      // 1) Pede permissao de localizacao ao usuario
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return avisar(
          'Erro',
          'Permissao de localizacao negada. No navegador, permita o acesso a localizacao; no celular, aceite o pedido do sistema.'
        );
      }

      // 2) Obtem as coordenadas geograficas do dispositivo
      const pos = await Location.getCurrentPositionAsync({});
      const { estado, cidade } = await obterCidadeEEstado(pos.coords);

      // 3) Relaciona a localizacao com os dados de Localidades do IBGE
      const estados = await buscarEstados();
      const ufObj = estados.find(
        (e) => limpar(e.sigla) === limpar(estado) || limpar(e.nome) === limpar(estado)
      );
      if (!ufObj) return avisar('Aviso', 'Estado nao encontrado no IBGE.');

      const municipios = await buscarMunicipios(ufObj.sigla);
      const munObj = municipios.find((m) => limpar(m.nome) === limpar(cidade));

      setInfo({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        municipio: munObj ? munObj.nome : cidade,
        uf: ufObj.sigla,
        codigoIbge: munObj ? String(munObj.id) : null,
        regiao: ufObj.regiao.nome,
      });
    } catch (e) {
      avisar(
        'Erro',
        'Nao foi possivel obter a localizacao. No navegador, permita o acesso a localizacao; no celular, ative o GPS.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function salvar() {
    try {
      await salvarRegistro(info);
      avisar('Ok', 'Salvo no backend!');
    } catch (e) {
      avisar('Erro', 'Veja se o backend esta ligado e o IP em src/services/api.js.');
    }
  }

  return (
    <View style={styles.container}>
      <Button
        title={carregando ? 'Obtendo localizacao...' : 'Pegar minha localizacao'}
        onPress={pegarLocalizacao}
        disabled={carregando}
      />
      {carregando && <ActivityIndicator style={{ marginTop: 16 }} />}
      {info && (
        <View style={styles.card}>
          <Text style={styles.titulo}>{info.municipio} - {info.uf}</Text>
          <Text>Regiao: {info.regiao}</Text>
          <Text>Codigo IBGE: {info.codigoIbge || '-'}</Text>
          <Text>Lat: {info.latitude.toFixed(6)}</Text>
          <Text>Lon: {info.longitude.toFixed(6)}</Text>
          <View style={{ marginTop: 12 }}>
            <Button title="Salvar no backend" onPress={salvar} color="#15803d" />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f2f2f2' },
  card: { marginTop: 16, padding: 16, backgroundColor: '#fff', borderRadius: 8 },
  titulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
});
