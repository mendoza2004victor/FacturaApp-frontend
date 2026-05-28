import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as loginApi, registro as registroApi } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al arrancar la app verifica si hay sesión guardada
  useEffect(() => {
    const cargarSesion = async () => {
      try {
        const tokenGuardado = await AsyncStorage.getItem('token');
        const usuarioGuardado = await AsyncStorage.getItem('usuario');
        if (tokenGuardado && usuarioGuardado) {
          setToken(tokenGuardado);
          setUsuario(JSON.parse(usuarioGuardado));
        }
      } catch (e) {
        console.log('Error cargando sesión:', e);
      } finally {
        setCargando(false);
      }
    };
    cargarSesion();
  }, []);

  const login = async (email, contraseña) => {
    const respuesta = await loginApi(email, contraseña);
    if (respuesta.status === 'success') {
      await AsyncStorage.setItem('token', respuesta.token);
      await AsyncStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
      setToken(respuesta.token);
      setUsuario(respuesta.usuario);
      return { success: true };
    }
    return { success: false, mensaje: respuesta.detail || 'Error al iniciar sesión' };
  };

  const registro = async (nombre, email, contraseña) => {
    const respuesta = await registroApi(nombre, email, contraseña);
    if (respuesta.status === 'success') {
      await AsyncStorage.setItem('token', respuesta.token);
      await AsyncStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
      setToken(respuesta.token);
      setUsuario(respuesta.usuario);
      return { success: true };
    }
    return { success: false, mensaje: respuesta.detail || 'Error al registrarse' };
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, token, cargando, login, registro, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
