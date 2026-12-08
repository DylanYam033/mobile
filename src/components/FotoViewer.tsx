import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';

export function FotoViewer({ uri, onClose }: { uri: string | null; onClose(): void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!uri} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        {uri && <Image source={{ uri }} style={styles.image} contentFit="contain" />}
        <Pressable
          onPress={onClose}
          style={[styles.close, { top: insets.top + 12 }]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Cerrar foto"
        >
          <Ionicons name="close" size={22} color={colors.white} />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17,26,43,0.96)', justifyContent: 'center' },
  image: { width: '100%', height: '80%' },
  close: {
    position: 'absolute',
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
