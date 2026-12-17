import type { Metadata } from "next";
import { Cierre } from "@/components/Cierre";
import { JsonLd } from "@/components/JsonLd";
import { ListadoBlog } from "@/components/blog/ListadoBlog";
import { TitularAnimado } from "@/components/TitularAnimado";
import { URL_SITIO } from "@/content/site";
import { AUTOR_POR_DEFECTO, aTarjetaArticulo, getArticulos } from "@/lib/blog";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog de desarrollo web: lo que pienso después de programar",
  description:
    "Artículos de Juan Francisco Mollega sobre desarrollo web, tiendas online, WordPress, código a medida, precios y cómo trabajar bien con un programador.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default async function BlogPage() {
  const articulos = await getArticulos();

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Blog de Epictecno",
          url: `${URL_SITIO}/blog`,
          inLanguage: "es",
          author: { "@type": "Person", name: AUTOR_POR_DEFECTO, url: `${URL_SITIO}/nosotros` },
          publisher: { "@id": `${URL_SITIO}/#organizacion` },
          blogPost: articulos.slice(0, 20).map((a) => ({
            "@type": "BlogPosting",
            headline: a.titulo,
            url: `${URL_SITIO}/blog/${a.slug}`,
            datePublished: a.publicadoEn.toISOString(),
          })),
        }}
      />
      <section className="contenedor pb-20 pt-12 md:pb-28 md:pt-20">
        <TitularAnimado texto="Lo que pienso después de programar." className="titular max-w-4xl" />
        <p className="mt-6 max-w-2xl text-xl text-tinta-suave">
          Escribo sobre lo que aprendo haciendo webs, tiendas y sistemas para clientes: qué
          funciona, qué no y lo que me gustaría que alguien me hubiera contado antes.
        </p>
        <p className="mt-4 text-tinta-suave">Juan Francisco Mollega, desarrollador en Epictecno</p>
        <div className="mt-12">
          <ListadoBlog articulos={articulos.map(aTarjetaArticulo)} />
        </div>
      </section>
      <Cierre titulo="¿Te ha servido algo de lo que cuento? Hablemos de tu proyecto." />
    </>
  );
}
