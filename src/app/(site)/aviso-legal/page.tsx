import type { Metadata } from "next";
import Link from "next/link";
import { getAjustes } from "@/lib/ajustes";
import { DatosTitular } from "@/components/DatosTitular";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Datos del titular de epictecno.com, condiciones de uso de la web, propiedad intelectual y legislación aplicable.",
  alternates: { canonical: "/aviso-legal" },
};

export default async function AvisoLegalPage() {
  const a = await getAjustes();
  return (
    <article className="contenedor legal max-w-3xl pb-20 pt-12 md:pb-28 md:pt-20">
      <h1 className="titular">Aviso legal.</h1>
      <p className="mt-6 text-lg text-tinta-suave">
        En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de
        comercio electrónico (LSSI-CE), estos son los datos del titular de esta web y las
        condiciones para usarla.
      </p>

      <h2>Titular de la web</h2>
      <DatosTitular ajustes={a} />

      <h2>Objeto</h2>
      <p>
        Esta web presenta los servicios de desarrollo web, tiendas online, software a medida e
        integraciones de {a["negocio.nombre"]}, muestra trabajos realizados y permite pedir
        información o presupuesto por el formulario, el chat, WhatsApp o email.
      </p>

      <h2>Condiciones de uso</h2>
      <p>
        Al navegar por la web aceptas usarla de forma lícita, sin dañar su funcionamiento ni
        intentar acceder a zonas restringidas, y sin enviar contenido falso, ofensivo o
        publicidad no solicitada por los formularios o el chat.
      </p>

      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, el diseño, el código, las ilustraciones y la marca de esta web son de{" "}
        {a["negocio.nombre"]} o se usan con permiso. Las capturas de los proyectos del portafolio
        muestran trabajos hechos para nuestros clientes; sus marcas y contenidos pertenecen a cada
        cliente. No está permitido copiar o reutilizar estos contenidos sin autorización, salvo
        para citarlos enlazando a la fuente.
      </p>

      <h2>Enlaces a otras webs</h2>
      <p>
        Algunos enlaces llevan a webs de clientes o de terceros. No controlamos su contenido ni
        respondemos de él, y su uso se rige por sus propias condiciones.
      </p>

      <h2>Responsabilidad</h2>
      <p>
        Cuidamos que la información sea correcta y que la web esté disponible, pero no podemos
        garantizar que no haya errores o interrupciones. Los precios y plazos que aparezcan son
        orientativos; los definitivos son los de cada presupuesto.
      </p>

      <h2>Protección de datos y cookies</h2>
      <p>
        El tratamiento de tus datos se explica en la{" "}
        <Link href="/politica-de-privacidad">política de privacidad</Link> y el uso de cookies en
        la <Link href="/politica-de-cookies">política de cookies</Link>.
      </p>

      <h2>Legislación aplicable</h2>
      <p>
        Este aviso se rige por la legislación española. Para cualquier conflicto, las partes se
        someten a los juzgados y tribunales que correspondan según la ley; si eres consumidor, a
        los de tu domicilio.
      </p>
    </article>
  );
}
