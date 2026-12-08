import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts } from '@/theme';

// Urbanist: títulos en 500 y grandes, texto en 400, etiquetas en 500.
const VARIANTS = {
  display: { fontFamily: fonts.medium, fontSize: 30, lineHeight: 36, letterSpacing: -0.4, color: colors.primary },
  title: { fontFamily: fonts.medium, fontSize: 22, lineHeight: 28, letterSpacing: -0.2, color: colors.primary },
  heading: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.dark },
  subtitle: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.accentBlue },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.dark },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.textMuted },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof VARIANTS;

export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: TextVariant }) {
  return <Text {...props} style={[VARIANTS[variant], style]} />;
}
