"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { crearSlug } from "@/lib/proyectos";
import { exigirAdmin } from "@/lib/sesion";

export type EstadoArticulo = {
  error?: string;
  errores?: Partial<Record<"titulo" | "slug" | "resumen" | "contenido" | "imagenUrl" | "publicadoEn", string>>;
};

const texto = (fd: FormData, campo: string, max: number) =>
  String(fd.get(campo) ?? "").trim().slice(0, max);

function refrescarBlog(slug?: string) {
  revalidatePath("/blog");
  revalidatePath("/blog/rss.xml");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/admin/blog");
}

export async function guardarArticulo(
  id: string | null,
  _prev: EstadoArticulo,
  fd: FormData,
): Promise<EstadoArticulo> {
  await exigirAdmin();

  const titulo = texto(fd, "titulo", 160);
  const slug = crearSlug(texto(fd, "slug", 90) || titulo);
  const resumen = texto(fd, "resumen", 300);
  const contenido = texto(fd, "contenido", 60000);
  const imagenUrl = texto(fd, "imagenUrl", 400);
  const fechaTexto = texto(fd, "publicadoEn", 30);
  const publicadoEn = fechaTexto ? new Date(fechaTexto) : new Date();

  const errores: EstadoArticulo["errores"] = {};
  if (titulo.length < 5) errores.titulo = "Escribe un título de al menos 5 caracteres.";
  if (!slug) errores.slug = "La dirección no puede quedar vacía.";
  if (resumen.length < 60)
    errores.resumen = "La entradilla necesita al menos 60 caracteres: es lo que enseña Google.";
  if (contenido.length < 200) errores.contenido = "El artículo es demasiado corto (mínimo 200 caracteres).";
  if (imagenUrl && !/^(https:\/\/|\/)/.test(imagenUrl))
    errores.imagenUrl = "Usa una dirección que empiece por https:// o por /";
  if (Number.isNaN(publicadoEn.getTime())) errores.publicadoEn = "La fecha no es válida.";

  if (slug) {
    const repetido = await prisma.articulo.findUnique({ where: { slug } });
    if (repetido && repetido.id !== id) errores.slug = "Ya hay otro artículo con esa dirección. Cámbiala.";
  }
  if (Object.keys(errores).length > 0) return { errores };

  const datos = {
    titulo,
    slug,
    resumen,
    contenido,
    categoria: texto(fd, "categoria", 40),
    etiquetas: texto(fd, "etiquetas", 300)
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean)
      .slice(0, 10),
    seoTitulo: texto(fd, "seoTitulo", 70) || null,
    seoDescripcion: texto(fd, "seoDescripcion", 170) || null,
    imagenUrl: imagenUrl || null,
    autor: texto(fd, "autor", 80) || "Juan Francisco Mollega",
    publicado: fd.get("publicado") === "on",
    destacado: fd.get("destacado") === "on",
    publicadoEn,
  };

  try {
    if (id) {
      const anterior = await prisma.articulo.findUnique({ where: { id } });
      await prisma.articulo.update({ where: { id }, data: datos });
      if (anterior && anterior.slug !== slug) refrescarBlog(anterior.slug);
    } else {
      await prisma.articulo.create({ data: datos });
    }
    // Solo un destacado a la vez.
    if (datos.destacado) {
      await prisma.articulo.updateMany({ where: { slug: { not: slug }, destacado: true }, data: { destacado: false } });
    }
  } catch (e) {
    console.error("No se pudo guardar el artículo", e);
    return { error: "No se pudo guardar el artículo. Inténtalo de nuevo." };
  }

  refrescarBlog(slug);
  redirect("/admin/blog?guardado=1");
}

export async function alternarPublicadoArticulo(id: string) {
  await exigirAdmin();
  const a = await prisma.articulo.findUnique({ where: { id } });
  if (!a) return;
  await prisma.articulo.update({ where: { id }, data: { publicado: !a.publicado } });
  refrescarBlog(a.slug);
}

export async function eliminarArticulo(id: string) {
  await exigirAdmin();
  const a = await prisma.articulo.findUnique({ where: { id } });
  if (!a) return;
  await prisma.articulo.delete({ where: { id } });
  refrescarBlog(a.slug);
}
