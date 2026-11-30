import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CapturaProyecto } from "@/components/CapturaProyecto";
import { dimensionesWebp } from "@/lib/dimensiones";
import { Cierre } from "@/components/Cierre";
import { Esquema } from "@/components/Esquema";
import { JsonLd } from "@/components/JsonLd";
import { Revelar } from "@/components/Revelar";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import { TitularAnimado } from "@/components/TitularAnimado";
import { SERVICIOS, URL_SITIO, rutaServicio } from "@/content/site";
import { altProyecto, getProyecto, getProyectos } from "@/lib/proyectos";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProyectos()).map((p) => ({ slug: p.slug }));
}

const absoluta = (ruta: string) =>
  ruta.startsWith("http") ? ruta : `${URL_SITIO}${ruta}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = await getProyecto(slug);
  if (!proyecto) return {};
  const servicio = SERVICIOS.find((s) => s.id === proyecto.categoria)!;
  const descripcion = descripcionProyecto(proyecto, servicio.singular);
  return {
    title: proyecto.seoTitulo || tituloProyecto(proyecto, servicio.singular),
    description: descripcion,
    alternates: { canonical: `/proyectos/${proyecto.slug}` },
    openGraph: {
      type: "article",
      title: `${proyecto.titulo} | Proyecto de Epictecno`,
      description: descripcion,
      ...(proyecto.imagenUrl
        ? { images: [{ url: absoluta(proyecto.imagenUrl), width: 1200, height: 900, alt: altProyecto(proyecto) }] }
        : { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Epictecno, desarrollo web a medida" }] }),
    },
  };
}

/** Título para Google: el más completo que quepa en ~60 caracteres con " | Epictecno". */
function tituloProyecto(p: { titulo: string; sector: string }, tipo: string) {
  const opciones = [
    p.sector ? `${p.titulo}: ${tipo} de ${p.sector.toLowerCase()}` : "",
    `${p.titulo}: ${tipo}`,
    `Proyecto ${p.titulo}`,
  ].filter(Boolean);
  return opciones.find((t) => t.length <= 48) ?? p.titulo.slice(0, 48);
}

/** Descripción entre 110 y 160 caracteres: completa los resúmenes cortos. */
function descripcionProyecto(p: { seoDescripcion: string | null; resumen: string }, tipo: string) {
  let d = (p.seoDescripcion || p.resumen).trim();
  if (d.length < 110) d = `${d.replace(/\.?$/, ".")} Proyecto de ${tipo} desarrollado por Epictecno.`;
  return d.length > 160 ? `${d.slice(0, 157).replace(/\s+\S*$/, "")}...` : d;
}

export default async function ProyectoPage({ params }: Props) {
  const { slug } = await params;
  const proyecto = await getProyecto(slug);
  if (!proyecto) notFound();

  const todos = await getProyectos();
  const servicio = SERVICIOS.find((s) => s.id === proyecto.categoria)!;
  const mismos = todos.filter(
    (p) => p.slug !== proyecto.slug && p.categoria === proyecto.categoria,
  );
  const otros = [...mismos, ...todos.filter((p) => p.slug !== proyecto.slug && !mismos.includes(p))].slice(0, 3);
  const parrafos = proyecto.descripcion.split(/\n\s*\n/).filter(Boolean);
  const captura = proyecto.imagenCompletaUrl ?? proyecto.imagenUrl;

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CreativeWork",
              name: proyecto.titulo,
              description: descripcionProyecto(proyecto, servicio.singular),
              url: `${URL_SITIO}/proyectos/${proyecto.slug}`,
              genre: servicio.titulo,
              ...(proyecto.imagenUrl ? { image: absoluta(proyecto.imagenUrl) } : {}),
              ...(proyecto.tecnologias.length ? { keywords: proyecto.tecnologias.join(", ") } : {}),
              creator: { "@id": `${URL_SITIO}/#organizacion` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: URL_SITIO },
                { "@type": "ListItem", position: 2, name: "Portafolio", item: `${URL_SITIO}/portfolio` },
                { "@type": "ListItem", position: 3, name: proyecto.titulo },
              ],
            },
          ],
        }}
      />

      <article className="contenedor pb-20 pt-10 md:pb-28 md:pt-14">
        <Link
          href="/portfolio"
          className="inline-flex min-h-11 items-center gap-2 font-medium text-tinta-suave hover:text-tinta"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver al portafolio
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href={rutaServicio(servicio)}
            className="rounded-full bg-tinta px-3 py-1 text-sm font-semibold text-white"
          >
            {servicio.titulo}
          </Link>
          {proyecto.sector && (
            <span className="rounded-full bg-white px-3 py-1 text-sm font-medium ring-1 ring-bruma">
              {proyecto.sector}
            </span>
          )}
        </div>

        <TitularAnimado texto={proyecto.titulo} className="titular mt-5 max-w-5xl" />
        <p className="mt-6 max-w-3xl text-xl text-tinta-suave">{proyecto.resumen}</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          {captura ? (
            <figure>
              <div className="overflow-hidden rounded-2xl border border-tinta/15 bg-white shadow-[0_30px_60px_-30px_rgba(16,22,47,0.45)]">
                <div className="flex items-center gap-1.5 border-b border-tinta/10 px-3.5 py-2.5">
                  <span className="size-2.5 rounded-full bg-bruma" />
                  <span className="size-2.5 rounded-full bg-bruma" />
                  <span className="size-2.5 rounded-full bg-bruma" />
                  <span className="ml-2 h-4 flex-1 rounded-full bg-papel" />
                </div>
                <CapturaProyecto
                  portada={(proyecto.imagenUrl ?? captura)!}
                  completa={proyecto.imagenCompletaUrl}
                  alt={altProyecto(proyecto)}
                  titulo={proyecto.titulo}
                  altoCompleta={dimensionesWebp(proyecto.imagenCompletaUrl)?.alto}
                />
              </div>
              {proyecto.imagenCompletaUrl && (
                <figcaption className="mt-3 text-sm text-tinta-suave">
                  Desplázate dentro del marco para recorrer la página completa.
                </figcaption>
              )}
            </figure>
          ) : (
            <Esquema tipo={proyecto.categoria} className="self-start" />
          )}

          <div className="space-y-10">
            <section>
              <h2 className="text-2xl font-semibold">Sobre el proyecto</h2>
              {parrafos.map((p, i) => (
                <p key={i} className="mt-4">{p}</p>
              ))}
            </section>

            {(proyecto.reto || proyecto.solucion || proyecto.resultado) && (
              <section>
                <h2 className="text-2xl font-semibold">El caso</h2>
                <dl className="mt-4 space-y-5">
                  {(
                    [
                      ["Punto de partida", proyecto.reto],
                      ["Qué hicimos", proyecto.solucion],
                      ["Resultado", proyecto.resultado],
                    ] as const
                  )
                    .filter(([, v]) => v)
                    .map(([t, v]) => (
                      <div key={t} className="border-l-4 border-cobalto pl-4">
                        <dt className="font-semibold">{t}</dt>
                        <dd className="mt-1 whitespace-pre-line text-tinta-suave">{v}</dd>
                      </div>
                    ))}
                </dl>
              </section>
            )}

            <section>
              <h2 className="text-2xl font-semibold">Ficha</h2>
              <dl className="mt-4 divide-y divide-bruma border-y border-bruma">
                <div className="flex justify-between gap-6 py-3">
                  <dt className="text-tinta-suave">Tipo de proyecto</dt>
                  <dd className="text-right font-medium">{servicio.titulo}</dd>
                </div>
                {proyecto.sector && (
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-tinta-suave">Sector</dt>
                    <dd className="text-right font-medium">{proyecto.sector}</dd>
                  </div>
                )}
                {proyecto.tecnologias.length > 0 && (
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-tinta-suave">Tecnologías</dt>
                    <dd className="text-right font-medium">{proyecto.tecnologias.join(", ")}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                {proyecto.urlDemo && (
                  <a href={proyecto.urlDemo} target="_blank" rel="noopener noreferrer" className="boton bg-tinta text-white hover:bg-cobalto">
                    Visitar el sitio
                  </a>
                )}
                {proyecto.urlRepo && (
                  <a href={proyecto.urlRepo} target="_blank" rel="noopener noreferrer" className="boton border border-tinta/25 hover:bg-white">
                    Ver el código
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>

        <aside className="mt-16 flex flex-col gap-5 rounded-3xl bg-tinta p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <p className="text-white/70">Este proyecto es de nuestro servicio de</p>
            <p className="mt-1 font-display text-3xl font-semibold">{servicio.titulo}</p>
          </div>
          <Link href={rutaServicio(servicio)} className="boton shrink-0 bg-white text-tinta hover:bg-papel">
            Ver cómo trabajamos en {servicio.titulo.toLowerCase()}
          </Link>
        </aside>

        {otros.length > 0 && (
          <section className="mt-20 border-t border-tinta pt-12">
            <Revelar>
              <h2 className="subtitular">Más proyectos de desarrollo web.</h2>
            </Revelar>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otros.map((p, i) => (
                <li key={p.slug} className={i === 2 ? "sm:max-lg:col-span-2" : undefined}>
                  <TarjetaProyecto proyecto={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <Cierre
        titulo="¿Necesitas algo parecido? Lo hablamos."
        mensaje={`Hola Epictecno, he visto el proyecto "${proyecto.titulo}" y necesito algo parecido.`}
      />
    </>
  );
}
