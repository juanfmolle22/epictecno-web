import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { minutosLectura } from "@/lib/markdown";

export type ArticuloVista = {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  categoria: string;
  etiquetas: string[];
  seoTitulo: string | null;
  seoDescripcion: string | null;
  imagenUrl: string | null;
  autor: string;
  destacado: boolean;
  publicadoEn: Date;
  updatedAt: Date;
  minutos: number;
};

/** Lo que viaja al navegador en el listado. */
export type TarjetaArticulo = Pick<
  ArticuloVista,
  "slug" | "titulo" | "resumen" | "categoria" | "destacado" | "minutos"
> & { fecha: string };

export const aTarjetaArticulo = (a: ArticuloVista): TarjetaArticulo => ({
  slug: a.slug,
  titulo: a.titulo,
  resumen: a.resumen,
  categoria: a.categoria,
  destacado: a.destacado,
  minutos: a.minutos,
  fecha: a.publicadoEn.toISOString(),
});

export const AUTOR_POR_DEFECTO = "Juan Francisco Mollega";

/**
 * Lee un artículo escrito en archivo (prisma/blog/*.md): cabecera entre "---"
 * con "clave: valor" y el texto en Markdown debajo. Lo usan la importación
 * inicial (scripts/preparar-bd.mjs tiene una copia) y el respaldo de esta página.
 */
export function leerArchivoArticulo(texto: string) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(texto.replace(/\r\n?/g, "\n"));
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const linea of m[1].split("\n")) {
    const i = linea.indexOf(":");
    if (i > 0) meta[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
  }
  if (!meta.slug || !meta.titulo) return null;
  return {
    slug: meta.slug,
    titulo: meta.titulo,
    resumen: meta.resumen ?? "",
    categoria: meta.categoria ?? "",
    etiquetas: (meta.etiquetas ?? "").split(",").map((e) => e.trim()).filter(Boolean),
    seoTitulo: meta.seoTitulo || null,
    seoDescripcion: meta.seoDescripcion || null,
    destacado: meta.destacado === "si",
    publicadoEn: new Date(meta.fecha || Date.now()),
    contenido: m[2].trim(),
  };
}

function deRespaldo(): ArticuloVista[] {
  const carpeta = path.join(process.cwd(), "prisma", "blog");
  try {
    return readdirSync(carpeta)
      .filter((f) => f.endsWith(".md"))
      .map((f) => leerArchivoArticulo(readFileSync(path.join(carpeta, f), "utf8")))
      .filter((a): a is NonNullable<typeof a> => !!a && a.publicadoEn <= new Date())
      .map((a) => ({
        ...a,
        id: a.slug,
        imagenUrl: null,
        autor: AUTOR_POR_DEFECTO,
        updatedAt: a.publicadoEn,
        minutos: minutosLectura(a.contenido),
      }))
      .sort((x, y) => y.publicadoEn.getTime() - x.publicadoEn.getTime());
  } catch {
    return [];
  }
}

/** Artículos publicados, del más reciente al más antiguo. */
export const getArticulos = cache(async (): Promise<ArticuloVista[]> => {
  try {
    const filas = await prisma.articulo.findMany({
      where: { publicado: true, publicadoEn: { lte: new Date() } },
      orderBy: { publicadoEn: "desc" },
    });
    return filas.map((a) => ({ ...a, minutos: minutosLectura(a.contenido) }));
  } catch (e) {
    console.error("No se pudieron leer los artículos; se usan los del repositorio.", e);
    return deRespaldo();
  }
});

export async function getArticulo(slug: string) {
  return (await getArticulos()).find((a) => a.slug === slug) ?? null;
}

export function fechaLarga(d: Date | string) {
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(d),
  );
}
