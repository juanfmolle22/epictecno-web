"use client";

import { useSyncExternalStore } from "react";

export type Decision = "aceptado" | "rechazado" | null;

const CLAVE = "epictecno-cookies";
const EVENTO = "epictecno-cookies";

function leer(): Decision {
  try {
    const v = window.localStorage.getItem(CLAVE);
    return v === "aceptado" || v === "rechazado" ? v : null;
  } catch {
    return null;
  }
}

function suscribir(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

/** Decisión del visitante sobre las cookies. En el servidor vale "pendiente". */
export function useDecision(): Decision | "pendiente" {
  return useSyncExternalStore(suscribir, leer, () => "pendiente" as const);
}

export function decidir(valor: Decision) {
  try {
    if (valor) window.localStorage.setItem(CLAVE, valor);
    else window.localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento la decisión dura lo que la visita.
  }
  // El aviso se oculta por CSS con este atributo (ver SCRIPT_DECISION).
  if (valor) document.documentElement.dataset.cookies = valor;
  else delete document.documentElement.dataset.cookies;
  window.dispatchEvent(new Event(EVENTO));
}
