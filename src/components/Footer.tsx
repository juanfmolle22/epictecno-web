import Image from "next/image";
import Link from "next/link";
import { NAV, wa } from "@/content/site";
import { FelicitacionNavidad } from "@/components/Navidad";
import { PAGINAS_SERVICIO } from "@/content/paginas-servicio";
import { CambiarCookies } from "@/components/Consentimiento";
import { redes, type Ajustes } from "@/lib/ajustes";

export function Footer({ ajustes }: { ajustes: Ajustes }) {
  return (
    <footer className="bg-tinta text-white">
      <div className="contenedor grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image
            src="/epictecno-logo.png"
            alt="Epictecno, desarrollo web"
            width={566}
            height={186}
            sizes="134px"
            className="h-11 w-auto invert"
          />
          <p className="mt-5 max-w-xs text-white/70">
            Desarrollo web y programación a medida, con soporte directo en
            América y Europa.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/60">Servicios</p>
          <ul className="mt-4 space-y-2.5">
            {PAGINAS_SERVICIO.map((s) => (
              <li key={s.slug}>
                <Link href={`/servicios/${s.slug}`} className="hover:underline">
                  {s.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/60">Epictecno</p>
          <ul className="mt-4 space-y-2.5">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/60">Contacto</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                WhatsApp {ajustes["negocio.telefono"]}
              </a>
            </li>
            {ajustes["negocio.email"] && (
              <li>
                <a href={`mailto:${ajustes["negocio.email"]}`} className="break-all hover:underline">
                  {ajustes["negocio.email"]}
                </a>
              </li>
            )}
            {redes(ajustes).map(([nombre, url]) => (
              <li key={nombre}>
                <a href={url} target="_blank" rel="noopener noreferrer me" className="hover:underline">
                  {nombre}
                </a>
              </li>
            ))}
            <li>
              <Link href="/contacto" className="hover:underline">
                Formulario de contacto
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="contenedor flex flex-wrap items-center gap-x-6 gap-y-2 py-6 pb-24 text-sm text-white/60 md:pb-6">
          <FelicitacionNavidad />
          <p>© {new Date().getFullYear()} {ajustes["negocio.nombre"]}. Todos los derechos reservados.</p>
          <Link href="/aviso-legal" className="hover:underline">
            Aviso legal
          </Link>
          <Link href="/politica-de-privacidad" className="hover:underline">
            Privacidad
          </Link>
          <Link href="/politica-de-cookies" className="hover:underline">
            Cookies
          </Link>
          <CambiarCookies />
        </div>
      </div>
    </footer>
  );
}
