import { useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useKeyboardScroll, type ScrollViewRef } from '@/hooks/useKeyboardScroll';
import { colors, gradients, radius, spacing } from '@/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewRef>(null);
  const teclado = useKeyboardScroll(scrollRef);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Ingresa tu correo';
    if (!password) e.password = 'Ingresa tu contraseña';
    setErrors(e);
    setError(null);
    if (e.email || e.password) return;

    setLoading(true);
    const err = await signIn(email.trim(), password);
    setLoading(false);
    if (err) setError(err);
    // Si no hay error, el guard de navegación lleva a las pestañas
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <LinearGradient
            colors={gradients.hero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 48 }]}
          >
            {/* Marca de agua del logo */}
            <Image
              source={require('@/assets/images/logo-mark.png')}
              style={styles.watermark}
              tintColor="rgba(166,195,237,0.08)"
              contentFit="contain"
            />
            <Image
              source={require('@/assets/images/logo-mark.png')}
              style={styles.logo}
              tintColor={colors.white}
              contentFit="contain"
              accessibilityLabel="CareMe"
            />
            <AppText style={styles.brand}>CareMe</AppText>
            <AppText style={styles.tagline}>Tu hogar, en buenas manos.</AppText>
          </LinearGradient>

          <View
            style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}
            onLayout={(e) => teclado.registrar('form', e)}
          >
            <View style={styles.sheetHeader}>
              <AppText variant="title">Bienvenido</AppText>
              <AppText>Ingresa para gestionar las solicitudes de tu hogar.</AppText>
            </View>

            <TextField
              label="Correo electrónico"
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="tu@correo.com"
              error={errors.email}
              editable={!loading}
              returnKeyType="next"
              onFocus={() => teclado.enfocar('form')}
            />
            <TextField
              label="Contraseña"
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              password
              autoComplete="current-password"
              textContentType="password"
              placeholder="••••••••"
              error={errors.password}
              editable={!loading}
              returnKeyType="go"
              onFocus={() => teclado.enfocar('form')}
              onSubmitEditing={onSubmit}
            />

            {error && (
              <View style={styles.alert} accessibilityRole="alert">
                <AppText style={styles.alertText}>{error}</AppText>
              </View>
            )}

            <Button title="Ingresar" onPress={onSubmit} loading={loading} />

            <AppText variant="caption" style={styles.footer}>
              ¿Problemas para ingresar? Escríbele a la administración de tu edificio.
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: {
    alignItems: 'center',
    paddingBottom: 64,
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  watermark: { position: 'absolute', width: 340, height: 340, right: -110, bottom: -60 },
  logo: { width: 72, height: 72, marginBottom: spacing.lg },
  brand: { fontFamily: 'Urbanist_500Medium', fontSize: 34, letterSpacing: -0.5, color: colors.white },
  tagline: { marginTop: 6, fontSize: 16, color: colors.accentPale },
  sheet: {
    flexGrow: 1,
    gap: 18,
    marginTop: -28,
    paddingTop: 32,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radius.xl + 4,
    borderTopRightRadius: radius.xl + 4,
    backgroundColor: colors.surface,
  },
  sheetHeader: { gap: 6, marginBottom: 4 },
  alert: { padding: 14, borderRadius: radius.md, backgroundColor: colors.dangerBg },
  alertText: { color: colors.danger, fontFamily: 'Urbanist_500Medium' },
  footer: { textAlign: 'center', marginTop: 4 },
});
