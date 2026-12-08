import type { NextConfig } from "next";

/**
 * Política de seguridad de contenido: el navegador solo carga scripts,
 * marcos y conexiones de los servicios que usa la web. Si alguien lograra
 * inyectar un <script src="https://otro-sitio">, el navegador lo bloquearía.
 * Al añadir un servicio nuevo (otra etiqueta en Tag Manager, por ejemplo),
 * hay que añadir aquí su dominio.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://connect.facebook.net https://challenges.cloudflare.com https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://www.gstatic.com https://translate.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://www.google.com https://www.facebook.com https://connect.facebook.net https://challenges.cloudflare.com https://translate.googleapis.com https://translate-pa.googleapis.com",
  "frame-src https://challenges.cloudflare.com https://www.googletagmanager.com https://translate.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const cabecerasSeguridad = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  },
  { key: "Content-Security-Policy", value: csp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // No anunciar con qué está hecha la web (cabecera X-Powered-By: Next.js).
  poweredByHeader: false,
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
        source: "/(admin|acceso)/:path*",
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
