"use client";

import { useActionState } from "react";
import { guardarAjustes, type EstadoAjustes } from "@/app/admin/actions";
import type { Ajustes, ClaveAjuste } from "@/lib/ajustes";

const campo =
  "mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto aria-[invalid=true]:border-destructive";

const GRUPOS: {
  titulo: string;
  texto: string;
  campos: { clave: ClaveAjuste; etiqueta: string; ayuda?: string; largo?: boolean; tipo?: string }[];
}[] = [
  {
    titulo: "Google",
    texto: "Lo que se muestra en la página de inicio dentro de los resultados de búsqueda.",
    campos: [
      { clave: "seo.titulo", etiqueta: "Título de la web", ayuda: "Hasta 60 caracteres se ven completos." },
      { clave: "seo.descripcion", etiqueta: "Descripción de la web", ayuda: "Entre 120 y 160 caracteres.", largo: true },
      {
        clave: "seo.google",
        etiqueta: "Verificación de Google Search Console",
        ayuda: "En Search Console elige el método «Etiqueta HTML» y pega aquí la etiqueta o solo el código.",
      },
      {
        clave: "seo.bing",
        etiqueta: "Verificación de Bing Webmaster Tools",
        ayuda: "Pega la etiqueta meta msvalidate.01 o solo el código.",
      },
      {
        clave: "seo.facebook",
        etiqueta: "Verificación del dominio en Meta (Facebook)",
        ayuda:
          "En Meta Business Suite > Seguridad > Dominios elige «Agregar una metaetiqueta» y pega aquí la etiqueta o solo el código.",
      },
    ],
  },
  {
    titulo: "Medición y publicidad",
    texto:
      "Solo se cargan cuando el visitante acepta las cookies. Si usas Tag Manager, configura Analytics dentro de él y deja vacío el campo de Analytics para no medir dos veces.",
    campos: [
      {
        clave: "analitica.gtm",
        etiqueta: "Google Tag Manager",
        ayuda:
          "Formato GTM-XXXXXXX. Con Tag Manager puesto, Analytics se carga desde el contenedor y la web solo envía los eventos (formularios, chat, WhatsApp).",
      },
      {
        clave: "analitica.ga",
        etiqueta: "Google Analytics 4",
        ayuda:
          "ID de medición, formato G-XXXXXXXXXX. Se usa directamente solo si no hay Tag Manager; si lo hay, configúralo dentro del contenedor.",
      },
      {
        clave: "analitica.pixel",
        etiqueta: "Píxel de Meta (Facebook e Instagram)",
        ayuda: "Identificador del conjunto de datos, solo números. Se carga tras aceptar las cookies.",
      },
    ],
  },
  {
    titulo: "Datos del negocio",
    texto: "Forman la ficha de empresa que leen Google y otros buscadores. Deja vacío lo que no quieras publicar.",
    campos: [
      { clave: "negocio.nombre", etiqueta: "Nombre" },
      { clave: "negocio.email", etiqueta: "Email de contacto", tipo: "email" },
      { clave: "negocio.telefono", etiqueta: "Teléfono", tipo: "tel" },
      { clave: "negocio.ciudad", etiqueta: "Ciudad" },
      { clave: "negocio.region", etiqueta: "Provincia o región" },
      { clave: "negocio.pais", etiqueta: "País", ayuda: "Código de dos letras, por ejemplo ES." },
    ],
  },
  {
    titulo: "Datos legales",
    texto: "Aparecen en el aviso legal y en la política de privacidad. La ley pide nombre o razón social, NIF y un domicilio; lo que dejes vacío no se muestra.",
    campos: [
      { clave: "legal.titular", etiqueta: "Titular", ayuda: "Tu nombre completo o la razón social, tal como figura en Hacienda." },
      { clave: "legal.nif", etiqueta: "NIF, NIE o CIF" },
      { clave: "legal.domicilio", etiqueta: "Domicilio", ayuda: "Puede ser profesional o fiscal: calle, número, código postal y ciudad.", largo: true },
      { clave: "legal.email", etiqueta: "Email para temas de privacidad", tipo: "email", ayuda: "Donde la gente pide acceder a sus datos o borrarlos." },
    ],
  },
  {
    titulo: "Redes sociales",
    texto: "Aparecen en el pie de la web y en la ficha de empresa.",
    campos: [
      { clave: "redes.instagram", etiqueta: "Instagram", tipo: "url" },
      { clave: "redes.facebook", etiqueta: "Facebook", tipo: "url" },
      { clave: "redes.linkedin", etiqueta: "LinkedIn", tipo: "url" },
      { clave: "redes.github", etiqueta: "GitHub", tipo: "url" },
    ],
  },
];

export function FormularioAjustes({ valores }: { valores: Ajustes }) {
  const [estado, accion, guardando] = useActionState<EstadoAjustes, FormData>(guardarAjustes, {});
  const e = estado.errores ?? {};

  return (
    <form action={accion} noValidate className="mt-8 max-w-3xl space-y-6">
      {GRUPOS.map((g) => (
        <fieldset key={g.titulo} className="rounded-3xl bg-white p-6 ring-1 ring-bruma md:p-8">
          <legend className="sr-only">{g.titulo}</legend>
          <h2 className="font-body text-xl font-semibold tracking-normal">{g.titulo}</h2>
          <p className="mt-1 text-sm text-tinta-suave">{g.texto}</p>
          <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {g.campos.map((c) => (
              <div key={c.clave} className={`mt-4 ${c.largo || c.clave === "seo.titulo" || c.clave === "seo.google" || c.clave === "seo.bing" || c.clave === "seo.facebook" ? "sm:col-span-2" : ""}`}>
                <label htmlFor={c.clave} className="font-semibold">
                  {c.etiqueta}
                </label>
                {c.largo ? (
                  <textarea id={c.clave} name={c.clave} rows={3} defaultValue={valores[c.clave]}
                    aria-invalid={!!e[c.clave]} className={campo} />
                ) : (
                  <input id={c.clave} name={c.clave} type={c.tipo ?? "text"} defaultValue={valores[c.clave]}
                    aria-invalid={!!e[c.clave]} className={campo} />
                )}
                {c.ayuda && <p className="mt-2 text-sm text-tinta-suave">{c.ayuda}</p>}
                {e[c.clave] && <p className="mt-2 text-sm text-destructive">{e[c.clave]}</p>}
              </div>
            ))}
          </div>
        </fieldset>
      ))}

      {estado.guardado && (
        <p role="status" className="rounded-xl bg-white px-4 py-3 font-medium ring-1 ring-bruma">
          Ajustes guardados. La web ya los usa.
        </p>
      )}
      {Object.keys(e).length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">
          Revisa los campos marcados antes de guardar.
        </p>
      )}
      <button type="submit" disabled={guardando} className="boton bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60">
        {guardando ? "Guardando ajustes" : "Guardar ajustes"}
      </button>
    </form>
  );
}
