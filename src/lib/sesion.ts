import { notFound } from "next/navigation";
import { auth } from "@/auth";

/**
 * Para páginas y acciones del panel: sin sesión válida responde como si el
 * panel no existiera (404). No redirige al login para no revelar su ruta.
 */
export async function exigirAdmin() {
  const sesion = await auth();
  if (!sesion?.user) notFound();
  return sesion.user;
}
