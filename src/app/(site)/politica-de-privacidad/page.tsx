import type { Metadata } from "next";
import Link from "next/link";
import { getAjustes } from "@/lib/ajustes";
import { DatosTitular } from "@/components/DatosTitular";
import { MESES_CONSERVACION } from "@/lib/conservacion";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Qué datos personales trata Epictecno cuando usas el formulario, el chat, WhatsApp o el email, para qué, durante cuánto tiempo y cómo ejercer tus derechos.",
  alternates: { canonical: "/politica-de-privacidad" },
};

const ACTUALIZADA = "8 de diciembre de 2026";

const PROVEEDORES = [
  ["Vercel Inc.", "Alojamiento de la web y de las imágenes", "Estados Unidos (Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo)"],
  ["Neon Inc.", "Base de datos donde se guardan los mensajes y los chats", "Estados Unidos (cláusulas contractuales tipo)"],
  ["Resend (Plus Five Five Inc.)", "Envío de los emails de aviso y de confirmación", "Estados Unidos (cláusulas contractuales tipo)"],
  ["Google Ireland Ltd.", "Recepción del correo, y Analytics y traductor solo si los aceptas o los usas", "UE, con posibles transferencias a EE. UU. (Marco de Privacidad de Datos)"],
  ["Cloudflare Inc.", "Comprobación antispam (Turnstile) en el formulario y el chat", "Estados Unidos (Marco de Privacidad de Datos)"],
  ["Meta Platforms Ireland Ltd.", "WhatsApp si nos escribes por ahí, y el píxel solo si aceptas las cookies de publicidad", "UE, con posibles transferencias a EE. UU. (Marco de Privacidad de Datos)"],
] as const;

