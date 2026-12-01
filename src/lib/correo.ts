import "server-only";
import { URL_SITIO, WHATSAPP_VISIBLE, wa } from "@/content/site";

/**
 * Plantilla de los correos de la web, con los colores de epictecno.com.
 * Hecha con tablas y estilos en línea para que se vea igual en Gmail,
 * Outlook y Apple Mail. Todo el texto que llega de un formulario pasa por
 * `escapar` antes de entrar aquí.
 */

const C = {
  papel: "#eef1f6",
  tinta: "#10162f",
  suave: "#4a5273",
  cobalto: "#2b4bff",
  bruma: "#d5dcec",
  blanco: "#ffffff",
};
const FUENTE = "'Helvetica Neue', Helvetica, Arial, sans-serif";
/** Las imágenes de los correos siempre salen del dominio público, también en pruebas. */
const WEB = URL_SITIO.startsWith("http://localhost") ? "https://epictecno.com" : URL_SITIO;

export const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Texto escrito por una persona: escapado y con sus saltos de línea. */
export const parrafos = (s: string) => escapar(s.trim()).replace(/\r?\n/g, "<br>");

export const fechaCorreo = (d = new Date()) =>
  new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(d);

/** "1 de diciembre, 12:07" en hora de España. */
const fechaCorta = (d = new Date()) => {
  const z = { timeZone: "Europe/Madrid" } as const;
  const dia = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", ...z }).format(d);
  const hora = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", ...z }).format(d);
  return `${dia}, ${hora}`;
};

export type Boton = { texto: string; url: string; secundario?: boolean };

