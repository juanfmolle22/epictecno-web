import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dentroDelLimite, ipCliente, verificarTurnstile } from "@/lib/antispam";
import {
  aVista,
  avisarEquipo,
  conversacionDe,
  limpiar,
  nuevoToken,
  type Autor,
} from "@/lib/chat";
import { SERVICIOS } from "@/content/site";

export const dynamic = "force-dynamic";

const sinCache = { headers: { "Cache-Control": "no-store" } };

/** Abre una conversación con el equipo. Devuelve el token que guarda el navegador. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Petición no válida." }, { status: 400 });

  // Campo trampa y tiempo mínimo: a los bots se les responde como si nada.
  if (body.empresa_web || (Number(body.t_inicio) && Date.now() - Number(body.t_inicio) < 3000)) {
    return NextResponse.json({ error: "No se pudo abrir el chat." }, { status: 400 });
  }

  const nombre = limpiar(body.nombre, 80);
  const email = limpiar(body.email, 200).toLowerCase();
  const texto = limpiar(body.texto);
  const tema = SERVICIOS.some((s) => s.id === body.tema) ? String(body.tema) : "";
  const pagina = limpiar(body.pagina, 200).startsWith("/") ? limpiar(body.pagina, 200) : "";

  if (nombre.length < 2) {
    return NextResponse.json({ error: "Escribe tu nombre para que sepamos cómo llamarte." }, { status: 422 });
  }
  if (body.privacidad !== true) {
    return NextResponse.json({ error: "Para abrir el chat necesitamos que aceptes la política de privacidad." }, { status: 422 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Ese email no parece válido. Revísalo o déjalo vacío." }, { status: 422 });
  }

  const ip = await ipCliente();
  if (!dentroDelLimite(`chat:${ip}`, 4, 30 * 60)) {
    return NextResponse.json(
      { error: "Has abierto varios chats seguidos. Espera unos minutos o escríbenos por WhatsApp." },
      { status: 429 },
    );
  }
  if (!(await verificarTurnstile(body.turnstile, ip))) {
    return NextResponse.json(
      { error: "No hemos podido comprobar que no eres un robot. Espera un segundo y vuelve a probar." },
      { status: 403 },
    );
  }

  // Lo que ya habló con el asistente, para tener contexto en el panel.
  const historial: { autor: Autor; texto: string }[] = Array.isArray(body.historial)
    ? body.historial
        .slice(-16)
        .map((m: { autor?: unknown; texto?: unknown }) => ({
          autor: m?.autor === "visitante" ? "visitante" : "bot",
          texto: limpiar(m?.texto, 800),
        }))
        .filter((m: { texto: string }) => m.texto)
    : [];

  const { token, tokenHash } = nuevoToken();
  const ahora = Date.now();
  const mensajes = [
    ...historial,
    ...(texto ? [{ autor: "visitante" as const, texto }] : []),
  ].map((m, i) => ({ ...m, createdAt: new Date(ahora - (historial.length - i) * 10) }));

  const conversacion = await prisma.conversacion.create({
    data: {
      tokenHash,
      nombre,
      email,
      tema,
      pagina,
      noLeidas: 1,
      mensajes: { create: mensajes },
    },
    include: { mensajes: { orderBy: { createdAt: "asc" } } },
  });

  const servicio = SERVICIOS.find((s) => s.id === tema);
  await avisarEquipo(
    conversacion,
    texto || `Ha abierto un chat${servicio ? ` sobre ${servicio.titulo.toLowerCase()}` : ""}.`,
  );

  return NextResponse.json(
    { token, mensajes: conversacion.mensajes.map(aVista), abierta: true },
    sinCache,
  );
}

/** Mensajes nuevos de la conversación del visitante (sondeo cada pocos segundos). */
export async function GET(request: Request) {
  // El chat consulta cada 4 s con la ventana abierta (unas 15 veces por minuto);
  // más de 90 por minuto desde la misma conexión no es una persona.
  if (!dentroDelLimite(`chat-get:${await ipCliente()}`, 90, 60)) {
    return NextResponse.json({ error: "Demasiadas peticiones." }, { status: 429 });
  }
  const conversacion = await conversacionDe(request);
  if (!conversacion) return NextResponse.json({ error: "Conversación no encontrada." }, { status: 404 });

  const desdeTexto = new URL(request.url).searchParams.get("desde");
  const desde = desdeTexto ? new Date(desdeTexto) : null;

  const [mensajes] = await Promise.all([
    prisma.mensajeChat.findMany({
      where: {
        conversacionId: conversacion.id,
        ...(desde && !isNaN(desde.getTime()) ? { createdAt: { gte: desde } } : {}),
      },
      orderBy: { createdAt: "asc" },
      take: 200,
    }),
    prisma.conversacion.update({
      where: { id: conversacion.id },
      data: { vistoVisitante: new Date() },
    }),
  ]);

  return NextResponse.json(
    { mensajes: mensajes.map(aVista), abierta: conversacion.abierta, nombre: conversacion.nombre },
    sinCache,
  );
}
