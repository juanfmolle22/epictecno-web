import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/login", "/forgot-password", "/reset-password"],
    },
    sitemap: `${URL_SITIO}/sitemap.xml`,
  };
}