/** Fila de datos: etiqueta a la izquierda, valor (HTML ya seguro) a la derecha. */
export const tablaDatos = (filas: [string, string][]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 24px">
${filas
  .map(
    ([etiqueta, valor], i) => `<tr>
  <td style="padding:12px 0;${i ? `border-top:1px solid ${C.bruma};` : ""}width:34%;vertical-align:top;font:14px/1.5 ${FUENTE};color:${C.suave}">${escapar(etiqueta)}</td>
  <td style="padding:12px 0;${i ? `border-top:1px solid ${C.bruma};` : ""}vertical-align:top;font:600 15px/1.5 ${FUENTE};color:${C.tinta}">${valor}</td>
</tr>`,
  )
  .join("")}
</table>`;

/** Caja con un texto citado (el mensaje del cliente, una respuesta del chat...). */
export const cita = (titulo: string, html: string) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">
<tr><td style="background:${C.papel};border-left:4px solid ${C.cobalto};border-radius:12px;padding:18px 20px;box-shadow:0 10px 24px -16px rgba(16,22,47,0.35)">
  <p style="margin:0 0 8px;font:600 13px/1.4 ${FUENTE};color:${C.suave}">${escapar(titulo)}</p>
  <p style="margin:0;font:16px/1.6 ${FUENTE};color:${C.tinta}">${html}</p>
</td></tr>
</table>`;

/** Lista de pasos numerados (solo para secuencias reales, como el proceso de trabajo). */
export const pasos = (lista: { titulo: string; texto: string }[], hechos = 0) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">
${lista
  .map(
    (p, i) => `<tr>
  <td width="44" style="padding:0 0 18px;vertical-align:top">
    <div style="width:32px;height:32px;border-radius:16px;background:${i < hechos ? C.cobalto : C.tinta};color:${C.blanco};font:700 14px/32px ${FUENTE};text-align:center;box-shadow:0 6px 14px -6px ${i < hechos ? "rgba(43,75,255,0.8)" : "rgba(16,22,47,0.6)"}">${i + 1}</div>
  </td>
  <td style="padding:0 0 18px;vertical-align:top">
    <p style="margin:4px 0 2px;font:600 15px/1.4 ${FUENTE};color:${C.tinta}">${escapar(p.titulo)}${
      i < hechos
        ? ` <span style="display:inline-block;margin-left:6px;padding:3px 9px;border-radius:999px;background:#e6ebff;color:${C.cobalto};font:600 12px/1.3 ${FUENTE};vertical-align:1px">Hecho</span>`
        : ""
    }</p>
    <p style="margin:0;font:14px/1.55 ${FUENTE};color:${C.suave}">${escapar(p.texto)}</p>
  </td>
</tr>`,
  )
  .join("")}
</table>`;

/** Marca de estado arriba del título, con un punto de color (sin iconos ni emojis). */
export const estado = (texto: string) =>
  `<p style="margin:0 0 14px"><span style="display:inline-block;padding:7px 14px 7px 12px;border-radius:999px;background:#e6ebff;color:${C.cobalto};font:600 13px/1.2 ${FUENTE}"><span style="display:inline-block;width:8px;height:8px;margin-right:8px;border-radius:4px;background:${C.cobalto};vertical-align:1px"></span>${escapar(texto)}</span></p>`;

/** Firma del equipo. */
export const firma = (texto = "Hablamos pronto.") =>
  `<p style="margin:4px 0 24px;font:16px/1.6 ${FUENTE};color:${C.tinta}">${escapar(texto)}<br><span style="font-weight:600">Equipo Epictecno</span></p>`;

/** Bloque de contacto oscuro al final de los correos para clientes. */
export const contacto = () => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0">
<tr><td style="background:${C.tinta};background-image:linear-gradient(120deg,${C.tinta} 60%,#1d2f8f 100%);border-radius:16px;padding:20px 22px;box-shadow:0 16px 32px -18px rgba(16,22,47,0.7)">
  <p style="margin:0 0 4px;font:600 15px/1.4 ${FUENTE};color:${C.blanco}">¿Prefieres hablarlo directamente?</p>
  <p style="margin:0;font:14px/1.7 ${FUENTE};color:#c9d0ea"><span style="white-space:nowrap">WhatsApp <a href="${wa()}" style="color:${C.blanco};font-weight:600;text-decoration:none">${WHATSAPP_VISIBLE}</a></span>&nbsp;&nbsp; <span style="white-space:nowrap">Web <a href="${WEB}" style="color:${C.blanco};font-weight:600;text-decoration:none">epictecno.com</a></span></p>
</td></tr>
</table>`;

const boton = (b: Boton) =>
  `<a href="${escapar(b.url)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 22px;border-radius:999px;white-space:nowrap;font:600 15px/1 ${FUENTE};text-decoration:none;${
    b.secundario
      ? `background:${C.blanco};color:${C.tinta};border:1px solid ${C.bruma}`
      : `background:${C.cobalto};color:${C.blanco};border:1px solid ${C.cobalto}`
  }">${escapar(b.texto)}</a>`;

export function plantillaCorreo({
  resumen,
  titulo,
  intro,
  cuerpo = "",
  antes = "",
  botones = [],
  despues = "",
  nota,
}: {
  /** Texto que el cliente de correo muestra junto al asunto */
  resumen: string;
  /** HTML seguro sobre el título (por ejemplo, `estado(...)`) */
  antes?: string;
  titulo: string;
  /** HTML seguro */
  intro?: string;
  /** HTML seguro (tablas, citas, pasos...) */
  cuerpo?: string;
  botones?: Boton[];
  /** HTML seguro bajo los botones */
  despues?: string;
  /** Línea pequeña bajo la tarjeta: por qué recibe este correo */
  nota?: string;
}) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapar(titulo)}</title>
<style>
  @media (max-width: 480px) {
    .cabecera { padding: 22px 20px !important; }
    .tarjeta { padding: 28px 20px 20px !important; }
    .titulo { font-size: 23px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.papel}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapar(resumen)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.papel}">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
    <tr><td class="cabecera" style="background:${C.tinta};background-image:linear-gradient(120deg,${C.tinta} 55%,#1d2f8f 100%);border-radius:24px 24px 0 0;padding:26px 32px">
      <a href="${WEB}" style="text-decoration:none">
        <img src="${WEB}/correo/epictecno-logo-blanco.png" width="134" height="44" alt="Epictecno" style="display:block;border:0;font:700 22px ${FUENTE};color:${C.blanco}">
      </a>
    </td></tr>
    <tr><td class="tarjeta" style="background:${C.blanco};border-radius:0 0 24px 24px;padding:36px 32px 28px;box-shadow:0 24px 48px -24px rgba(16,22,47,0.35)">
      ${antes}
      <h1 class="titulo" style="margin:0 0 16px;font:700 26px/1.25 ${FUENTE};color:${C.tinta};letter-spacing:-0.3px">${escapar(titulo)}</h1>
      ${intro ? `<p style="margin:0 0 24px;font:16px/1.6 ${FUENTE};color:${C.suave}">${intro}</p>` : ""}
      ${cuerpo}
      ${
        botones.length
          ? `<div style="margin:8px 0 4px">${botones.map(boton).join("")}</div>`
          : ""
      }
      ${despues}
    </td></tr>
    <tr><td style="padding:24px 32px 8px;text-align:center">
      <p style="margin:0 0 6px;font:600 14px/1.5 ${FUENTE};color:${C.tinta}">Epictecno, desarrollo web a medida</p>
      <p style="margin:0 0 6px;font:13px/1.5 ${FUENTE};color:${C.suave}">
        <a href="${WEB}" style="color:${C.suave}">epictecno.com</a>
        &nbsp;&nbsp;|&nbsp;&nbsp;
        <a href="${wa()}" style="color:${C.suave}">WhatsApp</a>
      </p>
      ${nota ? `<p style="margin:12px 0 0;font:12px/1.5 ${FUENTE};color:#7a819c">${escapar(nota)}</p>` : ""}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/** Versión en texto plano: mejora la entrega y la leen los clientes sin HTML. */
