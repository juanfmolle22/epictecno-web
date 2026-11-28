import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/content/site";
import { getProyectos } from "@/lib/proyectos";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rutas = [
    { ruta: "", prioridad: 1 },
    { ruta: "/servicios", prioridad: 0.9 },
    { ruta: "/portfolio", prioridad: 0.9 },
    { ruta: "/nosotros", prioridad: 0.6 },
    { ruta: "/contacto", prioridad: 0.7 },
    { ruta: "/politica-de-cookies", prioridad: 0.2 },
  ];
  const proyectos = await getProyectos();
  return [
    ...rutas.map((r) => ({ url: `${URL_SITIO}${r.ruta}`, priority: r.prioridad })),
    ...proyectos.map((p) => ({ url: `${URL_SITIO}/proyectos/${p.slug}`, priority: 0.5 })),
  ];
}
