import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { CarruselProyectos } from "@/components/CarruselProyectos";
import { Cierre } from "@/components/Cierre";
import { Cifras } from "@/components/Cifras";
import { Cinta } from "@/components/Cinta";
import { HeroInicio } from "@/components/HeroInicio";
import { JsonLd } from "@/components/JsonLd";
import { Lanzador } from "@/components/Lanzador";
import { PreguntasFrecuentes } from "@/components/PreguntasFrecuentes";
import { Revelar } from "@/components/Revelar";
import { TarjetasServicios } from "@/components/TarjetasServicios";
import {
  COMPROMISOS,
  INSTAGRAM,
  PAISES,
  PREGUNTAS,
  PROCESO,
  SERVICIOS,
  TECNOLOGIAS,
  URL_SITIO,
  WHATSAPP_VISIBLE,
  wa,
} from "@/content/site";
import { getProyectos } from "@/lib/proyectos";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Sube public/epictecno-equipo.webp y el hero mostrará la foto. */
const FOTO_EQUIPO = "epictecno-equipo.webp";

export default async function Home() {
  const proyectos = await getProyectos();
  const conImagen = proyectos.filter((p) => p.imagenUrl);
  const marcados = conImagen.filter((p) => p.destacado);
  const carrusel = [...marcados, ...conImagen.filter((p) => !p.destacado)].slice(0, 9);
  const foto = existsSync(path.join(process.cwd(), "public", FOTO_EQUIPO))
    ? `/${FOTO_EQUIPO}`
    : null;

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": [
            {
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
            },
            {
              "@type": "FAQPage",
              mainEntity: PREGUNTAS.map((p) => ({
                "@type": "Question",
                name: p.pregunta,
                acceptedAnswer: { "@type": "Answer", text: p.respuesta },
              })),
            },
          ],
        }}
      />

      <HeroInicio proyectos={carrusel.slice(0, 3)} total={proyectos.length} foto={foto} />

      <section aria-labelledby="titulo-cifras" className="contenedor relative z-10 -mt-10 md:-mt-14">
        <h2 id="titulo-cifras" className="sr-only">Epictecno en cifras</h2>
        <Revelar>
          <Cifras
            cifras={[
              { valor: proyectos.length, texto: "proyectos publicados en el portafolio" },
              { valor: PAISES.length, texto: `países con clientes: ${PAISES.join(", ")}` },
              { valor: SERVICIOS.length, texto: "servicios, de la landing al sistema a medida" },
              { valor: TECNOLOGIAS.length, sufijo: "+", texto: "plataformas y lenguajes que dominamos" },
            ]}
          />
        </Revelar>
      </section>

      <section className="contenedor py-20 md:py-28">
        <Revelar className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="subtitular max-w-2xl">
            Servicios de desarrollo web, de la primera página al último pedido.
          </h2>
          <Link href="/servicios" className="boton border border-tinta/25 hover:bg-white">
            Ver todos los servicios
          </Link>
        </Revelar>
        <div className="mt-12">
          <TarjetasServicios />
        </div>
      </section>

      <section className="border-y border-bruma bg-white">
        <div className="contenedor py-20 md:py-28">
          <Revelar>
            <h2 className="subtitular max-w-3xl">
              Elige qué necesitas y mira cómo lo planteamos.
            </h2>
          </Revelar>
          <div className="mt-10">
            <Lanzador />
          </div>
        </div>
      </section>

      {carrusel.length > 0 && (
        <section className="contenedor py-20 md:py-28">
          <Revelar className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="subtitular max-w-2xl">Proyectos web que hemos desarrollado.</h2>
            <Link href="/portfolio" className="boton border border-tinta/25 hover:bg-white">
              Ver los {proyectos.length} proyectos
            </Link>
          </Revelar>
          <div className="mt-12">
            <CarruselProyectos proyectos={carrusel} />
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-tinta text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 top-0 size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(43,75,255,0.35),transparent_65%)]"
        />
        <div className="contenedor relative py-20 md:py-28">
          <Revelar>
            <h2 className="subtitular max-w-3xl">
              Cómo trabajamos: cuatro pasos y siempre sabes en cuál estás.
            </h2>
          </Revelar>
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {PROCESO.map((paso, i) => (
              <li key={paso.titulo}>
                <Revelar retraso={i * 0.1} className="border-t border-white/25 pt-5">
                  <span aria-hidden className="font-display text-5xl font-bold text-[#8fa2ff]">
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

      <section className="contenedor py-20 md:py-28">
        <Revelar>
          <h2 className="subtitular max-w-3xl">Por qué trabajar con Epictecno.</h2>
        </Revelar>
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {COMPROMISOS.map((c, i) => (
            <li key={c.titulo}>
              <Revelar retraso={i * 0.08} className="h-full rounded-3xl bg-white p-7 ring-1 ring-bruma md:p-9">
                <h3 className="text-2xl font-semibold">{c.titulo}</h3>
                <p className="mt-3 text-tinta-suave">{c.texto}</p>
              </Revelar>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-bruma bg-white py-20 md:py-28">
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

      <section className="contenedor grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
        <Revelar>
          <h2 className="subtitular">Preguntas frecuentes.</h2>
          <p className="mt-5 text-lg text-tinta-suave">
            ¿Tienes otra duda? Pregúntanos por WhatsApp y te respondemos.
          </p>
          <a
            href={wa("Hola Epictecno, tengo una duda sobre mi web:")}
            target="_blank"
            rel="noopener noreferrer"
            className="boton mt-6 bg-tinta text-white hover:bg-cobalto"
          >
            Preguntar por WhatsApp
          </a>
        </Revelar>
        <PreguntasFrecuentes />
      </section>

      <Cierre />
    </>
  );
}