export const textoPlano = (lineas: (string | false | null | undefined)[]) =>
  [...lineas.filter(Boolean), "", "Epictecno, desarrollo web a medida", WEB].join("\n");

// ---------------------------------------------------------------------------
// Correos concretos
// ---------------------------------------------------------------------------

type Correo = { asunto: string; html: string; texto: string };

/** Aviso al equipo de un formulario de contacto nuevo. */
export function correoContactoEquipo(d: {
  nombre: string;
  email: string;
  servicio: string;
  mensaje: string;
}): Correo {
  const asuntoRespuesta = encodeURIComponent("Tu proyecto con Epictecno");
  return {
    asunto: `Nuevo contacto: ${d.nombre}${d.servicio ? ` (${d.servicio})` : ""}`,
    html: plantillaCorreo({
      resumen: `${d.nombre} ha escrito desde el formulario de la web.`,
      titulo: `${d.nombre} ha escrito desde la web`,
      intro: "Ha llegado un mensaje nuevo desde el formulario de contacto. Está guardado también en el panel.",
      cuerpo:
        tablaDatos([
          ["Nombre", escapar(d.nombre)],
          ["Email", `<a href="mailto:${escapar(d.email)}" style="color:${C.cobalto};text-decoration:none">${escapar(d.email)}</a>`],
          ["Servicio", escapar(d.servicio || "Sin indicar")],
          ["Recibido", escapar(fechaCorreo())],
        ]) + cita("Mensaje", parrafos(d.mensaje)),
      botones: [
        { texto: `Responder a ${d.nombre.split(" ")[0]}`, url: `mailto:${d.email}?subject=${asuntoRespuesta}` },
        { texto: "Abrir el panel", url: `${WEB}/admin/mensajes`, secundario: true },
      ],
      nota: "Aviso automático del formulario de contacto de epictecno.com. Si respondes a este correo, la respuesta va directa al cliente.",
    }),
    texto: textoPlano([
      `${d.nombre} ha escrito desde la web.`,
      "",
      `Email: ${d.email}`,
      `Servicio: ${d.servicio || "Sin indicar"}`,
      `Recibido: ${fechaCorreo()}`,
      "",
      d.mensaje,
      "",
      `Panel: ${WEB}/admin/mensajes`,
    ]),
  };
}

/** Confirmación al cliente de que hemos recibido su mensaje. */
export function correoContactoCliente(
  d: { nombre: string; servicio: string; mensaje: string },
  proceso: { titulo: string; texto: string }[],
): Correo {
  const nombre = d.nombre.split(" ")[0];
  // Solo un extracto: así el formulario no sirve para enviar textos largos a terceros.
  const extracto = d.mensaje.length > 600 ? `${d.mensaje.slice(0, 600).trimEnd()}...` : d.mensaje;
  return {
    asunto: "Hemos recibido tu mensaje",
    html: plantillaCorreo({
      resumen: `Gracias, ${nombre}. Ya tenemos tu mensaje y te responderemos personalmente.`,
      antes: estado(`Recibido el ${fechaCorta()}`),
      titulo: `Gracias, ${nombre}. Ya tenemos tu mensaje.`,
      intro:
        "Lo lee una persona del equipo, no un sistema automático, y te responde a este mismo email. Si te corre prisa, puedes escribirnos también por WhatsApp.",
      cuerpo:
        cita(d.servicio ? `Tu consulta sobre ${d.servicio.toLowerCase()}` : "Tu consulta", parrafos(extracto)) +
        `<h2 style="margin:8px 0 18px;font:700 19px/1.3 ${FUENTE};color:${C.tinta}">Cómo seguimos a partir de aquí</h2>` +
        pasos(proceso, 1) +
        firma(),
      botones: [
        { texto: "Escribir por WhatsApp", url: wa(`Hola Epictecno, soy ${d.nombre}. Os acabo de escribir desde la web.`) },
        { texto: "Ver proyectos", url: `${WEB}/portfolio`, secundario: true },
      ],
      despues: contacto(),
      nota: "Recibes este correo porque has enviado el formulario de contacto de epictecno.com. Si no has sido tú, puedes ignorarlo.",
    }),
    texto: textoPlano([
      `Gracias, ${nombre}. Ya tenemos tu mensaje.`,
      "",
      "Lo lee una persona del equipo y te responde a este mismo email.",
      "",
      "Tu consulta:",
      extracto,
      "",
      "Cómo seguimos:",
      ...proceso.map((p, i) => `${i + 1}. ${p.titulo}: ${p.texto}`),
      "",
      `WhatsApp: ${wa()}`,
    ]),
  };
}

