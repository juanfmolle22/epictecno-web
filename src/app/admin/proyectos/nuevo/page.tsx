import type { Metadata } from "next";
import { guardarProyecto } from "../../actions";
import { FormularioProyecto } from "@/components/admin/FormularioProyecto";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Añadir proyecto" };

export default async function NuevoProyectoPage() {
  await exigirAdmin();
  return (
    <>
      <h1 className="subtitular mt-2">Añadir proyecto</h1>
      <FormularioProyecto
        accion={guardarProyecto.bind(null, null)}
        subidaActiva={!!process.env.BLOB_READ_WRITE_TOKEN}
        valores={{
          titulo: "", slug: "", categoria: "web", sector: "", resumen: "", seoTitulo: "", seoDescripcion: "", reto: "", solucion: "", resultado: "", 
          descripcion: "", tecnologias: "", urlDemo: "", urlRepo: "",
          destacado: false, publicado: true, orden: 0, imagenUrl: null,
        }}
      />
    </>
  );
}
