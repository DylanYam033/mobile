const corta = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const larga = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' });

export const formatearFecha = (iso: string) => corta.format(new Date(iso));
export const formatearFechaLarga = (iso: string) => larga.format(new Date(iso));

export function saludo(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}
