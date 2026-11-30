import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { sha256 } from "@/lib/seguridad";
import { URL_SITIO } from "@/content/site";
import { dentroDelLimite, ipCliente, verificarTurnstile } from "@/lib/antispam";

/**
 * Dirección a la que apunta el enlace del correo: la misma versión desde la
 * que se pidió. En los previews de Vercel se usa la dirección de la rama, que
 * Vercel define en el servidor; nunca la cabecera Host, que podría falsearse
 * para robar el enlace.
 */
function urlBase() {
  const rama = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (process.env.VERCEL_ENV === "preview" && rama) return `https://${rama}`;
  return URL_SITIO;
}

const MINUTOS_VALIDEZ = 30;
const MINUTOS_ENTRE_ENVIOS = 2;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();

  // Por seguridad, respondemos "ok" siempre, exista o no el email
  // (así nadie puede usar este endpoint para adivinar qué emails están registrados)
  if (!email || email.length > 200) return NextResponse.json({ ok: true });

  // Captcha y límite por IP antes de consultar la base de datos.
  const ip = await ipCliente();
  if (
    !dentroDelLimite(`recuperar:${ip}`, 5, 15 * 60) ||
    !(await verificarTurnstile(String(body?.turnstile ?? ""), ip))
  ) {
    return NextResponse.json({ ok: true });
  }

  const usuario = await prisma.usuario.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
  });
  if (!usuario) return NextResponse.json({ ok: true });

  // Evita que se pueda bombardear el buzón: un envío cada 2 minutos.
  const validezMs = MINUTOS_VALIDEZ * 60 * 1000;
  if (
    usuario.resetTokenExpiry &&
    usuario.resetTokenExpiry.getTime() - validezMs >
      Date.now() - MINUTOS_ENTRE_ENVIOS * 60 * 1000
  ) {
    return NextResponse.json({ ok: true });
  }

  // El email lleva el token; en la base de datos solo se guarda su hash.
  const token = randomBytes(32).toString("hex");

  await prisma.usuario.update({
    where: { id: usuario.id },
    data: {
      resetToken: sha256(token),
      resetTokenExpiry: new Date(Date.now() + validezMs),
    },
  });

  const resetUrl = `${urlBase()}/reset-password/${token}`;

  await resend.emails.send({
    from: "EpicTecno <noreply@epictecno.com>",
    to: usuario.email,
    subject: "Restablece tu contraseña",
    html: `
      <p>Hola ${usuario.nombre},</p>
      <p>Recibimos una solicitud para restablecer tu contraseña. Este link expira en ${MINUTOS_VALIDEZ} minutos y solo se puede usar una vez:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Si no fuiste tú, ignora este email.</p>
    `,
  });

  return NextResponse.json({ ok: true });
}
