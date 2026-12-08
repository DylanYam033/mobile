import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import type { Perfil } from '@/types/solicitud';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  },
);

// Refresca el token solo mientras la app está en primer plano (recomendación de Supabase para RN)
AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

// La app usa Supabase directo solo para Auth y para leer el propio perfil (RLS lo permite).
export async function fetchPerfil(userId: string): Promise<Perfil | null> {
  const { data } = await supabase
    .from('perfiles')
    .select('id, nombre, apartamento, rol')
    .eq('id', userId)
    .maybeSingle();
  return (data as Perfil | null) ?? null;
}
