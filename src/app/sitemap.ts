import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/content/site";
import { PAGINAS_SERVICIO } from "@/content/paginas-servicio";
import { getProyectos } from "@/lib/proyectos";
import { getArticulos } from "@/lib/blog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rutas = [
    { ruta: "", prioridad: 1 },
    { ruta: "/servicios", prioridad: 0.9 },
    ...PAGINAS_SERVICIO.map((p) => ({ ruta: `/servicios/${p.slug}`, prioridad: 0.8 })),
    { ruta: "/portfolio", prioridad: 0.9 },
    { ruta: "/blog", prioridad: 0.8 },
    { ruta: "/nosotros", prioridad: 0.6 },
    { ruta: "/contacto", prioridad: 0.7 },
    { ruta: "/politica-de-cookies", prioridad: 0.2 },
    { ruta: "/politica-de-privacidad", prioridad: 0.2 },
    { ruta: "/aviso-legal", prioridad: 0.2 },
  ];
  const [proyectos, articulos] = await Promise.all([getProyectos(), getArticulos()]);
  return [
    ...rutas.map((r) => ({ url: `${URL_SITIO}${r.ruta || "/"}`, priority: r.prioridad })),
    ...proyectos.map((p) => ({ url: `${URL_SITIO}/proyectos/${p.slug}`, priority: 0.5 })),
    ...articulos.map((a) => ({
      url: `${URL_SITIO}/blog/${a.slug}`,
      lastModified: a.updatedAt,
      priority: 0.6,
    })),
  ];
}
