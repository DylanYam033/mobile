import { supabase } from './supabase';
import type { Adjunto, ResumenEstados, Solicitud, SolicitudDetalle, TipoServicio } from '@/types/solicitud';

// IP LAN del PC (ej. http://192.168.1.8:3000): en el teléfono `localhost` es el propio teléfono.
const BASE = process.env.EXPO_PUBLIC_API_URL!.replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();
  const isForm = init.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        // Con FormData, fetch pone el Content-Type con su boundary
        ...(!isForm && { 'Content-Type': 'application/json' }),
        ...(session && { Authorization: `Bearer ${session.access_token}` }),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.');
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) await supabase.auth.signOut();
    throw new ApiError(res.status, json?.error?.code ?? 'UNKNOWN', json?.error?.message ?? 'Ocurrió un error inesperado');
  }
  return json.data as T;
}

export interface FotoLocal {
  uri: string;
  mimeType: string;
  name: string;
  size?: number;
}

export const solicitudesApi = {
  listar: () => api<Solicitud[]>('/api/solicitudes'),

  resumen: () => api<ResumenEstados>('/api/solicitudes/resumen'),

  obtener: (id: string) => api<SolicitudDetalle>(`/api/solicitudes/${id}`),

  // Solo tipo y descripción: residente, apartamento, estado y fechas los asigna el servidor
  crear: (input: { tipoServicio: TipoServicio; descripcion: string }) =>
    api<Solicitud>('/api/solicitudes', { method: 'POST', body: JSON.stringify(input) }),

  // Una petición por foto: Vercel limita el body de cada función a 4.5 MB
  subirFotos: async (id: string, fotos: FotoLocal[]) => {
    const subidas: Adjunto[] = [];
    for (const f of fotos) {
      const form = new FormData();
      // React Native acepta { uri, name, type } como archivo en FormData
      form.append('imagenes', { uri: f.uri, name: f.name, type: f.mimeType } as unknown as Blob);
      subidas.push(...(await api<Adjunto[]>(`/api/solicitudes/${id}/adjuntos`, { method: 'POST', body: form })));
    }
    return subidas;
  },
};

export const pushTokensApi = {
  registrar: (token: string, plataforma: 'ios' | 'android') =>
    api<unknown>('/api/push-tokens', { method: 'POST', body: JSON.stringify({ token, plataforma }) }),

  eliminar: (token: string) =>
    api<unknown>('/api/push-tokens', { method: 'DELETE', body: JSON.stringify({ token }) }),
};
