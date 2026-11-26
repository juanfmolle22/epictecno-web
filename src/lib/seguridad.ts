import { createHash } from "crypto";

export const sha256 = (valor: string) =>
  createHash("sha256").update(valor).digest("hex");

export const LONGITUD_MINIMA_PASSWORD = 12;

/** Devuelve el motivo por el que la contraseña no sirve, o null si es válida. */
export function validarPassword(password: unknown): string | null {
  if (typeof password !== "string") return "Escribe una contraseña.";
  if (password.length < LONGITUD_MINIMA_PASSWORD)
    return `La contraseña debe tener al menos ${LONGITUD_MINIMA_PASSWORD} caracteres.`;
  if (password.length > 200) return "La contraseña es demasiado larga.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))
    return "La contraseña debe combinar letras y números.";
  return null;
}
