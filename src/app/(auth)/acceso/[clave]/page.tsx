import { notFound } from "next/navigation";
import { FormularioLogin } from "@/components/acceso/FormularioLogin";
import { claveValida } from "@/lib/panel";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ clave: string }> };

export default async function AccesoPage({ params }: Props) {
  const { clave } = await params;
  if (!claveValida(clave)) notFound();
  return <FormularioLogin base={`/acceso/${clave}`} />;
}
