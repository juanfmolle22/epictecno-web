"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

type Mensaje = { id: string; autor: "visitante" | "equipo" | "bot"; texto: string; fecha: string };

const hora = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

/** Hilo de una conversación en el panel: se actualiza cada 4 segundos. */
export function HiloChat({
  id,
  nombre,
  inicial,
  abierta,
}: {
  id: string;
  nombre: string;
  inicial: Mensaje[];
  abierta: boolean;
}) {
  const [mensajes, setMensajes] = useState(inicial);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [enLinea, setEnLinea] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const ultima = useRef(inicial.at(-1)?.fecha ?? null);

  const fusionar = useCallback((nuevos: Mensaje[]) => {
    if (!nuevos.length) return;
    setMensajes((v) => {
      const ids = new Set(v.map((m) => m.id));
      const extra = nuevos.filter((m) => !ids.has(m.id));
      return extra.length ? [...v, ...extra] : v;
    });
    ultima.current = nuevos.at(-1)!.fecha;
  }, []);

  useEffect(() => {
    const consultar = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const desde = ultima.current ? `?desde=${encodeURIComponent(ultima.current)}` : "";
        const r = await fetch(`/api/admin/chat/${id}${desde}`, { cache: "no-store" });
        if (!r.ok) return;
        const datos = await r.json();
        fusionar(datos.mensajes);
        setEnLinea(Date.now() - new Date(datos.vistoVisitante).getTime() < 45_000);
      } catch {
        /* se reintenta */
      }
    };
    void consultar();
    const t = window.setInterval(consultar, 4000);
    return () => clearInterval(t);
  }, [id, fusionar]);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes]);

  async function enviar(e?: React.FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    setError("");
    try {
      const r = await fetch(`/api/admin/chat/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: t }),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(res.error ?? "No se pudo enviar.");
        return;
      }
      setTexto("");
      fusionar([res.mensaje]);
    } catch {
      setError("Sin conexión. Vuelve a intentarlo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="flex h-[min(44rem,calc(100svh-12rem))] min-h-[28rem] flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-bruma">
      <header className="flex items-center justify-between gap-3 border-b border-bruma px-5 py-3">
        <p className="font-semibold">Conversación con {nombre}</p>
        <p className="flex items-center gap-2 text-sm text-tinta-suave">
          <span className={`size-2.5 rounded-full ${enLinea ? "bg-[#3ddc84]" : "bg-bruma"}`} aria-hidden />
          {enLinea ? "En la web ahora" : "No está en la web"}
        </p>
      </header>
      <div ref={lista} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-papel px-4 py-5 md:px-6">
        {mensajes.map((m) => {
          const nuestro = m.autor !== "visitante";
          return (
            <div key={m.id} className={`flex flex-col ${nuestro ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[80%] whitespace-pre-line break-words rounded-2xl px-3.5 py-2.5 leading-snug ${
                  m.autor === "equipo"
                    ? "rounded-br-md bg-cobalto text-white"
                    : m.autor === "bot"
                      ? "rounded-br-md bg-white text-tinta-suave ring-1 ring-bruma"
                      : "rounded-bl-md bg-tinta text-white"
                }`}
              >
                {m.texto}
              </div>
              <span className="mx-1 mt-1 text-xs text-tinta-suave">
                {m.autor === "bot" ? "Asistente · " : m.autor === "equipo" ? "Tú · " : ""}
                {hora.format(new Date(m.fecha))}
              </span>
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="mx-4 mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <form onSubmit={enviar} className="flex items-end gap-2 border-t border-bruma p-3">
        <label htmlFor="respuesta" className="sr-only">
          Tu respuesta
        </label>
        <textarea
          id="respuesta"
          value={texto}
          onChange={(e) => setTexto(e.target.value.slice(0, 2000))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void enviar();
            }
          }}
          rows={1}
          placeholder={abierta ? `Responder a ${nombre}…` : "Conversación cerrada: al responder se reabre"}
          className="max-h-40 min-h-12 flex-1 resize-none rounded-2xl bg-papel px-4 py-3 [field-sizing:content] focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalto"
        />
        <button
          type="submit"
          disabled={!texto.trim() || enviando}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-cobalto text-white hover:bg-cobalto-oscuro disabled:bg-bruma disabled:text-tinta-suave"
        >
          <ArrowUp className="size-5" aria-hidden />
          <span className="sr-only">Enviar respuesta</span>
        </button>
      </form>
    </section>
  );
}
