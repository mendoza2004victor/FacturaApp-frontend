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

export default function ReportesScreen() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [filtro, setFiltro] = useState('este_mes');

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

  const totalGastado = facturas.reduce((sum, f) => sum + f.monto, 0);

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => { setRefrescando(true); cargarFacturas(); }}
          colors={['#2563EB']}
        />
      }
    >
      <Text style={styles.titulo}>Reportes</Text>
      <Text style={styles.subtitulo}>Gastos por categoría</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtros}>
        {[
          { key: 'este_mes', label: 'Este mes' },
          { key: 'mes_anterior', label: 'Mes anterior' },
          { key: 'tres_meses', label: '3 meses' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filtroPill, filtro === f.key && styles.filtroPillActivo]}
            onPress={() => setFiltro(f.key)}
          >
            <Text style={[styles.filtroTexto, filtro === f.key && styles.filtroTextoActivo]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total gastado</Text>
        <Text style={styles.totalMonto}>
          Q{totalGastado.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
        </Text>
      </View>

      <Text style={styles.seccionTitulo}>Categorías recientes</Text>

      {Object.keys(categorias).length === 0 ? (
        <View style={styles.vacio}>
          <Ionicons name="bar-chart-outline" size={48} color="#D1D5DB" />
          <Text style={styles.vacioTexto}>No hay facturas registradas</Text>
          <Text style={styles.vacioSub}>Escanea tu primera factura</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {Object.entries(categorias).map(([catNombre, datos]) => (
            <View key={catNombre} style={styles.categoriaCard}>
              <View style={[styles.categoriaIconoContainer, { backgroundColor: datos.color + '20' }]}>
                <Ionicons name={getIcono(catNombre)} size={22} color={datos.color} />
              </View>
              <View style={[styles.categoriaBar, { backgroundColor: datos.color }]} />
              <Text style={styles.categoriaNombre}>{catNombre}</Text>
              <Text style={styles.categoriaMonto}>
                Q{datos.total.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
              </Text>
              <Text style={styles.categoriaCount}>{datos.count} factura{datos.count !== 1 ? 's' : ''}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#111827', marginTop: 60, marginBottom: 4 },
  subtitulo: { fontSize: 14, color: '#6B7280', marginBottom: 20 },
  filtros: { marginBottom: 20 },
  filtroPill: {
    backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: '#E5E7EB',
  },
  filtroPillActivo: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  filtroTexto: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  filtroTextoActivo: { color: '#fff' },
  totalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 24, elevation: 2 },
  totalLabel: { fontSize: 13, color: '#6B7280', marginBottom: 4 },
  totalMonto: { fontSize: 28, fontWeight: 'bold', color: '#111827' },
  seccionTitulo: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  categoriaCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 16,
    elevation: 2, position: 'relative', overflow: 'hidden',
  },
  categoriaBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 },
  categoriaIconoContainer: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  categoriaNombre: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 4 },
  categoriaMonto: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 2 },
  categoriaCount: { fontSize: 12, color: '#6B7280' },
  vacio: { alignItems: 'center', paddingVertical: 48 },
  vacioTexto: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 12 },
  vacioSub: { fontSize: 14, color: '#9CA3AF' },
});
