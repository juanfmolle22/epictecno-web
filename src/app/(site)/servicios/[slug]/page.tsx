import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Cierre } from "@/components/Cierre";
import { Esquema } from "@/components/Esquema";
import { JsonLd } from "@/components/JsonLd";
import { PreguntasFrecuentes } from "@/components/PreguntasFrecuentes";
import { Revelar } from "@/components/Revelar";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import { TitularAnimado } from "@/components/TitularAnimado";
import { PAGINAS_SERVICIO, paginaServicio } from "@/content/paginas-servicio";
import { URL_SITIO, wa } from "@/content/site";
import { getProyectos } from "@/lib/proyectos";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return PAGINAS_SERVICIO.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pagina = paginaServicio((await params).slug);
  if (!pagina) return {};
  return {
    title: pagina.tituloSeo,
    description: pagina.descripcionSeo,
    alternates: { canonical: `/servicios/${pagina.slug}` },
    openGraph: {
      title: `${pagina.h1} | Epictecno`,
      description: pagina.descripcionSeo,
      url: `/servicios/${pagina.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Epictecno, desarrollo web a medida" }],
    },
  };
}

export default async function PaginaServicioPage({ params }: Props) {
  const pagina = paginaServicio((await params).slug);
  if (!pagina) notFound();

  const url = `${URL_SITIO}/servicios/${pagina.slug}`;
  const todos = await getProyectos();
  const relacionados = todos
    .filter((p) =>
      pagina.tecnologiaProyectos
        ? p.tecnologias.some((t) => pagina.tecnologiaProyectos!.includes(t))
        : p.categoria === pagina.servicio,
    )
    .sort((a, b) => Number(!!b.imagenUrl) - Number(!!a.imagenUrl) || Number(b.destacado) - Number(a.destacado))
    .slice(0, 3);
  const otras = PAGINAS_SERVICIO.filter((p) => p.slug !== pagina.slug);

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${url}#pagina`,
              url,
              name: pagina.tituloSeo,
              description: pagina.descripcionSeo,
              isPartOf: { "@id": `${URL_SITIO}/#web` },
              about: { "@id": `${url}#servicio` },
              breadcrumb: { "@id": `${url}#migas` },
              inLanguage: "es",
            },
            {
              "@type": "Service",
              "@id": `${url}#servicio`,
              name: pagina.nombre,
              serviceType: pagina.nombre,
              description: pagina.entradilla,
              url,
              provider: { "@id": `${URL_SITIO}/#organizacion` },
              areaServed: ["España", "Europa", "América"],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `Qué incluye: ${pagina.nombre}`,
                itemListElement: pagina.incluye.map((i) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: i },
                })),
              },
            },
            {
              "@type": "BreadcrumbList",
              "@id": `${url}#migas`,
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: URL_SITIO },
                { "@type": "ListItem", position: 2, name: "Servicios", item: `${URL_SITIO}/servicios` },
                { "@type": "ListItem", position: 3, name: pagina.nombre, item: url },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: pagina.preguntas.map((p) => ({
                "@type": "Question",
                name: p.pregunta,
                acceptedAnswer: { "@type": "Answer", text: p.respuesta },
              })),
            },
          ],
        }}
      />

      <section className="contenedor pb-12 pt-10 md:pb-16 md:pt-14">
        <nav aria-label="Migas de pan" className="text-sm text-tinta-suave">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-tinta hover:underline">Inicio</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/servicios" className="hover:text-tinta hover:underline">Servicios</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-medium text-tinta">{pagina.nombre}</li>
          </ol>
        </nav>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            <TitularAnimado texto={pagina.h1} className="titular max-w-4xl text-[clamp(2.3rem,4.4vw,3.9rem)]!" />
            <p className="mt-6 max-w-2xl text-xl text-tinta-suave">{pagina.entradilla}</p>
            <div className="mt-8 flex flex-wrap gap-3" data-ubicacion={`servicio-${pagina.slug}`}>
              <a
                href={wa(pagina.mensaje)}
                target="_blank"
                rel="noopener noreferrer"
                className="boton bg-cobalto text-white hover:bg-cobalto-oscuro"
              >
                Pedir presupuesto
              </a>
              <Link href="/contacto" className="boton border border-tinta/25 hover:bg-white">
                Escribir por el formulario
              </Link>
            </div>
          </div>
          <Esquema tipo={pagina.servicio} className="hidden lg:block" />
        </div>
      </section>

      <section className="border-y border-tinta bg-white">
        <div className="contenedor py-16 md:py-20">
          <h2 className="subtitular max-w-3xl">Cuándo te conviene</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {pagina.cuando.map((c, i) => (
              <li key={c.titulo}>
                <Revelar retraso={i * 0.06}>
                  <h3 className="text-2xl font-semibold">{c.titulo}</h3>
                  <p className="mt-3 text-tinta-suave">{c.texto}</p>
                </Revelar>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="contenedor grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="subtitular">Qué incluye</h2>
          <ul className="mt-8 space-y-3.5">
            {pagina.incluye.map((item) => (
              <li key={item} className="flex gap-3 text-lg leading-snug">
                <Check className="mt-0.5 size-6 shrink-0 text-cobalto" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <h3 className="mt-12 text-2xl font-semibold">Tecnologías</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {pagina.tecnologias.map((t) => (
              <li key={t} className="rounded-full bg-white px-3.5 py-1.5 font-medium ring-1 ring-bruma">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="subtitular">Cómo trabajamos</h2>
          <ol className="mt-8 space-y-6">
            {pagina.pasos.map((p, i) => (
              <li key={p.titulo} className="grid grid-cols-[3rem_1fr] gap-4">
                <span className="grid size-12 place-items-center rounded-full bg-tinta font-display text-lg font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{p.titulo}</h3>
                  <p className="mt-1.5 text-tinta-suave">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {relacionados.length > 0 && (
        <section className="contenedor border-t border-tinta py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="subtitular max-w-2xl">Proyectos relacionados</h2>
            <Link href="/portfolio" className="font-semibold text-cobalto hover:underline">
              Ver todo el portafolio
            </Link>
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relacionados.map((p, i) => (
              <li key={p.slug} className={i === 2 ? "sm:max-lg:col-span-2" : undefined}>
                <TarjetaProyecto proyecto={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="contenedor border-t border-tinta py-16 md:py-20">
        <h2 className="subtitular mb-8">Preguntas frecuentes</h2>
        <PreguntasFrecuentes preguntas={pagina.preguntas} />
      </section>

      <section className="contenedor pb-16">
        <h2 className="text-2xl font-semibold">Otros servicios</h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {otras.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/servicios/${o.slug}`}
                className="inline-flex min-h-11 items-center rounded-full border border-tinta/20 bg-white px-4 py-2 font-medium hover:border-tinta"
              >
                {o.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Cierre titulo="Cuéntanos tu proyecto y te enviamos una propuesta cerrada." mensaje={pagina.mensaje} />
    </>
  );
}
