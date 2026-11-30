import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dentroDelLimite } from "@/lib/antispam";
import {
  aVista,
  avisarEquipo,
  conversacionDe,
  limpiar,
  MAX_MENSAJES_CONVERSACION,
} from "@/lib/chat";

export const dynamic = "force-dynamic";

/** El visitante escribe en una conversación ya abierta. */
export async function POST(request: Request) {
  const conversacion = await conversacionDe(request);
  if (!conversacion) return NextResponse.json({ error: "Conversación no encontrada." }, { status: 404 });
  if (!conversacion.abierta) {
    return NextResponse.json({ error: "Esta conversación está cerrada. Abre una nueva." }, { status: 409 });
  }

  const body = await request.json().catch(() => null);
  const texto = limpiar(body?.texto);
  if (!texto) return NextResponse.json({ error: "Escribe un mensaje." }, { status: 422 });

  if (!dentroDelLimite(`chat-msg:${conversacion.id}`, 20, 5 * 60)) {
    return NextResponse.json(
      { error: "Vas muy rápido. Espera un momento antes de enviar más mensajes." },
      { status: 429 },
    );
  }
  const total = await prisma.mensajeChat.count({ where: { conversacionId: conversacion.id } });
  if (total >= MAX_MENSAJES_CONVERSACION) {
    return NextResponse.json(
      { error: "Esta conversación es muy larga. Escríbenos por WhatsApp o por email para seguir." },
      { status: 409 },
    );
  }

  const ahora = new Date();
  const [mensaje] = await prisma.$transaction([
    prisma.mensajeChat.create({
      data: { conversacionId: conversacion.id, autor: "visitante", texto, createdAt: ahora },
    }),
    prisma.conversacion.update({
      where: { id: conversacion.id },
      data: { noLeidas: { increment: 1 }, ultimoMensaje: ahora, vistoVisitante: ahora },
    }),
  ]);

  await avisarEquipo(conversacion, texto);
  return NextResponse.json({ mensaje: aVista(mensaje) }, { headers: { "Cache-Control": "no-store" } });
}
