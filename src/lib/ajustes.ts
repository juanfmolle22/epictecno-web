import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { INSTAGRAM, WHATSAPP_VISIBLE } from "@/content/site";

/** Ajustes del sitio editables desde /admin/ajustes. */
export const CAMPOS_AJUSTES = {
  "seo.titulo": "Epictecno | Desarrollo web y programación a medida",
  "seo.descripcion":
    "Desarrollo web a medida: tiendas online, webs corporativas, sistemas e integraciones. Un equipo de programadores con soporte directo en América y Europa.",
  "seo.google": "",
  "seo.bing": "",
  "analitica.ga": "G-W16LWMXD3C", // el que usaba el WordPress anterior
  "analitica.gtm": "",
  "analitica.pixel": "",
  "negocio.nombre": "Epictecno",
  "negocio.email": "",
  "negocio.telefono": WHATSAPP_VISIBLE,
  "negocio.ciudad": "",
  "negocio.region": "",
  "negocio.pais": "",
  "redes.instagram": INSTAGRAM,
  "redes.facebook": "",
  "redes.linkedin": "",
  "redes.github": "",
} as const;

export type ClaveAjuste = keyof typeof CAMPOS_AJUSTES;
export type Ajustes = Record<ClaveAjuste, string>;

export const getAjustes = cache(async (): Promise<Ajustes> => {
  const valores: Ajustes = { ...CAMPOS_AJUSTES };
  try {
    const filas = await prisma.ajuste.findMany({
      where: { clave: { in: Object.keys(CAMPOS_AJUSTES) } },
    });
    for (const f of filas) valores[f.clave as ClaveAjuste] = f.valor;
  } catch (e) {
    console.error("No se pudieron leer los ajustes; se usan los valores por defecto.", e);
  }
  return valores;
});

/** Perfiles sociales rellenados, para schema.org sameAs y el pie. */
export function redes(a: Ajustes) {
  return (
    [
      ["Instagram", a["redes.instagram"]],
      ["Facebook", a["redes.facebook"]],
      ["LinkedIn", a["redes.linkedin"]],
      ["GitHub", a["redes.github"]],
    ] as const
  ).filter(([, url]) => url);
}

/** Identificadores de medición que se cargan solo con consentimiento. */
export function seguimiento(a: Ajustes) {
  return {
    ga: a["analitica.ga"],
    gtm: a["analitica.gtm"],
    pixel: a["analitica.pixel"],
  };
}
export type Seguimiento = ReturnType<typeof seguimiento>;
