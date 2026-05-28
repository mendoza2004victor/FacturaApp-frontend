import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, Alert
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !contraseña) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }
    setCargando(true);
    const resultado = await login(email, contraseña);
    setCargando(false);
    if (!resultado.success) {
      Alert.alert('Error', resultado.mensaje);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.inner}>
        {/* Logo y título */}
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>F</Text>
          </View>
          <Text style={styles.titulo}>FacturApp</Text>
          <Text style={styles.subtitulo}>Gestiona tus facturas con IA</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Tu contraseña"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={contraseña}
            onChangeText={setContraseña}
          />

          <TouchableOpacity
            style={styles.botonPrimario}
            onPress={handleLogin}
            disabled={cargando}
            activeOpacity={0.8}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.botonTexto}>Iniciar sesión</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botonSecundario}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.botonSecundarioTexto}>
              ¿No tienes cuenta? <Text style={styles.link}>Regístrate</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#2563EB', justifyContent: 'center',
    alignItems: 'center', marginBottom: 16,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  logoText: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  subtitulo: { fontSize: 14, color: '#6B7280' },
  form: { backgroundColor: '#fff', borderRadius: 20, padding: 24, elevation: 2 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    fontSize: 15, color: '#111827', marginBottom: 16,
  },
  botonPrimario: {
    backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', marginTop: 8,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonSecundario: { alignItems: 'center', marginTop: 16 },
  botonSecundarioTexto: { fontSize: 14, color: '#6B7280' },
  link: { color: '#2563EB', fontWeight: '600' },
});
