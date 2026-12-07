import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFlotante } from "@/components/WhatsAppFlotante";
import { Consentimiento } from "@/components/Consentimiento";
import { ChatDiferido } from "@/components/ChatDiferido";
import { Movimiento } from "@/components/Movimiento";
import { MedicionClics } from "@/components/MedicionClics";
import { Traductor } from "@/components/SelectorIdioma";
import { getAjustes, seguimiento } from "@/lib/ajustes";
import { schemaOrganizacion } from "@/lib/schema";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const ajustes = await getAjustes();
  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@graph": schemaOrganizacion(ajustes),
        }}
      />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-tinta focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <Movimiento>
        <Suspense>
          <Navbar />
        </Suspense>
        <main id="contenido">{children}</main>
        <Footer ajustes={ajustes} />
        <Suspense>
          <ChatDiferido />
        </Suspense>
      </Movimiento>
      <Suspense>
        <WhatsAppFlotante />
        <MedicionClics />
        <Traductor />
      </Suspense>
      <Suspense>
        <Consentimiento ids={seguimiento(ajustes)} />
      </Suspense>
    </>
  );
}
