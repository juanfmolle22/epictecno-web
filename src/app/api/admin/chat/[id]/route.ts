import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { aVista, avisarVisitante, limpiar } from "@/lib/chat";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

const noAutorizado = () => NextResponse.json({ error: "Inicia sesión." }, { status: 401 });

/** Mensajes de una conversación para el panel (y, más adelante, para la app). */
export async function GET(request: Request, { params }: Contexto) {
  if (!(await auth())?.user) return noAutorizado();
  const { id } = await params;
  const desdeTexto = new URL(request.url).searchParams.get("desde");
  const desde = desdeTexto ? new Date(desdeTexto) : null;

  const conversacion = await prisma.conversacion.findUnique({ where: { id } });
  if (!conversacion) return NextResponse.json({ error: "No existe." }, { status: 404 });

  const mensajes = await prisma.mensajeChat.findMany({
    where: {
      conversacionId: id,
      ...(desde && !isNaN(desde.getTime()) ? { createdAt: { gte: desde } } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: 500,
  });
  if (conversacion.noLeidas > 0) {
    await prisma.conversacion.update({ where: { id }, data: { noLeidas: 0 } });
  }
  return NextResponse.json(
    {
      mensajes: mensajes.map(aVista),
      abierta: conversacion.abierta,
      vistoVisitante: conversacion.vistoVisitante.toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** El equipo responde. */
export async function POST(request: Request, { params }: Contexto) {
  if (!(await auth())?.user) return noAutorizado();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const texto = limpiar(body?.texto);
  if (!texto) return NextResponse.json({ error: "Escribe una respuesta." }, { status: 422 });

  const conversacion = await prisma.conversacion.findUnique({ where: { id } });
  if (!conversacion) return NextResponse.json({ error: "No existe." }, { status: 404 });

  const ahora = new Date();
  const [mensaje] = await prisma.$transaction([
    prisma.mensajeChat.create({ data: { conversacionId: id, autor: "equipo", texto, createdAt: ahora } }),
    prisma.conversacion.update({
      where: { id },
      data: { ultimoMensaje: ahora, noLeidas: 0, abierta: true },
    }),
  ]);
  await avisarVisitante(conversacion, texto);
  return NextResponse.json({ mensaje: aVista(mensaje) }, { headers: { "Cache-Control": "no-store" } });
}
