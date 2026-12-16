"use client";

import { AnimatePresence, m, MotionConfig } from "motion/react";
import { useState } from "react";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import { SERVICIOS, type TipoId } from "@/content/site";
import { medir } from "@/lib/medir";
import type { TarjetaVista } from "@/lib/proyecto-vista";

/** Etiquetas por las que se puede filtrar, en este orden; solo salen las que tenga algún proyecto. */
const TECNOLOGIAS_FILTRO = [
  "Frontend a medida",
  "Backend Java",
  "Next.js",
  "WordPress",
  "WooCommerce",
  "Shopify",
  "Elementor",
];

export function Portafolio({ proyectos }: { proyectos: TarjetaVista[] }) {
  const [filtro, setFiltro] = useState<TipoId | "todos">("todos");
  const [tecnologia, setTecnologia] = useState<string | null>(null);
  const tipos = SERVICIOS.filter((s) => proyectos.some((p) => p.categoria === s.id));
  const tecnologias = TECNOLOGIAS_FILTRO.filter((t) => proyectos.some((p) => p.tecnologias.includes(t)));
  const visibles = proyectos.filter(
    (p) => (filtro === "todos" || p.categoria === filtro) && (!tecnologia || p.tecnologias.includes(tecnologia)),
  );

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

      {tecnologias.length > 1 && (
        <div role="group" aria-label="Filtrar por tecnología" className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-tinta-suave">Tecnología</span>
          {tecnologias.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tecnologia === t}
              onClick={() => {
                const nueva = tecnologia === t ? null : t;
                setTecnologia(nueva);
                if (nueva) medir("filtro_portafolio", { tecnologia: nueva });
              }}
              className={`${chip} min-h-10 py-1.5 text-sm`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <p aria-live="polite" className="mt-6 text-tinta-suave">
        {visibles.length === 1 ? "1 proyecto" : `${visibles.length} proyectos`}
      </p>

      <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visibles.map((p, i) => (
            <m.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <TarjetaProyecto proyecto={p} nivel="h2" prioridad={i < 3} />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
