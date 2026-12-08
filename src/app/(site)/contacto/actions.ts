"use server";

import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { PROCESO, SERVICIOS } from "@/content/site";
import { correoContactoCliente, correoContactoEquipo } from "@/lib/correo";
import { MENSAJES_ANTISPAM, revisarFormulario } from "@/lib/antispam";

export type EstadoContacto = {
  estado: "inicial" | "enviado" | "error";
  mensaje?: string;
  errores?: Partial<Record<"nombre" | "email" | "mensaje" | "privacidad", string>>;
  valores?: { nombre: string; email: string; tipo: string; mensaje: string };
};

export async function enviarMensaje(
  _prev: EstadoContacto,
  formData: FormData,
): Promise<EstadoContacto> {
  const valores = {
    nombre: String(formData.get("nombre") ?? "").trim().slice(0, 120),
    email: String(formData.get("email") ?? "").trim().slice(0, 200),
    tipo: String(formData.get("tipo") ?? "").trim(),
    mensaje: String(formData.get("mensaje") ?? "").trim().slice(0, 5000),
  };

  const errores: EstadoContacto["errores"] = {};
  if (valores.nombre.length < 2) errores.nombre = "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email))
    errores.email = "Escribe un email válido, por ejemplo nombre@empresa.com.";
  if (valores.mensaje.length < 10)
    errores.mensaje = "Cuéntanos un poco más sobre el proyecto (mínimo 10 caracteres).";
  if (formData.get("privacidad") !== "si")
    errores.privacidad = "Para responderte necesitamos que aceptes la política de privacidad.";
  if (Object.keys(errores).length > 0) {
    return { estado: "error", errores, valores };
  }

  // Campo trampa, tiempo mínimo, límite por IP y Turnstile.
  const antispam = await revisarFormulario(formData, "contacto");
  if (antispam === "bot") return { estado: "enviado" };
  if (antispam !== "ok") {
    return { estado: "error", mensaje: MENSAJES_ANTISPAM[antispam], valores };
  }

  const servicio = SERVICIOS.find((s) => s.id === valores.tipo);
  const etiqueta = servicio?.titulo ?? (valores.tipo === "otro" ? "Otro servicio o personalizado" : "");
  const texto = etiqueta ? `[${etiqueta}] ${valores.mensaje}` : valores.mensaje;

  try {
    await prisma.mensaje.create({
      data: { nombre: valores.nombre, email: valores.email, mensaje: texto },
    });
  } catch (e) {
    console.error("No se pudo guardar el mensaje de contacto", e);
    return {
      estado: "error",
      mensaje:
        "No hemos podido guardar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.",
      valores,
    };
  }

  // Correos: aviso al equipo y confirmación al cliente. Si fallan, el mensaje
  // ya está guardado en el panel.
  const { RESEND_API_KEY, CONTACT_EMAIL } = process.env;
  if (RESEND_API_KEY) {
    const resend = new Resend(RESEND_API_KEY);
    const datos = { nombre: valores.nombre, email: valores.email, servicio: etiqueta, mensaje: valores.mensaje };
    const equipo = correoContactoEquipo(datos);
    const cliente = correoContactoCliente(datos, PROCESO);
    const envios = [
      CONTACT_EMAIL &&
        resend.emails.send({
          from: "Web de Epictecno <noreply@epictecno.com>",
          to: CONTACT_EMAIL,
          replyTo: valores.email,
          subject: equipo.asunto,
          html: equipo.html,
          text: equipo.texto,
        }),
      resend.emails.send({
        from: "Epictecno <noreply@epictecno.com>",
        to: valores.email,
        ...(CONTACT_EMAIL ? { replyTo: CONTACT_EMAIL } : {}),
        subject: cliente.asunto,
        html: cliente.html,
        text: cliente.texto,
      }),
    ].filter(Boolean);
    const resultados = await Promise.allSettled(envios);
    for (const r of resultados) {
      if (r.status === "rejected") console.error("No se pudo enviar un correo de contacto", r.reason);
      else if (r.value && "error" in r.value && r.value.error) console.error("Resend rechazó un correo de contacto", r.value.error);
    }
  }

  return { estado: "enviado" };
}
