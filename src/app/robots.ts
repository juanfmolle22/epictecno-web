import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // La ruta del login no se lista aquí: robots.txt es público y la delataría.
      disallow: ["/admin", "/api/", "/acceso/"],
    },
    sitemap: `${URL_SITIO}/sitemap.xml`,
  };
}
