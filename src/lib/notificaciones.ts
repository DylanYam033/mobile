import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { colors } from '@/theme';
import { TIPO_SERVICIO_LABEL, type EstadoSolicitud, type TipoServicio } from '@/types/solicitud';
import { pushTokensApi } from './api';

export const ANDROID_CHANNEL_ID = 'solicitudes';

// Mostrar la notificación también con la app abierta
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Mismo texto que envía el backend por push (lib/domain/notificaciones.ts)
export function mensajeCambioEstado(estado: EstadoSolicitud, tipo: TipoServicio) {
  const servicio = TIPO_SERVICIO_LABEL[tipo].toLowerCase();
  if (estado === 'en_proceso')
    return {
      title: 'Estamos atendiendo tu solicitud',
      body: `Tu solicitud de ${servicio} ya está en proceso. Nosotros nos encargamos.`,
    };
  if (estado === 'finalizada')
    return {
      title: 'Tu solicitud fue finalizada',
      body: `Terminamos el servicio de ${servicio}. Gracias por confiar en CareMe.`,
    };
  return null;
}

// En Android 13+ el permiso no se solicita hasta que existe un canal
export async function prepararNotificaciones(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Solicitudes de mantenimiento',
      importance: AndroidImportance.HIGH,
      lightColor: colors.primary,
      vibrationPattern: [0, 200, 120, 200],
    });
  }
  const actual = await Notifications.getPermissionsAsync();
  if (actual.granted) return true;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.granted;
}

let tokenRegistrado: string | null = null;

// Push remoto (Expo Push). Requiere dispositivo físico, projectId de EAS y, en Android,
// un development build: Expo Go en Android no recibe push desde el SDK 53.
export async function registrarPush(): Promise<boolean> {
  const esExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  if (!Device.isDevice || (esExpoGo && Platform.OS === 'android')) return false;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return false;

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await pushTokensApi.registrar(token, Platform.OS === 'ios' ? 'ios' : 'android');
    tokenRegistrado = token;
    return true;
  } catch (e) {
    console.warn('[push] No se pudo registrar el dispositivo:', e);
    return false;
  }
}

// Al cerrar sesión el dispositivo deja de recibir notificaciones de ese usuario
export async function desregistrarPush() {
  if (!tokenRegistrado) return;
  await pushTokensApi.eliminar(tokenRegistrado).catch(() => {});
  tokenRegistrado = null;
}

export function notificarLocal(title: string, body: string, data: Record<string, unknown>) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: null, // inmediata
  });
}
