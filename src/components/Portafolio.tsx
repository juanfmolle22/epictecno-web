"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import { SERVICIOS, type TipoId } from "@/content/site";
import { medir } from "@/lib/medir";
import type { ProyectoVista } from "@/lib/proyecto-vista";

export function Portafolio({ proyectos }: { proyectos: ProyectoVista[] }) {
  const [filtro, setFiltro] = useState<TipoId | "todos">("todos");
  const tipos = SERVICIOS.filter((s) => proyectos.some((p) => p.categoria === s.id));
  const visibles =
    filtro === "todos" ? proyectos : proyectos.filter((p) => p.categoria === filtro);

  const chip =
    "min-h-11 rounded-full border border-tinta/20 bg-white px-4 py-2 font-medium transition-colors hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white";

  if (proyectos.length === 0) {
    return (
      <p className="rounded-3xl bg-white p-8 ring-1 ring-bruma">
        Estamos preparando los proyectos de esta sección. Mientras tanto,
        escríbenos y te enseñamos trabajos parecidos al tuyo.
      </p>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label="Filtrar por tipo de proyecto" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={filtro === "todos"}
          onClick={() => setFiltro("todos")}
          className={chip}
        >
          Todos
        </button>
        {tipos.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={filtro === s.id}
            onClick={() => {
              setFiltro(s.id);
              medir("filtro_portafolio", { categoria: s.id });
            }}
            className={chip}
          >
            {s.titulo}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-6 text-tinta-suave">
        {visibles.length === 1 ? "1 proyecto" : `${visibles.length} proyectos`}
      </p>

      <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visibles.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <TarjetaProyecto proyecto={p} nivel="h2" prioridad={i < 3} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
