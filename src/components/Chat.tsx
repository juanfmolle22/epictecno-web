"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, m } from "motion/react";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { Antispam } from "@/components/Antispam";
import { HUMANO, NODOS, TEXTO_HUMANO } from "@/content/chat";
import { wa } from "@/content/site";
import { medir } from "@/lib/medir";
import { InfoPrivacidad } from "@/components/InfoPrivacidad";

type Autor = "visitante" | "equipo" | "bot";
type Item = {
  id: string;
  autor: Autor;
  texto: string;
  fecha?: string;
  enlace?: { href: string; texto: string };
};
type Fase = "bot" | "datos" | "conversacion";

const CLAVE = "epictecno-chat";
const SONDEO_ABIERTO = 4000;
const SONDEO_CERRADO = 30000;

function leerGuardado(): { token: string; nombre: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    return v && /^[a-f0-9]{64}$/.test(v.token) ? v : null;
  } catch {
    return null;
  }
}
function guardar(v: { token: string; nombre: string } | null) {
  try {
    if (v) localStorage.setItem(CLAVE, JSON.stringify(v));
    else localStorage.removeItem(CLAVE);
  } catch {
    /* almacenamiento bloqueado: el chat funciona mientras la página siga abierta */
  }
}

const hora = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" });
let contador = 0;
const idLocal = () => `l${++contador}`;

/**
 * Chat de la web: primero responde un asistente con opciones guiadas y, cuando
 * el visitante lo pide, la conversación pasa al panel del equipo (/admin/chat).
 */
