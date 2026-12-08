import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Movimiento } from "@/components/Movimiento";
import { Neandertal404 } from "@/components/Neandertal404";
import { getAjustes } from "@/lib/ajustes";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

const ATAJOS = [
  { href: "/servicios", texto: "Servicios", detalle: "Webs, tiendas, sistemas e integraciones" },
  { href: "/portfolio", texto: "Proyectos", detalle: "Trabajos para clientes de América y Europa" },
  { href: "/contacto", texto: "Contacto", detalle: "Cuéntanos qué necesitas" },
];

export default async function NoEncontrada() {
  const ajustes = await getAjustes();
  return (
    <Movimiento>
      <Suspense>
        <Navbar />
      </Suspense>
      <main id="contenido">
        <section className="contenedor pb-16 pt-10 md:pb-24 md:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
            <div className="order-2 lg:order-1">
              <p className="font-display text-7xl font-bold leading-none text-cobalto md:text-8xl">404</p>
              <h1 className="titular mt-4 max-w-xl">Alguien ha desenchufado esta página.</h1>
              <p className="mt-6 max-w-lg text-lg text-tinta-suave">
                La dirección que buscas no existe o ha cambiado de sitio. Mientras
                volvemos a enchufarla, puedes seguir por aquí.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/" className="boton bg-cobalto text-white hover:bg-cobalto-oscuro">
                  Volver al inicio
                </Link>
                <Link href="/contacto" className="boton border border-tinta/25 hover:bg-white">
                  Escribirnos
                </Link>
              </div>
            </div>
            <div className="order-1 rounded-[2rem] border border-bruma bg-white p-4 md:p-8 lg:order-2">
              <Neandertal404 className="h-auto w-full" />
            </div>
          </div>
        </section>

        <section className="border-t border-bruma bg-white">
          <ul className="contenedor grid gap-x-14 gap-y-8 py-14 md:grid-cols-3 md:py-20">
            {ATAJOS.map((a) => (
              <li key={a.href} className="border-t border-tinta pt-5">
                <Link href={a.href} className="group block">
                  <span className="text-2xl font-semibold group-hover:text-cobalto">{a.texto}</span>
                  <span className="mt-2 block text-tinta-suave">{a.detalle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer ajustes={ajustes} />
    </Movimiento>
  );
}
