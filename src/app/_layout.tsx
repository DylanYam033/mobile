import { useEffect, type ReactNode } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Urbanist_400Regular,
  Urbanist_500Medium,
  Urbanist_600SemiBold,
} from '@expo-google-fonts/urbanist';
import { AuthProvider, useAuth } from '@/auth/AuthProvider';
import { NotificacionesProvider } from '@/notifications/NotificacionesProvider';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Urbanist_400Regular, Urbanist_500Medium, Urbanist_600SemiBold });

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator ready={fontsLoaded} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator({ ready }: { ready: boolean }) {
  const { session, perfil, loading } = useAuth();
  const esResidente = !!session && perfil?.rol === 'residente';
  const listo = ready && !loading;

  useEffect(() => {
    if (listo) SplashScreen.hideAsync();
  }, [listo]);

  if (!listo) return null;

  const stack = (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
      {/* Guard de sesión: sin residente autenticado solo existe /login */}
      <Stack.Protected guard={esResidente}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="solicitud/[id]" options={{ animation: 'slide_from_right' }} />
      </Stack.Protected>
      <Stack.Protected guard={!esResidente}>
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );

  return (
    <>
      <StatusBar style="dark" />
      {esResidente ? <ConNotificaciones userId={session.user.id}>{stack}</ConNotificaciones> : stack}
    </>
  );
}

function ConNotificaciones({ userId, children }: { userId: string; children: ReactNode }) {
  return <NotificacionesProvider userId={userId}>{children}</NotificacionesProvider>;
}
