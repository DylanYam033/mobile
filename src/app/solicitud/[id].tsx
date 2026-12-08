import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotificaciones } from '@/notifications/NotificacionesProvider';
import { solicitudesApi, type FotoLocal } from '@/lib/api';
import { elegirDeGaleria, tomarFoto } from '@/lib/fotos';
import { formatearFechaLarga } from '@/lib/fechas';
import { EstadoBadge } from '@/components/EstadoBadge';
import { EstadoTimeline } from '@/components/EstadoTimeline';
import { FotoViewer } from '@/components/FotoViewer';
import { ScreenState } from '@/components/ScreenState';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { colors, radius, shadow, spacing } from '@/theme';
import {
  MAX_FOTOS,
  TIPO_SERVICIO_ICON,
  TIPO_SERVICIO_LABEL,
  type SolicitudDetalle,
} from '@/types/solicitud';

type Carga = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ok'; data: SolicitudDetalle };

export default function DetalleSolicitudScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { version } = useNotificaciones();
  const insets = useSafeAreaInsets();

  const [carga, setCarga] = useState<Carga>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [fotoAbierta, setFotoAbierta] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      setCarga({ status: 'ok', data: await solicitudesApi.obtener(id) });
    } catch (e) {
      setCarga((c) => (c.status === 'ok' ? c : { status: 'error', message: e instanceof Error ? e.message : 'Error inesperado' }));
    }
  }, [id]);

  // Carga inicial y cada vez que llega un cambio de estado
  useEffect(() => {
    cargar();
  }, [cargar, version]);

  async function onRefresh() {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  }

  function agregarFotos(disponibles: number) {
    const subir = async (fotos: FotoLocal[]) => {
      if (fotos.length === 0) return;
      setSubiendo(true);
      try {
        await solicitudesApi.subirFotos(id, fotos);
        await cargar();
      } catch (e) {
        Alert.alert('No pudimos subir las fotos', e instanceof Error ? e.message : 'Inténtalo de nuevo.');
      } finally {
        setSubiendo(false);
      }
    };
    Alert.alert('Agregar fotos', `Puedes agregar hasta ${disponibles} ${disponibles === 1 ? 'foto' : 'fotos'} más.`, [
      { text: 'Tomar foto', onPress: async () => subir(await tomarFoto()) },
      { text: 'Elegir de la galería', onPress: async () => subir(await elegirDeGaleria(disponibles)) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={styles.back}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </Pressable>
        <AppText variant="heading">Detalle</AppText>
        <View style={styles.back} />
      </View>

      {carga.status === 'loading' && <ScreenState loading message="Cargando detalle…" />}

      {carga.status === 'error' && (
        <ScreenState
          icon="cloud-offline-outline"
          title="No pudimos cargar la solicitud"
          message={carga.message}
          action={{ title: 'Reintentar', onPress: () => { setCarga({ status: 'loading' }); cargar(); } }}
        />
      )}

      {carga.status === 'ok' && (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          <Contenido
            s={carga.data}
            subiendo={subiendo}
            onAbrirFoto={setFotoAbierta}
            onAgregarFotos={() => agregarFotos(MAX_FOTOS - carga.data.adjuntos.length)}
          />
        </ScrollView>
      )}

      <FotoViewer uri={fotoAbierta} onClose={() => setFotoAbierta(null)} />
    </View>
  );
}

function Contenido({
  s,
  subiendo,
  onAbrirFoto,
  onAgregarFotos,
}: {
  s: SolicitudDetalle;
  subiendo: boolean;
  onAbrirFoto(uri: string): void;
  onAgregarFotos(): void;
}) {
  const puedeAgregar = s.adjuntos.length < MAX_FOTOS && s.estado !== 'finalizada';

  return (
    <>
      <View style={styles.titleRow}>
        <View style={styles.icon}>
          <Ionicons name={TIPO_SERVICIO_ICON[s.tipoServicio]} size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <AppText variant="title">{TIPO_SERVICIO_LABEL[s.tipoServicio]}</AppText>
          <EstadoBadge estado={s.estado} />
        </View>
      </View>

      <View style={styles.card}>
        <AppText variant="label" style={styles.cardTitle}>
          Seguimiento
        </AppText>
        <EstadoTimeline estado={s.estado} />
      </View>

      <View style={styles.card}>
        <AppText variant="label" style={styles.cardTitle}>
          Descripción
        </AppText>
        <AppText>{s.descripcion}</AppText>
      </View>

      <View style={styles.card}>
        <Fila icon="home-outline" label="Apartamento" value={s.apartamento} />
        <Fila icon="calendar-outline" label="Creada" value={formatearFechaLarga(s.fechaCreacion)} />
        <Fila icon="time-outline" label="Actualizada" value={formatearFechaLarga(s.fechaActualizacion)} last />
      </View>

      <View style={styles.card}>
        <View style={styles.fotosHeader}>
          <AppText variant="label">Fotos</AppText>
          <AppText variant="caption">
            {s.adjuntos.length}/{MAX_FOTOS}
          </AppText>
        </View>

        {s.adjuntos.length === 0 ? (
          <AppText variant="caption">No adjuntaste fotos a esta solicitud.</AppText>
        ) : (
          <View style={styles.grid}>
            {s.adjuntos.map((a, i) => (
              <Pressable
                key={a.id}
                onPress={() => onAbrirFoto(a.url)}
                accessibilityRole="imagebutton"
                accessibilityLabel={`Ver foto ${i + 1}`}
                style={styles.thumbWrap}
              >
                <Image source={{ uri: a.url }} style={styles.thumb} contentFit="cover" transition={150} />
              </Pressable>
            ))}
          </View>
        )}

        {puedeAgregar && (
          <Button
            title="Agregar fotos"
            icon="camera-outline"
            variant="secondary"
            onPress={onAgregarFotos}
            loading={subiendo}
            style={{ marginTop: spacing.md }}
          />
        )}
      </View>
    </>
  );
}

function Fila({ icon, label, value, last }: { icon: 'home-outline' | 'calendar-outline' | 'time-outline'; label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.fila, !last && styles.filaBorder]}>
      <Ionicons name={icon} size={18} color={colors.accentBlue} />
      <AppText variant="caption" style={styles.filaLabel}>
        {label}
      </AppText>
      <AppText style={styles.filaValue}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: spacing.sm },
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  card: {
    padding: spacing.lg + 2,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    ...shadow,
  },
  cardTitle: { marginBottom: spacing.md },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  filaBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  filaLabel: { width: 84 },
  filaValue: { flex: 1, fontSize: 14, color: colors.dark },
  fotosHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: { width: '31%', aspectRatio: 1 },
  thumb: { width: '100%', height: '100%', borderRadius: 12, backgroundColor: colors.primaryLight },
});
