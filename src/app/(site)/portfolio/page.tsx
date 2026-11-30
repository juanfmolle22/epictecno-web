import type { Metadata } from "next";
import { Cierre } from "@/components/Cierre";
import { JsonLd } from "@/components/JsonLd";
import { Portafolio } from "@/components/Portafolio";
import { TitularAnimado } from "@/components/TitularAnimado";
import { URL_SITIO } from "@/content/site";
import { getProyectos } from "@/lib/proyectos";
import { aTarjeta } from "@/lib/proyecto-vista";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Portafolio: tiendas online, webs y sistemas",
  description:
    "Más de 40 proyectos de desarrollo web de Epictecno: tiendas online, webs corporativas, landing pages y sistemas a medida en España, Chile, México y Brasil.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const proyectos = await getProyectos();

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Portafolio de Epictecno",
          url: `${URL_SITIO}/portfolio`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: proyectos.length,
            itemListElement: proyectos.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.titulo,
              url: `${URL_SITIO}/proyectos/${p.slug}`,
            })),
          },
        }}
      />
      <section className="contenedor pb-20 pt-12 md:pb-28 md:pt-20">
        <TitularAnimado texto="Portafolio de desarrollo web." className="titular max-w-4xl" />
        <p className="mt-6 max-w-2xl text-xl text-tinta-suave">
          Tiendas online, webs corporativas y desarrollos a medida que hemos
          construido. Filtra por tipo de proyecto y abre cualquiera para verlo
          completo.
        </p>
        <div className="mt-10">
          <Portafolio proyectos={proyectos.map(aTarjeta)} />
        </div>
      </section>
      <Cierre titulo="El siguiente proyecto de esta página puede ser el tuyo." />
    </>
  );
}
