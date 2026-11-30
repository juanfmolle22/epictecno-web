import type { NextConfig } from "next";

const cabecerasSeguridad = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    // Las capturas cambian poco: 30 días de caché para las versiones optimizadas.
    minimumCacheTTL: 2592000,
    // Imágenes subidas desde el panel a Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    // CSS en línea: la primera visita no espera a descargar la hoja de estilos.
    inlineCss: false,
    // Portada + captura completa, ya reducidas a WebP en el navegador.
    serverActions: { bodySizeLimit: "9mb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: cabecerasSeguridad },
      {
        source: "/(admin|login|forgot-password|reset-password)/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/proyectos/:archivo(epictecno-.*\\.webp)",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/proyectos", destination: "/portfolio", permanent: false },
      { source: "/quienes-somos", destination: "/nosotros", permanent: true },
      { source: "/portafolio", destination: "/portfolio", permanent: true },
      // Páginas del WordPress anterior
      { source: "/tarjeta-de-presentacion", destination: "/contacto", permanent: false },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/page-sitemap.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
};

export default nextConfig;
