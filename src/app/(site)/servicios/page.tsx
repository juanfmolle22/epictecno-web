import type { Metadata } from "next";
import { TitularAnimado } from "@/components/TitularAnimado";
import { Check } from "lucide-react";
import { Cierre } from "@/components/Cierre";
import { Esquema } from "@/components/Esquema";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";
import { SERVICIOS, URL_SITIO, rutaServicio, wa } from "@/content/site";
import { PAGINAS_SERVICIO } from "@/content/paginas-servicio";

export const metadata: Metadata = {
  alternates: { canonical: "/servicios" },
  title: "Servicios de desarrollo web a medida, software e integraciones",
  description:
    "Desarrollo web a medida para empresas: tiendas online, webs corporativas, software a medida, integraciones con APIs, WordPress y mantenimiento. Qué incluye cada servicio.",
};

export default function ServiciosPage() {
  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": SERVICIOS.map((s) => ({
            "@type": "Service",
            "@id": `${URL_SITIO}${rutaServicio(s)}#servicio`,
            url: `${URL_SITIO}${rutaServicio(s)}`,
            name: s.titulo,
            description: s.detalle,
            serviceType: s.titulo,
            provider: { "@id": `${URL_SITIO}/#organizacion` },
            areaServed: ["España", "Europa", "América"],
          })),
        }}
      />
      <section className="contenedor pb-10 pt-12 md:pt-20">
        <TitularAnimado texto="Servicios de desarrollo web a medida." className="titular max-w-4xl" />
        <p className="mt-6 max-w-2xl text-xl text-tinta-suave">
          Webs, tiendas, software e integraciones para empresas. Si tu proyecto
          mezcla varias cosas, lo tratamos como uno solo, con un único
          interlocutor.
        </p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {PAGINAS_SERVICIO.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/servicios/${p.slug}`}
                className="inline-flex min-h-11 items-center rounded-full border border-tinta/20 bg-white px-4 py-2 font-medium hover:border-tinta"
              >
                {p.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="contenedor pb-20 md:pb-28">
        {SERVICIOS.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            className="grid scroll-mt-28 gap-8 border-t border-tinta py-14 md:py-20 lg:grid-cols-2 lg:gap-16"
          >
            <div className={i % 2 === 1 ? "lg:order-2" : undefined}>
              <h2 className="subtitular">
                <Link href={rutaServicio(s)} className="hover:text-cobalto">{s.titulo}</Link>
              </h2>
              <p className="mt-5 text-lg">{s.detalle}</p>
              <h3 className="mt-8 font-body text-base font-semibold tracking-normal text-tinta-suave">
                Qué incluye
              </h3>
              <ul className="mt-3 space-y-2.5">
                {s.incluye.map((item) => (
                  <li key={item} className="flex gap-2.5 leading-snug">
                    <Check className="mt-0.5 size-5 shrink-0 text-cobalto" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <h3 className="mt-8 font-body text-base font-semibold tracking-normal text-tinta-suave">
                Tecnologías
              </h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {s.tecnologias.map((t) => (
                  <li key={t} className="rounded-full bg-white px-3 py-1 text-sm font-medium ring-1 ring-bruma">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={rutaServicio(s)} className="boton bg-tinta text-white hover:bg-cobalto">
                  Ver el servicio completo
                </Link>
                <a
                  href={wa(s.mensaje)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="boton border border-tinta/25 hover:bg-white"
                >
                  Pedir presupuesto
                </a>
              </div>
            </div>
            <Esquema tipo={s.id} className="self-start lg:sticky lg:top-28" />
          </section>
        ))}
      </div>

      <Cierre titulo="¿No sabes en cuál encaja tu proyecto? Lo vemos juntos." />
    </>
  );
}
