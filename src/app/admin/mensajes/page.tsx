import type { Metadata } from "next";
import { alternarLeido, eliminarMensaje } from "../actions";
import { BotonEliminar } from "@/components/admin/BotonEliminar";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Mensajes" };

const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export default async function MensajesPage() {
  await exigirAdmin();
  const mensajes = await prisma.mensaje.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <>
      <h1 className="subtitular mt-2">Mensajes</h1>
      {mensajes.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-8 ring-1 ring-bruma">
          Aún no ha llegado ningún mensaje desde el formulario de contacto.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {mensajes.map((m) => (
            <li key={m.id} className="rounded-3xl bg-white p-6 ring-1 ring-bruma">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-body text-lg font-semibold tracking-normal">
                  {!m.leido && (
                    <span className="mr-2 rounded-full bg-llama px-2 py-0.5 text-sm text-tinta">Nuevo</span>
                  )}
                  {m.nombre}
                </h2>
                <time dateTime={m.createdAt.toISOString()} className="text-sm text-tinta-suave">
                  {fecha.format(m.createdAt)}
                </time>
              </div>
              <a href={`mailto:${m.email}`} className="break-all font-medium text-cobalto hover:underline">
                {m.email}
              </a>
              <p className="mt-3 whitespace-pre-line break-words">{m.mensaje}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <form action={alternarLeido.bind(null, m.id)}>
                  <button type="submit" className="rounded-full border border-tinta/20 px-3 py-2 text-sm font-medium hover:bg-papel">
                    {m.leido ? "Marcar como no leído" : "Marcar como leído"}
                  </button>
                </form>
                <BotonEliminar accion={eliminarMensaje.bind(null, m.id)} nombre={`el mensaje de ${m.nombre}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
