import { notFound } from "next/navigation";
import { FormularioRestablecer } from "@/components/acceso/FormularioRestablecer";
import { claveValida } from "@/lib/panel";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ clave: string; token: string }> };

export default async function RestablecerPage({ params }: Props) {
  const { clave, token } = await params;
  if (!claveValida(clave) || !/^[a-f0-9]{64}$/.test(token)) notFound();
  return <FormularioRestablecer base={`/acceso/${clave}`} token={token} />;
}
