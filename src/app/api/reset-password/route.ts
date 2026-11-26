import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { sha256, validarPassword } from "@/lib/seguridad";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = String(body?.token ?? "");
  const password = body?.password;

  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ error: "El link no es válido." }, { status: 400 });
  }

  const motivo = validarPassword(password);
  if (motivo) return NextResponse.json({ error: motivo }, { status: 400 });

  const usuario = await prisma.usuario.findUnique({
    where: { resetToken: sha256(token) },
  });

  if (
    !usuario ||
    !usuario.resetTokenExpiry ||
    usuario.resetTokenExpiry < new Date()
  ) {
    return NextResponse.json(
      { error: "El link no es válido o ha expirado. Solicita uno nuevo." },
      { status: 400 },
    );
  }

  await prisma.usuario.update({
    where: { id: usuario.id },
    data: {
      password: await hash(password, 12),
      resetToken: null,
      resetTokenExpiry: null,
      intentosFallidos: 0,
      bloqueadoHasta: null,
    },
  });

  return NextResponse.json({ ok: true });
}
