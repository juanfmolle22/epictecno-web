import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";
import { SERVICIOS } from "@/content/site";
import { Refrescar } from "@/components/admin/Refrescar";

export const metadata: Metadata = { title: "Chat" };
export const dynamic = "force-dynamic";

const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export default async function ChatPage() {
  await exigirAdmin();
  const conversaciones = await prisma.conversacion.findMany({
    orderBy: { ultimoMensaje: "desc" },
    take: 200,
    include: { mensajes: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  return (
    <>
      <Refrescar cada={15} />
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="subtitular">Chat</h1>
        <p className="text-sm text-tinta-suave">Se actualiza sola cada 15 segundos.</p>
      </div>
      {conversaciones.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-8 ring-1 ring-bruma">
          Todavía nadie ha pedido hablar con el equipo desde el chat. Cuando alguien
          lo haga, aparecerá aquí{process.env.CONTACT_EMAIL ? " y te llegará un aviso por email" : ""}.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-bruma overflow-hidden rounded-3xl bg-white ring-1 ring-bruma">
          {conversaciones.map((c) => {
            const ultimo = c.mensajes[0];
            const tema = SERVICIOS.find((s) => s.id === c.tema)?.titulo;
            return (
              <li key={c.id}>
                <Link
                  href={`/admin/chat/${c.id}`}
                  className="flex items-start gap-4 px-5 py-4 hover:bg-papel md:px-6"
                >
                  <span
                    aria-hidden
                    className={`mt-1 grid size-10 shrink-0 place-items-center rounded-full font-display font-bold ${
                      c.noLeidas ? "bg-cobalto text-white" : "bg-papel text-tinta-suave"
                    }`}
                  >
                    {(c.nombre || "?").charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`font-semibold ${c.noLeidas ? "" : "text-tinta/85"}`}>
                        {c.nombre || "Visitante"}
                        {!c.abierta && (
                          <span className="ml-2 rounded-full bg-papel px-2 py-0.5 text-xs font-medium text-tinta-suave">
                            Cerrada
                          </span>
                        )}
                      </span>
                      <time dateTime={c.ultimoMensaje.toISOString()} className="text-sm text-tinta-suave">
                        {fecha.format(c.ultimoMensaje)}
                      </time>
                    </span>
                    <span className="block truncate text-sm text-tinta-suave">
                      {[c.email, tema].filter(Boolean).join(" · ") || "Sin email"}
                    </span>
                    {ultimo && (
                      <span className={`mt-1 block truncate ${c.noLeidas ? "font-medium" : "text-tinta-suave"}`}>
                        {ultimo.autor === "equipo" ? "Tú: " : ""}
                        {ultimo.texto}
                      </span>
                    )}
                  </span>
                  {c.noLeidas > 0 && (
                    <span className="mt-1 grid min-w-6 place-items-center rounded-full bg-llama px-1.5 text-sm font-bold text-tinta">
                      {c.noLeidas}
                      <span className="sr-only"> sin leer</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
