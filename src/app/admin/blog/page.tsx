import type { Metadata } from "next";
import Link from "next/link";
import { alternarPublicadoArticulo, eliminarArticulo } from "./actions";
import { BotonEliminar } from "@/components/admin/BotonEliminar";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Blog" };

const fecha = (d: Date) =>
  new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" }).format(d);

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ guardado?: string }>;
}) {
  await exigirAdmin();
  const { guardado } = await searchParams;
  const articulos = await prisma.articulo.findMany({ orderBy: { publicadoEn: "desc" } });
  const ahora = new Date();
  const publicados = articulos.filter((a) => a.publicado && a.publicadoEn <= ahora).length;

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="subtitular">Blog</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/blog" className="boton border border-tinta/25 hover:bg-white">
            Ver el blog
          </Link>
          <Link href="/admin/blog/nuevo" className="boton bg-cobalto text-white hover:bg-cobalto-oscuro">
            Escribir artículo
          </Link>
        </div>
      </div>

      {guardado && (
        <p role="status" className="mt-6 rounded-xl bg-white px-4 py-3 font-medium ring-1 ring-bruma">
          Artículo guardado. El blog ya muestra los cambios.
        </p>
      )}

      <p className="mt-6 text-tinta-suave">
        {articulos.length} artículos, {publicados} visibles en la web.
      </p>

      {articulos.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white p-8 ring-1 ring-bruma">
          Todavía no hay artículos. Escribe el primero.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-bruma rounded-3xl bg-white ring-1 ring-bruma">
          {articulos.map((a) => {
            const programado = a.publicado && a.publicadoEn > ahora;
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                <div className="min-w-0 flex-1 basis-64">
                  <h2 className="font-body text-lg font-semibold tracking-normal">{a.titulo}</h2>
                  <p className="text-sm text-tinta-suave">
                    {fecha(a.publicadoEn)}
                    {a.categoria ? `, ${a.categoria}` : ""}
                    {a.destacado ? ". Destacado" : ""}
                    {programado ? ". Programado" : ""}
                  </p>
                </div>
                <form action={alternarPublicadoArticulo.bind(null, a.id)}>
                  <button
                    type="submit"
                    aria-pressed={a.publicado}
                    className="rounded-full border border-tinta/20 px-3 py-2 text-sm font-semibold aria-pressed:border-cobalto aria-pressed:bg-cobalto aria-pressed:text-white"
                  >
                    {a.publicado ? "Publicado" : "Borrador"}
                  </button>
                </form>
                {a.publicado && !programado && (
                  <Link href={`/blog/${a.slug}`} className="rounded-full px-3 py-2 text-sm font-medium hover:bg-papel">
                    Ver<span className="sr-only"> {a.titulo}</span>
                  </Link>
                )}
                <Link href={`/admin/blog/${a.id}`} className="rounded-full px-3 py-2 text-sm font-medium hover:bg-papel">
                  Editar<span className="sr-only"> {a.titulo}</span>
                </Link>
                <BotonEliminar accion={eliminarArticulo.bind(null, a.id)} nombre={a.titulo} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
