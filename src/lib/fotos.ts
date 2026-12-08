import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';
import type { FotoLocal } from './api';

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.6, // comprime: las fotos de cámara suelen pasar de 5 MB
};

function aFotoLocal(a: ImagePicker.ImagePickerAsset, i: number): FotoLocal {
  const mimeType = a.mimeType ?? (a.uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
  const ext = mimeType.split('/')[1] ?? 'jpg';
  return { uri: a.uri, mimeType, name: a.fileName ?? `foto-${Date.now()}-${i}.${ext}`, size: a.fileSize };
}

function permisoDenegado(que: string) {
  Alert.alert(
    'Necesitamos tu permiso',
    `Para adjuntar fotos, permite el acceso a ${que} en los ajustes de tu teléfono.`,
    [
      { text: 'Ahora no', style: 'cancel' },
      { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
    ],
  );
}

export async function tomarFoto(): Promise<FotoLocal[]> {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted) {
    permisoDenegado('la cámara');
    return [];
  }
  const result = await ImagePicker.launchCameraAsync(OPCIONES);
  return result.canceled ? [] : result.assets.map(aFotoLocal);
}

export async function elegirDeGaleria(disponibles: number): Promise<FotoLocal[]> {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    permisoDenegado('tus fotos');
    return [];
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    ...OPCIONES,
    allowsMultipleSelection: true,
    selectionLimit: disponibles,
  });
  return result.canceled ? [] : result.assets.slice(0, disponibles).map(aFotoLocal);
}
