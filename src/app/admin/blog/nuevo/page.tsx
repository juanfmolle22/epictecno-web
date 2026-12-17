import type { Metadata } from "next";
import { guardarArticulo } from "../actions";
import { FormularioArticulo } from "@/components/admin/FormularioArticulo";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Escribir artículo" };

export default async function NuevoArticuloPage() {
  await exigirAdmin();
  return (
    <>
      <h1 className="subtitular mt-2">Escribir artículo</h1>
      <FormularioArticulo
        accion={guardarArticulo.bind(null, null)}
        valores={{
          titulo: "", slug: "", resumen: "", contenido: "", categoria: "", etiquetas: "",
          seoTitulo: "", seoDescripcion: "", imagenUrl: "", autor: "Juan Francisco Mollega",
          publicado: true, destacado: false, publicadoEn: "",
        }}
      />
    </>
  );
}
