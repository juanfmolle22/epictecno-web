import { AUTOR, URL_SITIO } from "@/content/site";
import { PAGINAS_SERVICIO } from "@/content/paginas-servicio";
import { getArticulos } from "@/lib/blog";
import { getProyectos } from "@/lib/proyectos";

export const revalidate = 3600;

/**
 * Resumen del sitio para asistentes y modelos de lenguaje (propuesta llms.txt).
 * Es un índice en Markdown: quién es Epictecno, qué hace y sus páginas clave.
 */
export async function GET() {
  const [articulos, proyectos] = await Promise.all([getArticulos(), getProyectos()]);
  const destacados = proyectos.filter((p) => p.destacado).slice(0, 12);
  const txt = `# Epictecno

> Epictecno es el estudio de desarrollo web de ${AUTOR.nombre}, desarrollador full stack. Hace webs corporativas, tiendas online, software a medida, integraciones con APIs y mantenimiento web para empresas de España, Europa y América. Trabaja en remoto, en español, catalán e inglés, y el cliente habla directamente con quien programa.

- Fundador y desarrollador: ${AUTOR.nombre} (${AUTOR.cargo}). Perfiles: ${AUTOR.perfiles.join(", ")}
- Tecnologías: ${AUTOR.especialidades.join(", ")}
- Contacto: ${URL_SITIO}/contacto

## Servicios

${PAGINAS_SERVICIO.map((p) => `- [${p.nombre}](${URL_SITIO}/servicios/${p.slug}): ${p.descripcionSeo}`).join("\n")}

## Proyectos destacados

${destacados.map((p) => `- [${p.titulo}](${URL_SITIO}/proyectos/${p.slug}): ${p.resumen}`).join("\n")}
- [Portafolio completo, ${proyectos.length} proyectos](${URL_SITIO}/portfolio)

## Blog de ${AUTOR.nombre}

${articulos.map((a) => `- [${a.titulo}](${URL_SITIO}/blog/${a.slug}): ${a.resumen}`).join("\n")}

## Sobre Epictecno

- [Quiénes somos](${URL_SITIO}/nosotros)
- [Aviso legal](${URL_SITIO}/aviso-legal)
`;
  return new Response(txt, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
