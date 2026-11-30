import Link from "next/link";
import { Boxes, Gauge, LayoutTemplate, Plug, ShoppingBag } from "lucide-react";
import { Revelar } from "@/components/Revelar";
import { SERVICIOS, rutaServicio, type TipoId } from "@/content/site";

const ICONOS: Record<TipoId, React.ComponentType<{ className?: string }>> = {
  tienda: ShoppingBag,
  web: LayoutTemplate,
  sistema: Boxes,
  integracion: Plug,
  mejora: Gauge,
};

export function TarjetasServicios() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {SERVICIOS.map((s, i) => {
        const Icono = ICONOS[s.id];
        const grande = i < 2;
        return (
          <li key={s.id} className={grande ? "lg:col-span-3" : "lg:col-span-2"}>
            <Revelar retraso={i * 0.06} className="h-full">
              <Link
                href={rutaServicio(s)}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-7 ring-1 ring-bruma transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-24px_rgba(43,75,255,0.55)] hover:ring-cobalto md:p-8"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-cobalto/0 blur-3xl transition-colors duration-500 group-hover:bg-cobalto/20"
                />
                <span className="grid size-14 place-items-center rounded-2xl bg-cobalto/10 text-cobalto transition-colors group-hover:bg-cobalto group-hover:text-white">
                  <Icono className="size-7" />
                </span>
                <h3 className={`mt-6 font-semibold ${grande ? "text-3xl" : "text-2xl"}`}>
                  {s.titulo}
                </h3>
                <p className="mt-3 text-tinta-suave">{s.resumen}</p>
                <p className="mt-auto pt-6 text-sm font-medium text-tinta/70">
                  {s.tecnologias.slice(0, 4).join(", ")}
                </p>
              </Link>
            </Revelar>
          </li>
        );
      })}
    </ul>
  );
}
