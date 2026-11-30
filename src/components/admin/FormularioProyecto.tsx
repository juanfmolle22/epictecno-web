"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { EstadoProyecto } from "@/app/admin/actions";
import { SERVICIOS } from "@/content/site";

export type ValoresProyecto = {
  titulo: string;
  slug: string;
  categoria: string;
  sector: string;
  resumen: string;
  seoTitulo: string;
  seoDescripcion: string;
  descripcion: string;
  reto: string;
  solucion: string;
  resultado: string;
  tecnologias: string;
  urlDemo: string;
  urlRepo: string;
  destacado: boolean;
  publicado: boolean;
  orden: number;
  imagenUrl: string | null;
};

const ANCHO = 1200;
const ALTO_PORTADA = 900;
const ALTO_MAXIMO = 7000;

const campo =
  "mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto aria-[invalid=true]:border-destructive";

/** Reduce la imagen en el navegador y devuelve portada (4:3) y captura completa en WebP. */
async function prepararImagen(archivo: File) {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, ANCHO / bitmap.width);
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);

  const dibujar = (altoFinal: number) => {
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = altoFinal;
    const ctx = lienzo.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, ancho, altoFinal);
    ctx.drawImage(bitmap, 0, 0, ancho, alto);
    return new Promise<Blob>((ok, error) =>
      lienzo.toBlob(
        (b) => (b && b.type === "image/webp" ? ok(b) : error(new Error("webp"))),
        "image/webp",
        0.8,
      ),
    );
  };

  const portada = await dibujar(Math.round((ancho * ALTO_PORTADA) / ANCHO));
  const completa = await dibujar(Math.min(alto, ALTO_MAXIMO));
  bitmap.close();
  return { portada, completa };
}

