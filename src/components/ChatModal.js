import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  TextInput, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://10.0.2.2:8000';

export default function ChatModal({ visible, onClose, usuario }) {
  const [mensajes, setMensajes] = useState([]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const scrollRef = useRef(null);

  // Mensaje inicial cuando se abre el chat
  useEffect(() => {
    if (visible && mensajes.length === 0) {
      setMensajes([
        {
          id: '1',
          tipo: 'bot',
          texto: `Hola ${usuario?.nombre?.split(' ')[0] || ''} 👋 Soy FacturBot, tu asistente financiero. Puedo ayudarte a entender tus gastos y facturas. ¿En qué te puedo ayudar?`,
        }
      ]);
    }
  }, [visible]);

  // Scroll automático al último mensaje
  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [mensajes]);

  const enviarMensaje = async () => {
    if (!input.trim() || cargando) return;

    const mensajeUsuario = input.trim();
    setInput('');

    // Agrega mensaje del usuario
    setMensajes(prev => [...prev, {
      id: Date.now().toString(),
      tipo: 'usuario',
      texto: mensajeUsuario,
    }]);

    setCargando(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ mensaje: mensajeUsuario }),
      });

      const data = await response.json();

      setMensajes(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        tipo: 'bot',
        texto: data.respuesta || 'No pude procesar tu consulta, intenta de nuevo.',
      }]);
    } catch (e) {
      setMensajes(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        tipo: 'bot',
        texto: 'Hubo un error al conectar con el servidor.',
      }]);
    } finally {
      setCargando(false);
    }
  };

  const cerrarChat = () => {
    setMensajes([]);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={cerrarChat}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.fondoOscuro} onPress={cerrarChat} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          {/* Header del chat */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.botAvatar}>
                <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
              </View>
              <View>
                <Text style={styles.botNombre}>FacturBot</Text>
                <Text style={styles.botEstado}>● Activo</Text>
              </View>
            </View>
            <TouchableOpacity onPress={cerrarChat} style={styles.cerrarBtn}>
              <Ionicons name="close" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Mensajes */}
          <ScrollView
            ref={scrollRef}
            style={styles.mensajesContainer}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.mensajesContent}
          >
            {mensajes.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.burbuja,
                  msg.tipo === 'usuario' ? styles.burbujaUsuario : styles.burbujaBot
                ]}
              >
                {msg.tipo === 'bot' && (
                  <View style={styles.botAvatarSmall}>
                    <Ionicons name="chatbubble-ellipses" size={12} color="#fff" />
                  </View>
                )}
                <View style={[
                  styles.burbujaTextoContainer,
                  msg.tipo === 'usuario' ? styles.burbujaTextoUsuario : styles.burbujaTextoBot
                ]}>
                  <Text style={[
                    styles.burbujaTexto,
                    msg.tipo === 'usuario' && styles.burbujaTextoBlanco
                  ]}>
                    {msg.texto}
                  </Text>
                </View>
              </View>
            ))}

            {/* Indicador de escribiendo */}
            {cargando && (
              <View style={[styles.burbuja, styles.burbujaBot]}>
                <View style={styles.botAvatarSmall}>
                  <Ionicons name="chatbubble-ellipses" size={12} color="#fff" />
                </View>
                <View style={styles.burbujaTextoBot}>
                  <ActivityIndicator size="small" color="#2563EB" />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Escribe tu pregunta..."
              placeholderTextColor="#9CA3AF"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={enviarMensaje}
              returnKeyType="send"
              editable={!cargando}
              multiline={false}
            />
            <TouchableOpacity
              style={[styles.botonEnviar, (!input.trim() || cargando) && styles.botonEnviarDesactivado]}
              onPress={enviarMensaje}
              disabled={!input.trim() || cargando}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  fondoOscuro: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 16,
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  botAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center',
  },
  botNombre: { fontSize: 15, fontWeight: '700', color: '#111827' },
  botEstado: { fontSize: 12, color: '#10B981', fontWeight: '500' },
  cerrarBtn: { padding: 4 },
  mensajesContainer: { flex: 1, paddingHorizontal: 16 },
  mensajesContent: { paddingVertical: 16, gap: 12 },
  burbuja: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  burbujaUsuario: { justifyContent: 'flex-end' },
  burbujaBot: { justifyContent: 'flex-start' },
  botAvatarSmall: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center',
    marginBottom: 2,
  },
  burbujaTextoContainer: {
    maxWidth: '75%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16,
  },
  burbujaTextoUsuario: {
    backgroundColor: '#2563EB',
    borderBottomRightRadius: 4,
  },
  burbujaTextoBot: {
    backgroundColor: '#F3F4F6',
    borderBottomLeftRadius: 4,
    minWidth: 48, minHeight: 36,
    justifyContent: 'center',
  },
  burbujaTexto: { fontSize: 14, color: '#111827', lineHeight: 20 },
  burbujaTextoBlanco: { color: '#fff' },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1, backgroundColor: '#F9FAFB', borderRadius: 24,
    paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 14, color: '#111827',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  botonEnviar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center',
  },
  botonEnviarDesactivado: { backgroundColor: '#D1D5DB' },
});