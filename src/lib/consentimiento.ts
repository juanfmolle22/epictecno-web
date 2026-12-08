"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CLAVE, VERSION, VIGENCIA_DIAS } from "@/lib/consentimiento-base";

/**
 * Consentimiento de cookies por categorías, como pide la guía de la AEPD:
 * - las técnicas no necesitan permiso y no se guardan aquí;
 * - analítica (Google Analytics) y publicidad (píxel de Meta) se aceptan por separado;
 * - la elección caduca a los 12 meses y se vuelve a preguntar;
 * - si cambian las categorías o los proveedores, se sube VERSION y se vuelve a preguntar.
 */
export type Preferencias = { analitica: boolean; publicidad: boolean };
type Guardado = Preferencias & { v: number; fecha: string };

const EVENTO = "epictecno-consentimiento";

/** Lee el valor bruto (texto): useSyncExternalStore necesita una instantánea estable. */
function leerBruto(): string | null {
  try {
    return window.localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

export function interpretar(bruto: string | null): Guardado | null {
  if (!bruto) return null;
  try {
    const g = JSON.parse(bruto) as Partial<Guardado>;
    if (g.v !== VERSION || typeof g.fecha !== "string") return null;
    const dias = (Date.now() - new Date(g.fecha).getTime()) / 86_400_000;
    if (!(dias >= 0 && dias < VIGENCIA_DIAS)) return null;
    return { v: g.v, fecha: g.fecha, analitica: g.analitica === true, publicidad: g.publicidad === true };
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

/** Preferencias guardadas; null si no hay elección válida. En el servidor, "pendiente". */
export function usePreferencias(): Preferencias | null | "pendiente" {
  const bruto = useSyncExternalStore(suscribir, leerBruto, () => "pendiente");
  return useMemo(() => {
    if (bruto === "pendiente") return "pendiente";
    const g = interpretar(bruto);
    return g ? { analitica: g.analitica, publicidad: g.publicidad } : null;
  }, [bruto]);
}

/** Guarda la elección. Si se retira un permiso ya concedido, recarga para descargar las etiquetas. */
export function guardarPreferencias(p: Preferencias) {
  const antes = interpretar(leerBruto());
  const guardado: Guardado = { v: VERSION, fecha: new Date().toISOString(), ...p };
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(guardado));
    window.localStorage.removeItem("epictecno-cookies"); // formato anterior
  } catch {
    // Sin almacenamiento la elección dura lo que la visita.
  }
  document.documentElement.dataset.cookies = "decidido";
  window.dispatchEvent(new Event(EVENTO));
  const retira = antes && ((antes.analitica && !p.analitica) || (antes.publicidad && !p.publicidad));
  if (retira) window.location.reload();
}

/** Vuelve a mostrar el aviso con la configuración abierta. */
export const EVENTO_ABRIR = "epictecno-cookies-abrir";
export function abrirConfiguracion() {
  delete document.documentElement.dataset.cookies;
  window.dispatchEvent(new Event(EVENTO_ABRIR));
}
