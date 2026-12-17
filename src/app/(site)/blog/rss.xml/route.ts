import { URL_SITIO } from "@/content/site";
import { getArticulos } from "@/lib/blog";

export const revalidate = 3600;

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Fuente RSS del blog para lectores y agregadores. */
export async function GET() {
  const articulos = (await getArticulos()).slice(0, 30);
  const items = articulos
    .map(
      (a) => `    <item>
      <title>${esc(a.titulo)}</title>
      <link>${URL_SITIO}/blog/${a.slug}</link>
      <guid isPermaLink="true">${URL_SITIO}/blog/${a.slug}</guid>
      <pubDate>${a.publicadoEn.toUTCString()}</pubDate>
      <dc:creator>${esc(a.autor)}</dc:creator>
      ${a.categoria ? `<category>${esc(a.categoria)}</category>` : ""}
      <description>${esc(a.resumen)}</description>
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog de Epictecno</title>
    <link>${URL_SITIO}/blog</link>
    <atom:link href="${URL_SITIO}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>Desarrollo web, tiendas online y software a medida contado por quien lo programa.</description>
    <language>es</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
