"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Globe } from "lucide-react";
import { IDIOMAS, cambiarIdioma, idiomaActual, protegerReact, type CodigoIdioma } from "@/lib/traduccion";
import { medir } from "@/lib/medir";

const sinSuscripcion = () => () => {};
const useIdioma = () => useSyncExternalStore(sinSuscripcion, idiomaActual, () => "es" as CodigoIdioma);

/**
 * Botón con el idioma actual y lista desplegable. `variante="lista"` muestra
 * los idiomas en fila (para el menú del móvil).
 */
export function SelectorIdioma({ variante = "boton" }: { variante?: "boton" | "lista" }) {
  const actual = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const elegir = (codigo: CodigoIdioma) => {
    setAbierto(false);
    if (codigo === actual) return;
    medir("cambio_idioma", { idioma: codigo });
    cambiarIdioma(codigo);
  };

  if (variante === "lista") {
    return (
      <ul translate="no" className="notranslate flex flex-wrap gap-2" aria-label="Idioma de la web">
        {IDIOMAS.map((i) => (
          <li key={i.codigo}>
            <button
              type="button"
              lang={i.codigo}
              onClick={() => elegir(i.codigo)}
              aria-pressed={i.codigo === actual}
              className="min-h-11 rounded-full border border-white/20 px-4 py-2 font-medium text-white/85 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-tinta"
            >
              {i.nombre}
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const elegido = IDIOMAS.find((i) => i.codigo === actual) ?? IDIOMAS[0];

  return (
    <div ref={caja} translate="no" className="notranslate relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-haspopup="listbox"
        aria-label={`Idioma: ${elegido.nombre}. Cambiar idioma`}
        className="flex h-12 items-center gap-1.5 rounded-full border border-white/20 px-3.5 font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Globe className="size-[1.1rem]" aria-hidden />
        {elegido.corto}
      </button>
      {abierto && (
        <ul
          role="listbox"
          aria-label="Idioma de la web"
          className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-52 overflow-hidden rounded-2xl bg-white py-2 text-tinta shadow-[0_24px_50px_-20px_rgba(16,22,47,0.55)] ring-1 ring-bruma"
        >
          {IDIOMAS.map((i) => (
            <li key={i.codigo} role="option" aria-selected={i.codigo === actual}>
              <button
                type="button"
                lang={i.codigo}
                onClick={() => elegir(i.codigo)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left font-medium hover:bg-papel"
              >
                {i.nombre}
                {i.codigo === actual && <Check className="size-4 text-cobalto" aria-hidden />}
              </button>
            </li>
          ))}
          <li className="mt-1 border-t border-bruma px-4 pb-1 pt-2.5 text-xs leading-snug text-tinta-suave">
            Traducción automática de Google
          </li>
        </ul>
      )}
    </div>
  );
}

declare global {
  interface Window {
    iniciarTraductor?: () => void;
    google?: { translate?: { TranslateElement: new (o: object, id: string) => unknown } };
  }
}

/**
 * Carga el traductor de Google solo si hay un idioma elegido. Va una vez en
 * el layout. Oculta la barra de Google para que la web se vea igual.
 */
export function Traductor() {
  const actual = useIdioma();
  if (actual === "es") return null;
  return <CargarTraductor />;
}

// Google llama a esta función cuando su script termina de cargar.
if (typeof window !== "undefined") {
  window.iniciarTraductor = () => {
    const T = window.google?.translate?.TranslateElement;
    if (!T) return;
    new T(
      {
        pageLanguage: "es",
        includedLanguages: IDIOMAS.map((i) => i.codigo).join(","),
        autoDisplay: false,
      },
      "traductor-google",
    );
  };
}

function CargarTraductor() {
  useEffect(() => {
    protegerReact();
  }, []);

  return (
    <>
      <div id="traductor-google" hidden />
      <Script src="https://translate.google.com/translate_a/element.js?cb=iniciarTraductor" strategy="afterInteractive" />
    </>
  );
}
