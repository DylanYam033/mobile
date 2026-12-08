import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '@/theme';
import { ESTADOS, ESTADO_LABEL, type EstadoSolicitud } from '@/types/solicitud';
import { AppText } from './ui/AppText';

const DESCRIPCION: Record<EstadoSolicitud, string> = {
  pendiente: 'Recibimos tu solicitud',
  en_proceso: 'Nuestro equipo está trabajando en ello',
  finalizada: 'Todo listo en tu hogar',
};

export function EstadoTimeline({ estado }: { estado: EstadoSolicitud }) {
  const actual = ESTADOS.indexOf(estado);

  return (
    <View accessibilityLabel={`Progreso: ${ESTADO_LABEL[estado]}`}>
      {ESTADOS.map((e, i) => {
        const hecho = i < actual || estado === 'finalizada';
        const activo = i === actual;
        const ultimo = i === ESTADOS.length - 1;
        return (
          <View key={e} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, hecho && styles.dotDone, activo && !hecho && styles.dotActive]}>
                {hecho ? (
                  <Ionicons name="checkmark" size={13} color={colors.white} />
                ) : activo ? (
                  <View style={styles.pulse} />
                ) : null}
              </View>
              {!ultimo && <View style={[styles.line, i < actual && styles.lineDone]} />}
            </View>
            <View style={styles.text}>
              <AppText variant="label" style={{ color: i <= actual ? colors.dark : colors.textMuted }}>
                {ESTADO_LABEL[e]}
              </AppText>
              <AppText variant="caption">{DESCRIPCION[e]}</AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 24 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  dotActive: { borderColor: colors.primary },
  pulse: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accentBlue },
  line: { flex: 1, width: 1.5, minHeight: 22, backgroundColor: colors.border, marginVertical: 2 },
  lineDone: { backgroundColor: colors.primary },
  text: { flex: 1, gap: 2, paddingBottom: 18, paddingTop: 2 },
});
