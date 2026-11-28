"use client";

import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { Code2, LayoutGrid, ShoppingBag } from "lucide-react";
import { TitularAnimado } from "@/components/TitularAnimado";
import { wa } from "@/content/site";
import { altProyecto, type ProyectoVista } from "@/lib/proyecto-vista";

type Props = {
  proyectos: ProyectoVista[];
  total: number;
  /** Retrato del equipo. Si existe, ocupa el centro en lugar de las capturas. */
  foto: string | null;
};

const flotar = (retraso: number, distancia = 10) => ({
  animate: { y: [0, -distancia, 0] },
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay: retraso },
});

function Etiqueta({
  icono,
  texto,
  className,
  retraso,
}: {
  icono: React.ReactNode;
  texto: string;
  className: string;
  retraso: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6 + retraso, type: "spring", stiffness: 220, damping: 20 }}
      className={`absolute z-20 ${className}`}
    >
      <motion.div
        {...flotar(retraso * 2, 8)}
        className="flex items-center gap-2 whitespace-nowrap rounded-2xl bg-tinta/80 px-3 py-2 text-xs font-semibold sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm text-white ring-1 ring-white/15 backdrop-blur-md"
      >
        <span className="grid size-7 place-items-center rounded-lg bg-cobalto sm:size-8">{icono}</span>
        {texto}
      </motion.div>
    </motion.div>
  );
}

export function HeroInicio({ proyectos, total, foto }: Props) {
  const [a, b, c] = proyectos;

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-tinta text-white">
        {/* Resplandor de fondo */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 top-1/2 size-[56rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(43,75,255,0.45)_0%,rgba(43,75,255,0.12)_40%,transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />

        <div className="contenedor relative grid items-center gap-14 pb-20 pt-14 md:pb-28 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
          <div>
            <p className="flex items-center gap-2.5 font-medium text-white/75">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8fa2ff] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full bg-[#8fa2ff]" />
              </span>
              Aceptando proyectos nuevos en España, Europa y América
            </p>
            <TitularAnimado
              texto="Desarrollo web y programación a medida."
              className="titular mt-6 max-w-3xl text-white"
            />
            <p className="mt-6 max-w-xl text-xl text-white/75">
              Tiendas online, webs corporativas y sistemas hechos por un equipo
              que te responde directamente. Rápidos, pensados para móvil y
              listos para vender.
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
                Ver proyectos
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
            {/* Anillo luminoso */}
            <motion.div
              aria-hidden
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-[6%] rounded-full border-2 border-cobalto shadow-[0_0_60px_8px_rgba(43,75,255,0.55),inset_0_0_60px_4px_rgba(43,75,255,0.35)]"
            />

            {foto ? (
              <motion.img
                src={foto}
                alt="Equipo de Epictecno, desarrollo web"
                width={900}
                height={1100}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2 }}
                className="absolute inset-x-[12%] bottom-0 z-10 h-[96%] w-[76%] object-cover object-top [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
              />
            ) : (
              [c, b, a].filter(Boolean).map((p, i) => {
                const pos = [
                  "left-[2%] top-[16%] w-[58%] -rotate-6",
                  "right-[2%] top-[10%] w-[58%] rotate-[5deg]",
                  "left-[18%] top-[30%] w-[64%] rotate-0",
                ][i];
                return (
                  <motion.figure
                    key={p.slug}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.25 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute z-10 ${pos}`}
                  >
                    <motion.div
                      {...flotar(i * 0.8, 12)}
                      className="overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/20"
                    >
                      <div className="flex items-center gap-1 border-b border-tinta/10 px-2.5 py-1.5">
                        <span className="size-1.5 rounded-full bg-bruma" />
                        <span className="size-1.5 rounded-full bg-bruma" />
                        <span className="size-1.5 rounded-full bg-bruma" />
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.imagenUrl!}
                        alt={altProyecto(p)}
                        width={1200}
                        height={900}
                        fetchPriority={i === 2 ? "high" : "auto"}
                        className="aspect-[4/3] w-full object-cover object-top"
                      />
                    </motion.div>
                  </motion.figure>
                );
              })
            )}

            <Etiqueta
              icono={<ShoppingBag className="size-4" aria-hidden />}
              texto="Tiendas online"
              className="left-0 top-[6%]"
              retraso={0}
            />
            <Etiqueta
              icono={<Code2 className="size-4" aria-hidden />}
              texto="Desarrollo a medida"
              className="right-0 top-[56%] sm:top-[52%]"
              retraso={0.2}
            />
            <Etiqueta
              icono={<LayoutGrid className="size-4" aria-hidden />}
              texto={`${total} proyectos publicados`}
              className="bottom-[4%] left-[6%]"
              retraso={0.4}
            />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
