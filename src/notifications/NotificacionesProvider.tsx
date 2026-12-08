import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import type { RealtimePostgresUpdatePayload } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { mensajeCambioEstado, notificarLocal, prepararNotificaciones, registrarPush } from '@/lib/notificaciones';
import type { EstadoSolicitud, TipoServicio } from '@/types/solicitud';

interface NotificacionesState {
  // Cambia cada vez que llega un cambio de estado: las pantallas lo usan para recargar
  version: number;
}

const Ctx = createContext<NotificacionesState>({ version: 0 });

interface SolicitudRow {
  id: string;
  estado: EstadoSolicitud;
  tipo_servicio: TipoServicio;
}

function abrirSolicitud(data: unknown) {
  const id = (data as { solicitudId?: unknown } | null)?.solicitudId;
  if (typeof id === 'string') router.push({ pathname: '/solicitud/[id]', params: { id } });
}

// Dos canales para avisar al residente cuando su solicitud cambia de estado:
// 1) Push remoto (Expo Push) enviado por el backend → funciona con la app cerrada.
// 2) Supabase Realtime + notificación local → respaldo cuando no hay push (p. ej. Expo Go).
export function NotificacionesProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const pushActivo = useRef(false);

  // Permisos + registro del dispositivo
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const permitido = await prepararNotificaciones();
      if (!permitido || cancelled) return;
      pushActivo.current = await registrarPush();
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Cambios en vivo de MIS solicitudes (RLS + filtro por residente)
  useEffect(() => {
    const channel = supabase
      .channel(`solicitudes-${userId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'solicitudes', filter: `residente_id=eq.${userId}` },
        (payload: RealtimePostgresUpdatePayload<SolicitudRow>) => {
          setVersion((v) => v + 1);
          // Si el push está activo, el backend ya envió la notificación: no duplicar
          if (pushActivo.current) return;
          const s = payload.new;
          const mensaje = mensajeCambioEstado(s.estado, s.tipo_servicio);
          if (mensaje) notificarLocal(mensaje.title, mensaje.body, { solicitudId: s.id, estado: s.estado });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  // Al tocar una notificación se abre el detalle de la solicitud
  useEffect(() => {
    const inicial = Notifications.getLastNotificationResponse();
    if (inicial?.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      abrirSolicitud(inicial.notification.request.content.data);
      Notifications.clearLastNotificationResponse();
    }
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      setVersion((v) => v + 1);
      abrirSolicitud(response.notification.request.content.data);
    });
    // Un push recibido en primer plano también refresca las listas
    const recibido = Notifications.addNotificationReceivedListener(() => setVersion((v) => v + 1));
    return () => {
      sub.remove();
      recibido.remove();
    };
  }, []);

  return <Ctx.Provider value={{ version }}>{children}</Ctx.Provider>;
}

export const useNotificaciones = () => useContext(Ctx);
