import Image from "next/image";
import Link from "next/link";
import { Esquema } from "@/components/Esquema";
import { altProyecto, type ProyectoVista } from "@/lib/proyecto-vista";

export function TarjetaProyecto({
  proyecto,
  nivel = "h3",
  recorrido = false,
  prioridad = false,
}: {
  proyecto: ProyectoVista;
  /** Nivel del encabezado según dónde se use la tarjeta. */
  nivel?: "h2" | "h3";
  /** Usa la captura completa y la desliza al pasar el cursor. */
  recorrido?: boolean;
  prioridad?: boolean;
}) {
  const Titulo = nivel;
  const conRecorrido = recorrido && !!proyecto.imagenCompletaUrl;
  const imagen = conRecorrido ? proyecto.imagenCompletaUrl : proyecto.imagenUrl;

  return (
    <Link
      href={`/proyectos/${proyecto.slug}`}
      className="group block h-full rounded-3xl bg-white p-3 ring-1 ring-bruma transition-shadow hover:shadow-[0_24px_50px_-28px_rgba(16,22,47,0.5)]"
    >
      {imagen ? (
        <div className="overflow-hidden rounded-2xl ring-1 ring-bruma">
          <Image
            src={imagen}
            alt={altProyecto(proyecto)}
            width={1200}
            height={900}
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 46vw, 400px"
            loading={prioridad ? "eager" : "lazy"}
            className={`aspect-[4/3] w-full object-cover ${
              conRecorrido
                ? "captura-recorrido"
                : "object-top transition-transform duration-700 group-hover:scale-[1.04]"
            }`}
          />
        </div>
      ) : (
        <Esquema tipo={proyecto.categoria} etiquetas={false} />
      )}
      <div className="px-3 pb-3 pt-5">
        {proyecto.sector && (
          <p className="text-sm text-tinta-suave">{proyecto.sector}</p>
        )}
        <Titulo className="mt-1 text-2xl font-semibold transition-colors group-hover:text-cobalto">
          {proyecto.titulo}
        </Titulo>
        <p className="mt-2 line-clamp-3 text-tinta-suave">{proyecto.resumen}</p>
        {proyecto.tecnologias.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {proyecto.tecnologias.map((t) => (
              <li key={t} className="rounded-full bg-papel px-3 py-1 text-sm font-medium">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
