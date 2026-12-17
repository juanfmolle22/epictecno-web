import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Cierre } from "@/components/Cierre";
import { JsonLd } from "@/components/JsonLd";
import { AUTOR, URL_SITIO } from "@/content/site";
import { fechaLarga, getArticulo, getArticulos } from "@/lib/blog";
import { Markdown, indice, textoPlano } from "@/lib/markdown";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getArticulos()).map((a) => ({ slug: a.slug }));
}

/** Descripción para Google entre 110 y 160 caracteres. */
function descripcion(a: { seoDescripcion: string | null; resumen: string; contenido: string }) {
  let d = (a.seoDescripcion || a.resumen || textoPlano(a.contenido)).trim();
  if (d.length > 160) d = `${d.slice(0, 157).replace(/\s+\S*$/, "")}...`;
  return d;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticulo(slug);
  if (!a) return {};
  return {
    title: a.seoTitulo || a.titulo,
    description: descripcion(a),
    alternates: { canonical: `/blog/${a.slug}` },
    authors: [{ name: a.autor, url: `${URL_SITIO}/nosotros` }],
    keywords: a.etiquetas,
    openGraph: {
      type: "article",
      title: a.titulo,
      description: descripcion(a),
      publishedTime: a.publicadoEn.toISOString(),
      modifiedTime: a.updatedAt.toISOString(),
      authors: [a.autor],
      tags: a.etiquetas,
      images: a.imagenUrl
        ? [{ url: a.imagenUrl }]
        : [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Blog de Epictecno" }],
    },
  };
}

export default async function ArticuloPage({ params }: Props) {
  const { slug } = await params;
  const a = await getArticulo(slug);
  if (!a) notFound();

  const todos = await getArticulos();
  const relacionados = [
    ...todos.filter((x) => x.slug !== a.slug && x.categoria === a.categoria),
    ...todos.filter((x) => x.slug !== a.slug && x.categoria !== a.categoria),
  ].slice(0, 3);
  const secciones = indice(a.contenido).filter((t) => t.nivel === 2);
  const url = `${URL_SITIO}/blog/${a.slug}`;

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: a.titulo,
              description: descripcion(a),
              url,
              mainEntityOfPage: url,
              datePublished: a.publicadoEn.toISOString(),
              dateModified: a.updatedAt.toISOString(),
              inLanguage: "es",
              articleSection: a.categoria || undefined,
              keywords: a.etiquetas.join(", ") || undefined,
              wordCount: textoPlano(a.contenido).split(" ").length,
              author: a.autor === AUTOR.nombre ? { "@id": `${URL_SITIO}/#${AUTOR.id}` } : { "@type": "Person", name: a.autor },
              publisher: { "@id": `${URL_SITIO}/#organizacion` },
              ...(a.imagenUrl ? { image: a.imagenUrl } : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: URL_SITIO },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${URL_SITIO}/blog` },
                { "@type": "ListItem", position: 3, name: a.titulo },
              ],
            },
          ],
        }}
      />

      <article className="contenedor pb-20 pt-10 md:pb-28 md:pt-14">
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center gap-2 font-medium text-tinta-suave hover:text-tinta"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver al blog
        </Link>

        <header className="mt-6 max-w-4xl">
          {a.categoria && (
            <p className="inline-block rounded-full bg-tinta px-3 py-1 text-sm font-semibold text-white">
              {a.categoria}
            </p>
          )}
          <h1 className="titular mt-5 text-[clamp(2.2rem,4.4vw,3.8rem)]!">{a.titulo}</h1>
          {a.resumen && <p className="mt-6 max-w-3xl text-xl text-tinta-suave">{a.resumen}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-bruma py-4 text-tinta-suave">
            <p>
              Por{" "}
              <Link href="/nosotros" className="font-semibold text-tinta hover:text-cobalto" rel="author">
                {a.autor}
              </Link>
            </p>
            <p>
              <time dateTime={a.publicadoEn.toISOString()}>{fechaLarga(a.publicadoEn)}</time>
            </p>
            <p>{a.minutos} min de lectura</p>
          </div>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_17rem] lg:gap-16">
          <div className="articulo max-w-[44rem]">
            <Markdown texto={a.contenido} />

            <aside className="mt-14 rounded-3xl bg-white p-6 ring-1 ring-bruma md:p-8">
              <p className="text-sm text-tinta-suave">Escrito por</p>
              <p className="mt-1 text-xl font-semibold">{a.autor}</p>
              <p className="mt-3 text-tinta-suave">
                Desarrollador full stack en Epictecno. Hago webs, tiendas online y sistemas a medida
                para empresas de España, Europa y América, y escribo aquí lo que voy aprendiendo por
                el camino.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/contacto" className="boton bg-cobalto text-white hover:bg-cobalto-oscuro">
                  Cuéntame tu proyecto
                </Link>
                <Link href="/nosotros" className="boton border border-tinta/25 hover:bg-papel">
                  Quiénes somos
                </Link>
              </div>
            </aside>
          </div>

          {secciones.length > 2 && (
            <nav aria-label="En este artículo" className="hidden lg:block">
              <div className="sticky top-28">
                <p className="font-semibold">En este artículo</p>
                <ol className="mt-3 space-y-2 border-l border-bruma text-sm">
                  {secciones.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="-ml-px block border-l border-transparent pl-4 text-tinta-suave hover:border-cobalto hover:text-tinta">
                        {s.texto}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>

        {a.etiquetas.length > 0 && (
          <ul className="mt-12 flex max-w-[44rem] flex-wrap gap-2" aria-label="Etiquetas">
            {a.etiquetas.map((e) => (
              <li key={e} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-bruma">
                {e}
              </li>
            ))}
          </ul>
        )}
      </article>

      {relacionados.length > 0 && (
        <section className="border-t border-bruma bg-white">
          <div className="contenedor py-16 md:py-20">
            <h2 className="subtitular">Sigue leyendo</h2>
            <ul className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-3">
              {relacionados.map((r) => (
                <li key={r.slug} className="border-t border-tinta pt-5">
                  <Link href={`/blog/${r.slug}`} className="group block">
                    <p className="text-sm text-tinta-suave">{r.categoria}</p>
                    <h3 className="mt-1 text-xl font-semibold leading-snug group-hover:text-cobalto">{r.titulo}</h3>
                    <p className="mt-2 line-clamp-3 text-tinta-suave">{r.resumen}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Cierre titulo="¿Tienes un proyecto parecido? Te digo cómo lo haría." />
    </>
  );
}
