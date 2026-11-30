"use client";

import { useEffect } from "react";
import { medir } from "@/lib/medir";

/**
 * Mide los clics en enlaces de contacto (WhatsApp, email y teléfono) de toda
 * la web sin tener que marcar cada enlace. La ubicación sale del atributo
 * data-ubicacion más cercano o de la zona de la página.
 */
export function MedicionClics() {
  useEffect(() => {
    const alPulsar = (e: MouseEvent) => {
      const enlace = (e.target as Element | null)?.closest?.("a[href]");
      if (!(enlace instanceof HTMLAnchorElement)) return;
      const href = enlace.href;
      const evento = href.includes("wa.me/")
        ? "contacto_whatsapp"
        : href.startsWith("mailto:")
          ? "contacto_email"
          : href.startsWith("tel:")
            ? "contacto_telefono"
            : null;
      if (!evento) return;
      const marcado = enlace.closest<HTMLElement>("[data-ubicacion]")?.dataset.ubicacion;
      const zona = enlace.closest("header")
        ? "cabecera"
        : enlace.closest("footer")
          ? "pie"
          : "contenido";
      medir(evento, { ubicacion: marcado ?? zona, pagina: location.pathname });
    };
    document.addEventListener("click", alPulsar, { capture: true });
    return () => document.removeEventListener("click", alPulsar, { capture: true });
  }, []);
  return null;
}
