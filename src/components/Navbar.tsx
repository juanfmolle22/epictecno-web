"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV, wa } from "@/content/site";
import { SelectorIdioma } from "@/components/SelectorIdioma";
import { LucesNavidad } from "@/components/Navidad";

export function Navbar() {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);

  const activo = (href: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === "/portfolio" && pathname.startsWith("/proyectos"));

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 md:px-5">
      <div className="relative rounded-[1.75rem] bg-tinta text-white shadow-[0_14px_40px_-18px_rgba(16,22,47,0.55)] ring-1 ring-white/10">
        <LucesNavidad />
        <nav
          aria-label="Principal"
          className="contenedor flex h-[4.5rem] items-center justify-between gap-6"
        >
          <Link href="/" onClick={() => setAbierto(false)} className="shrink-0">
            <Image
              src="/epictecno-logo.png"
              alt="Epictecno, desarrollo web"
              width={566}
              height={186}
              sizes="134px"
              priority
              className="h-11 w-auto invert"
            />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={activo(link.href) ? "page" : undefined}
                  className="rounded-full px-4 py-2 font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-tinta"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <div className="hidden lg:block">
              <SelectorIdioma />
            </div>
            <a
              href={wa()}
              target="_blank"
              rel="noopener noreferrer"
              className="boton hidden bg-cobalto text-white shadow-[0_0_28px_-4px_rgba(43,75,255,0.9)] hover:bg-cobalto-oscuro sm:inline-flex"
            >
              Pedir presupuesto
            </a>
            <button
              type="button"
              onClick={() => setAbierto((v) => !v)}
              aria-expanded={abierto}
              aria-controls="menu-movil"
              className="grid size-12 place-items-center rounded-full border border-white/20 lg:hidden"
            >
              {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
              <span className="sr-only">
                {abierto ? "Cerrar menú" : "Abrir menú"}
              </span>
            </button>
          </div>
        </nav>

        {abierto && (
          <div
            id="menu-movil"
            className="rounded-b-[1.75rem] border-t border-white/10 bg-tinta lg:hidden"
          >
            <ul className="contenedor flex flex-col py-4">
              {NAV.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setAbierto(false)}
                    aria-current={activo(link.href) ? "page" : undefined}
                    className="block border-b border-white/10 py-4 font-display text-2xl font-semibold aria-[current=page]:text-[#8fa2ff]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-5">
                <p className="mb-3 font-medium text-white/70">Idioma</p>
                <SelectorIdioma variante="lista" />
              </li>
              <li className="pt-5">
                <a
                  href={wa()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="boton w-full bg-cobalto text-white"
                >
                  Pedir presupuesto por WhatsApp
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
