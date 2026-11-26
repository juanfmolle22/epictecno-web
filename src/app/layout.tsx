import type { Metadata } from "next";
import "./globals.css";
import { URL_SITIO } from "@/content/site";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: {
    default: "Epictecno | Desarrollo web y programación a medida",
    template: "%s | Epictecno",
  },
  description:
    "Desarrollo web a medida: tiendas online, webs corporativas, sistemas e integraciones. Un equipo de programadores con soporte directo en América y Europa.",
  applicationName: "Epictecno",
  openGraph: {
    siteName: "Epictecno",
    locale: "es_ES",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
