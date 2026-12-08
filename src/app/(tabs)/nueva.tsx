import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthProvider';
import { solicitudesApi, type FotoLocal } from '@/lib/api';
import { validarSolicitud, type ErroresSolicitud } from '@/lib/validation';
import { FotosPicker } from '@/components/FotosPicker';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useKeyboardScroll, type ScrollViewRef } from '@/hooks/useKeyboardScroll';
import { colors, gradients, radius, shadow, spacing } from '@/theme';
import {
  DESCRIPCION_MAX,
  TIPOS_SERVICIO,
  TIPO_SERVICIO_ICON,
  TIPO_SERVICIO_LABEL,
  type TipoServicio,
} from '@/types/solicitud';

export default function NuevaSolicitudScreen() {
  const { perfil } = useAuth();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewRef>(null);
  const teclado = useKeyboardScroll(scrollRef);

  const [tipo, setTipo] = useState<TipoServicio | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [errores, setErrores] = useState<ErroresSolicitud>({});
  const [enviando, setEnviando] = useState(false);

  function limpiar() {
    setTipo(null);
    setDescripcion('');
    setFotos([]);
    setErrores({});
  }

  async function enviar() {
    const e = validarSolicitud({ tipoServicio: tipo, descripcion });
    setErrores(e);
    if (Object.keys(e).length > 0 || !tipo) return;

    setEnviando(true);
    try {
      const creada = await solicitudesApi.crear({ tipoServicio: tipo, descripcion: descripcion.trim() });

      let avisoFotos = '';
      if (fotos.length > 0) {
        try {
          await solicitudesApi.subirFotos(creada.id, fotos);
        } catch (err) {
          // La solicitud ya existe: no se pierde por un fallo en las fotos
          avisoFotos = `\n\nNo pudimos subir las fotos (${err instanceof Error ? err.message : 'error'}). Puedes agregarlas desde el detalle.`;
        }
      }

      limpiar();
      Alert.alert(
        'Solicitud registrada',
        `Tu solicitud quedó en estado Pendiente. Te avisaremos cuando cambie.${avisoFotos}`,
        [{ text: 'Ver mis solicitudes', onPress: () => router.navigate('/') }],
      );
    } catch (err) {
      Alert.alert('No se pudo registrar', err instanceof Error ? err.message : 'Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <LinearGradient colors={gradients.soft} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <AppText variant="display">Nueva solicitud</AppText>
            <AppText>Cuéntanos qué necesitas. Nosotros nos encargamos.</AppText>
          </View>

          {/* Datos del residente: solo lectura, vienen del perfil */}
          <View style={styles.card}>
            <DatoFijo icon="person-outline" label="Residente" value={perfil?.nombre ?? '—'} />
            <View style={styles.sep} />
            <DatoFijo icon="home-outline" label="Apartamento" value={perfil?.apartamento ?? '—'} />
          </View>

          <View style={styles.section}>
            <AppText variant="label">Tipo de servicio</AppText>
            <View style={styles.tipos} accessibilityRole="radiogroup">
              {TIPOS_SERVICIO.map((t) => {
                const activo = tipo === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => {
                      setTipo(t);
                      setErrores((e) => ({ ...e, tipoServicio: undefined }));
                    }}
                    disabled={enviando}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                    style={({ pressed }) => [styles.tipo, activo && styles.tipoActivo, pressed && { opacity: 0.85 }]}
                  >
                    <View style={[styles.tipoIcon, activo && styles.tipoIconActivo]}>
                      <Ionicons name={TIPO_SERVICIO_ICON[t]} size={20} color={activo ? colors.white : colors.primary} />
                    </View>
                    <AppText variant="label" style={{ color: activo ? colors.primary : colors.dark }}>
                      {TIPO_SERVICIO_LABEL[t]}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
            {errores.tipoServicio && (
              <AppText variant="caption" style={styles.error}>
                {errores.tipoServicio}
              </AppText>
            )}
          </View>

          {/* Hijo directo del ScrollView: su posición se usa para desplazar al abrir el teclado */}
          <View onLayout={(e) => teclado.registrar('descripcion', e)}>
            <TextField
              label="Descripción"
              onFocus={() => teclado.enfocar('descripcion')}
              multiline
              value={descripcion}
              onChangeText={(v) => {
                setDescripcion(v);
                if (errores.descripcion) setErrores((e) => ({ ...e, descripcion: undefined }));
              }}
              maxLength={DESCRIPCION_MAX}
              placeholder="Ej.: Hay una fuga de agua bajo el lavaplatos de la cocina."
              error={errores.descripcion}
              hint={`${descripcion.trim().length}/${DESCRIPCION_MAX} caracteres`}
              editable={!enviando}
            />
          </View>

          <View style={styles.section}>
            <AppText variant="label">Fotos</AppText>
            <FotosPicker fotos={fotos} onChange={setFotos} disabled={enviando} />
          </View>

          <Button
            title={fotos.length ? `Enviar solicitud y ${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'}` : 'Enviar solicitud'}
            icon="paper-plane-outline"
            onPress={enviar}
            loading={enviando}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function DatoFijo({ icon, label, value }: { icon: 'person-outline' | 'home-outline'; label: string; value: string }) {
  return (
    <View style={styles.dato} accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={18} color={colors.accentBlue} />
      <AppText variant="caption" style={styles.datoLabel}>
        {label}
      </AppText>
      <AppText variant="heading" style={styles.datoValue}>
        {value}
      </AppText>
      <Ionicons name="lock-closed-outline" size={14} color={colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: spacing.xl, paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: 6 },
  card: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    ...shadow,
  },
  sep: { height: 1, backgroundColor: colors.border },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  datoLabel: { width: 84 },
  datoValue: { flex: 1, fontSize: 15 },
  section: { gap: 10 },
  tipos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tipo: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  tipoActivo: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  tipoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  tipoIconActivo: { backgroundColor: colors.primary },
  error: { color: colors.danger },
});
