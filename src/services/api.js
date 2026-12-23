import { Platform } from 'react-native';

// no emulador Android o localhost do PC e 10.0.2.2; no iOS/web e localhost mesmo
export const BACKEND_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

// API de Localidades do IBGE (nao precisa de chave)
const IBGE_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades';

// tira acentos e deixa minusculo pra comparar nomes (ex: "Sao Paulo" com "São Paulo")
export function limpar(txt) {
  return String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export const buscarEstados = async () => (await fetch(`${IBGE_URL}/estados?orderBy=nome`)).json();
export const buscarMunicipios = async (uf) => (await fetch(`${IBGE_URL}/estados/${uf}/municipios?orderBy=nome`)).json();
export const listarSalvos = async () => (await fetch(`${BACKEND_URL}/registros`)).json();

export async function salvarRegistro(dados) {
  const res = await fetch(`${BACKEND_URL}/registros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  if (!res.ok) throw new Error('Falha ao salvar');
  return res.json();
}
