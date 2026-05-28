import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import ReportesScreen from './src/screens/ReportesScreen';
import ResumenScreen from './src/screens/ResumenScreen';
import CalculadoraScreen from './src/screens/CalculadoraScreen';
import ChatModal from './src/components/ChatModal';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const ICONOS = {
  Inicio: { activo: 'home', inactivo: 'home-outline' },
  Escanear: { activo: 'camera', inactivo: 'camera-outline' },
  Reportes: { activo: 'bar-chart', inactivo: 'bar-chart-outline' },
  Resumen: { activo: 'list', inactivo: 'list-outline' },
  Calculadora: { activo: 'calculator', inactivo: 'calculator-outline' },
};

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) => {
          const icono = ICONOS[route.name];
          return (
            <Ionicons
              name={focused ? icono.activo : icono.inactivo}
              size={22}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500', marginBottom: 4 },
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          paddingBottom: 8,
          height: 64,
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Escanear" component={ScanScreen} />
      <Tab.Screen name="Reportes" component={ReportesScreen} />
      <Tab.Screen name="Resumen" component={ResumenScreen} />
      <Tab.Screen name="Calculadora" component={CalculadoraScreen} />
    </Tab.Navigator>
  );
}

function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { usuario, cargando } = useAuth();
  const [chatVisible, setChatVisible] = useState(false);

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!usuario) return <AuthNavigator />;

  return (
    <View style={{ flex: 1 }}>
      <TabNavigator />

      {/* Botón flotante del chat */}
      <TouchableOpacity
        style={estilosApp.botonFlotante}
        onPress={() => setChatVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="chatbubble-ellipses" size={26} color="#fff" />
      </TouchableOpacity>

      <ChatModal
        visible={chatVisible}
        onClose={() => setChatVisible(false)}
        usuario={usuario}
      />
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

const estilosApp = StyleSheet.create({
  botonFlotante: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});