import { Pressable, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { colors, radius, shadow } from '@/theme';
import { TIPO_SERVICIO_ICON, TIPO_SERVICIO_LABEL, type Solicitud } from '@/types/solicitud';
import { formatearFecha } from '@/lib/fechas';
import { EstadoBadge } from './EstadoBadge';
import { AppText } from './ui/AppText';

export function SolicitudCard({ solicitud }: { solicitud: Solicitud }) {
  const s = solicitud;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${TIPO_SERVICIO_LABEL[s.tipoServicio]}, ver detalle`}
      onPress={() => router.push({ pathname: '/solicitud/[id]', params: { id: s.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={styles.icon}>
          <Ionicons name={TIPO_SERVICIO_ICON[s.tipoServicio]} size={20} color={colors.primary} />
        </View>
        <View style={styles.titleWrap}>
          <AppText variant="heading">{TIPO_SERVICIO_LABEL[s.tipoServicio]}</AppText>
          <AppText variant="caption">{formatearFecha(s.fechaCreacion)}</AppText>
        </View>
        <EstadoBadge estado={s.estado} />
      </View>

      <AppText numberOfLines={2}>{s.descripcion}</AppText>

      <View style={styles.footer}>
        {s.totalAdjuntos > 0 ? (
          <View style={styles.meta}>
            <Ionicons name="images-outline" size={15} color={colors.accentBlue} />
            <AppText variant="caption" style={styles.metaText}>
              {s.totalAdjuntos} {s.totalAdjuntos === 1 ? 'foto' : 'fotos'}
            </AppText>
          </View>
        ) : (
          <View />
        )}
        <View style={styles.meta}>
          <AppText variant="caption" style={styles.metaText}>
            Ver detalle
          </AppText>
          <Ionicons name="chevron-forward" size={14} color={colors.accentBlue} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    ...shadow,
  },
  pressed: { opacity: 0.9 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  titleWrap: { flex: 1, gap: 2 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: colors.accentBlue },
});
