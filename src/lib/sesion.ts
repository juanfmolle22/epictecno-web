import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Para páginas y acciones del panel: sin sesión válida, vuelve al login. */
export async function exigirAdmin() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  return sesion.user;
}
