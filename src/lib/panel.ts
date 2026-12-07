import "server-only";
import { createHash, timingSafeEqual } from "crypto";

/**
 * Ruta secreta del panel: /acceso/<RUTA_PANEL>.
 *
 * La clave vive solo en la variable de entorno RUTA_PANEL de Vercel (el
 * repositorio es público, así que nunca se escribe en el código). Si falta o
 * es corta, el acceso queda cerrado: mejor sin login que con uno adivinable.
 */
const LONGITUD_MINIMA = 16;

function clave() {
  const c = process.env.RUTA_PANEL ?? "";
  return /^[A-Za-z0-9_-]+$/.test(c) && c.length >= LONGITUD_MINIMA ? c : "";
}

const huella = (s: string) => createHash("sha256").update(s).digest();

/** Compara en tiempo constante para no dar pistas por lo que tarda la respuesta. */
export function claveValida(candidata: string) {
  const real = clave();
  if (!real || typeof candidata !== "string") return false;
  return timingSafeEqual(huella(candidata), huella(real));
}

/** Ruta completa del login, para enlaces y correos. Vacía si no está configurada. */
export function rutaPanel() {
  const real = clave();
  return real ? `/acceso/${real}` : "";
}
