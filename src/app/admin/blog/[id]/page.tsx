import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guardarArticulo } from "../actions";
import { FormularioArticulo } from "@/components/admin/FormularioArticulo";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Editar artículo" };

/** Fecha para <input type="datetime-local"> en hora de Madrid. */
function aLocal(d: Date) {
  const p = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Madrid",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(d);
  return p.replace(" ", "T");
}

export default async function EditarArticuloPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const a = await prisma.articulo.findUnique({ where: { id } });
  if (!a) notFound();

  return (
    <>
      <h1 className="subtitular mt-2">Editar artículo</h1>
      <FormularioArticulo
        accion={guardarArticulo.bind(null, a.id)}
        valores={{
          titulo: a.titulo, slug: a.slug, resumen: a.resumen, contenido: a.contenido,
          categoria: a.categoria, etiquetas: a.etiquetas.join(", "),
          seoTitulo: a.seoTitulo ?? "", seoDescripcion: a.seoDescripcion ?? "",
          imagenUrl: a.imagenUrl ?? "", autor: a.autor,
          publicado: a.publicado, destacado: a.destacado, publicadoEn: aLocal(a.publicadoEn),
        }}
      />
    </>
  );
}
