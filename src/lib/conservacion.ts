import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Plazo de conservación (RGPD, art. 5.1.e): los mensajes del formulario y las
 * conversaciones del chat se borran cuando pasan 24 meses sin actividad.
 * Si un contacto se convierte en cliente, sus datos pasan a la relación
 * comercial y se guardan fuera de la web.
 */
export const MESES_CONSERVACION = 24;
const MARCA = "privacidad.ultima-limpieza";
const UN_DIA = 86_400_000;

/** Borra lo caducado. Se llama al entrar al panel y hace el trabajo como mucho una vez al día. */
export async function limpiarDatosCaducados() {
  try {
    const marca = await prisma.ajuste.findUnique({ where: { clave: MARCA } });
    if (marca && Date.now() - new Date(marca.valor).getTime() < UN_DIA) return;

    const limite = new Date();
    limite.setMonth(limite.getMonth() - MESES_CONSERVACION);
    const [mensajes, conversaciones] = await prisma.$transaction([
      prisma.mensaje.deleteMany({ where: { createdAt: { lt: limite } } }),
      // Los mensajes del chat se borran en cascada con su conversación.
      prisma.conversacion.deleteMany({ where: { ultimoMensaje: { lt: limite } } }),
      prisma.ajuste.upsert({
        where: { clave: MARCA },
        create: { clave: MARCA, valor: new Date().toISOString() },
        update: { valor: new Date().toISOString() },
      }),
    ]);
    if (mensajes.count || conversaciones.count) {
      console.log(`[privacidad] Borrados ${mensajes.count} mensajes y ${conversaciones.count} conversaciones caducadas.`);
    }
  } catch (e) {
    console.error("[privacidad] No se pudo limpiar los datos caducados.", e);
  }
}
