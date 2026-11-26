import type { Metadata } from "next";
import Link from "next/link";
import { Cierre } from "@/components/Cierre";
import { Cinta } from "@/components/Cinta";
import { JsonLd } from "@/components/JsonLd";
import { Lanzador } from "@/components/Lanzador";
import { Revelar } from "@/components/Revelar";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import { TitularAnimado } from "@/components/TitularAnimado";
import {
  INSTAGRAM,
  PROCESO,
  SERVICIOS,
  TECNOLOGIAS,
  URL_SITIO,
  WHATSAPP_VISIBLE,
} from "@/content/site";
import { getProyectos } from "@/lib/proyectos";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const proyectos = await getProyectos();
  const marcados = proyectos.filter((p) => p.destacado);
  const destacados = (marcados.length >= 3 ? marcados : proyectos).slice(0, 3);

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "Epictecno",
          url: URL_SITIO,
          logo: `${URL_SITIO}/epictecno-logo.png`,
          image: `${URL_SITIO}/epictecno-logo.png`,
          description:
            "Desarrollo web y programación a medida: tiendas online, webs corporativas, sistemas e integraciones.",
          telephone: WHATSAPP_VISIBLE,
          areaServed: ["España", "Europa", "América"],
          sameAs: [INSTAGRAM],
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Servicios de desarrollo web",
            itemListElement: SERVICIOS.map((s) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: s.titulo,
                description: s.resumen,
                url: `${URL_SITIO}/servicios#${s.id}`,
              },
            })),
          },
        }}
      />

      <section className="contenedor pb-20 pt-12 md:pb-28 md:pt-20">
        <TitularAnimado
          texto="Desarrollo web y programación a medida."
          className="titular max-w-5xl"
        />
        <p className="mt-6 max-w-2xl text-xl text-tinta-suave">
          Tiendas online, webs y sistemas hechos por un equipo que te responde
          directamente, en América y Europa. Elige qué necesitas y mira cómo lo
          planteamos.
        </p>
        <div className="mt-10">
          <Lanzador />
        </div>
      </section>

      <section className="border-y border-bruma bg-white">
        <div className="contenedor py-20 md:py-28">
          <Revelar className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="subtitular max-w-2xl">
              Servicios de desarrollo web, de la primera página al último pedido.
            </h2>
            <Link href="/servicios" className="boton border border-tinta/25 hover:bg-papel">
              Ver todos los servicios
            </Link>
          </Revelar>
          <ul className="mt-12 border-t border-tinta">
            {SERVICIOS.map((s, i) => (
              <li key={s.id} className="border-b border-bruma">
                <Revelar retraso={i * 0.05}>
                  <Link
                    href={`/servicios#${s.id}`}
                    className="group grid gap-2 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_15rem] md:items-baseline md:gap-8 md:py-7"
                  >
                    <h3 className="text-2xl font-semibold transition-colors group-hover:text-cobalto md:text-[1.75rem]">
                      {s.titulo}
                    </h3>
                    <p className="text-tinta-suave">{s.resumen}</p>
                    <p className="text-sm font-medium md:text-right">
                      {s.tecnologias.slice(0, 3).join(", ")}
                    </p>
                  </Link>
                </Revelar>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {destacados.length > 0 && (
        <section className="contenedor py-20 md:py-28">
          <Revelar className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="subtitular max-w-2xl">Proyectos web que hemos desarrollado.</h2>
            <Link href="/portfolio" className="boton border border-tinta/25 hover:bg-white">
              Ver los {proyectos.length} proyectos
            </Link>
          </Revelar>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {destacados.map((p, i) => (
              <li key={p.slug} className={i === 2 ? "md:max-lg:col-span-2" : undefined}>
                <Revelar retraso={i * 0.08} className="h-full">
                  <TarjetaProyecto proyecto={p} recorrido />
                </Revelar>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-tinta text-white">
        <div className="contenedor py-20 md:py-28">
          <Revelar>
            <h2 className="subtitular max-w-3xl">
              Cómo trabajamos: cuatro pasos y siempre sabes en cuál estás.
            </h2>
          </Revelar>
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {PROCESO.map((paso, i) => (
              <li key={paso.titulo}>
                <Revelar retraso={i * 0.1} className="border-t border-white/25 pt-5">
                  <span aria-hidden className="font-display text-5xl font-bold text-llama">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold">{paso.titulo}</h3>
                  <p className="mt-3 text-white/75">{paso.texto}</p>
                </Revelar>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="contenedor">
          <Revelar>
            <h2 className="subtitular max-w-3xl">
              Las plataformas y lenguajes con los que trabajamos a diario.
            </h2>
          </Revelar>
        </div>
        <div className="mt-10">
          <Cinta elementos={TECNOLOGIAS} />
        </div>
      </section>

      <Cierre />
    </>
  );
}
