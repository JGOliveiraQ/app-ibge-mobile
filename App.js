import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import EstadosScreen from './src/screens/EstadosScreen';
import MunicipiosScreen from './src/screens/MunicipiosScreen';
import SalvosScreen from './src/screens/SalvosScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// a aba Estados tem um stack proprio: lista de estados -> municipios do estado
function EstadosStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ListaEstados" component={EstadosScreen} options={{ title: 'Estados' }} />
      <Stack.Screen name="Municipios" component={MunicipiosScreen} options={({ route }) => ({ title: route.params.uf })} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Inicio" component={HomeScreen} />
        <Tab.Screen name="Estados" component={EstadosStack} options={{ headerShown: false }} />
        <Tab.Screen name="Salvos" component={SalvosScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
