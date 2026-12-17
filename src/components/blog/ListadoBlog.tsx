"use client";

import Link from "next/link";
import { useState } from "react";
import { medir } from "@/lib/medir";
import type { TarjetaArticulo } from "@/lib/blog";

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export function ListadoBlog({ articulos }: { articulos: TarjetaArticulo[] }) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = [...new Set(articulos.map((a) => a.categoria).filter(Boolean))].sort();
  const visibles = tema ? articulos.filter((a) => a.categoria === tema) : articulos;
  // Sin filtro, el artículo destacado (o el último) va arriba en grande.
  const primero = tema ? null : (visibles.find((a) => a.destacado) ?? visibles[0] ?? null);
  const resto = visibles.filter((a) => a !== primero);

  if (articulos.length === 0) {
    return <p className="rounded-3xl bg-white p-8 ring-1 ring-bruma">Pronto publicaremos los primeros artículos.</p>;
  }

  const chip =
    "min-h-11 rounded-full border border-tinta/20 bg-white px-4 py-2 font-medium transition-colors hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white";

  return (
    <>
      {temas.length > 1 && (
        <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!tema} onClick={() => setTema(null)} className={chip}>
            Todos
          </button>
          {temas.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tema === t}
              onClick={() => {
                setTema(t);
                medir("filtro_blog", { tema: t });
              }}
              className={chip}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {primero && (
        <Link
          href={`/blog/${primero.slug}`}
          className="group mt-10 block rounded-[2rem] bg-tinta p-8 text-white md:p-12"
        >
          <p className="text-white/70">
            {primero.categoria}
            <span className="mx-3 inline-block h-3 w-px bg-white/40 align-middle" aria-hidden />
            {primero.minutos} min de lectura
          </p>
          <h2 className="mt-4 max-w-4xl text-3xl font-semibold leading-tight md:text-5xl">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
              {primero.titulo}
            </span>
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-white/75">{primero.resumen}</p>
          <p className="mt-8 font-semibold">Leer el artículo</p>
        </Link>
      )}

      <p aria-live="polite" className="sr-only">
        {visibles.length} artículos
      </p>

      <ol className="mt-10 border-t border-tinta">
        {resto.map((a) => (
          <li key={a.slug} className="border-b border-bruma">
            <Link
              href={`/blog/${a.slug}`}
              className="group grid gap-2 py-7 md:grid-cols-[11rem_1fr] md:gap-10"
            >
              <div className="text-sm text-tinta-suave">
                <time dateTime={a.fecha}>{fecha(a.fecha)}</time>
                <p className="mt-1 font-medium text-tinta">{a.categoria}</p>
              </div>
              <div>
                <h2 className="text-2xl font-semibold leading-snug transition-colors group-hover:text-cobalto">
                  {a.titulo}
                </h2>
                <p className="mt-2 max-w-3xl text-tinta-suave">{a.resumen}</p>
                <p className="mt-3 text-sm text-tinta-suave">{a.minutos} min de lectura</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
