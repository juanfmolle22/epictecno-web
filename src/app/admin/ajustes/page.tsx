import type { Metadata } from "next";
import { FormularioAjustes } from "@/components/admin/FormularioAjustes";
import { getAjustes } from "@/lib/ajustes";
import { exigirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Ajustes SEO" };

export default async function AjustesPage() {
  await exigirAdmin();
  const ajustes = await getAjustes();
  return (
    <>
      <h1 className="subtitular mt-2">Ajustes SEO y datos del negocio</h1>
      <p className="mt-4 max-w-2xl text-tinta-suave">
        Estos datos alimentan los resultados de Google: el título y la
        descripción de la web, la ficha de empresa (schema.org) y los perfiles
        sociales enlazados.
      </p>
      <FormularioAjustes valores={ajustes} />
    </>
  );
}
