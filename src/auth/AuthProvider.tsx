import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { fetchPerfil, supabase } from '@/lib/supabase';
import { desregistrarPush } from '@/lib/notificaciones';
import type { Perfil } from '@/types/solicitud';

interface AuthState {
  session: Session | null;
  perfil: Perfil | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [perfilState, setPerfilState] = useState<{ userId: string; perfil: Perfil | null } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchPerfil(userId).then((perfil) => {
      if (!cancelled) setPerfilState({ userId, perfil });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const perfilLoaded = !userId || perfilState?.userId === userId;
  const perfil = userId && perfilState?.userId === userId ? perfilState.perfil : null;

  async function signIn(email: string, password: string): Promise<string | null> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return error.status === 400
        ? 'Correo o contraseña incorrectos'
        : 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.';
    }
    const p = await fetchPerfil(data.user.id);
    if (p?.rol !== 'residente') {
      await supabase.auth.signOut();
      return 'Esta app es solo para residentes';
    }
    setPerfilState({ userId: data.user.id, perfil: p });
    return null;
  }

  async function signOut() {
    await desregistrarPush();
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{ session, perfil, loading: !sessionReady || !perfilLoaded, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
