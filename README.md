# app-ibge-mobile

Trabalho final da disciplina: um app em React Native (Expo) que mostra dados de localidades do IBGE, usa a localização do celular e salva os registros em um backend próprio.

## API escolhida

Usei a API de Localidades do IBGE (`https://servicodados.ibge.gov.br/api/v1/localidades`). Escolhi ela porque não precisa de chave, é pública e tem tudo a ver com geolocalização: dá pra listar todos os estados e municípios do Brasil e descobrir o código IBGE da cidade onde o usuário está.

Endpoints usados:

- `GET /estados?orderBy=nome`
- `GET /estados/{UF}/municipios?orderBy=nome`

## Telas

- **Início**: pede a permissão de localização, pega as coordenadas com o `expo-location`, descobre cidade e estado, procura o município na API do IBGE e mostra nome, região, código IBGE, latitude e longitude. Tem o botão pra salvar no backend.
- **Estados**: lista os 27 estados com sigla e região. Ao tocar em um estado, abre os municípios dele.
- **Municípios**: lista os municípios do estado com o código IBGE. Ao tocar em um município, o app pega o GPS atual e salva o par (localização + município) no backend.
- **Salvos**: busca no backend os registros já salvos e mostra município, UF, código IBGE, coordenadas e data.

## Estrutura do projeto

```
App.js                           navegação (abas + stack de Estados/Municípios)
src/screens/HomeScreen.js        localização + integração com o IBGE + salvar
src/screens/EstadosScreen.js     lista de estados
src/screens/MunicipiosScreen.js  lista de municípios e salvamento com GPS
src/screens/SalvosScreen.js      registros vindos do backend
src/services/api.js              funções que chamam o IBGE e o backend
```

## Como rodar

Antes de tudo, o backend (`app-ibge-backend`) precisa estar rodando na porta 3000.

```bash
npm install
npx expo start
```

Depois é só abrir no Expo Go (celular) ou em um emulador.

### URL do backend

Fica em `src/services/api.js`:

- Emulador Android: `http://10.0.2.2:3000` (já é o padrão)
- Celular físico com Expo Go: trocar por `http://IP_DO_PC:3000`, com o celular e o PC na mesma rede
- iOS/web: `http://localhost:3000`

## Observações

- O `reverseGeocodeAsync` do `expo-location` não funciona no navegador. Quando o app roda no web, usei o Nominatim (OpenStreetMap) só pra descobrir cidade e estado; no celular continua usando o `expo-location`.
- Os registros salvos aparecem na aba Salvos, que faz `GET /registros` no backend.
