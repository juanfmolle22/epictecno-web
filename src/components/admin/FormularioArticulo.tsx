"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { EstadoArticulo } from "@/app/admin/blog/actions";
import { Markdown, minutosLectura } from "@/lib/markdown";

export type ValoresArticulo = {
  titulo: string;
  slug: string;
  resumen: string;
  contenido: string;
  categoria: string;
  etiquetas: string;
  seoTitulo: string;
  seoDescripcion: string;
  imagenUrl: string;
  autor: string;
  publicado: boolean;
  destacado: boolean;
  /** "AAAA-MM-DDTHH:MM" en hora local, o vacío para "ahora" */
  publicadoEn: string;
};

const CATEGORIAS = ["Oficio", "Negocio", "Técnica", "WordPress y tiendas", "Opinión"];

const campo =
  "mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto aria-[invalid=true]:border-destructive";

const AYUDA_MARKDOWN = [
  ["## Título de sección", "sección (sale en el índice)"],
  ["### Subtítulo", "subsección"],
  ["**negrita**  *cursiva*", "énfasis"],
  ["- elemento", "lista"],
  ["1. paso", "lista numerada"],
  ["> frase", "cita destacada"],
  ["[texto](/contacto)", "enlace"],
];

export function FormularioArticulo({
  accion,
  valores,
}: {
  accion: (prev: EstadoArticulo, fd: FormData) => Promise<EstadoArticulo>;
  valores: ValoresArticulo;
}) {
  const [estado, despachar, enviando] = useActionState(accion, {});
  const [contenido, setContenido] = useState(valores.contenido);
  const [resumen, setResumen] = useState(valores.resumen);
  const [fecha, setFecha] = useState(valores.publicadoEn);
  const [vista, setVista] = useState<"escribir" | "previa">("escribir");
  const e = estado.errores ?? {};

  const enviar = (fd: FormData) => {
    // La fecha del campo es hora local del navegador: se envía en ISO para no
    // depender de la zona horaria del servidor.
    fd.set("publicadoEn", fecha ? new Date(fecha).toISOString() : "");
    fd.set("contenido", contenido);
    despachar(fd);
  };

  const error = (clave: keyof typeof e) =>
    e[clave] ? (
      <p id={`error-${clave}`} className="mt-2 text-sm text-destructive">
        {e[clave]}
      </p>
    ) : null;

  const pestaña =
    "rounded-full px-4 py-2 text-sm font-semibold aria-selected:bg-tinta aria-selected:text-white hover:bg-papel aria-selected:hover:bg-tinta";

  return (
    <form action={enviar} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
      <div className="space-y-6 rounded-3xl bg-white p-6 ring-1 ring-bruma md:p-8">
        <div>
          <label htmlFor="titulo" className="font-semibold">Título</label>
          <input id="titulo" name="titulo" required defaultValue={valores.titulo}
            aria-invalid={!!e.titulo} aria-describedby={e.titulo ? "error-titulo" : undefined} className={campo} />
          {error("titulo")}
        </div>

        <div>
          <label htmlFor="resumen" className="font-semibold">Entradilla</label>
          <textarea id="resumen" name="resumen" rows={3} maxLength={300} value={resumen}
            onChange={(ev) => setResumen(ev.target.value)}
            aria-invalid={!!e.resumen} aria-describedby="ayuda-resumen" className={campo} />
          <p id="ayuda-resumen" className="mt-2 text-sm text-tinta-suave">
            {resumen.length} caracteres. Sale bajo el título y en Google: entre 120 y 160 es lo ideal.
          </p>
          {error("resumen")}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="contenido" className="font-semibold">Texto del artículo</label>
            <div role="tablist" aria-label="Modo del editor" className="flex gap-1">
              <button type="button" role="tab" aria-selected={vista === "escribir"} onClick={() => setVista("escribir")} className={pestaña}>
                Escribir
              </button>
              <button type="button" role="tab" aria-selected={vista === "previa"} onClick={() => setVista("previa")} className={pestaña}>
                Vista previa
              </button>
            </div>
          </div>
          {vista === "escribir" ? (
            <textarea id="contenido" rows={24} value={contenido} onChange={(ev) => setContenido(ev.target.value)}
              aria-invalid={!!e.contenido} aria-describedby="ayuda-contenido"
              className={`${campo} font-mono text-sm leading-relaxed`} />
          ) : (
            <div className="articulo mt-2 max-h-[46rem] overflow-y-auto rounded-xl border border-input px-5 py-4">
              <Markdown texto={contenido || "*Todavía no hay texto.*"} />
            </div>
          )}
          <p id="ayuda-contenido" className="mt-2 text-sm text-tinta-suave">
            {minutosLectura(contenido)} min de lectura. Deja una línea en blanco entre párrafos.
          </p>
          {error("contenido")}
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold">Cómo dar formato</summary>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {AYUDA_MARKDOWN.map(([c, d]) => (
                <div key={c} className="contents">
                  <dt><code className="rounded bg-papel px-1.5 py-0.5">{c}</code></dt>
                  <dd className="text-tinta-suave">{d}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <label className="flex items-center gap-3 font-semibold">
            <input type="checkbox" name="publicado" defaultChecked={valores.publicado} className="size-5 accent-cobalto" />
            Publicado
          </label>
          <label className="flex items-center gap-3 font-semibold">
            <input type="checkbox" name="destacado" defaultChecked={valores.destacado} className="size-5 accent-cobalto" />
            Destacado arriba del blog
          </label>
          <div>
            <label htmlFor="publicadoEn" className="font-semibold">Fecha de publicación</label>
            <input id="publicadoEn" type="datetime-local" value={fecha} onChange={(ev) => setFecha(ev.target.value)}
              aria-invalid={!!e.publicadoEn} className={campo} />
            <p className="mt-2 text-sm text-tinta-suave">
              Vacía, se publica ahora. Con una fecha futura, aparece solo ese día.
            </p>
            {error("publicadoEn")}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={enviando} className="boton bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60">
              {enviando ? "Guardando" : "Guardar artículo"}
            </button>
            <Link href="/admin/blog" className="boton border border-tinta/25 hover:bg-papel">
              Cancelar
            </Link>
          </div>
          {estado.error && <p role="alert" className="text-sm text-destructive">{estado.error}</p>}
        </div>

        <div className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <div>
            <label htmlFor="categoria" className="font-semibold">Tema</label>
            <input id="categoria" name="categoria" list="temas-blog" defaultValue={valores.categoria} className={campo} />
            <datalist id="temas-blog">
              {CATEGORIAS.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label htmlFor="etiquetas" className="font-semibold">Etiquetas</label>
            <input id="etiquetas" name="etiquetas" defaultValue={valores.etiquetas} placeholder="wordpress, precios, seo" className={campo} />
            <p className="mt-2 text-sm text-tinta-suave">Separadas por comas.</p>
          </div>
          <div>
            <label htmlFor="slug" className="font-semibold">Dirección</label>
            <input id="slug" name="slug" defaultValue={valores.slug} placeholder="Se genera a partir del título"
              aria-invalid={!!e.slug} className={campo} />
            <p className="mt-2 text-sm text-tinta-suave">Queda como /blog/tu-direccion.</p>
            {error("slug")}
          </div>
          <div>
            <label htmlFor="autor" className="font-semibold">Firma</label>
            <input id="autor" name="autor" defaultValue={valores.autor} className={campo} />
          </div>
          <div>
            <label htmlFor="imagenUrl" className="font-semibold">Imagen para redes (opcional)</label>
            <input id="imagenUrl" name="imagenUrl" defaultValue={valores.imagenUrl} placeholder="https://..." aria-invalid={!!e.imagenUrl} className={campo} />
            {error("imagenUrl")}
          </div>
        </div>

        <fieldset className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <legend className="sr-only">Cómo aparece en Google</legend>
          <p className="font-semibold">Cómo aparece en Google</p>
          <p className="text-sm text-tinta-suave">Opcional: si lo dejas vacío se usan el título y la entradilla.</p>
          <div>
            <label htmlFor="seoTitulo" className="font-semibold">Título SEO</label>
            <input id="seoTitulo" name="seoTitulo" maxLength={70} defaultValue={valores.seoTitulo} className={campo} />
          </div>
          <div>
            <label htmlFor="seoDescripcion" className="font-semibold">Descripción SEO</label>
            <textarea id="seoDescripcion" name="seoDescripcion" rows={3} maxLength={170} defaultValue={valores.seoDescripcion} className={campo} />
          </div>
        </fieldset>
      </div>
    </form>
  );
}