export default async function PoliticaPrivacidadPage() {
  const a = await getAjustes();
  const email = a["legal.email"] || a["negocio.email"];
  return (
    <article className="contenedor legal max-w-3xl pb-20 pt-12 md:pb-28 md:pt-20">
      <h1 className="titular">Política de privacidad.</h1>
      <p className="mt-6 text-lg text-tinta-suave">
        Aquí explicamos qué datos personales tratamos cuando contactas con {a["negocio.nombre"]},
        para qué los usamos, cuánto tiempo los guardamos y cómo puedes ejercer tus derechos, según
        el Reglamento General de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).
      </p>
      <p className="text-sm text-tinta-suave">Última actualización: {ACTUALIZADA}.</p>

      <h2>Responsable del tratamiento</h2>
      <DatosTitular ajustes={a} />

      <h2>Qué datos tratamos</h2>
      <ul>
        <li>
          <strong>Formulario de contacto:</strong> tu nombre, tu email, el tipo de servicio que te
          interesa y el mensaje que escribes.
        </li>
        <li>
          <strong>Chat de la web:</strong> tu nombre, tu email si nos lo dejas, los mensajes de la
          conversación y la página desde la que escribes. Tu navegador guarda un identificador
          aleatorio para que puedas retomar la conversación; nosotros solo guardamos una huella
          cifrada de ese identificador.
        </li>
        <li>
          <strong>WhatsApp y email:</strong> los datos que nos envíes por esos canales.
        </li>
        <li>
          <strong>Navegación:</strong> la dirección IP se usa de forma temporal para proteger la web
          contra el spam y los ataques (límite de peticiones y Cloudflare Turnstile), sin guardarla
          junto a tus mensajes. Las cookies de analítica y publicidad solo se usan si las aceptas;
          lo explicamos en la <Link href="/politica-de-cookies">política de cookies</Link>.
        </li>
      </ul>
      <p>No pedimos datos especialmente protegidos. Por favor, no los incluyas en tus mensajes.</p>

      <h2>Para qué los usamos y con qué base legal</h2>
      <table>
        <thead>
          <tr>
            <th>Finalidad</th>
            <th>Base legal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              Responder a tu consulta por el formulario, el chat, WhatsApp o email, y enviarte un email
              confirmando que hemos recibido el formulario.
            </td>
            <td>Tu consentimiento (art. 6.1.a RGPD), que das al enviar el mensaje y marcar la casilla.</td>
          </tr>
          <tr>
            <td>Prepararte un presupuesto o una propuesta si nos la pides.</td>
            <td>Medidas previas a un contrato a petición tuya (art. 6.1.b RGPD).</td>
          </tr>
          <tr>
            <td>Enviarte por email un aviso cuando respondemos en el chat, si nos dejas tu email.</td>
            <td>Tu consentimiento (art. 6.1.a RGPD).</td>
          </tr>
          <tr>
            <td>Proteger la web frente a spam, abusos y ataques.</td>
            <td>Interés legítimo en la seguridad del servicio (art. 6.1.f RGPD).</td>
          </tr>
          <tr>
            <td>Medir las visitas y nuestros anuncios.</td>
            <td>Tu consentimiento en el aviso de cookies (art. 6.1.a RGPD y art. 22.2 LSSI).</td>
          </tr>
        </tbody>
      </table>
      <p>
        No enviamos publicidad por email ni tomamos decisiones automatizadas con tus datos. Las
        respuestas automáticas del chat son opciones fijas que eliges tú; no deciden nada sobre ti.
      </p>

      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Los mensajes del formulario y las conversaciones del chat se borran automáticamente cuando
        pasan {MESES_CONSERVACION} meses sin actividad, o antes si nos lo pides. Si llegamos a
        trabajar juntos, los datos necesarios pasan a la relación comercial y se conservan durante
        los plazos que marca la ley (por ejemplo, seis años para la documentación contable). Los
        datos de seguridad (IP) se descartan en minutos.
      </p>

      <h2>Con quién los compartimos</h2>
      <p>
        No vendemos ni cedemos tus datos. Para que la web funcione usamos proveedores que los tratan
        por cuenta nuestra (encargados del tratamiento), con contrato y garantías del RGPD:
      </p>
      <table>
        <thead>
          <tr>
            <th>Proveedor</th>
            <th>Para qué</th>
            <th>Dónde y con qué garantía</th>
          </tr>
        </thead>
        <tbody>
          {PROVEEDORES.map(([p, para, donde]) => (
            <tr key={p}>
              <td>{p}</td>
              <td>{para}</td>
              <td>{donde}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Solo daremos datos a autoridades públicas cuando una ley nos obligue.
      </p>

      <h2>Tus derechos</h2>
      <p>Puedes pedirnos en cualquier momento:</p>
      <ul>
        <li>acceder a tus datos y saber cómo los tratamos;</li>
        <li>corregirlos si son inexactos o borrarlos;</li>
        <li>oponerte a su tratamiento o pedir que lo limitemos;</li>
        <li>recibirlos en un formato que puedas llevar a otro servicio (portabilidad);</li>
        <li>retirar tu consentimiento, sin que eso afecte a lo hecho antes.</li>
      </ul>
      {email && (
        <p>
          Escríbenos a <a href={`mailto:${email}`}>{email}</a> indicando qué derecho quieres ejercer
          y el email o nombre con el que contactaste. Te responderemos en un plazo máximo de un mes.
        </p>
      )}
      <p>
        Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de
        Protección de Datos en <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>.
      </p>

      <h2>Seguridad</h2>
      <p>
        La web funciona solo por HTTPS, el panel de administración tiene una dirección privada y
        acceso con contraseña, las bases de datos están cifradas y aplicamos protección contra spam
        y ataques automatizados.
      </p>

      <h2>Menores de edad</h2>
      <p>
        Nuestros servicios se dirigen a empresas y profesionales. Si eres menor de 14 años, no nos
        envíes datos personales sin el permiso de tus padres o tutores.
      </p>

      <h2>Cambios en esta política</h2>
      <p>
        Si cambiamos cómo tratamos los datos, actualizaremos esta página y su fecha. Si el cambio es
        importante, lo indicaremos de forma visible en la web.
      </p>
    </article>
  );
}
