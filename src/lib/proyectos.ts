import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  esCategoria,
  type ProyectoVista,
} from "@/lib/proyecto-vista";
import iniciales from "../../prisma/proyectos-iniciales.json";

type Fila = Omit<ProyectoVista, "categoria"> & { categoria: string };

const normalizar = (p: Fila): ProyectoVista => ({
  id: p.id,
  slug: p.slug,
  titulo: p.titulo,
  categoria: esCategoria(p.categoria) ? p.categoria : "web",
  sector: p.sector,
  resumen: p.resumen,
  seoTitulo: p.seoTitulo,
  seoDescripcion: p.seoDescripcion,
  descripcion: p.descripcion,
  reto: p.reto,
  solucion: p.solucion,
  resultado: p.resultado,
  imagenUrl: p.imagenUrl,
  imagenCompletaUrl: p.imagenCompletaUrl,
  tecnologias: p.tecnologias,
  urlDemo: p.urlDemo,
  urlRepo: p.urlRepo,
  destacado: p.destacado,
  publicado: p.publicado,
  orden: p.orden,
});

/** Datos de respaldo para desarrollo local o si la base de datos no responde. */
function deRespaldo(): ProyectoVista[] {
  const local = (slug: string, tipo: string) => {
    const archivo = `epictecno-${slug}-${tipo}.webp`;
    return existsSync(path.join(process.cwd(), "public", "proyectos", archivo))
      ? `/proyectos/${archivo}`
      : null;
  };
  return iniciales.map((p) =>
    normalizar({
      ...p,
      id: p.slug,
      imagenUrl: local(p.slug, "portada"),
      imagenCompletaUrl: local(p.slug, "completa"),
      urlDemo: null,
      urlRepo: null,
      seoTitulo: null,
      seoDescripcion: null,
      reto: null,
      solucion: null,
      resultado: null,
    }),
  );
}

/** Proyectos publicados, en el orden del panel. */
export const getProyectos = cache(async (): Promise<ProyectoVista[]> => {
  try {
    const filas = await prisma.proyecto.findMany({
      where: { publicado: true },
      orderBy: [{ orden: "asc" }, { createdAt: "desc" }],
    });
    return filas.map(normalizar);
  } catch (e) {
    console.error("No se pudieron leer los proyectos; se usan los iniciales.", e);
    return deRespaldo().filter((p) => p.publicado);
  }
});

export async function getProyecto(slug: string) {
  return (await getProyectos()).find((p) => p.slug === slug) ?? null;
}

export { altProyecto, crearSlug, esCategoria, type ProyectoVista } from "@/lib/proyecto-vista";
