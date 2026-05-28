import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getFacturas } from '../services/api';

const PRESUPUESTO = 1800;

const getDiaSemana = () => {
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const hoy = new Date();
  return `${dias[hoy.getDay()]}, ${hoy.getDate()} De ${meses[hoy.getMonth()]}`;
};

export default function HomeScreen({ navigation }) {
  const { usuario, logout } = useAuth();
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

  const cargarFacturas = useCallback(async () => {
    try {
      const data = await getFacturas();
      if (data.status === 'success') setFacturas(data.facturas);
    } catch (e) {
      console.log('Error cargando facturas:', e);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', cargarFacturas);
    return unsubscribe;
  }, [navigation, cargarFacturas]);

  const totalGastado = facturas.reduce((sum, f) => sum + f.monto, 0);
  const presupuestoRestante = PRESUPUESTO - totalGastado;
  const porcentaje = Math.min((totalGastado / PRESUPUESTO) * 100, 100);
  const nombreCorto = usuario?.nombre?.split(' ')[0] || 'Usuario';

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
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.fecha}>{getDiaSemana()}</Text>
          <Text style={styles.saludo}>Hola, {nombreCorto} 👋</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutTexto}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Tarjeta principal */}
      <View style={styles.cardPrincipal}>
        <View style={styles.cardHeader}>
          <View style={styles.badge}>
            <Text style={styles.badgeTexto}>↗ Mayo 2026</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Resumen')}>
            <Text style={styles.verDetalle}>Ver detalle ↗</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.labelGasto}>Total gastado</Text>
        <Text style={styles.montoTotal}>
          Q{totalGastado.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
        </Text>
        <View style={styles.progresoContainer}>
          <Text style={styles.progresoTexto}>{porcentaje.toFixed(0)}% del presupuesto</Text>
          <Text style={styles.presupuestoTotal}>/ Q{PRESUPUESTO.toLocaleString()}</Text>
        </View>
        <View style={styles.barraFondo}>
          <View style={[styles.barraProgreso, { width: `${porcentaje}%` }]} />
        </View>
      </View>

      {/* Accesos rápidos */}
      <View style={styles.accesoRapido}>
        <TouchableOpacity
          style={styles.botonEscanear}
          onPress={() => navigation.navigate('Escanear')}
          activeOpacity={0.85}
        >
          <Ionicons name="camera" size={28} color="#fff" style={{ marginBottom: 8 }} />
          <Text style={styles.botonEscanearTitulo}>Escanear</Text>
          <Text style={styles.botonEscanearSub}>Nueva factura</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botonReportes}
          onPress={() => navigation.navigate('Reportes')}
          activeOpacity={0.85}
        >
          <Ionicons name="bar-chart" size={28} color="#111827" style={{ marginBottom: 8 }} />
          <Text style={styles.botonReportesTitulo}>Reportes</Text>
          <Text style={styles.botonReportesSub}>Ver por categoría</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Facturas este mes</Text>
          <Text style={styles.statValor}>{facturas.length}</Text>
          <Text style={styles.statSub}>Total registradas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Presupuesto restante</Text>
          <Text style={[styles.statValor, { color: '#2563EB' }]}>
            Q{presupuestoRestante.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
          </Text>
          <Text style={[styles.statSub, { color: '#2563EB' }]}>
            {(100 - porcentaje).toFixed(0)}% disponible
          </Text>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 60, marginBottom: 24 },
  fecha: { fontSize: 13, color: '#6B7280', marginBottom: 2 },
  saludo: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  logoutBtn: { padding: 8 },
  logoutTexto: { color: '#6B7280', fontSize: 14 },
  cardPrincipal: {
    backgroundColor: '#2563EB', borderRadius: 20, padding: 24, marginBottom: 20,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  badge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  badgeTexto: { color: '#fff', fontSize: 12, fontWeight: '600' },
  verDetalle: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  labelGasto: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 4 },
  montoTotal: { color: '#fff', fontSize: 36, fontWeight: 'bold', marginBottom: 16 },
  progresoContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progresoTexto: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  presupuestoTotal: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  barraFondo: { backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, height: 6 },
  barraProgreso: { backgroundColor: '#fff', borderRadius: 4, height: 6 },
  accesoRapido: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  botonEscanear: {
    flex: 1, backgroundColor: '#2563EB', borderRadius: 16, padding: 20,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  botonEscanearTitulo: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonEscanearSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  botonReportes: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  botonReportesTitulo: { color: '#111827', fontSize: 16, fontWeight: '700' },
  botonReportesSub: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  statLabel: { fontSize: 12, color: '#6B7280', marginBottom: 8 },
  statValor: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  statSub: { fontSize: 12, color: '#10B981' },
});