export function FormularioProyecto({
  accion,
  valores,
  subidaActiva,
}: {
  accion: (prev: EstadoProyecto, fd: FormData) => Promise<EstadoProyecto>;
  valores: ValoresProyecto;
  subidaActiva: boolean;
}) {
  const [estado, despachar, guardando] = useActionState(accion, {});
  const [resumen, setResumen] = useState(valores.resumen);
  const [vista, setVista] = useState<string | null>(valores.imagenUrl);
  const [avisoImagen, setAvisoImagen] = useState("");
  const imagenes = useRef<{ portada: Blob; completa: Blob } | null>(null);
  const e = estado.errores ?? {};

  const elegirImagen = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = ev.target.files?.[0];
    if (!archivo) return;
    setAvisoImagen("Preparando la imagen");
    try {
      imagenes.current = await prepararImagen(archivo);
      setVista(URL.createObjectURL(imagenes.current.portada));
      setAvisoImagen("Imagen lista. Se subirá al guardar.");
    } catch {
      imagenes.current = null;
      setAvisoImagen("No se pudo leer esa imagen. Prueba con un PNG o JPG.");
    }
  };

  const enviar = (fd: FormData) => {
    if (imagenes.current) {
      fd.set("portada", imagenes.current.portada, "portada.webp");
      fd.set("completa", imagenes.current.completa, "completa.webp");
    }
    despachar(fd);
  };

  const error = (clave: keyof typeof e) =>
    e[clave] ? (
      <p id={`error-${clave}`} className="mt-2 text-sm text-destructive">
        {e[clave]}
      </p>
    ) : null;

  return (
    <form action={enviar} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6 rounded-3xl bg-white p-6 ring-1 ring-bruma md:p-8">
        <div>
          <label htmlFor="titulo" className="font-semibold">Título</label>
          <input id="titulo" name="titulo" required defaultValue={valores.titulo}
            aria-invalid={!!e.titulo} aria-describedby={e.titulo ? "error-titulo" : undefined} className={campo} />
          {error("titulo")}
        </div>

        <div>
          <label htmlFor="slug" className="font-semibold">Dirección de la página</label>
          <input id="slug" name="slug" defaultValue={valores.slug} placeholder="Se genera a partir del título"
            aria-invalid={!!e.slug} aria-describedby="ayuda-slug" className={campo} />
          <p id="ayuda-slug" className="mt-2 text-sm text-tinta-suave">
            Queda como /proyectos/tu-direccion. Solo minúsculas, números y guiones.
          </p>
          {error("slug")}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="categoria" className="font-semibold">Tipo de proyecto</label>
            <select id="categoria" name="categoria" defaultValue={valores.categoria} className={campo}>
              {SERVICIOS.map((s) => (
                <option key={s.id} value={s.id}>{s.titulo}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sector" className="font-semibold">Sector del cliente</label>
            <input id="sector" name="sector" defaultValue={valores.sector} placeholder="Moda, hostelería, salud" className={campo} />
          </div>
        </div>

        <div>
          <label htmlFor="resumen" className="font-semibold">Resumen para Google y las tarjetas</label>
          <textarea id="resumen" name="resumen" rows={3} maxLength={200} required value={resumen}
            onChange={(ev) => setResumen(ev.target.value)}
            aria-invalid={!!e.resumen} aria-describedby="ayuda-resumen" className={campo} />
          <p id="ayuda-resumen" className="mt-2 text-sm text-tinta-suave">
            {resumen.length} de 160 caracteres recomendados. Di qué es, para quién y qué incluye.
          </p>
          {error("resumen")}
        </div>

        <div>
          <label htmlFor="descripcion" className="font-semibold">Descripción</label>
          <textarea id="descripcion" name="descripcion" rows={7} required defaultValue={valores.descripcion}
            aria-invalid={!!e.descripcion} aria-describedby="ayuda-descripcion" className={campo} />
          <p id="ayuda-descripcion" className="mt-2 text-sm text-tinta-suave">
            Deja una línea en blanco para separar párrafos.
          </p>
          {error("descripcion")}
        </div>

        <fieldset className="rounded-2xl border border-bruma p-5">
          <legend className="px-2 font-semibold">Caso de éxito (opcional)</legend>
          <p className="text-sm text-tinta-suave">
            Si los rellenas, la ficha del proyecto muestra el reto, la solución y el resultado.
            Ayuda mucho al posicionamiento. Pon solo datos reales y comprobables.
          </p>
          <label htmlFor="reto" className="mt-4 block font-semibold">Punto de partida</label>
          <textarea id="reto" name="reto" rows={3} maxLength={2000} defaultValue={valores.reto}
            placeholder="Qué necesitaba el cliente o qué problema tenía." className={campo} />
          <label htmlFor="solucion" className="mt-4 block font-semibold">Qué hicimos</label>
          <textarea id="solucion" name="solucion" rows={3} maxLength={2000} defaultValue={valores.solucion}
            placeholder="Funcionalidades, decisiones técnicas, integraciones." className={campo} />
          <label htmlFor="resultado" className="mt-4 block font-semibold">Resultado</label>
          <textarea id="resultado" name="resultado" rows={3} maxLength={2000} defaultValue={valores.resultado}
            placeholder="Qué cambió para el cliente. Solo resultados comprobables." className={campo} />
        </fieldset>

        <div>
          <label htmlFor="tecnologias" className="font-semibold">Tecnologías</label>
          <input id="tecnologias" name="tecnologias" defaultValue={valores.tecnologias}
            placeholder="WordPress, WooCommerce, PHP" className={campo} />
          <p className="mt-2 text-sm text-tinta-suave">Separadas por comas.</p>
        </div>

        <fieldset className="rounded-2xl border border-bruma p-5">
          <legend className="px-2 font-semibold">Cómo aparece en Google</legend>
          <p className="text-sm text-tinta-suave">
            Opcional. Si lo dejas vacío se usa el título del proyecto y el resumen.
          </p>
          <label htmlFor="seoTitulo" className="mt-4 block font-semibold">Título SEO</label>
          <input id="seoTitulo" name="seoTitulo" maxLength={70} defaultValue={valores.seoTitulo}
            placeholder="Tienda online de cerámica en WooCommerce" className={campo} />
          <p className="mt-2 text-sm text-tinta-suave">Hasta 60 caracteres se ven completos en Google.</p>
          <label htmlFor="seoDescripcion" className="mt-4 block font-semibold">Descripción SEO</label>
          <textarea id="seoDescripcion" name="seoDescripcion" rows={2} maxLength={170}
            defaultValue={valores.seoDescripcion} className={campo} />
          <p className="mt-2 text-sm text-tinta-suave">Entre 120 y 160 caracteres.</p>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="urlDemo" className="font-semibold">Enlace al sitio</label>
            <input id="urlDemo" name="urlDemo" type="url" defaultValue={valores.urlDemo} placeholder="https://"
              aria-invalid={!!e.urlDemo} className={campo} />
            {error("urlDemo")}
          </div>
          <div>
            <label htmlFor="urlRepo" className="font-semibold">Enlace al repositorio</label>
            <input id="urlRepo" name="urlRepo" type="url" defaultValue={valores.urlRepo} placeholder="https://"
              aria-invalid={!!e.urlRepo} className={campo} />
            {error("urlRepo")}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <label htmlFor="imagen" className="font-semibold">Captura del proyecto</label>
          {vista ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vista} alt="Vista previa de la portada" className="mt-3 aspect-[4/3] w-full rounded-xl object-cover object-top ring-1 ring-bruma" />
          ) : (
            <p className="mt-3 grid aspect-[4/3] place-items-center rounded-xl bg-papel text-sm text-tinta-suave">
              Sin imagen
            </p>
          )}
          {subidaActiva ? (
            <>
              <input id="imagen" type="file" accept="image/png,image/jpeg,image/webp" onChange={elegirImagen}
                className="mt-4 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-tinta file:px-4 file:py-2 file:font-semibold file:text-white" />
              <p className="mt-2 text-sm text-tinta-suave">
                Sube la captura de página completa. Se convierte a WebP y se guarda
                con el nombre epictecno-proyecto, para SEO.
              </p>
            </>
          ) : (
            <p className="mt-4 rounded-xl bg-papel p-3 text-sm">
              Para subir imágenes desde aquí, activa Vercel Blob en el proyecto
              de Vercel (pestaña Storage). Hasta entonces el proyecto se guarda
              sin cambiar la imagen.
            </p>
          )}
          <p aria-live="polite" className="mt-2 text-sm font-medium">{avisoImagen}</p>
          {error("imagen")}
        </div>

        <div className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <label className="flex items-center gap-3 font-semibold">
            <input type="checkbox" name="publicado" defaultChecked={valores.publicado} className="size-5 accent-[var(--color-cobalto)]" />
            Publicado en la web
          </label>
          <label className="flex items-center gap-3 font-semibold">
            <input type="checkbox" name="destacado" defaultChecked={valores.destacado} className="size-5 accent-[var(--color-cobalto)]" />
            Destacado en la portada
          </label>
          <div>
            <label htmlFor="orden" className="font-semibold">Orden</label>
            <input id="orden" name="orden" type="number" defaultValue={valores.orden} className={campo} />
            <p className="mt-2 text-sm text-tinta-suave">Los números más bajos salen primero.</p>
          </div>
        </div>

        {estado.error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">{estado.error}</p>
        )}
        {Object.keys(e).length > 0 && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">
            Revisa los campos marcados antes de guardar.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={guardando} className="boton bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60">
            {guardando ? "Guardando proyecto" : "Guardar proyecto"}
          </button>
          <Link href="/admin" className="boton border border-tinta/25 hover:bg-white">Cancelar</Link>
        </div>
      </div>
    </form>
  );
}
