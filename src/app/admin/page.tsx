import type { Metadata } from "next";
import Link from "next/link";
import { alternarPublicado, eliminarProyecto } from "./actions";
import { BotonEliminar } from "@/components/admin/BotonEliminar";
import { SERVICIOS } from "@/content/site";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Proyectos" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ guardado?: string }>;
}) {
  await exigirAdmin();
  const { guardado } = await searchParams;

  const [proyectos, sinLeer] = await Promise.all([
    prisma.proyecto.findMany({ orderBy: [{ orden: "asc" }, { createdAt: "desc" }] }),
    prisma.mensaje.count({ where: { leido: false } }),
  ]);
  const publicados = proyectos.filter((p) => p.publicado).length;
  const nombreCategoria = (id: string) =>
    SERVICIOS.find((s) => s.id === id)?.titulo ?? id;

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="subtitular">Proyectos</h1>
        <Link href="/admin/proyectos/nuevo" className="boton bg-cobalto text-white hover:bg-cobalto-oscuro">
          Añadir proyecto
        </Link>
      </div>

      {guardado && (
        <p role="status" className="mt-6 rounded-xl bg-white px-4 py-3 font-medium ring-1 ring-bruma">
          Proyecto guardado. La web ya muestra los cambios.
        </p>
      )}

      <p className="mt-6 text-tinta-suave">
        {proyectos.length} proyectos, {publicados} publicados y{" "}
        {proyectos.length - publicados} en borrador.{" "}
        <Link href="/admin/mensajes" className="font-medium text-cobalto hover:underline">
          {sinLeer === 1 ? "1 mensaje sin leer" : `${sinLeer} mensajes sin leer`}
        </Link>
      </p>

      {proyectos.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white p-8 ring-1 ring-bruma">
          Todavía no hay proyectos. Añade el primero para que aparezca en el
          portafolio.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-bruma rounded-3xl bg-white ring-1 ring-bruma">
          {proyectos.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
              {p.imagenUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.imagenUrl}
                  alt=""
                  width={96}
                  height={72}
                  loading="lazy"
                  className="h-[72px] w-24 shrink-0 rounded-lg object-cover object-top ring-1 ring-bruma"
                />
              ) : (
                <span className="grid h-[72px] w-24 shrink-0 place-items-center rounded-lg bg-papel text-xs text-tinta-suave">
                  Sin imagen
                </span>
              )}
              <div className="min-w-0 flex-1 basis-56">
                <h2 className="truncate font-body text-lg font-semibold tracking-normal">
                  {p.titulo}
                </h2>
                <p className="truncate text-sm text-tinta-suave">
                  {nombreCategoria(p.categoria)}
                  {p.sector ? `, ${p.sector}` : ""}
                  {p.destacado ? ". Destacado en portada" : ""}
                </p>
              </div>
              <form action={alternarPublicado.bind(null, p.id)}>
                <button
                  type="submit"
                  aria-pressed={p.publicado}
                  className="rounded-full border border-tinta/20 px-3 py-2 text-sm font-semibold aria-pressed:border-cobalto aria-pressed:bg-cobalto aria-pressed:text-white"
                >
                  {p.publicado ? "Publicado" : "Borrador"}
                </button>
              </form>
              <Link
                href={`/admin/proyectos/${p.id}`}
                className="rounded-full px-3 py-2 text-sm font-medium hover:bg-papel"
              >
                Editar<span className="sr-only"> {p.titulo}</span>
              </Link>
              <BotonEliminar accion={eliminarProyecto.bind(null, p.id)} nombre={p.titulo} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
