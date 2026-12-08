"use server";

import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CAMPOS_AJUSTES, type ClaveAjuste } from "@/lib/ajustes";
import { crearSlug, esCategoria } from "@/lib/proyectos";
import { exigirAdmin } from "@/lib/sesion";

export type EstadoProyecto = {
  error?: string;
  errores?: Partial<Record<"titulo" | "slug" | "resumen" | "descripcion" | "urlDemo" | "urlRepo" | "imagen", string>>;
};

const MAX_IMAGEN = 4 * 1024 * 1024;

function refrescarWeb(slug?: string) {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/proyectos/${slug}`);
  revalidatePath("/admin");
}

const texto = (fd: FormData, campo: string, max: number) =>
  String(fd.get(campo) ?? "").trim().slice(0, max);

function urlValida(valor: string) {
  if (!valor) return true;
  try {
    return ["http:", "https:"].includes(new URL(valor).protocol);
  } catch {
    return false;
  }
}

/** Sube una imagen ya convertida a WebP con nombre epictecno-<slug>-<tipo>. */
async function subirImagen(archivo: FormDataEntryValue | null, slug: string, tipo: string) {
  if (!(archivo instanceof File) || archivo.size === 0) return undefined;
  if (archivo.type !== "image/webp") throw new Error("La imagen debe llegar en formato WebP.");
  if (archivo.size > MAX_IMAGEN) throw new Error("La imagen pesa más de 4 MB. Prueba con una captura más corta.");
  // El tipo que declara el navegador se puede falsificar: se comprueba la
  // firma real del archivo (un WebP empieza por "RIFF....WEBP").
  const cabecera = Buffer.from(await archivo.slice(0, 12).arrayBuffer());
  if (cabecera.toString("ascii", 0, 4) !== "RIFF" || cabecera.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("El archivo no es una imagen WebP válida.");
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Falta activar el almacenamiento de imágenes (Vercel Blob) en el proyecto de Vercel.",
    );
  }
  // El SDK reintenta los fallos de red durante minutos; se corta a los 30 s
  // para que el formulario responda aunque el almacenamiento no esté disponible.
  const limite = AbortSignal.timeout(30_000);
  const agotado = new Promise<never>((_, rechazar) =>
    limite.addEventListener("abort", () => rechazar(new Error("tiempo agotado"))),
  );
  try {
    const blob = await Promise.race([
      put(`proyectos/epictecno-${slug}-${tipo}-${Date.now()}.webp`, archivo, {
        access: "public",
        contentType: "image/webp",
        abortSignal: limite,
      }),
      agotado,
    ]);
    return blob.url;
  } catch (e) {
    console.error("Error al subir a Vercel Blob", e);
    throw new Error(
      "No se pudo subir la imagen al almacenamiento. Revisa la conexión de Vercel Blob e inténtalo de nuevo.",
    );
  }
}

export async function guardarProyecto(
  id: string | null,
  _prev: EstadoProyecto,
  fd: FormData,
): Promise<EstadoProyecto> {
  await exigirAdmin();

  const titulo = texto(fd, "titulo", 120);
  const slug = crearSlug(texto(fd, "slug", 80) || titulo);
  const categoriaBruta = texto(fd, "categoria", 20);
  const resumen = texto(fd, "resumen", 200);
  const descripcion = texto(fd, "descripcion", 5000);
  const seoTitulo = texto(fd, "seoTitulo", 70);
  const seoDescripcion = texto(fd, "seoDescripcion", 170);
  const reto = texto(fd, "reto", 2000);
  const solucion = texto(fd, "solucion", 2000);
  const resultado = texto(fd, "resultado", 2000);
  const urlDemo = texto(fd, "urlDemo", 300);
  const urlRepo = texto(fd, "urlRepo", 300);
  const orden = Number.parseInt(texto(fd, "orden", 6), 10);

  const errores: EstadoProyecto["errores"] = {};
  if (titulo.length < 2) errores.titulo = "Escribe el título del proyecto.";
  if (!slug) errores.slug = "La dirección no puede quedar vacía.";
  if (resumen.length < 50)
    errores.resumen = "El resumen necesita al menos 50 caracteres: es lo que muestra Google.";
  if (descripcion.length < 30) errores.descripcion = "Describe el proyecto en un par de frases.";
  if (!urlValida(urlDemo)) errores.urlDemo = "Escribe una dirección completa, con https://";
  if (!urlValida(urlRepo)) errores.urlRepo = "Escribe una dirección completa, con https://";

  if (slug) {
    const repetido = await prisma.proyecto.findUnique({ where: { slug } });
    if (repetido && repetido.id !== id)
      errores.slug = "Ya hay otro proyecto con esa dirección. Cámbiala.";
  }
  if (Object.keys(errores).length > 0) return { errores };

  let imagenUrl: string | undefined;
  let imagenCompletaUrl: string | undefined;
  try {
    imagenUrl = await subirImagen(fd.get("portada"), slug, "portada");
    imagenCompletaUrl = await subirImagen(fd.get("completa"), slug, "completa");
  } catch (e) {
    return { errores: { imagen: e instanceof Error ? e.message : "No se pudo subir la imagen." } };
  }

  const datos = {
    titulo,
    slug,
    categoria: esCategoria(categoriaBruta) ? categoriaBruta : "web",
    sector: texto(fd, "sector", 80),
    resumen,
    descripcion,
    tecnologias: texto(fd, "tecnologias", 400)
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12),
    seoTitulo: seoTitulo || null,
    seoDescripcion: seoDescripcion || null,
    reto: reto || null,
    solucion: solucion || null,
    resultado: resultado || null,
    urlDemo: urlDemo || null,
    urlRepo: urlRepo || null,
    destacado: fd.get("destacado") === "on",
    publicado: fd.get("publicado") === "on",
    orden: Number.isFinite(orden) ? orden : 0,
    ...(imagenUrl ? { imagenUrl } : {}),
    ...(imagenCompletaUrl ? { imagenCompletaUrl } : {}),
  };

  try {
    if (id) {
      const anterior = await prisma.proyecto.findUnique({ where: { id } });
      await prisma.proyecto.update({ where: { id }, data: datos });
      if (anterior && anterior.slug !== slug) refrescarWeb(anterior.slug);
    } else {
      await prisma.proyecto.create({ data: datos });
    }
  } catch (e) {
    console.error("No se pudo guardar el proyecto", e);
    return { error: "No se pudo guardar el proyecto. Inténtalo de nuevo." };
  }

  refrescarWeb(slug);
  redirect("/admin?guardado=1");
}

export async function alternarPublicado(id: string) {
  await exigirAdmin();
  const p = await prisma.proyecto.findUnique({ where: { id } });
  if (!p) return;
  await prisma.proyecto.update({ where: { id }, data: { publicado: !p.publicado } });
  refrescarWeb(p.slug);
}

export async function eliminarProyecto(id: string) {
  await exigirAdmin();
  const p = await prisma.proyecto.findUnique({ where: { id } });
  if (!p) return;
  await prisma.proyecto.delete({ where: { id } });
  refrescarWeb(p.slug);
}

export async function alternarLeido(id: string) {
  await exigirAdmin();
  const m = await prisma.mensaje.findUnique({ where: { id } });
  if (!m) return;
  await prisma.mensaje.update({ where: { id }, data: { leido: !m.leido } });
  revalidatePath("/admin/mensajes");
}

export async function eliminarMensaje(id: string) {
  await exigirAdmin();
  await prisma.mensaje.delete({ where: { id } });
  revalidatePath("/admin/mensajes");
}

export async function cerrarSesion() {
  await signOut({ redirectTo: "/" });
}

export type EstadoAjustes = {
  guardado?: boolean;
  errores?: Partial<Record<ClaveAjuste, string>>;
};

export async function guardarAjustes(
  _prev: EstadoAjustes,
  fd: FormData,
): Promise<EstadoAjustes> {
  await exigirAdmin();

  const valores = Object.fromEntries(
    (Object.keys(CAMPOS_AJUSTES) as ClaveAjuste[]).map((k) => [k, texto(fd, k, 300)]),
  ) as Record<ClaveAjuste, string>;

  const errores: EstadoAjustes["errores"] = {};
  if (valores["negocio.nombre"].length < 2) errores["negocio.nombre"] = "Escribe el nombre del negocio.";
  if (valores["seo.titulo"].length < 10) errores["seo.titulo"] = "El título debe tener al menos 10 caracteres.";
  if (valores["seo.descripcion"].length < 50)
    errores["seo.descripcion"] = "La descripción necesita al menos 50 caracteres.";
  if (valores["negocio.email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores["negocio.email"]))
    errores["negocio.email"] = "Escribe un email válido.";
  if (valores["legal.email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores["legal.email"]))
    errores["legal.email"] = "Escribe un email válido.";
  valores["legal.nif"] = valores["legal.nif"].toUpperCase().replace(/[\s.-]/g, "");
  if (valores["legal.nif"] && !/^[A-Z0-9]{8,12}$/.test(valores["legal.nif"]))
    errores["legal.nif"] = "Escribe el NIF, NIE o CIF sin espacios, por ejemplo 12345678Z.";
  for (const k of ["redes.instagram", "redes.facebook", "redes.linkedin", "redes.github"] as const) {
    if (valores[k] && !urlValida(valores[k])) errores[k] = "Escribe la dirección completa, con https://";
  }
  // Search Console da una etiqueta <meta>; aceptamos la etiqueta entera o solo el código.
  const meta = /content="([^"]+)"/.exec(valores["seo.google"]);
  if (meta) valores["seo.google"] = meta[1];
  if (valores["seo.google"] && !/^[\w-]{10,100}$/.test(valores["seo.google"]))
    errores["seo.google"] = "Pega el código de verificación o la etiqueta meta completa.";
  const metaBing = /content="([^"]+)"/.exec(valores["seo.bing"]);
  if (metaBing) valores["seo.bing"] = metaBing[1];
  if (valores["seo.bing"] && !/^[\w-]{10,100}$/.test(valores["seo.bing"]))
    errores["seo.bing"] = "Pega el código de verificación o la etiqueta meta completa.";
  const metaFacebook = /content="([^"]+)"/.exec(valores["seo.facebook"]);
  if (metaFacebook) valores["seo.facebook"] = metaFacebook[1];
  if (valores["seo.facebook"] && !/^[a-z0-9]{10,60}$/.test(valores["seo.facebook"]))
    errores["seo.facebook"] = "Pega el código de verificación o la etiqueta meta completa.";
  valores["analitica.ga"] = valores["analitica.ga"].toUpperCase();
  valores["analitica.gtm"] = valores["analitica.gtm"].toUpperCase();
  if (valores["analitica.ga"] && !/^G-[A-Z0-9]{4,15}$/.test(valores["analitica.ga"]))
    errores["analitica.ga"] = "El ID de Google Analytics empieza por G-, por ejemplo G-AB12CD34EF.";
  if (valores["analitica.gtm"] && !/^GTM-[A-Z0-9]{4,12}$/.test(valores["analitica.gtm"]))
    errores["analitica.gtm"] = "El ID de Tag Manager empieza por GTM-, por ejemplo GTM-AB12CD3.";
  if (valores["analitica.pixel"] && !/^\d{10,20}$/.test(valores["analitica.pixel"]))
    errores["analitica.pixel"] = "El ID del píxel de Meta son solo números.";
  if (Object.keys(errores).length > 0) return { errores };

  await prisma.$transaction(
    (Object.keys(valores) as ClaveAjuste[]).map((clave) =>
      prisma.ajuste.upsert({
        where: { clave },
        create: { clave, valor: valores[clave] },
        update: { valor: valores[clave] },
      }),
    ),
  );
  revalidatePath("/", "layout");
  return { guardado: true };
}

// ---------- Chat ----------

export async function alternarChatAbierto(id: string) {
  await exigirAdmin();
  const c = await prisma.conversacion.findUnique({ where: { id }, select: { abierta: true } });
  if (!c) return;
  await prisma.conversacion.update({ where: { id }, data: { abierta: !c.abierta } });
  revalidatePath("/admin/chat");
  revalidatePath(`/admin/chat/${id}`);
}

export async function eliminarChat(id: string) {
  await exigirAdmin();
  await prisma.conversacion.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/chat");
  redirect("/admin/chat");
}
