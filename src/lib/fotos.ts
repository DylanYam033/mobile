import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';
import type { FotoLocal } from './api';

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.6, // comprime: las fotos de cámara suelen pasar de 5 MB
};

const MIME_POR_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};

// Algunos Android reportan "image/jpg" (no estándar) o no reportan tipo: se normaliza
// a partir del mimeType o de la extensión del archivo.
function normalizarMime(a: ImagePicker.ImagePickerAsset): string {
  const tipo = a.mimeType?.toLowerCase();
  if (tipo === 'image/jpg' || tipo === 'image/pjpeg') return 'image/jpeg';
  if (tipo && Object.values(MIME_POR_EXTENSION).includes(tipo)) return tipo;
  const ext = (a.fileName ?? a.uri).split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  return MIME_POR_EXTENSION[ext] ?? 'image/jpeg';
}

function aFotoLocal(a: ImagePicker.ImagePickerAsset, i: number): FotoLocal {
  const mimeType = normalizarMime(a);
  const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1];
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
