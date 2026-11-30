import localFont from "next/font/local";

// Fuentes servidas desde el propio dominio, precargadas y con una fuente de
// respaldo ajustada para que no haya saltos de diseño al cambiar.
export const hanken = localFont({
  src: "./hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--fuente-texto",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const bricolage = localFont({
  src: "./bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--fuente-titulos",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