export function Chat() {
  const idTitulo = useId();
  const [abierto, setAbierto] = useState(false);
  const [fase, setFase] = useState<Fase>("bot");
  const [items, setItems] = useState<Item[]>([]);
  const [opciones, setOpciones] = useState<string[]>([]);
  const [escribiendo, setEscribiendo] = useState(false);
  const [texto, setTexto] = useState("");
  const [pendiente, setPendiente] = useState(""); // lo que escribió antes de dejar sus datos
  const [tema, setTema] = useState("");
  const [sesion, setSesion] = useState<{ token: string; nombre: string } | null>(null);
  const [sinLeer, setSinLeer] = useState(0);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cerrada, setCerrada] = useState(false);
  const [invitacion, setInvitacion] = useState(false);

  const lista = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLTextAreaElement>(null);
  const ultimaFecha = useRef<string | null>(null);
  const abiertoRef = useRef(abierto);
  const temporizadores = useRef<number[]>([]);

  useEffect(() => {
    abiertoRef.current = abierto;
  }, [abierto]);

  // ---------- Asistente ----------
  const responder = useCallback((idNodo: string) => {
    const nodo = NODOS[idNodo];
    if (!nodo) return;
    if (nodo.tema) setTema(nodo.tema);
    setOpciones([]);
    setEscribiendo(true);
    nodo.mensajes.forEach((m, i) => {
      const t = window.setTimeout(() => {
        const ultimo = i === nodo.mensajes.length - 1;
        setItems((v) => [
          ...v,
          { id: idLocal(), autor: "bot", texto: m, ...(ultimo && nodo.enlace ? { enlace: nodo.enlace } : {}) },
        ]);
        if (ultimo) {
          setEscribiendo(false);
          setOpciones(nodo.opciones);
        }
      }, 450 + i * 650);
      temporizadores.current.push(t);
    });
  }, []);

  useEffect(() => {
    const t = temporizadores.current;
    return () => t.forEach(clearTimeout);
  }, []);

  // ---------- Conversación con el equipo ----------
  const fusionar = useCallback((nuevos: Item[]) => {
    if (nuevos.length === 0) return;
    setItems((v) => {
      const vistos = new Set(v.map((m) => m.id));
      const añadir = nuevos.filter((m) => !vistos.has(m.id));
      return añadir.length ? [...v, ...añadir] : v;
    });
    const ultima = nuevos[nuevos.length - 1]?.fecha;
    if (ultima) ultimaFecha.current = ultima;
  }, []);

  const consultar = useCallback(
    async (token: string, completo = false) => {
      const desde = !completo && ultimaFecha.current ? `?desde=${encodeURIComponent(ultimaFecha.current)}` : "";
      try {
        const r = await fetch(`/api/chat${desde}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (r.status === 404) {
          guardar(null);
          setSesion(null);
          return;
        }
        if (!r.ok) return;
        const datos = (await r.json()) as { mensajes: Item[]; abierta: boolean };
        setCerrada(!datos.abierta);
        if (!abiertoRef.current) {
          const vistos = ultimaFecha.current;
          const delEquipo = datos.mensajes.filter((m) => m.autor === "equipo" && (!vistos || m.fecha! > vistos));
          if (!completo && delEquipo.length) setSinLeer((n) => n + delEquipo.length);
        }
        fusionar(datos.mensajes);
      } catch {
        /* sin conexión: se reintenta en el siguiente sondeo */
      }
    },
    [fusionar],
  );

  // Al cargar: ¿había una conversación abierta en este navegador?
  useEffect(() => {
    const guardado = leerGuardado();
    if (!guardado) return;
    queueMicrotask(() => {
      setSesion(guardado);
      setFase("conversacion");
      void consultar(guardado.token, true);
    });
  }, [consultar]);

  // Sondeo: rápido con el chat abierto, lento con él cerrado y solo con la pestaña visible.
  useEffect(() => {
    if (!sesion) return;
    const intervalo = window.setInterval(
      () => {
        if (document.visibilityState === "visible") void consultar(sesion.token);
      },
      abierto ? SONDEO_ABIERTO : SONDEO_CERRADO,
    );
    return () => clearInterval(intervalo);
  }, [sesion, abierto, consultar]);

  // Abrir el chat desde un enlace (?chat=abrir), por ejemplo el del email de respuesta.
  useEffect(() => {
    const abrirDesdeEnlace = () => {
      if (new URLSearchParams(location.search).get("chat") === "abrir") abrir();
    };
    const t = window.setTimeout(abrirDesdeEnlace, 300);
    // Invitación discreta una vez por sesión, solo en pantallas grandes.
    const t2 = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem("epictecno-chat-invitado") || !matchMedia("(min-width: 768px)").matches) return;
        sessionStorage.setItem("epictecno-chat-invitado", "1");
      } catch {
        return;
      }
      if (!abiertoRef.current) setInvitacion(true);
    }, 25000);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mantener la vista abajo del todo: con cada mensaje nuevo y mientras las
  // burbujas terminan de crecer (animación, saltos de línea, fuentes...).
  const pegado = useRef(true);
  useEffect(() => {
    pegado.current = true;
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items, escribiendo, opciones, fase, abierto]);

  useEffect(() => {
    if (!abierto) return;
    const el = lista.current;
    const contenido = el?.firstElementChild;
    if (!el || !contenido) return;
    const bajar = () => {
      if (pegado.current) el.scrollTop = el.scrollHeight;
    };
    const alDesplazar = () => {
      pegado.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    };
    const observador = new ResizeObserver(bajar);
    observador.observe(contenido);
    observador.observe(el);
    el.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      observador.disconnect();
      el.removeEventListener("scroll", alDesplazar);
    };
  }, [abierto]);

  function abrir() {
    setAbierto(true);
    setInvitacion(false);
    setSinLeer(0);
    medir("chat_abierto");
    if (items.length === 0 && !leerGuardado()) responder("inicio");
    window.setTimeout(() => entrada.current?.focus({ preventScroll: true }), 250);
  }

  function cerrar() {
    setAbierto(false);
  }

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto]);

  function elegir(idOpcion: string) {
    const nodo = NODOS[idOpcion];
    const etiqueta = idOpcion === HUMANO ? TEXTO_HUMANO : nodo?.boton ?? idOpcion;
    medir("chat_opcion", { opcion: idOpcion });
    setItems((v) => [...v, { id: idLocal(), autor: "visitante", texto: etiqueta }]);
    setOpciones([]);
    if (idOpcion === HUMANO) pasarAlEquipo();
    else responder(idOpcion);
  }

  function pasarAlEquipo(textoInicial = "") {
    if (sesion) return;
    setPendiente(textoInicial);
    setEscribiendo(true);
    const t = window.setTimeout(() => {
      setEscribiendo(false);
      setItems((v) => [
        ...v,
        {
          id: idLocal(),
          autor: "bot",
          texto: textoInicial
            ? "Te paso con el equipo. Déjanos tu nombre y, si quieres, tu email: así te avisamos de la respuesta aunque cierres la página."
            : "Perfecto, te paso con el equipo. ¿Cómo te llamas? Si nos dejas tu email, te avisamos de la respuesta aunque cierres la página.",
        },
      ]);
      setFase("datos");
    }, 500);
    temporizadores.current.push(t);
  }

  async function empezar(datos: { nombre: string; email: string; turnstile: string; trampa: string; inicio: number }) {
    setError("");
    setEnviando(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: datos.nombre,
          email: datos.email,
          texto: pendiente,
          tema,
          pagina: location.pathname,
          turnstile: datos.turnstile,
          empresa_web: datos.trampa,
          t_inicio: datos.inicio,
          privacidad: true, // el formulario no se envía sin marcar la casilla
          historial: items.map((m) => ({ autor: m.autor, texto: m.texto })),
        }),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(res.error ?? "No se pudo abrir el chat. Prueba de nuevo o escríbenos por WhatsApp.");
        return false;
      }
      const nueva = { token: res.token as string, nombre: datos.nombre };
      guardar(nueva);
      setSesion(nueva);
      setFase("conversacion");
      setPendiente("");
      setCerrada(false);
      medir("generate_lead", { canal: "chat" });
      // Sustituimos lo local por lo guardado en el servidor (mismos mensajes, con su id).
      ultimaFecha.current = null;
      setItems([]);
      fusionar(res.mensajes as Item[]);
      setItems((v) => [
        ...v,
        {
          id: "aviso-equipo",
          autor: "bot",
          texto: `Gracias, ${datos.nombre}. Ya está en manos del equipo: te respondemos aquí mismo${
            datos.email ? " y, si no estás, te llega por email" : ""
          }.`,
        },
      ]);
      return true;
    } catch {
      setError("Sin conexión. Revisa tu internet y vuelve a probar.");
      return false;
    } finally {
      setEnviando(false);
    }
  }

  async function enviar(e?: React.FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;

    if (!sesion) {
      // Escribe antes de hablar con nadie: lo guardamos y pedimos sus datos.
      setItems((v) => [...v, { id: idLocal(), autor: "visitante", texto: t }]);
      setTexto("");
      setOpciones([]);
      if (fase === "datos") setPendiente((p) => (p ? `${p}\n${t}` : t));
      else pasarAlEquipo(t);
      return;
    }

    setEnviando(true);
    setError("");
    const provisional: Item = { id: idLocal(), autor: "visitante", texto: t, fecha: new Date().toISOString() };
    setItems((v) => [...v, provisional]);
    setTexto("");
    try {
      const r = await fetch("/api/chat/mensajes", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sesion.token}` },
        body: JSON.stringify({ texto: t }),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) {
        setItems((v) => v.filter((m) => m.id !== provisional.id));
        setTexto(t);
        setError(res.error ?? "No se pudo enviar. Vuelve a intentarlo.");
        if (r.status === 409) setCerrada(true);
        return;
      }
      medir("chat_mensaje");
      setItems((v) => v.map((m) => (m.id === provisional.id ? res.mensaje : m)));
      ultimaFecha.current = res.mensaje.fecha;
    } catch {
      setItems((v) => v.filter((m) => m.id !== provisional.id));
      setTexto(t);
      setError("Sin conexión. Vuelve a intentarlo.");
    } finally {
      setEnviando(false);
    }
  }

  function nuevaConversacion() {
    guardar(null);
    setSesion(null);
    setCerrada(false);
    setFase("bot");
    setItems([]);
    ultimaFecha.current = null;
    responder("inicio");
  }

  const bloqueado = cerrada && fase === "conversacion";

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-ubicacion="chat"
        className={`fixed bottom-5 left-5 flex flex-col items-start gap-3 md:bottom-7 md:left-7 ${abierto ? "z-[60]" : "z-40"}`}
      >
        <AnimatePresence>
          {invitacion && !abierto && (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative max-w-64 rounded-2xl rounded-bl-md bg-white py-3 pl-4 pr-9 text-tinta shadow-[0_18px_40px_-18px_rgba(16,22,47,0.55)] ring-1 ring-bruma"
            >
              <button type="button" onClick={abrir} className="text-left font-medium leading-snug">
                ¿Tienes un proyecto en mente? Cuéntanoslo por aquí.
              </button>
              <button
                type="button"
                onClick={() => setInvitacion(false)}
                className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full text-tinta-suave hover:bg-papel"
              >
                <X className="size-4" aria-hidden />
                <span className="sr-only">Cerrar invitación</span>
              </button>
            </m.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {abierto && (
            <m.section
              id="chat-epictecno"
              role="dialog"
              aria-labelledby={idTitulo}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              style={{ transformOrigin: "bottom left" }}
              className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-papel sm:static sm:h-[min(38rem,calc(100svh-8rem))] sm:w-[24rem] sm:rounded-3xl sm:shadow-[0_30px_70px_-25px_rgba(16,22,47,0.6)] sm:ring-1 sm:ring-tinta/10"
            >
              <header className="relative flex items-center gap-3 overflow-hidden bg-tinta px-4 py-3.5 text-white">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-[radial-gradient(circle,rgba(43,75,255,0.55),transparent_65%)]"
                />
                <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-cobalto font-display text-lg font-bold">
                  E
                  <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-[#3ddc84] ring-2 ring-tinta" />
                </span>
                <div className="relative min-w-0 flex-1">
                  <h2 id={idTitulo} className="font-display text-lg font-semibold leading-tight tracking-normal">
                    Epictecno
                  </h2>
                  <p className="truncate text-sm text-white/70">Te responde quien programa</p>
                </div>
                <a
                  href={wa()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative grid size-10 place-items-center rounded-full text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <svg viewBox="0 0 32 32" aria-hidden className="size-5 fill-current">
                    <path d="M16 3C8.83 3 3 8.83 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16 29c7.17 0 13-5.83 13-13S23.17 3 16 3Zm0 23.6c-1.96 0-3.88-.53-5.56-1.52l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.56 10.56 0 0 1 5.4 16C5.4 10.15 10.16 5.4 16 5.4c5.85 0 10.6 4.75 10.6 10.6 0 5.85-4.75 10.6-10.6 10.6Zm5.81-7.94c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.35-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.46.21 2 .13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
                  </svg>
                  <span className="sr-only">Seguir por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={cerrar}
                  className="relative grid size-10 place-items-center rounded-full text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-5" aria-hidden />
                  <span className="sr-only">Cerrar el chat</span>
                </button>
              </header>

              <div
                ref={lista}
                role="log"
                aria-live="polite"
                aria-label="Mensajes"
                className="flex-1 overflow-y-auto overscroll-contain px-4 py-5"
              >
                <div className="space-y-2">
                {items.map((m, i) => (
                  <Burbuja key={m.id} item={m} agrupado={i > 0 && items[i - 1].autor === m.autor} />
                ))}
                {escribiendo && <Escribiendo />}

                {opciones.length > 0 && !escribiendo && (
                  <m.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-wrap justify-end gap-2 pt-2"
                    aria-label="Respuestas sugeridas"
                  >
                    {opciones.map((o) => (
                      <li key={o}>
                        <button
                          type="button"
                          onClick={() => elegir(o)}
                          className={`min-h-10 rounded-full px-3.5 py-2 text-left text-[0.95rem] font-medium leading-tight transition-colors ${
                            o === HUMANO
                              ? "bg-tinta text-white hover:bg-cobalto"
                              : "bg-white text-cobalto ring-1 ring-cobalto/30 hover:bg-cobalto hover:text-white hover:ring-cobalto"
                          }`}
                        >
                          {o === HUMANO ? TEXTO_HUMANO : NODOS[o]?.boton}
                        </button>
                      </li>
                    ))}
                  </m.ul>
                )}

                {fase === "datos" && !sesion && (
                  <FormularioDatos enviando={enviando} onEnviar={empezar} />
                )}

                {bloqueado && (
                  <div className="rounded-2xl bg-white p-4 text-center ring-1 ring-bruma">
                    <p className="text-sm text-tinta-suave">El equipo ha cerrado esta conversación.</p>
                    <button
                      type="button"
                      onClick={nuevaConversacion}
                      className="mt-2 font-semibold text-cobalto hover:underline"
                    >
                      Empezar una nueva
                    </button>
                  </div>
                )}
                </div>
              </div>

              {error && (
                <p role="alert" className="mx-4 mb-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <form
                onSubmit={enviar}
                className="flex items-end gap-2 border-t border-bruma bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
              >
                <label htmlFor="chat-texto" className="sr-only">
                  Escribe tu mensaje
                </label>
                <textarea
                  id="chat-texto"
                  ref={entrada}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value.slice(0, 2000))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void enviar();
                    }
                  }}
                  disabled={bloqueado}
                  rows={1}
                  placeholder={sesion ? "Escribe al equipo…" : "Escribe tu pregunta…"}
                  className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl bg-papel px-4 py-2.5 text-tinta [field-sizing:content] placeholder:text-tinta-suave/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalto disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!texto.trim() || enviando || bloqueado}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-cobalto text-white transition-colors hover:bg-cobalto-oscuro disabled:bg-bruma disabled:text-tinta-suave"
                >
                  <ArrowUp className="size-5" aria-hidden />
                  <span className="sr-only">Enviar</span>
                </button>
              </form>
            </m.section>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => (abierto ? cerrar() : abrir())}
          aria-expanded={abierto}
          aria-controls="chat-epictecno"
          className={`relative items-center gap-2 rounded-full bg-tinta p-4 text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45),0_0_30px_-8px_rgba(43,75,255,0.8)] ring-1 ring-white/10 transition-transform hover:scale-105 ${
            abierto ? "hidden sm:flex" : "flex"
          }`}
        >
          {abierto ? <X className="size-7" aria-hidden /> : <MessageCircle className="size-7" aria-hidden />}
          <span className="sr-only md:not-sr-only md:pr-1 md:font-semibold">{abierto ? "Cerrar chat" : "¿Hablamos?"}</span>
          {sinLeer > 0 && !abierto && (
            <span className="absolute -right-1 -top-1 grid min-w-6 place-items-center rounded-full bg-llama px-1.5 text-sm font-bold text-tinta ring-2 ring-white">
              {sinLeer}
              <span className="sr-only"> mensajes nuevos</span>
            </span>
          )}
        </button>
      </div>
    </MotionConfig>
  );
}

