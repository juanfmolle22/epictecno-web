import { notFound } from "next/navigation";
import { FormularioRecuperar } from "@/components/acceso/FormularioRecuperar";
import { claveValida } from "@/lib/panel";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ clave: string }> };

export default async function RecuperarPage({ params }: Props) {
  const { clave } = await params;
  if (!claveValida(clave)) notFound();
  return <FormularioRecuperar base={`/acceso/${clave}`} />;
}
