import type { Metadata } from "next";
import Link from "next/link";
import { CambiarCookies } from "@/components/Consentimiento";
import { getAjustes } from "@/lib/ajustes";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Qué cookies y tecnologías parecidas usa la web de Epictecno, para qué sirven, cuánto duran y cómo aceptar, rechazar o cambiar tu elección.",
  alternates: { canonical: "/politica-de-cookies" },
};

const ACTUALIZADA = "8 de diciembre de 2026";

type Fila = [nombre: string, proveedor: string, finalidad: string, duracion: string, tipo: string];

export default async function PoliticaCookiesPage() {
  const a = await getAjustes();
  const tecnicas: Fila[] = [
    ["epictecno-consentimiento", "Epictecno (propia)", "Guarda qué cookies has aceptado o rechazado.", "12 meses", "Almacenamiento local"],
    ["epictecno-chat", "Epictecno (propia)", "Identificador aleatorio para retomar tu conversación del chat.", "Hasta que la borres", "Almacenamiento local"],
    ["epictecno-chat-invitado", "Epictecno (propia)", "Evita mostrar dos veces la invitación del chat en la misma visita.", "Sesión", "Almacenamiento de sesión"],
    ["googtrans", "Epictecno (propia)", "Recuerda el idioma si eliges uno distinto del español en el selector.", "12 meses", "Cookie"],
    ["authjs.session-token y authjs.csrf-token", "Epictecno (propia)", "Sesión y seguridad del panel de administración. Solo para el equipo.", "8 horas o sesión", "Cookie"],
  ];
  const analitica: Fila[] = a["analitica.gtm"] || a["analitica.ga"]
    ? [
        ["_ga", "Google Ireland Ltd.", "Distingue visitantes para contar visitas de forma agregada.", "2 años", "Cookie"],
        ["_ga_*", "Google Ireland Ltd.", "Mantiene el estado de la sesión de Google Analytics 4.", "2 años", "Cookie"],
      ]
    : [];
  const publicidad: Fila[] = a["analitica.pixel"]
    ? [["_fbp", "Meta Platforms Ireland Ltd.", "Mide si nuestros anuncios de Facebook e Instagram traen visitas y contactos.", "3 meses", "Cookie"]]
    : [];

  return (
    <article className="contenedor legal max-w-3xl pb-20 pt-12 md:pb-28 md:pt-20">
      <h1 className="titular">Política de cookies.</h1>
      <p className="mt-6 text-lg text-tinta-suave">
        Una cookie es un pequeño archivo que la web guarda en tu navegador. Aquí explicamos cuáles
        usa {a["negocio.nombre"]}, para qué y cómo puedes aceptarlas, rechazarlas o cambiar tu
        elección en cualquier momento, según el artículo 22.2 de la LSSI y la guía de la AEPD.
      </p>
      <p className="text-sm text-tinta-suave">Última actualización: {ACTUALIZADA}.</p>

      <h2>Tu elección</h2>
      <p>
        La primera vez que entras te mostramos un aviso con tres opciones del mismo tamaño:
        rechazar, configurar o aceptar. Hasta que eliges, no se carga ninguna cookie de analítica
        ni de publicidad, y si las rechazas la web funciona exactamente igual. Guardamos tu
        elección 12 meses; pasado ese tiempo, o si cambiamos las cookies que usamos, te
        volveremos a preguntar.
      </p>
      <p className="font-semibold">
        <CambiarCookies />
      </p>

      <h2>Cookies técnicas</h2>
      <p>
        Son necesarias para que la web funcione y no requieren consentimiento. No se usan para
        medir ni para publicidad.
      </p>
      <Tabla filas={tecnicas} />
      <p>
        El formulario y el chat usan Cloudflare Turnstile para comprobar que no eres un robot. Es
        un servicio de seguridad necesario, no se usa para publicidad ni instala cookies de
        seguimiento.
      </p>

      {analitica.length > 0 && (
        <>
          <h2>Cookies de analítica</h2>
          <p>
            Solo se instalan si aceptas la categoría «Analítica». Usamos Google Analytics 4,
            cargado a través de Google Tag Manager, con el modo de consentimiento de Google.
          </p>
          <Tabla filas={analitica} />
        </>
      )}

      {publicidad.length > 0 && (
        <>
          <h2>Cookies de publicidad</h2>
          <p>Solo se instalan si aceptas la categoría «Publicidad».</p>
          <Tabla filas={publicidad} />
        </>
      )}

      {(analitica.length > 0 || publicidad.length > 0) && (
        <>
          <h2>Transferencias internacionales</h2>
          <p>
            Google y Meta pueden tratar estos datos en Estados Unidos, al amparo del Marco de
            Privacidad de Datos UE-EE. UU. Puedes consultar sus políticas en{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              policies.google.com
            </a>{" "}
            y{" "}
            <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">
              facebook.com/privacy
            </a>
            .
          </p>
        </>
      )}

      <h2>Borrar las cookies desde el navegador</h2>
      <p>
        También puedes borrar o bloquear las cookies desde los ajustes de tu navegador:{" "}
        <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">Chrome</a>,{" "}
        <a href="https://support.mozilla.org/kb/borrar-cookies-datos-sitio-firefox" target="_blank" rel="noopener noreferrer">Firefox</a>,{" "}
        <a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">Safari</a> y{" "}
        <a href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer">Edge</a>.
      </p>

      <h2>Más información</h2>
      <p>
        Cómo tratamos tus datos personales se explica en la{" "}
        <Link href="/politica-de-privacidad">política de privacidad</Link>, y quién es el titular de
        la web en el <Link href="/aviso-legal">aviso legal</Link>.
      </p>
    </article>
  );
}

function Tabla({ filas }: { filas: Fila[] }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Proveedor</th>
            <th>Finalidad</th>
            <th>Duración</th>
            <th>Tipo</th>
          </tr>
        </thead>
        <tbody>
          {filas.map(([n, p, f, d, t]) => (
            <tr key={n}>
              <td className="font-medium">{n}</td>
              <td>{p}</td>
              <td>{f}</td>
              <td>{d}</td>
              <td>{t}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
