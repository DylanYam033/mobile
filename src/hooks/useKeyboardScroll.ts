import { useCallback, useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import { Keyboard, Platform, type LayoutChangeEvent, type ScrollView } from 'react-native';

export type ScrollViewRef = ComponentRef<typeof ScrollView>;

const MARGEN = 16;

// Mantiene visible el campo enfocado cuando aparece el teclado.
// Las posiciones se miden con onLayout, así que el View registrado debe ser hijo directo
// del contenido del ScrollView. (react-native-keyboard-controller lo resuelve mejor, pero no
// viene en Expo Go.)
//
// Uso:
//   const scrollRef = useRef<ScrollViewRef>(null);
//   const teclado = useKeyboardScroll(scrollRef);
//   <View onLayout={(e) => teclado.registrar('descripcion', e)}>
//   <TextInput onFocus={() => teclado.enfocar('descripcion')} />
export function useKeyboardScroll(scrollRef: RefObject<ScrollViewRef | null>) {
  const posiciones = useRef<Record<string, number>>({});
  const enfocado = useRef<string | null>(null);
  const tecladoVisible = useRef(false);

  const desplazar = useCallback(() => {
    const key = enfocado.current;
    const y = key ? posiciones.current[key] : undefined;
    if (y === undefined) return;
    // Esperar a que KeyboardAvoidingView aplique el padding antes de desplazar
    setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, y - MARGEN), animated: true }), 60);
  }, [scrollRef]);

  useEffect(() => {
    const evento = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const show = Keyboard.addListener(evento, () => {
      tecladoVisible.current = true;
      desplazar();
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      tecladoVisible.current = false;
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [desplazar]);

  const registrar = useCallback((key: string, e: LayoutChangeEvent) => {
    posiciones.current[key] = e.nativeEvent.layout.y;
  }, []);

  const enfocar = useCallback(
    (key: string) => {
      enfocado.current = key;
      // Si el teclado ya estaba abierto (cambio entre campos), no habrá un nuevo evento
      if (tecladoVisible.current) desplazar();
    },
    [desplazar],
  );

  return { registrar, enfocar };
}
