import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** Total de mensajes del chat sin leer, para el contador del menú del panel. */
export async function GET() {
  if (!(await auth())?.user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const r = await prisma.conversacion.aggregate({ _sum: { noLeidas: true } });
  return NextResponse.json({ total: r._sum.noLeidas ?? 0 }, { headers: { "Cache-Control": "no-store" } });
}
