// Tipos y utilidades de proyecto sin dependencias de servidor:
// se pueden importar desde componentes de cliente.
import { SERVICIOS, type TipoId } from "@/content/site";

export type ProyectoVista = {
  id: string;
  slug: string;
  titulo: string;
  categoria: TipoId;
  sector: string;
  resumen: string;
  seoTitulo: string | null;
  seoDescripcion: string | null;
  descripcion: string;
  reto: string | null;
  solucion: string | null;
  resultado: string | null;
  imagenUrl: string | null;
  imagenCompletaUrl: string | null;
  tecnologias: string[];
  urlDemo: string | null;
  urlRepo: string | null;
  destacado: boolean;
  publicado: boolean;
  orden: number;
};

const CATEGORIAS = new Set<string>(SERVICIOS.map((s) => s.id));

export const esCategoria = (v: string): v is TipoId => CATEGORIAS.has(v);

/** Texto alternativo descriptivo y con la marca, para SEO y accesibilidad. */
export function altProyecto(
  p: Pick<ProyectoVista, "titulo" | "categoria" | "sector">,
) {
  const servicio = SERVICIOS.find((s) => s.id === p.categoria);
  const tipo = servicio ? servicio.singular : "proyecto web";
  return `${p.titulo}: ${tipo} desarrollado por Epictecno${
    p.sector ? ` para el sector ${p.sector.toLowerCase()}` : ""
  }`;
}

export function crearSlug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Lo mínimo que necesita una tarjeta: es lo que viaja al navegador en carruseles y filtros. */
export type TarjetaVista = Pick<
  ProyectoVista,
  "slug" | "titulo" | "categoria" | "sector" | "resumen" | "imagenUrl" | "imagenCompletaUrl" | "tecnologias"
>;

export const aTarjeta = (p: ProyectoVista): TarjetaVista => ({
  slug: p.slug,
  titulo: p.titulo,
  categoria: p.categoria,
  sector: p.sector,
  resumen: p.resumen,
  imagenUrl: p.imagenUrl,
  imagenCompletaUrl: p.imagenCompletaUrl,
  tecnologias: p.tecnologias,
});
