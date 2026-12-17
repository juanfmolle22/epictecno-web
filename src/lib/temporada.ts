"use client";

import { useSyncExternalStore } from "react";

/**
 * Decoración de Navidad: visible del 1 de diciembre al 6 de enero (Reyes),
 * según la fecha del visitante. Se decide en el navegador para que se apague
 * sola aunque la página esté en caché. Para quitarla del todo en enero, borra
 * este archivo y los componentes que lo importan (busca "temporada").
 */
export function esNavidad(d = new Date()) {
  const mes = d.getMonth();
  const dia = d.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}

const nada = () => () => {};

/** true solo en el navegador y en fechas de Navidad (en el servidor, false). */
export function useNavidad() {
  return useSyncExternalStore(nada, () => esNavidad(), () => false);
}
