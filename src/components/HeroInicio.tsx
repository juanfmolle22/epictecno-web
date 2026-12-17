import Link from "next/link";
import { Suspense } from "react";
import { TitularAnimado } from "@/components/TitularAnimado";
import { wa } from "@/content/site";
import { Lampara } from "@/components/Lampara";
import { NieveHero, RenoHero } from "@/components/Navidad";

type Props = { total: number };

export function HeroInicio({ total }: Props) {

  return (
    <>
      <section className="relative mx-3 mt-3 overflow-hidden rounded-[2rem] bg-tinta text-white md:mx-5 md:rounded-[2.75rem]">
        {/* Resplandor de fondo */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 top-1/2 size-[56rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(43,75,255,0.22)_0%,rgba(43,75,255,0.06)_40%,transparent_70%)]"
        />
        <NieveHero />
        <RenoHero />

        <div className="contenedor relative grid items-center gap-14 pb-20 pt-14 md:pb-28 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
          <div>
            <p className="font-medium text-white/75">
              Aceptando proyectos nuevos en España, Europa y América
            </p>
            <TitularAnimado
              texto="Desarrollo web, sistemas e integraciones a medida para empresas."
              className="titular mt-6 max-w-3xl text-[clamp(2.4rem,4.6vw,4.1rem)]! text-white"
            />
            <p className="mt-6 max-w-xl text-xl text-white/75">
              Webs corporativas, tiendas online, software a medida y conexiones
              entre tus herramientas, hechos por un equipo que te responde
              directamente.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
                className="boton bg-cobalto text-white shadow-[0_0_40px_-6px_rgba(43,75,255,0.95)] hover:bg-cobalto-oscuro"
              >
                Pedir presupuesto
              </a>
              <Link href="/portfolio" className="boton border border-white/25 text-white hover:bg-white/10">
                Ver los {total} proyectos
              </Link>
            </div>
          </div>

          <Suspense>
            <Lampara />
          </Suspense>
        </div>
      </section>
    </>
  );
}
