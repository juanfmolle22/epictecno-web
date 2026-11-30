/**
 * Eventos de medición. Todo pasa por el dataLayer, que lee Google Tag Manager.
 * Si Analytics está puesto directamente (sin GTM), también se envía con gtag.
 * Sin consentimiento no hay etiquetas cargadas, así que nada sale del navegador.
 *
 * Eventos que usa la web (nombres recomendados de GA4 cuando existen):
 * - generate_lead      { canal: formulario_contacto | chat }
 * - contacto_whatsapp  { ubicacion }
 * - contacto_email     { ubicacion }
 * - contacto_telefono  { ubicacion }
 * - chat_abierto       {}
 * - chat_opcion        { opcion }
 * - chat_mensaje       {}
 * - filtro_portafolio  { categoria }
 */
type Parametros = Record<string, string | number | boolean | undefined>;

type VentanaMedida = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
  __gtmCargado?: boolean;
};

export function medir(evento: string, parametros: Parametros = {}) {
  if (typeof window === "undefined") return;
  const w = window as VentanaMedida;
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event: evento, ...parametros });
  if (!w.__gtmCargado && typeof w.gtag === "function") {
    w.gtag("event", evento, parametros);
  }
  if (typeof w.fbq === "function") {
    if (evento === "generate_lead") w.fbq("track", "Lead");
    else if (evento.startsWith("contacto_")) w.fbq("track", "Contact");
  }
}
