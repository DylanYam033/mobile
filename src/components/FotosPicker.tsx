import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { FotoLocal } from '@/lib/api';
import { elegirDeGaleria, tomarFoto } from '@/lib/fotos';
import { colors, radius } from '@/theme';
import { MAX_FOTOS } from '@/types/solicitud';
import { AppText } from './ui/AppText';

interface Props {
  fotos: FotoLocal[];
  onChange(fotos: FotoLocal[]): void;
  disabled?: boolean;
}

export function FotosPicker({ fotos, onChange, disabled }: Props) {
  const disponibles = MAX_FOTOS - fotos.length;

  async function agregar(origen: 'camara' | 'galeria') {
    const nuevas = origen === 'camara' ? await tomarFoto() : await elegirDeGaleria(disponibles);
    if (nuevas.length) onChange([...fotos, ...nuevas].slice(0, MAX_FOTOS));
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.actions}>
        <Accion icon="camera-outline" label="Tomar foto" onPress={() => agregar('camara')} disabled={disabled || disponibles === 0} />
        <Accion icon="images-outline" label="Galería" onPress={() => agregar('galeria')} disabled={disabled || disponibles === 0} />
      </View>

      {fotos.length > 0 && (
        <View style={styles.grid}>
          {fotos.map((f, i) => (
            <View key={f.uri} style={styles.thumbWrap}>
              <Image source={{ uri: f.uri }} style={styles.thumb} contentFit="cover" />
              {!disabled && (
                <Pressable
                  style={styles.remove}
                  hitSlop={8}
                  onPress={() => onChange(fotos.filter((_, j) => j !== i))}
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar foto ${i + 1}`}
                >
                  <Ionicons name="close" size={14} color={colors.white} />
                </Pressable>
              )}
            </View>
          ))}
        </View>
      )}

      <AppText variant="caption">
        {fotos.length}/{MAX_FOTOS} fotos · Opcional, nos ayuda a entender mejor el problema
      </AppText>
    </View>
  );
}

function Accion({ icon, label, onPress, disabled }: { icon: 'camera-outline' | 'images-outline'; label: string; onPress(): void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.accion, pressed && { backgroundColor: colors.primaryLight }, disabled && { opacity: 0.5 }]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      <AppText variant="label" style={{ color: colors.primary }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  accion: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accentBlue,
    backgroundColor: colors.card,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: { width: 76, height: 76 },
  thumb: { width: '100%', height: '100%', borderRadius: 12, backgroundColor: colors.primaryLight },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dark,
    borderWidth: 2,
    borderColor: colors.white,
  },
});