function Burbuja({ item, agrupado }: { item: Item; agrupado: boolean }) {
  const mio = item.autor === "visitante";
  return (
    <m.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex flex-col ${mio ? "items-end" : "items-start"} ${agrupado ? "" : "pt-2"}`}
    >
      {!agrupado && item.autor === "equipo" && (
        <span className="mb-1 ml-1 text-xs font-semibold text-cobalto">Equipo Epictecno</span>
      )}
      <div
        className={`max-w-[85%] whitespace-pre-line break-words rounded-2xl px-3.5 py-2.5 leading-snug ${
          mio
            ? "rounded-br-md bg-cobalto text-white"
            : item.autor === "equipo"
              ? "rounded-bl-md bg-tinta text-white"
              : "rounded-bl-md bg-white text-tinta ring-1 ring-bruma"
        }`}
      >
        {item.texto}
        {item.enlace && (
          <Link
            href={item.enlace.href}
            className="mt-2 block font-semibold text-cobalto underline decoration-cobalto/30 underline-offset-4 hover:decoration-cobalto"
          >
            {item.enlace.texto}
          </Link>
        )}
      </div>
      {item.fecha && item.autor !== "bot" && (
        <time dateTime={item.fecha} className="mx-1 mt-1 text-xs text-tinta-suave">
          {hora.format(new Date(item.fecha))}
        </time>
      )}
    </m.div>
  );
}

function Escribiendo() {
  return (
    <div className="flex pt-2" aria-label="El asistente está escribiendo">
      <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 ring-1 ring-bruma">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 animate-bounce rounded-full bg-tinta-suave/60 motion-reduce:animate-none"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function FormularioDatos({
  enviando,
  onEnviar,
}: {
  enviando: boolean;
  onEnviar: (d: { nombre: string; email: string; turnstile: string; trampa: string; inicio: number }) => Promise<boolean>;
}) {
  const [turnstile, setTurnstile] = useState("");
  const [intento, setIntento] = useState(0);
  const [inicio] = useState(() => Date.now());
  const campo =
    "mt-1 w-full rounded-xl border border-input bg-white px-3 py-2.5 text-tinta focus:border-cobalto focus:outline-none";

  return (
    <m.form
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const ok = await onEnviar({
          nombre: String(fd.get("nombre") ?? "").trim(),
          email: String(fd.get("email") ?? "").trim(),
          turnstile,
          trampa: String(fd.get("empresa_web") ?? ""),
          inicio,
        });
        if (!ok) setIntento((n) => n + 1);
      }}
      className="relative mt-2 rounded-2xl bg-white p-4 ring-1 ring-bruma"
    >
      <label className="block text-sm font-semibold">
        Nombre
        <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" className={campo} />
      </label>
      <label className="mt-3 block text-sm font-semibold">
        Email <span className="font-normal text-tinta-suave">(opcional)</span>
        <input name="email" type="email" maxLength={200} autoComplete="email" className={campo} />
      </label>
      <label className="mt-3 flex items-start gap-2 text-sm">
        <input type="checkbox" name="privacidad" value="si" required className="mt-0.5 size-4 shrink-0 accent-cobalto" />
        <span>
          Acepto la{" "}
          <Link href="/politica-de-privacidad" className="text-cobalto underline">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      <Antispam onToken={setTurnstile} reinicio={intento} />
      <button
        type="submit"
        disabled={enviando}
        className="boton mt-4 min-h-11 w-full bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60"
      >
        {enviando ? "Conectando" : "Hablar con el equipo"}
      </button>
      <InfoPrivacidad finalidad="atender tu consulta por el chat y avisarte por email de nuestras respuestas si nos lo dejas" />
    </m.form>
  );
}
