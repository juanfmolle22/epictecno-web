"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Esquema } from "@/components/Esquema";
import { SERVICIOS, rutaServicio, wa, type TipoId } from "@/content/site";

/** Proyectos que no encajan en ningún servicio concreto. */
const OTRO = {
  titulo: "Otro servicio o proyecto personalizado",
  resumen:
    "Si lo que necesitas no aparece en la lista, cuéntanoslo: estudiamos la idea y te proponemos cómo hacerla.",
  incluye: [
    "Primera conversación para entender la idea",
    "Propuesta técnica con alcance, precio y fechas",
    "Desarrollo con entregas que puedes probar",
    "Soporte después de publicar",
  ],
  tecnologias: ["PHP", "JavaScript", "React", "Node.js", "bases de datos SQL"],
  mensaje: "Hola Epictecno, tengo un proyecto que no encaja en vuestra lista. Os cuento:",
  slug: "",
};

/** Selector de la portada: eliges qué necesitas y el boceto se recoloca. */
export function Lanzador() {
  const [tipo, setTipo] = useState<TipoId | "otro">("tienda");
  const servicio = SERVICIOS.find((s) => s.id === tipo) ?? OTRO;
  const esOtro = tipo === "otro";

  return (
    <div>
      <div
        role="group"
        aria-label="Qué necesitas"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="mr-1 font-display text-xl font-semibold">Necesito</span>
        {SERVICIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === tipo}
            onClick={() => setTipo(s.id)}
            className="min-h-11 rounded-full border border-tinta/20 bg-white px-4 py-2 font-medium transition-colors hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white"
          >
            {s.necesito}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={esOtro}
          onClick={() => setTipo("otro")}
          className="min-h-11 rounded-full border border-dashed border-tinta/30 bg-white px-4 py-2 font-medium transition-colors hover:border-tinta aria-pressed:border-solid aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white"
        >
          algo distinto, a medida
        </button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Esquema tipo={esOtro ? "sistema" : (tipo as TipoId)} entrada className="shadow-[0_30px_60px_-30px_rgba(16,22,47,0.45)]" />

        <div
          aria-live="polite"
          className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-bruma md:p-7"
        >
          <h3 className="font-display text-2xl font-semibold md:text-[1.75rem]">
            {servicio.titulo}
          </h3>
          <p className="mt-2 text-tinta-suave">{servicio.resumen}</p>
          <ul className="mt-5 space-y-2.5">
            {servicio.incluye.slice(0, 4).map((item) => (
              <li key={item} className="flex gap-2.5 leading-snug">
                <Check className="mt-0.5 size-5 shrink-0 text-cobalto" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-tinta-suave">
            Trabajamos con {servicio.tecnologias.join(", ")}.
          </p>
          <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
            <a
              href={wa(servicio.mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              className="boton bg-cobalto text-white hover:bg-cobalto-oscuro"
            >
              Pedir presupuesto
            </a>
            <Link
              href={esOtro ? "/servicios" : rutaServicio(servicio)}
              className="boton border border-tinta/25 hover:bg-papel"
            >
              {esOtro ? "Ver todos los servicios" : "Ver el servicio"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
