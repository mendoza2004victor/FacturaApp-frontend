import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFacturas } from '../services/api';

const ICONOS_CATEGORIA = {
  electricidad: 'flash', luz: 'flash', agua: 'water',
  internet: 'wifi', alquiler: 'home', renta: 'home',
  telefonia: 'call', compras: 'cart', general: 'document-text', otro: 'document-text',
};

const getIcono = (categoria) => {
  return ICONOS_CATEGORIA[categoria?.toLowerCase()] || 'document-text';
};

export default function CalculadoraScreen() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [seleccionadas, setSeleccionadas] = useState(new Set());

  const cargarFacturas = useCallback(async () => {
    try {
      const data = await getFacturas();
      if (data.status === 'success') setFacturas(data.facturas);
    } catch (e) {
      console.log('Error:', e);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => { cargarFacturas(); }, []);

  const categorias = facturas.reduce((acc, f) => {
    const cat = f.categoria || 'General';
    if (!acc[cat]) acc[cat] = { total: 0, count: 0, color: f.color };
    acc[cat].total += f.monto;
    acc[cat].count += 1;
    return acc;
  }, {});

  const toggleCategoria = (catNombre) => {
    const nuevas = new Set(seleccionadas);
    if (nuevas.has(catNombre)) nuevas.delete(catNombre);
    else nuevas.add(catNombre);
    setSeleccionadas(nuevas);
  };

  const seleccionarTodas = () => {
    if (seleccionadas.size === Object.keys(categorias).length) {
      setSeleccionadas(new Set());
    } else {
      setSeleccionadas(new Set(Object.keys(categorias)));
    }
  };

  const totalSeleccionado = [...seleccionadas].reduce((sum, cat) => {
    return sum + (categorias[cat]?.total || 0);
  }, 0);

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Calculadora</Text>
        <TouchableOpacity onPress={seleccionarTodas} style={styles.todasBtn}>
          <Text style={styles.todasTexto}>
            {seleccionadas.size === Object.keys(categorias).length ? 'Limpiar' : 'Todas'}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.subtitulo}>Selecciona categorías para sumar</Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => { setRefrescando(true); cargarFacturas(); }}
            colors={['#2563EB']}
          />
        }
      >
        {Object.keys(categorias).length === 0 ? (
          <View style={styles.vacio}>
            <Ionicons name="calculator-outline" size={48} color="#D1D5DB" />
            <Text style={styles.vacioTexto}>No hay categorías</Text>
            <Text style={styles.vacioSub}>Escanea facturas para comenzar</Text>
          </View>
        ) : (
          Object.entries(categorias).map(([catNombre, datos]) => {
            const activa = seleccionadas.has(catNombre);
            return (
              <TouchableOpacity
                key={catNombre}
                style={[styles.categoriaCard, activa && styles.categoriaCardActiva]}
                onPress={() => toggleCategoria(catNombre)}
                activeOpacity={0.85}
              >
                <View style={[styles.checkbox, activa && styles.checkboxActivo]}>
                  {activa && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <View style={[styles.colorBar, { backgroundColor: datos.color }]} />
                <View style={[styles.iconoContainer, { backgroundColor: datos.color + '20' }]}>
                  <Ionicons name={getIcono(catNombre)} size={20} color={datos.color} />
                </View>
                <View style={styles.info}>
                  <Text style={styles.nombreCategoria}>{catNombre}</Text>
                  <Text style={styles.countFacturas}>
                    {datos.count} factura{datos.count !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Text style={styles.monto}>
                  Q{datos.total.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        {seleccionadas.size === 0 ? (
          <Text style={styles.ninguna}>Ninguna categoría seleccionada</Text>
        ) : (
          <Text style={styles.totalPreview}>
            Total: Q{totalSeleccionado.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
          </Text>
        )}
        <TouchableOpacity
          style={[styles.botonCalcular, seleccionadas.size === 0 && styles.botonDesactivado]}
          disabled={seleccionadas.size === 0}
          activeOpacity={0.8}
        >
          <Ionicons name="calculator" size={16} color={seleccionadas.size === 0 ? '#9CA3AF' : '#fff'} style={{ marginRight: 8 }} />
          <Text style={[styles.botonTexto, seleccionadas.size === 0 && { color: '#9CA3AF' }]}>
            Calcular total ({seleccionadas.size})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 60 },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#111827' },
  todasBtn: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  todasTexto: { fontSize: 14, color: '#374151', fontWeight: '500' },
  subtitulo: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 20 },
  categoriaCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', elevation: 1,
    borderWidth: 2, borderColor: 'transparent', overflow: 'hidden',
  },
  categoriaCardActiva: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  checkbox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 2,
    borderColor: '#D1D5DB', marginRight: 12, justifyContent: 'center', alignItems: 'center',
  },
  checkboxActivo: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  colorBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  iconoContainer: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  info: { flex: 1 },
  nombreCategoria: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 2 },
  countFacturas: { fontSize: 12, color: '#6B7280' },
  monto: { fontSize: 16, fontWeight: '700', color: '#111827' },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 16,
    paddingBottom: 32, borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  ninguna: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginBottom: 12 },
  totalPreview: { fontSize: 16, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 12 },
  botonCalcular: {
    backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  botonDesactivado: { backgroundColor: '#E5E7EB', elevation: 0 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  vacio: { alignItems: 'center', paddingVertical: 48 },
  vacioTexto: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 12 },
  vacioSub: { fontSize: 14, color: '#9CA3AF' },
});
