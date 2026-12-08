import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, fonts, radius } from '@/theme';
import { AppText } from './AppText';

interface Props extends TextInputProps {
  label: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  error?: string | null;
  hint?: string;
  password?: boolean;
}

export function TextField({ label, icon, error, hint, password, multiline, style, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      <View
        style={[
          styles.field,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.errorBorder,
        ]}
      >
        {icon && <Ionicons name={icon} size={19} color={focused ? colors.primary : colors.textMuted} style={multiline && styles.iconTop} />}
        <TextInput
          {...props}
          multiline={multiline}
          secureTextEntry={password && !visible}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, style]}
        />
        {password && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
      {error ? (
        <AppText variant="caption" style={styles.error}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: 14 },
  focused: { borderColor: colors.primary },
  errorBorder: { borderColor: colors.danger },
  iconTop: { marginTop: 2 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.dark, paddingVertical: 0 },
  inputMultiline: { minHeight: 110, textAlignVertical: 'top' },
  error: { color: colors.danger },
});
