import type { Metadata } from "next";
import "./globals.css";
import { URL_SITIO } from "@/content/site";
import { getAjustes } from "@/lib/ajustes";
import { bricolage, hanken } from "./fuentes";

export async function generateMetadata(): Promise<Metadata> {
  const a = await getAjustes();
  const nombre = a["negocio.nombre"];
  return {
    metadataBase: new URL(URL_SITIO),
    title: { default: a["seo.titulo"], template: `%s | ${nombre}` },
    description: a["seo.descripcion"],
    applicationName: nombre,
    openGraph: { siteName: nombre, locale: "es_ES", type: "website" },
    twitter: { card: "summary_large_image" },
    verification: {
      ...(a["seo.google"] ? { google: a["seo.google"] } : {}),
      other: {
        ...(a["seo.bing"] ? { "msvalidate.01": a["seo.bing"] } : {}),
        ...(a["seo.facebook"] ? { "facebook-domain-verification": a["seo.facebook"] } : {}),
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${hanken.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {/* Marca la decisión de cookies antes de pintar para no mostrar el aviso de más. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var c=localStorage.getItem("epictecno-cookies");if(c==="aceptado"||c==="rechazado")document.documentElement.dataset.cookies=c}catch(e){}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
