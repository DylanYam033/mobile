import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '@/theme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';

interface Props {
  icon?: ComponentProps<typeof Ionicons>['name'];
  title?: string;
  message?: string;
  loading?: boolean;
  action?: { title: string; onPress(): void };
}

// Estados vacíos, de carga y de error: pocas palabras, tono tranquilo.
export function ScreenState({ icon, title, message, loading, action }: Props) {
  return (
    <View style={styles.wrap}>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        icon && (
          <View style={styles.icon}>
            <Ionicons name={icon} size={26} color={colors.primary} />
          </View>
        )
      )}
      {title && (
        <AppText variant="heading" style={styles.center}>
          {title}
        </AppText>
      )}
      {message && <AppText style={styles.center}>{message}</AppText>}
      {action && <Button title={action.title} onPress={action.onPress} variant="secondary" style={styles.button} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, paddingVertical: 40, paddingHorizontal: 24 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    marginBottom: 6,
  },
  center: { textAlign: 'center' },
  button: { marginTop: 8, alignSelf: 'stretch' },
});
