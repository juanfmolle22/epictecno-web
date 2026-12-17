import type { Metadata } from "next";
import { TitularAnimado } from "@/components/TitularAnimado";
import { Cierre } from "@/components/Cierre";
import Link from "next/link";
import { AUTOR, COMPROMISOS, PROCESO, TECNOLOGIAS } from "@/content/site";

export const metadata: Metadata = {
  alternates: { canonical: "/nosotros" },
  title: "Quiénes somos: Juan Francisco Mollega y el equipo de Epictecno",
  description:
    "Epictecno es el estudio de desarrollo de Juan Francisco Mollega, desarrollador full stack: webs, tiendas online, sistemas a medida e integraciones para empresas de España, Europa y América.",
};


export default function NosotrosPage() {
  return (
    <>
      <section className="contenedor pb-16 pt-12 md:pb-24 md:pt-20">
        <TitularAnimado texto="Un equipo pequeño de desarrollo, cerca de tu negocio." className="titular max-w-5xl" />
        <div className="mt-10 grid gap-8 text-lg md:grid-cols-2 md:gap-14">
          <p>
            Epictecno es un equipo de desarrolladores y programadores. Nos
            dedicamos a una cosa: que los negocios tengan en internet
            herramientas que funcionan, ya sea una tienda que vende, una web que
            trae clientes o un sistema que ahorra horas de trabajo.
          </p>
          <p>
            Trabajamos en remoto con clientes de América y Europa. Elegimos la
            tecnología según el proyecto, no al revés: a veces lo mejor es un
            WordPress bien montado y otras veces hace falta programar desde
            cero.
          </p>
        </div>
      </section>

      <section id="fundador" className="contenedor pb-20 md:pb-28">
        <div className="grid gap-10 rounded-[2rem] bg-tinta p-8 text-white md:grid-cols-[1fr_1.3fr] md:p-12">
          <div>
            <p className="text-white/70">Quién está detrás</p>
            <h2 className="subtitular mt-2">{AUTOR.nombre}</h2>
            <p className="mt-3 text-lg text-white/80">{AUTOR.cargo}</p>
            <ul className="mt-6 flex flex-wrap gap-3">
              <li>
                <a href={AUTOR.perfiles[0]} target="_blank" rel="noopener noreferrer me" className="boton border border-white/30 text-white hover:bg-white/10">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={AUTOR.perfiles[1]} target="_blank" rel="noopener noreferrer me" className="boton border border-white/30 text-white hover:bg-white/10">
                  GitHub
                </a>
              </li>
              <li>
                <Link href="/blog" className="boton border border-white/30 text-white hover:bg-white/10">
                  Mi blog
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4 text-lg text-white/85">
            <p>
              Soy ingeniero en computación y desarrollador full stack. Fundé Epictecno para hacer
              webs, tiendas online y sistemas a medida para empresas de España, Europa y América,
              y sigo siendo quien atiende y programa cada proyecto.
            </p>
            <p>
              Trabajo con Java y Spring Boot, PHP y Laravel, JavaScript, React y Next.js, y con
              WordPress y WooCommerce cuando es la mejor opción. Me especializo en integrar
              sistemas entre sí y en automatizar procesos para que los negocios dejen de copiar
              datos a mano.
            </p>
            <p>
              Trabajo desde España, en remoto, en español, catalán e inglés. En el{" "}
              <Link href="/blog" className="underline">blog</Link> cuento lo que aprendo en cada
              proyecto.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-bruma bg-white">
        <div className="contenedor py-20 md:py-28">
          <h2 className="subtitular max-w-2xl">
            Lo que puedes esperar de nosotros.
          </h2>
          <ul className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {COMPROMISOS.map((c) => (
              <li key={c.titulo} className="border-t border-tinta pt-5">
                <h3 className="text-2xl font-semibold">{c.titulo}</h3>
                <p className="mt-3 text-tinta-suave">{c.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="contenedor py-20 md:py-28">
        <h2 className="subtitular max-w-2xl">Así es un proyecto con Epictecno.</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {PROCESO.map((paso, i) => (
            <li key={paso.titulo} className="border-t border-tinta pt-5">
              <span className="font-display text-5xl font-bold text-cobalto">
                {i + 1}
              </span>
              <h3 className="mt-4 text-2xl font-semibold">{paso.titulo}</h3>
              <p className="mt-3 text-tinta-suave">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-tinta text-white">
        <div className="contenedor py-20 md:py-24">
          <h2 className="subtitular max-w-2xl">Con qué trabajamos.</h2>
          <ul className="mt-10 flex flex-wrap gap-2">
            {TECNOLOGIAS.map((t) => (
              <li key={t} className="rounded-full border border-white/30 px-4 py-2 font-medium">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="pt-20 md:pt-28">
        <Cierre titulo="Pon cara al equipo: escríbenos y hablamos de tu proyecto." />
      </div>
    </>
  );
}
