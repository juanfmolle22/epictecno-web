import "server-only";
import { randomBytes } from "crypto";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { sha256 } from "@/lib/seguridad";
import { correoChatEquipo, correoChatVisitante } from "@/lib/correo";

export const MAX_TEXTO = 2000;
export const MAX_MENSAJES_CONVERSACION = 400;
/** Minutos entre avisos por email al equipo de una misma conversación. */
const MINUTOS_ENTRE_AVISOS = 10;
/** Si el visitante no ha mirado el chat en este tiempo, se le avisa por email. */
const SEGUNDOS_AUSENTE = 90;

export type Autor = "visitante" | "equipo" | "bot";

export type MensajeVista = {
  id: string;
  autor: Autor;
  texto: string;
  fecha: string;
};

export const aVista = (m: { id: string; autor: string; texto: string; createdAt: Date }): MensajeVista => ({
  id: m.id,
  autor: m.autor as Autor,
  texto: m.texto,
  fecha: m.createdAt.toISOString(),
});

export function nuevoToken() {
  const token = randomBytes(32).toString("hex");
  return { token, tokenHash: sha256(token) };
}

/** Busca la conversación del token que envía el navegador (cabecera Authorization). */
export async function conversacionDe(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  return prisma.conversacion.findUnique({ where: { tokenHash: sha256(token) } });
}

export const limpiar = (texto: unknown, max = MAX_TEXTO) =>
  String(texto ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

function correo() {
  const { RESEND_API_KEY } = process.env;
  return RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;
}

/** Aviso al equipo de un mensaje nuevo, como mucho uno cada 10 minutos por conversación. */
export async function avisarEquipo(
  conversacion: { id: string; nombre: string; email: string; avisoEquipo: Date | null },
  texto: string,
) {
  const destino = process.env.CONTACT_EMAIL;
  const cliente = correo();
  if (!destino || !cliente) return;
  if (
    conversacion.avisoEquipo &&
    Date.now() - conversacion.avisoEquipo.getTime() < MINUTOS_ENTRE_AVISOS * 60 * 1000
  ) {
    return;
  }
  try {
    await prisma.conversacion.update({
      where: { id: conversacion.id },
      data: { avisoEquipo: new Date() },
    });
    const c = correoChatEquipo({
      id: conversacion.id,
      nombre: conversacion.nombre,
      email: conversacion.email,
      texto,
      nueva: !conversacion.avisoEquipo,
    });
    await cliente.emails.send({
      from: "Chat de Epictecno <noreply@epictecno.com>",
      to: destino,
      ...(conversacion.email ? { replyTo: conversacion.email } : {}),
      subject: c.asunto,
      html: c.html,
      text: c.texto,
    });
  } catch (e) {
    console.error("No se pudo avisar al equipo del chat", e);
  }
}

/** Si el visitante ya no está en la web y dejó su email, le llega la respuesta. */
export async function avisarVisitante(
  conversacion: { nombre: string; email: string; vistoVisitante: Date },
  texto: string,
) {
  const cliente = correo();
  if (!cliente || !conversacion.email) return;
  if (Date.now() - conversacion.vistoVisitante.getTime() < SEGUNDOS_AUSENTE * 1000) return;
  try {
    const c = correoChatVisitante({ nombre: conversacion.nombre, texto });
    await cliente.emails.send({
      from: "Epictecno <noreply@epictecno.com>",
      to: conversacion.email,
      ...(process.env.CONTACT_EMAIL ? { replyTo: process.env.CONTACT_EMAIL } : {}),
      subject: c.asunto,
      html: c.html,
      text: c.texto,
    });
  } catch (e) {
    console.error("No se pudo avisar al visitante del chat", e);
  }
}
