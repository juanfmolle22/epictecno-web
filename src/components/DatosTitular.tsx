import type { Ajustes } from "@/lib/ajustes";

/** Ficha del titular para las páginas legales. Los datos vacíos en el panel no se muestran. */
export function DatosTitular({ ajustes: a }: { ajustes: Ajustes }) {
  const filas = [
    ["Titular", a["legal.titular"]],
    ["NIF", a["legal.nif"]],
    ["Domicilio", a["legal.domicilio"]],
    ["Nombre comercial", a["negocio.nombre"]],
    ["Email", a["legal.email"] || a["negocio.email"]],
    ["Teléfono", a["negocio.telefono"]],
    ["Web", "epictecno.com"],
  ].filter(([, v]) => v);
  return (
    <dl className="mt-4 divide-y divide-bruma border-y border-bruma">
      {filas.map(([k, v]) => (
        <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
          <dt className="font-semibold">{k}</dt>
          <dd className="text-tinta-suave">
            {k === "Email" ? (
              <a href={`mailto:${v}`} className="text-cobalto underline">
                {v}
              </a>
            ) : (
              v
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
