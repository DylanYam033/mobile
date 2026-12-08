import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthProvider';
import { useNotificaciones } from '@/notifications/NotificacionesProvider';
import { solicitudesApi } from '@/lib/api';
import { saludo } from '@/lib/fechas';
import { SolicitudCard } from '@/components/SolicitudCard';
import { ScreenState } from '@/components/ScreenState';
import { AppText } from '@/components/ui/AppText';
import { colors, fonts, gradients, radius, spacing } from '@/theme';
import type { EstadoSolicitud, ResumenEstados, Solicitud } from '@/types/solicitud';

type Carga = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ok'; data: Solicitud[] };

export default function MisSolicitudesScreen() {
  const { perfil, signOut } = useAuth();
  const { version } = useNotificaciones();
  const insets = useSafeAreaInsets();

  const [carga, setCarga] = useState<Carga>({ status: 'loading' });
  const [resumen, setResumen] = useState<ResumenEstados | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [data, r] = await Promise.all([solicitudesApi.listar(), solicitudesApi.resumen()]);
      setCarga({ status: 'ok', data });
      setResumen(r);
    } catch (e) {
      setCarga((c) =>
        // Si ya había datos, se conservan; el error solo reemplaza la pantalla en la primera carga
        c.status === 'ok' ? c : { status: 'error', message: e instanceof Error ? e.message : 'Error inesperado' },
      );
    }
  }, []);

  // Recargar al enfocar la pantalla (p. ej. al volver de crear una solicitud)
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  // Recargar cuando llega un cambio de estado (Realtime o push)
  useEffect(() => {
    if (version > 0) cargar();
  }, [version, cargar]);

  async function onRefresh() {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  }

  function confirmarSalida() {
    Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: signOut },
    ]);
  }

  const nombre = perfil?.nombre.split(' ')[0] ?? '';

  const header = (
    <>
      <LinearGradient
        colors={gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 16 }]}
      >
        <Image
          source={require('@/assets/images/logo-mark.png')}
          style={styles.watermark}
          tintColor="rgba(166,195,237,0.07)"
          contentFit="contain"
        />
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Image source={require('@/assets/images/logo-mark.png')} style={styles.brandLogo} tintColor={colors.white} contentFit="contain" />
            <AppText style={styles.brandText}>CareMe</AppText>
          </View>
          <Pressable
            onPress={confirmarSalida}
            style={styles.iconBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.accentPale} />
          </Pressable>
        </View>

        <AppText style={styles.greeting}>{saludo()},</AppText>
        <AppText style={styles.name}>{nombre}</AppText>
        <View style={styles.aptoRow}>
          <Ionicons name="home-outline" size={14} color={colors.accentPale} />
          <AppText style={styles.apto}>Apartamento {perfil?.apartamento}</AppText>
        </View>

        <View style={styles.resumen}>
          <ResumenItem label="Pendientes" value={resumen?.pendiente} estado="pendiente" />
          <View style={styles.divider} />
          <ResumenItem label="En proceso" value={resumen?.en_proceso} estado="en_proceso" />
          <View style={styles.divider} />
          <ResumenItem label="Finalizadas" value={resumen?.finalizada} estado="finalizada" />
        </View>
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <AppText variant="title">Tus solicitudes</AppText>
        <AppText variant="caption">Desliza hacia abajo para actualizar</AppText>
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <FlatList
        data={carga.status === 'ok' ? carga.data : []}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <SolicitudCard solicitud={item} />
          </View>
        )}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accentPale} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          carga.status === 'loading' ? (
            <ScreenState loading message="Cargando tus solicitudes…" />
          ) : carga.status === 'error' ? (
            <ScreenState
              icon="cloud-offline-outline"
              title="No pudimos cargar tus solicitudes"
              message={carga.message}
              action={{ title: 'Reintentar', onPress: () => { setCarga({ status: 'loading' }); cargar(); } }}
            />
          ) : (
            <ScreenState
              icon="sparkles-outline"
              title="Aún no has registrado solicitudes"
              message="Cuando algo en tu hogar necesite atención, cuéntanos. Nosotros nos encargamos."
              action={{ title: 'Crear mi primera solicitud', onPress: () => router.navigate('/nueva') }}
            />
          )
        }
        style={styles.list}
      />
    </View>
  );
}

function ResumenItem({ label, value, estado }: { label: string; value?: number; estado: EstadoSolicitud }) {
  const dot = { pendiente: '#E3B663', en_proceso: colors.accentPale, finalizada: colors.accentMint }[estado];
  return (
    <View style={styles.resumenItem}>
      <AppText style={styles.resumenValue}>{value ?? '–'}</AppText>
      <View style={styles.resumenLabelRow}>
        <View style={[styles.resumenDot, { backgroundColor: dot }]} />
        <AppText style={styles.resumenLabel}>{label}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  list: { flex: 1 },
  item: { paddingHorizontal: spacing.lg },
  hero: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl + 4,
    borderBottomRightRadius: radius.xl + 4,
    overflow: 'hidden',
  },
  watermark: { position: 'absolute', width: 300, height: 300, right: -90, top: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandLogo: { width: 26, height: 26 },
  brandText: { fontFamily: fonts.medium, fontSize: 18, color: colors.white },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  greeting: { fontSize: 16, color: colors.accentPale },
  name: { fontFamily: fonts.medium, fontSize: 32, letterSpacing: -0.5, color: colors.white, marginTop: 2 },
  aptoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  apto: { fontSize: 14, color: colors.accentPale },
  resumen: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    paddingVertical: 14,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(166,195,237,0.18)',
  },
  resumenItem: { flex: 1, alignItems: 'center', gap: 4 },
  resumenValue: { fontFamily: fonts.medium, fontSize: 22, color: colors.white },
  resumenLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  resumenDot: { width: 6, height: 6, borderRadius: 3 },
  resumenLabel: { fontSize: 12, color: colors.accentPale },
  divider: { width: 1, backgroundColor: 'rgba(166,195,237,0.18)' },
  sectionHeader: { paddingTop: spacing.xl, paddingBottom: spacing.lg, paddingHorizontal: spacing.lg, gap: 2 },
});
