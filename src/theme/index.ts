// Identidad CareMe: premium, tranquila y confiable. Interfaz clara; el azul se reserva para acciones.
export const colors = {
  primary: '#2B468B',
  primaryDark: '#10265F',
  primaryLight: '#E8EDF8',
  text: '#64718A',
  textMuted: '#9AA5BA',
  accentBlue: '#7794CC',
  accentPale: '#A6C3ED',
  accentMint: '#BAE7E0',
  accentViolet: '#5D5591',
  dark: '#111A2B',
  border: '#D9E0ED',
  surface: '#F8F9FB',
  card: '#FFFFFF',
  white: '#FFFFFF',
  // Error suave (sin rojos agresivos)
  danger: '#A8544C',
  dangerBg: '#FBEFEE',
} as const;

export const gradients = {
  // Fondo suave de pantallas claras
  soft: ['#FFFFFF', '#DFE5EF'] as const,
  // Hero oscuro (equivale al overlay azul marino sobre fotos)
  hero: ['#111A2B', '#1B2F5C', '#2B468B'] as const,
};

export const fonts = {
  regular: 'Urbanist_400Regular',
  medium: 'Urbanist_500Medium',
  semibold: 'Urbanist_600SemiBold',
} as const;

export const radius = { sm: 10, md: 14, lg: 16, xl: 24, pill: 999 } as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

// Sombra casi imperceptible
export const shadow = {
  shadowColor: '#1B2F5C',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
