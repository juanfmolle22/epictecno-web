import type { Metadata } from "next";
import "./globals.css";
import { URL_SITIO } from "@/content/site";
import { getAjustes } from "@/lib/ajustes";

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
    ...(a["seo.google"] ? { verification: { google: a["seo.google"] } } : {}),
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
