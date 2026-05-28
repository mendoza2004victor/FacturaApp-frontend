import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, RefreshControl, ActivityIndicator, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFacturas, eliminarFactura } from '../services/api';

const ICONOS_CATEGORIA = {
  electricidad: 'flash', luz: 'flash', agua: 'water',
  internet: 'wifi', alquiler: 'home', renta: 'home',
  telefonia: 'call', compras: 'cart', general: 'document-text', otro: 'document-text',
};

const getIcono = (categoria) => {
  return ICONOS_CATEGORIA[categoria?.toLowerCase()] || 'document-text';
};

export default function ResumenScreen() {
  const [facturas, setFacturas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todo');
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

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

  const categorias = ['Todo', ...new Set(facturas.map(f => f.categoria))];

  const facturasFiltradas = facturas.filter(f => {
    const matchBusqueda = busqueda === '' ||
      f.empresa?.toLowerCase().includes(busqueda.toLowerCase()) ||
      f.categoria?.toLowerCase().includes(busqueda.toLowerCase());
    const matchFiltro = filtro === 'Todo' || f.categoria === filtro;
    return matchBusqueda && matchFiltro;
  });

  const agrupadasPorFecha = facturasFiltradas.reduce((acc, f) => {
    const fecha = f.fecha || 'Sin fecha';
    if (!acc[fecha]) acc[fecha] = [];
    acc[fecha].push(f);
    return acc;
  }, {});

  const handleEliminar = (id, empresa) => {
    Alert.alert(
      'Eliminar factura',
      `¿Deseas eliminar la factura de ${empresa}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: async () => {
            await eliminarFactura(id);
            cargarFacturas();
          }
        }
      ]
    );
  };

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Resumen</Text>

      {/* Buscador */}
      <View style={styles.buscadorContainer}>
        <Ionicons name="search-outline" size={16} color="#9CA3AF" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.buscador}
          placeholder="Buscar por comercio o categoría..."
          placeholderTextColor="#9CA3AF"
          value={busqueda}
          onChangeText={setBusqueda}
        />
      </View>

      {/* Filtros de categoría */}
      <View style={styles.filtrosWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosContent}
        >
          {categorias.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.filtroPill, filtro === cat && styles.filtroPillActivo]}
              onPress={() => setFiltro(cat)}
            >
              <Text style={[styles.filtroTexto, filtro === cat && styles.filtroTextoActivo]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Lista de facturas */}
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
        {Object.keys(agrupadasPorFecha).length === 0 ? (
          <View style={styles.vacio}>
            <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
            <Text style={styles.vacioTexto}>No hay facturas</Text>
            <Text style={styles.vacioSub}>Escanea tu primera factura</Text>
          </View>
        ) : (
          Object.entries(agrupadasPorFecha)
            .sort((a, b) => b[0].localeCompare(a[0]))
            .map(([fecha, items]) => (
              <View key={fecha}>
                <Text style={styles.fechaLabel}>{fecha}</Text>
                {items.map((f) => (
                  <TouchableOpacity
                    key={f.id}
                    style={styles.facturaCard}
                    onLongPress={() => handleEliminar(f.id, f.empresa)}
                    activeOpacity={0.95}
                  >
                    <View style={[styles.categoriaBar, { backgroundColor: f.color }]} />
                    <View style={[styles.iconoContainer, { backgroundColor: f.color + '20' }]}>
                      <Ionicons name={getIcono(f.categoria)} size={20} color={f.color} />
                    </View>
                    <View style={styles.facturaInfo}>
                      <Text style={styles.empresaNombre}>{f.empresa}</Text>
                      <Text style={[styles.categoriaTexto, { color: f.color }]}>{f.categoria}</Text>
                    </View>
                    <Text style={styles.monto}>
                      Q{f.monto.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#111827', marginTop: 60, marginBottom: 12 },
  buscadorContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 12, marginBottom: 12,
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  buscador: { flex: 1, paddingVertical: 12, fontSize: 14, color: '#111827' },
  filtrosWrapper: { height: 44, marginBottom: 16 },
  filtrosContent: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
  filtroPill: {
    backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: '#E5E7EB',
    height: 36, justifyContent: 'center',
  },
  filtroPillActivo: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  filtroTexto: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  filtroTextoActivo: { color: '#fff' },
  fechaLabel: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginBottom: 8, marginTop: 4 },
  facturaCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center', elevation: 1, overflow: 'hidden',
  },
  categoriaBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  iconoContainer: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center', marginRight: 12, marginLeft: 8,
  },
  facturaInfo: { flex: 1 },
  empresaNombre: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 2 },
  categoriaTexto: { fontSize: 12, fontWeight: '600' },
  monto: { fontSize: 16, fontWeight: '700', color: '#111827' },
  vacio: { alignItems: 'center', paddingVertical: 48 },
  vacioTexto: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 12 },
  vacioSub: { fontSize: 14, color: '#9CA3AF' },
});