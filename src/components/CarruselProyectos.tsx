"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { TarjetaProyecto } from "@/components/TarjetaProyecto";
import type { ProyectoVista } from "@/lib/proyecto-vista";

export function CarruselProyectos({ proyectos }: { proyectos: ProyectoVista[] }) {
  const pista = useRef<HTMLUListElement>(null);

  const mover = (dir: 1 | -1) => {
    const el = pista.current;
    if (!el) return;
    const tarjeta = el.querySelector("li");
    const paso = tarjeta ? tarjeta.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * paso, behavior: reducido ? "auto" : "smooth" });
  };

  const boton =
    "grid size-12 place-items-center rounded-full border border-tinta/20 bg-white transition-colors hover:border-cobalto hover:bg-cobalto hover:text-white";

  return (
    <div>
      <ul
        ref={pista}
        aria-label="Proyectos destacados"
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {proyectos.map((p) => (
          <li key={p.slug} className="w-[85%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]">
            <TarjetaProyecto proyecto={p} recorrido />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center gap-3">
        <button type="button" onClick={() => mover(-1)} className={boton}>
          <ChevronLeft className="size-5" aria-hidden />
          <span className="sr-only">Proyectos anteriores</span>
        </button>
        <button type="button" onClick={() => mover(1)} className={boton}>
          <ChevronRight className="size-5" aria-hidden />
          <span className="sr-only">Más proyectos</span>
        </button>
        <p className="ml-2 text-sm text-tinta-suave">Desliza para ver más</p>
      </div>
    </div>
  );
}
