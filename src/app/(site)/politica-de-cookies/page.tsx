import type { Metadata } from "next";
import { CambiarCookies } from "@/components/Consentimiento";
import { getAjustes } from "@/lib/ajustes";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Qué cookies y tecnologías parecidas usa la web de Epictecno, para qué sirven, cómo funcionan el chat y el antispam, y cómo cambiar tu elección.",
  alternates: { canonical: "/politica-de-cookies" },
};

export default async function PoliticaCookiesPage() {
  const a = await getAjustes();
  const terceros = [
    a["analitica.gtm"] && "Google Tag Manager (Google Ireland Ltd.), para gestionar las etiquetas de medición",
    a["analitica.ga"] && "Google Analytics 4 (Google Ireland Ltd.), para contar visitas y saber qué páginas se consultan",
    a["analitica.pixel"] && "Píxel de Meta (Meta Platforms Ireland Ltd.), para medir campañas en Facebook e Instagram",
  ].filter(Boolean) as string[];

  return (
    <article className="contenedor max-w-3xl pb-20 pt-12 md:pb-28 md:pt-20">
      <h1 className="titular">Política de cookies.</h1>
      <p className="mt-6 text-lg text-tinta-suave">
        Esta página explica qué cookies y tecnologías parecidas usa {a["negocio.nombre"]} en
        esta web y cómo puedes cambiar tu elección en cualquier momento.
      </p>

      <h2 className="mt-12 text-2xl font-semibold">Cookies necesarias</h2>
      <p className="mt-3">
        Guardamos tu elección sobre las cookies en el almacenamiento de tu navegador para no
        volver a preguntarte en cada visita. El panel de administración usa una cookie de sesión
        que solo se crea al iniciar sesión. Ninguna de las dos sirve para medir ni para
        publicidad, y no necesitan tu consentimiento.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">Chat y protección contra spam</h2>
      <p className="mt-3">
        El chat guarda en tu navegador (almacenamiento local) un identificador aleatorio para
        que puedas seguir tu conversación si vuelves. Los datos que escribes en el chat (tu
        nombre, tu email si lo dejas y tus mensajes) solo se usan para responderte. Los
        formularios y el chat usan Cloudflare Turnstile para comprobar que no eres un robot;
        es un servicio técnico necesario para la seguridad, no se usa para publicidad y no
        requiere consentimiento.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">Traducción</h2>
      <p className="mt-3">
        Si eliges otro idioma en el selector, guardamos tu elección en la cookie técnica
        «googtrans» y la página se traduce con el traductor automático de Google, que solo
        se carga en ese momento. Para volver al español, elige «Español» en el selector.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">Cookies de medición y publicidad</h2>
      {terceros.length > 0 ? (
        <>
          <p className="mt-3">Solo se activan si pulsas «Aceptar» en el aviso de cookies:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            {terceros.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-3">
            Estos servicios pueden tratar datos fuera del Espacio Económico Europeo según sus
            propias políticas de privacidad.
          </p>
        </>
      ) : (
        <p className="mt-3">Ahora mismo esta web no usa cookies de medición ni de publicidad.</p>
      )}

      <h2 className="mt-10 text-2xl font-semibold">Cambiar tu elección</h2>
      <p className="mt-3">
        Puedes aceptar o rechazar de nuevo cuando quieras. También puedes borrar las cookies desde
        los ajustes de tu navegador.
      </p>
      <p className="mt-4 font-semibold text-cobalto">
        <CambiarCookies />
      </p>

      {a["negocio.email"] && (
        <>
          <h2 className="mt-10 text-2xl font-semibold">Contacto</h2>
          <p className="mt-3">
            Si tienes dudas sobre esta política, escríbenos a{" "}
            <a href={`mailto:${a["negocio.email"]}`} className="text-cobalto underline">
              {a["negocio.email"]}
            </a>
            .
          </p>
        </>
      )}
    </article>
  );
}
