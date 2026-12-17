import { AUTOR, URL_SITIO } from "@/content/site";
import { redes, type Ajustes } from "@/lib/ajustes";

/** Organización y sitio web en schema.org, a partir de los ajustes del panel. */
export function schemaOrganizacion(a: Ajustes) {
  const direccion =
    a["negocio.ciudad"] || a["negocio.pais"]
      ? {
          address: {
            "@type": "PostalAddress",
            ...(a["negocio.ciudad"] ? { addressLocality: a["negocio.ciudad"] } : {}),
            ...(a["negocio.region"] ? { addressRegion: a["negocio.region"] } : {}),
            ...(a["negocio.pais"] ? { addressCountry: a["negocio.pais"] } : {}),
          },
        }
      : {};
  return [
    {
      "@type": "ProfessionalService",
      "@id": `${URL_SITIO}/#organizacion`,
      name: a["negocio.nombre"],
      url: URL_SITIO,
      logo: `${URL_SITIO}/epictecno-logo.png`,
      image: `${URL_SITIO}/epictecno-logo.png`,
      description: a["seo.descripcion"],
      ...(a["negocio.telefono"] ? { telephone: a["negocio.telefono"] } : {}),
      ...(a["negocio.email"] ? { email: a["negocio.email"] } : {}),
      ...direccion,
      areaServed: ["España", "Europa", "América"],
      knowsLanguage: ["es"],
      sameAs: redes(a).map(([, url]) => url),
      founder: { "@id": `${URL_SITIO}/#${AUTOR.id}` },
      employee: { "@id": `${URL_SITIO}/#${AUTOR.id}` },
      knowsAbout: AUTOR.especialidades,
    },
    {
      "@type": "Person",
      "@id": `${URL_SITIO}/#${AUTOR.id}`,
      name: AUTOR.nombre,
      jobTitle: AUTOR.cargo,
      url: `${URL_SITIO}/nosotros`,
      worksFor: { "@id": `${URL_SITIO}/#organizacion` },
      knowsAbout: AUTOR.especialidades,
      knowsLanguage: AUTOR.idiomas,
      sameAs: AUTOR.perfiles,
    },
    {
      "@type": "WebSite",
      "@id": `${URL_SITIO}/#web`,
      name: a["negocio.nombre"],
      url: URL_SITIO,
      inLanguage: "es",
      publisher: { "@id": `${URL_SITIO}/#organizacion` },
    },
  ];
}