/** Aviso al equipo de actividad en el chat. */
export function correoChatEquipo(d: {
  id: string;
  nombre: string;
  email: string;
  texto: string;
  nueva: boolean;
}): Correo {
  const quien = d.nombre || "Un visitante";
  const url = `${WEB}/admin/chat/${d.id}`;
  return {
    asunto: d.nueva ? `Chat nuevo: ${quien}` : `Chat: ${quien} te ha escrito`,
    html: plantillaCorreo({
      resumen: `${quien} te espera en el chat de la web.`,
      titulo: d.nueva ? `${quien} ha abierto un chat` : `${quien} te ha escrito en el chat`,
      intro: "Responde desde el panel: la respuesta le aparece en la web y, si ya no está, le llega por email.",
      cuerpo:
        tablaDatos([
          ["Nombre", escapar(quien)],
          [
            "Email",
            d.email
              ? `<a href="mailto:${escapar(d.email)}" style="color:${C.cobalto};text-decoration:none">${escapar(d.email)}</a>`
              : "No lo ha dejado",
          ],
          ["Hora", escapar(fechaCorreo())],
        ]) + cita("Mensaje", parrafos(d.texto)),
      botones: [{ texto: "Responder en el panel", url }],
      nota: "Aviso automático del chat de epictecno.com. Como mucho recibirás uno cada 10 minutos por conversación.",
    }),
    texto: textoPlano([`${quien} te ha escrito en el chat:`, "", d.texto, "", `Responder: ${url}`]),
  };
}

/** Respuesta del equipo a un visitante que ya no está en la web. */
export function correoChatVisitante(d: { nombre: string; texto: string }): Correo {
  const url = `${WEB}/?chat=abrir`;
  return {
    asunto: "Te hemos respondido en el chat de Epictecno",
    html: plantillaCorreo({
      resumen: "Tienes una respuesta del equipo de Epictecno.",
      titulo: d.nombre ? `${d.nombre.split(" ")[0]}, tienes respuesta` : "Tienes respuesta",
      intro: "Te hemos contestado en el chat de nuestra web. Te lo dejamos aquí por si ya no estabas:",
      cuerpo: cita("Equipo Epictecno", parrafos(d.texto)),
      botones: [{ texto: "Seguir la conversación", url }],
      nota: "Recibes este correo porque dejaste tu email en el chat de epictecno.com. También puedes responder directamente a este correo.",
    }),
    texto: textoPlano(["Te hemos respondido en el chat de Epictecno:", "", d.texto, "", `Seguir la conversación: ${url}`]),
  };
}

/** Enlace para crear una contraseña nueva del panel. */
export function correoRestablecer(d: { nombre: string; url: string; minutos: number }): Correo {
  return {
    asunto: "Restablece tu contraseña de Epictecno",
    html: plantillaCorreo({
      resumen: `Enlace para crear una contraseña nueva. Caduca en ${d.minutos} minutos.`,
      titulo: "Restablece tu contraseña",
      intro: `Hola ${escapar(d.nombre)}: hemos recibido una solicitud para cambiar la contraseña del panel. El enlace caduca en ${d.minutos} minutos y solo se puede usar una vez.`,
      botones: [{ texto: "Crear contraseña nueva", url: d.url }],
      despues: `<p style="margin:20px 0 0;font:13px/1.5 ${FUENTE};color:${C.suave}">Si el botón no funciona, copia este enlace en el navegador:<br><a href="${escapar(d.url)}" style="color:${C.cobalto};word-break:break-all">${escapar(d.url)}</a></p>`,
      nota: "Si no has pedido este cambio, ignora este correo: tu contraseña sigue igual.",
    }),
    texto: textoPlano([
      `Hola ${d.nombre}:`,
      "",
      `Para crear una contraseña nueva abre este enlace (caduca en ${d.minutos} minutos):`,
      d.url,
      "",
      "Si no has pedido este cambio, ignora este correo.",
    ]),
  };
}
