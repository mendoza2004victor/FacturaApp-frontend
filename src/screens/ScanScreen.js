import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Alert, ActivityIndicator, Modal, TextInput, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { escanearFactura } from '../services/api';

export default function ScanScreen({ navigation }) {
  const [escaneando, setEscaneando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [montoEditable, setMontoEditable] = useState('');

  const lineaAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (escaneando) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(lineaAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(lineaAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      lineaAnim.stopAnimation();
      lineaAnim.setValue(0);
    }
  }, [escaneando]);

  const lineaTranslate = lineaAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 340],
  });

  const procesarArchivo = async (uri, type = 'image/jpeg') => {
    setEscaneando(true);
    try {
      const data = await escanearFactura(uri, type);
      if (data.status === 'success') {
        setResultado(data.invoice);
        setMontoEditable(data.invoice.monto?.toString() || '0');
        setModalVisible(true);
      } else {
        const mensaje = data.detail?.mensaje || 'No fue posible analizar esta factura';
        Alert.alert('No se pudo analizar', mensaje, [{ text: 'Entendido' }]);
      }
    } catch (e) {
      Alert.alert('Error', 'Ocurrió un error al procesar la factura');
    } finally {
      setEscaneando(false);
    }
  };

  const tomarFoto = async () => {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a la cámara');
      return;
    }
    const foto = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!foto.canceled) await procesarArchivo(foto.assets[0].uri);
  };

  const seleccionarArchivo = async () => {
    const archivo = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
    });
    if (!archivo.canceled) {
      const asset = archivo.assets[0];
      await procesarArchivo(asset.uri, asset.mimeType);
    }
  };

  const confirmarFactura = () => {
    setModalVisible(false);
    setResultado(null);
    Alert.alert('✅ Factura guardada', 'La factura fue guardada correctamente', [
      { text: 'Ver facturas', onPress: () => navigation.navigate('Resumen') },
      { text: 'Escanear otra' },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Escanear Factura</Text>
        <Text style={styles.subtitulo}>Toma una foto o selecciona un archivo</Text>
      </View>

      {/* Área de escaneo — más grande */}
      <View style={styles.scanArea}>
        <View style={[styles.esquina, styles.esquinaTL]} />
        <View style={[styles.esquina, styles.esquinaTR]} />
        <View style={[styles.esquina, styles.esquinaBL]} />
        <View style={[styles.esquina, styles.esquinaBR]} />

        {escaneando && (
          <Animated.View
            style={[styles.lineaEscaneo, { transform: [{ translateY: lineaTranslate }] }]}
          />
        )}

        <View style={styles.scanContenido}>
          {escaneando ? (
            <>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.analizandoTexto}>Analizando factura...</Text>
              <Text style={styles.analizandoSub}>Qwen está procesando la imagen</Text>
            </>
          ) : (
            <>
              <Ionicons name="document-text-outline" size={56} color="#4B5563" />
              <Text style={styles.scanTexto}>Apunta la cámara a tu factura</Text>
              <Text style={styles.scanSub}>o selecciona un PDF</Text>
            </>
          )}
        </View>
      </View>

      {/* Botones lado a lado */}
      <View style={styles.botonesRow}>
        {/* Botón cámara — izquierda */}
        <TouchableOpacity
          style={styles.botonCamara}
          onPress={tomarFoto}
          disabled={escaneando}
          activeOpacity={0.8}
        >
          <View style={styles.botonCaptura}>
            <Ionicons name="camera" size={32} color="#fff" />
          </View>
          <Text style={styles.botonLabel}>Cámara</Text>
        </TouchableOpacity>

        {/* Botón archivo — derecha */}
        <TouchableOpacity
          style={styles.botonArchivo}
          onPress={seleccionarArchivo}
          disabled={escaneando}
          activeOpacity={0.8}
        >
          <View style={styles.botonCapturaSecundario}>
            <Ionicons name="folder-open" size={28} color="#2563EB" />
          </View>
          <Text style={styles.botonLabelSecundario}>Archivo</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de confirmación */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>✅ Factura detectada</Text>
            <Text style={styles.modalSub}>Revisa los datos antes de guardar</Text>

            <ScrollView style={styles.modalScroll}>
              <Campo label="Empresa" valor={resultado?.empresa} />
              <Campo label="Categoría" valor={resultado?.categoria} color={resultado?.color} />
              <Campo label="Número de factura" valor={resultado?.numero_factura} />
              <Campo label="Cliente" valor={resultado?.nombre_cliente} />
              <Campo label="Fecha" valor={resultado?.fecha} />
              <Campo label="Descripción" valor={resultado?.descripcion} />

              <Text style={styles.campoLabel}>Monto</Text>
              {resultado?.monto === 0 ? (
                <>
                  <Text style={styles.montoAlerta}>⚠️ No se detectó el monto, ingrésalo manualmente</Text>
                  <TextInput
                    style={styles.montoInput}
                    value={montoEditable}
                    onChangeText={setMontoEditable}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </>
              ) : (
                <Text style={styles.montoValor}>Q{resultado?.monto?.toFixed(2)}</Text>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.botonConfirmar} onPress={confirmarFactura}>
              <Text style={styles.botonConfirmarTexto}>Guardar factura</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botonCancelar} onPress={() => setModalVisible(false)}>
              <Text style={styles.botonCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const Campo = ({ label, valor, color }) => (
  <View style={styles.campoContainer}>
    <Text style={styles.campoLabel}>{label}</Text>
    <View style={[styles.campoValorContainer, color && { borderLeftColor: color, borderLeftWidth: 3 }]}>
      <Text style={styles.campoValor}>{valor || 'No detectado'}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitulo: { fontSize: 14, color: '#9CA3AF' },

  // Área de escaneo más grande
  scanArea: {
    marginHorizontal: 20,
    height: 420,
    backgroundColor: '#1F2937',
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  esquina: { position: 'absolute', width: 28, height: 28, borderColor: '#2563EB', borderWidth: 3 },
  esquinaTL: { top: 14, left: 14, borderRightWidth: 0, borderBottomWidth: 0 },
  esquinaTR: { top: 14, right: 14, borderLeftWidth: 0, borderBottomWidth: 0 },
  esquinaBL: { bottom: 14, left: 14, borderRightWidth: 0, borderTopWidth: 0 },
  esquinaBR: { bottom: 14, right: 14, borderLeftWidth: 0, borderTopWidth: 0 },
  lineaEscaneo: {
    position: 'absolute', top: 0, left: 14, right: 14, height: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.8)',
    shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 8,
  },
  scanContenido: { alignItems: 'center' },
  scanTexto: { color: '#D1D5DB', fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 4 },
  scanSub: { color: '#6B7280', fontSize: 13 },
  analizandoTexto: { color: '#fff', fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 4 },
  analizandoSub: { color: '#9CA3AF', fontSize: 13 },

  // Botones lado a lado
  botonesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    marginTop: 28,
  },
  botonCamara: { alignItems: 'center' },
  botonCaptura: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#2563EB',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 16, elevation: 12,
    borderWidth: 4, borderColor: 'rgba(37, 99, 235, 0.35)',
  },
  botonLabel: { color: '#D1D5DB', fontSize: 13, marginTop: 8, fontWeight: '500' },

  botonArchivo: { alignItems: 'center' },
  botonCapturaSecundario: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#1F2937',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#374151',
  },
  botonLabelSecundario: { color: '#9CA3AF', fontSize: 13, marginTop: 8, fontWeight: '500' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: '80%',
  },
  modalTitulo: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  modalSub: { fontSize: 14, color: '#6B7280', marginBottom: 20 },
  modalScroll: { maxHeight: 320, marginBottom: 16 },
  campoContainer: { marginBottom: 12 },
  campoLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600', marginBottom: 4 },
  campoValorContainer: { backgroundColor: '#F9FAFB', borderRadius: 8, padding: 10, paddingLeft: 12 },
  campoValor: { fontSize: 14, color: '#111827' },
  montoAlerta: { fontSize: 13, color: '#F59E0B', marginBottom: 8 },
  montoInput: {
    backgroundColor: '#F9FAFB', borderWidth: 2, borderColor: '#2563EB',
    borderRadius: 8, padding: 10, fontSize: 16, fontWeight: '600',
  },
  montoValor: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  botonConfirmar: {
    backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', marginBottom: 8,
  },
  botonConfirmarTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonCancelar: { alignItems: 'center', paddingVertical: 10 },
  botonCancelarTexto: { color: '#6B7280', fontSize: 15 },
});