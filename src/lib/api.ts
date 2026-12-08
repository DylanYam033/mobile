import * as FileSystem from 'expo-file-system/legacy';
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

const MENSAJE_RED = 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.';

async function authHeader(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  return session ? { Authorization: `Bearer ${session.access_token}` } : {};
}

// Convierte la respuesta de la API ({ data } | { error }) en datos o ApiError
async function procesar<T>(status: number, ok: boolean, json: any): Promise<T> {
  if (!ok) {
    if (status === 401) await supabase.auth.signOut();
    throw new ApiError(status, json?.error?.code ?? 'UNKNOWN', json?.error?.message ?? 'Ocurrió un error inesperado');
  }
  return json.data as T;
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(await authHeader()), ...init.headers },
    });
  } catch (e) {
    console.warn(`[api] ${init.method ?? 'GET'} ${path} falló:`, e);
    throw new ApiError(0, 'NETWORK_ERROR', MENSAJE_RED);
  }
  return procesar<T>(res.status, res.ok, await res.json().catch(() => ({})));
}

// Subida nativa (expo-file-system): evita los errores de red de FormData + { uri } en
// React Native, sobre todo en Android. Envía multipart estándar con el campo "imagenes".
async function subirArchivo<T>(path: string, foto: FotoLocal): Promise<T> {
  let res: FileSystem.FileSystemUploadResult;
  try {
    res = await FileSystem.uploadAsync(`${BASE}${path}`, foto.uri, {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'imagenes',
      mimeType: foto.mimeType,
      headers: await authHeader(),
    });
  } catch (e) {
    console.warn(`[api] subida de ${foto.name} falló:`, e);
    throw new ApiError(0, 'NETWORK_ERROR', MENSAJE_RED);
  }
  let json: unknown = {};
  try {
    json = JSON.parse(res.body);
  } catch {
    // Respuestas no JSON (p. ej. 413 de Vercel por tamaño) se reportan por status
    if (res.status === 413) throw new ApiError(413, 'INVALID_FILE', 'La foto es demasiado pesada. Intenta con otra.');
  }
  return procesar<T>(res.status, res.status >= 200 && res.status < 300, json);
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
      subidas.push(...(await subirArchivo<Adjunto[]>(`/api/solicitudes/${id}/adjuntos`, f)));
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
