import { StyleSheet, View } from 'react-native';
import { fonts, radius } from '@/theme';
import { ESTADO_LABEL, type EstadoSolicitud } from '@/types/solicitud';
import { AppText } from './ui/AppText';

// Tonos suaves, sin colores saturados
export const ESTADO_TONO: Record<EstadoSolicitud, { bg: string; fg: string; dot: string }> = {
  pendiente: { bg: '#FBF3E4', fg: '#8A6A2F', dot: '#E3B663' },
  en_proceso: { bg: '#E8EDF8', fg: '#2B468B', dot: '#7794CC' },
  finalizada: { bg: '#E6F6F3', fg: '#2F6F65', dot: '#7CCBBE' },
};

export function EstadoBadge({ estado }: { estado: EstadoSolicitud }) {
  const tono = ESTADO_TONO[estado];
  return (
    <View style={[styles.badge, { backgroundColor: tono.bg }]} accessibilityLabel={`Estado: ${ESTADO_LABEL[estado]}`}>
      <View style={[styles.dot, { backgroundColor: tono.dot }]} />
      <AppText style={[styles.text, { color: tono.fg }]}>{ESTADO_LABEL[estado]}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: fonts.medium, fontSize: 12 },
});
