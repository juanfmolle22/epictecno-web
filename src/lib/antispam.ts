import "server-only";
import { headers } from "next/headers";

/**
 * Defensa contra spam en tres capas:
 * 1. Cloudflare Turnstile (captcha casi siempre invisible), si hay claves.
 * 2. Campo trampa oculto y tiempo mínimo para rellenar el formulario.
 * 3. Límite de envíos por IP (por instancia del servidor; complementa a las otras dos).
 */

export const CAMPO_TRAMPA = "empresa_web";
export const CAMPO_TIEMPO = "t_inicio";
export const CAMPO_TURNSTILE = "cf-turnstile-response";

/** Segundos mínimos entre que se muestra el formulario y se envía. */
const SEGUNDOS_MINIMOS = 3;

export async function ipCliente() {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "desconocida"
  );
}

/** Comprueba el token de Turnstile con Cloudflare. Sin clave secreta, no se exige. */
export async function verificarTurnstile(token: string | null | undefined, ip?: string) {
  const secreto = process.env.TURNSTILE_SECRET_KEY;
  if (!secreto) return true;
  if (!token || token.length > 2048) return false;
  try {
    const cuerpo = new URLSearchParams({ secret: secreto, response: token });
    if (ip && ip !== "desconocida") cuerpo.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: cuerpo,
      signal: AbortSignal.timeout(8000),
    });
    const datos = (await r.json()) as { success?: boolean; hostname?: string };
    return datos.success === true;
  } catch (e) {
    // Si Cloudflare no responde, no bloqueamos a personas reales: quedan las otras capas.
    console.error("Turnstile no respondió", e);
    return true;
  }
}

const ventanas = new Map<string, number[]>();

/** Devuelve false si la clave supera `max` usos en `segundos`. */
export function dentroDelLimite(clave: string, max: number, segundos: number) {
  const ahora = Date.now();
  const desde = ahora - segundos * 1000;
  const usos = (ventanas.get(clave) ?? []).filter((t) => t > desde);
  if (usos.length >= max) {
    ventanas.set(clave, usos);
    return false;
  }
  usos.push(ahora);
  ventanas.set(clave, usos);
  if (ventanas.size > 5000) {
    for (const [k, v] of ventanas) if (!v.some((t) => t > desde)) ventanas.delete(k);
  }
  return true;
}

export type ResultadoAntispam = "ok" | "bot" | "captcha" | "limite";

/**
 * Revisa un FormData con los campos que añade <Antispam/>.
 * "bot" significa que conviene fingir éxito para no dar pistas.
 */
export async function revisarFormulario(
  formData: FormData,
  ambito: string,
  limite = { max: 5, segundos: 600 },
): Promise<ResultadoAntispam> {
  if (String(formData.get(CAMPO_TRAMPA) ?? "") !== "") return "bot";
  const inicio = Number(formData.get(CAMPO_TIEMPO) ?? 0);
  if (inicio && Date.now() - inicio < SEGUNDOS_MINIMOS * 1000) return "bot";

  const ip = await ipCliente();
  if (!dentroDelLimite(`${ambito}:${ip}`, limite.max, limite.segundos)) return "limite";
  const token = formData.get(CAMPO_TURNSTILE);
  if (!(await verificarTurnstile(typeof token === "string" ? token : null, ip))) return "captcha";
  return "ok";
}

export const MENSAJES_ANTISPAM: Record<Exclude<ResultadoAntispam, "ok" | "bot">, string> = {
  captcha:
    "No hemos podido comprobar que no eres un robot. Espera a que termine la verificación y vuelve a enviarlo.",
  limite:
    "Has hecho demasiados envíos seguidos. Espera unos minutos o escríbenos por WhatsApp.",
};
