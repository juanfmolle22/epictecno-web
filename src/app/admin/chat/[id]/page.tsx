import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";
import { aVista } from "@/lib/chat";
import { SERVICIOS } from "@/content/site";
import { alternarChatAbierto, eliminarChat } from "../../actions";
import { BotonEliminar } from "@/components/admin/BotonEliminar";
import { HiloChat } from "@/components/admin/HiloChat";

export const metadata: Metadata = { title: "Conversación" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export default async function ConversacionPage({ params }: Props) {
  await exigirAdmin();
  const { id } = await params;
  const c = await prisma.conversacion.findUnique({
    where: { id },
    include: { mensajes: { orderBy: { createdAt: "asc" }, take: 500 } },
  });
  if (!c) notFound();
  if (c.noLeidas > 0) await prisma.conversacion.update({ where: { id }, data: { noLeidas: 0 } });
  const tema = SERVICIOS.find((s) => s.id === c.tema)?.titulo;

  return (
    <>
      <Link
        href="/admin/chat"
        className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium text-tinta-suave hover:text-tinta"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Todas las conversaciones
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <HiloChat
          id={c.id}
          nombre={c.nombre || "Visitante"}
          inicial={c.mensajes.map(aVista)}
          abierta={c.abierta}
        />

        <aside className="space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-bruma">
          <div>
            <h1 className="font-display text-2xl font-semibold">{c.nombre || "Visitante"}</h1>
            {c.email ? (
              <a href={`mailto:${c.email}`} className="break-all font-medium text-cobalto hover:underline">
                {c.email}
              </a>
            ) : (
              <p className="text-sm text-tinta-suave">No dejó email: solo verá tu respuesta si vuelve a la web.</p>
            )}
          </div>
          <dl className="space-y-2 text-sm">
            {tema && (
              <div>
                <dt className="text-tinta-suave">Interés</dt>
                <dd className="font-medium">{tema}</dd>
              </div>
            )}
            {c.pagina && (
              <div>
                <dt className="text-tinta-suave">Escribió desde</dt>
                <dd className="font-medium break-all">{c.pagina}</dd>
              </div>
            )}
            <div>
              <dt className="text-tinta-suave">Empezó</dt>
              <dd className="font-medium">{fecha.format(c.createdAt)}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2 border-t border-bruma pt-4">
            <form action={alternarChatAbierto.bind(null, c.id)}>
              <button type="submit" className="rounded-full border border-tinta/20 px-3 py-2 text-sm font-medium hover:bg-papel">
                {c.abierta ? "Cerrar conversación" : "Reabrir"}
              </button>
            </form>
            <BotonEliminar accion={eliminarChat.bind(null, c.id)} nombre={`la conversación con ${c.nombre || "este visitante"}`} />
          </div>
        </aside>
      </div>
    </>
  );
}
