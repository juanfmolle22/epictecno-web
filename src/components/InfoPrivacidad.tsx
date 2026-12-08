import Link from "next/link";

/**
 * Primera capa de información sobre protección de datos (RGPD, art. 13),
 * debajo de cada formulario. El detalle está en la política de privacidad.
 */
export function InfoPrivacidad({ finalidad, oscuro = false }: { finalidad: string; oscuro?: boolean }) {
  return (
    <details className={`mt-6 text-xs ${oscuro ? "text-white/65" : "text-tinta-suave"}`}>
      <summary className="cursor-pointer font-semibold">Información básica sobre protección de datos</summary>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="font-semibold">Responsable</dt>
        <dd>Epictecno</dd>
        <dt className="font-semibold">Finalidad</dt>
        <dd>{finalidad[0].toUpperCase() + finalidad.slice(1)}.</dd>
        <dt className="font-semibold">Legitimación</dt>
        <dd>Tu consentimiento y, si pides presupuesto, las medidas previas a un contrato.</dd>
        <dt className="font-semibold">Destinatarios</dt>
        <dd>No se ceden a terceros. Los guardan proveedores técnicos con garantías del RGPD.</dd>
        <dt className="font-semibold">Derechos</dt>
        <dd>Acceder, rectificar, suprimir, oponerte, limitar y portar tus datos.</dd>
      </dl>
      <p className="mt-2">
        Más información en la{" "}
        <Link href="/politica-de-privacidad" className="underline">
          política de privacidad
        </Link>
        .
      </p>
    </details>
  );
}
