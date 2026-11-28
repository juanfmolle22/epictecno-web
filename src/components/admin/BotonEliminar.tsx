"use client";

import { useState, useTransition } from "react";

/** Pide una segunda pulsación antes de borrar, sin diálogos del navegador. */
export function BotonEliminar({
  accion,
  nombre,
}: {
  accion: () => Promise<void>;
  nombre: string;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const [pendiente, iniciar] = useTransition();

  if (!confirmando) {
    return (
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="rounded-full px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
      >
        Eliminar<span className="sr-only"> {nombre}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={pendiente}
        onClick={() => iniciar(() => accion())}
        className="rounded-full bg-destructive px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pendiente ? "Eliminando" : "Sí, eliminar"}
      </button>
      <button
        type="button"
        onClick={() => setConfirmando(false)}
        className="rounded-full px-3 py-2 text-sm font-medium hover:bg-papel"
      >
        Cancelar
      </button>
    </span>
  );
}
