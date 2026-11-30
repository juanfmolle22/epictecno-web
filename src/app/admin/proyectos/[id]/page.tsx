import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guardarProyecto } from "../../actions";
import { FormularioProyecto } from "@/components/admin/FormularioProyecto";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Editar proyecto" };

export default async function EditarProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirAdmin();
  const { id } = await params;
  const p = await prisma.proyecto.findUnique({ where: { id } });
  if (!p) notFound();

  return (
    <>
      <h1 className="subtitular mt-2">Editar {p.titulo}</h1>
      <FormularioProyecto
        accion={guardarProyecto.bind(null, p.id)}
        subidaActiva={!!process.env.BLOB_READ_WRITE_TOKEN}
        valores={{
          titulo: p.titulo, slug: p.slug, categoria: p.categoria, sector: p.sector,
          resumen: p.resumen, descripcion: p.descripcion,
          seoTitulo: p.seoTitulo ?? "", seoDescripcion: p.seoDescripcion ?? "",
          reto: p.reto ?? "", solucion: p.solucion ?? "", resultado: p.resultado ?? "",
          tecnologias: p.tecnologias.join(", "),
          urlDemo: p.urlDemo ?? "", urlRepo: p.urlRepo ?? "",
          destacado: p.destacado, publicado: p.publicado, orden: p.orden,
          imagenUrl: p.imagenUrl,
        }}
      />
    </>
  );
}
