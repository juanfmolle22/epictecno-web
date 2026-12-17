import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cerrarSesion } from "./actions";
import { exigirAdmin } from "@/lib/sesion";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { limpiarDatosCaducados } from "@/lib/conservacion";
import { EnlaceChat } from "@/components/admin/EnlaceChat";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s | Panel Epictecno" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const usuario = await exigirAdmin();
  // Borra mensajes y chats caducados (plazo de conservación) sin retrasar la página.
  after(limpiarDatosCaducados);
  const sinLeer = await prisma.conversacion
    .aggregate({ _sum: { noLeidas: true } })
    .then((r) => r._sum.noLeidas ?? 0)
    .catch(() => 0);

  return (
    <>
      <header className="border-b border-bruma bg-white">
        <div className="contenedor flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
          <Link href="/admin">
            <Image
              src="/epictecno-logo.png"
              alt="Panel de Epictecno"
              width={566}
              height={186}
              className="h-10 w-auto"
            />
          </Link>
          <nav aria-label="Panel" className="flex flex-wrap items-center gap-1">
            <Link href="/admin" className="rounded-full px-4 py-2 font-medium hover:bg-papel">
              Proyectos
            </Link>
            <Link href="/admin/blog" className="rounded-full px-4 py-2 font-medium hover:bg-papel">
              Blog
            </Link>
            <EnlaceChat inicial={sinLeer} />
            <Link href="/admin/mensajes" className="rounded-full px-4 py-2 font-medium hover:bg-papel">
              Mensajes
            </Link>
            <Link href="/admin/ajustes" className="rounded-full px-4 py-2 font-medium hover:bg-papel">
              Ajustes y medición
            </Link>
            <Link href="/" className="rounded-full px-4 py-2 font-medium hover:bg-papel">
              Ver la web
            </Link>
            <form action={cerrarSesion}>
              <button type="submit" className="rounded-full border border-tinta/25 px-4 py-2 font-medium hover:bg-papel">
                Cerrar sesión
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="contenedor py-10">
        <p className="text-sm text-tinta-suave">Sesión de {usuario.name ?? usuario.email}</p>
        {children}
      </main>
    </>
  );
}
