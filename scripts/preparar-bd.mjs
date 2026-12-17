// Se ejecuta antes de `next build`. Aplica las migraciones pendientes y carga
// los proyectos iniciales. Sin DATABASE_URL no hace nada.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");

if (!process.env.DATABASE_URL) {
  console.warn("[preparar-bd] Sin DATABASE_URL: se omiten migraciones e importación.");
  process.exit(0);
}

/**
 * Las migraciones necesitan una conexión directa: a través del pooler de Neon
 * (host con "-pooler") Prisma no consigue el bloqueo y falla con P1002.
 * Se usa la URL directa que crea la integración de Neon o, si no está, se
 * deduce quitando "-pooler" del host.
 */
function urlDirecta() {
  const explicita =
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DIRECT_URL;
  if (explicita) return explicita;
  return process.env.DATABASE_URL.replace(/-pooler(\.[^/@]*neon\.tech)/, "$1");
}

function cli(comando, extra = {}) {
  return execSync(`npx prisma ${comando}`, {
    stdio: "pipe",
    cwd: raiz,
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL: urlDirecta(), ...extra },
  });
}

const { PrismaClient } = await import("@prisma/client");

/**
 * Un migrate anterior lanzado a través del pooler puede dejar el bloqueo de
 * Prisma retenido en una conexión que el pooler mantiene viva. Se cierra esa
 * conexión concreta (solo la que tiene el bloqueo de migraciones).
 */
async function liberarBloqueo() {
  const directo = new PrismaClient({ datasourceUrl: urlDirecta() });
  try {
    const filas = await directo.$queryRawUnsafe(
      "SELECT pg_terminate_backend(l.pid) AS cerrada FROM pg_locks l WHERE l.locktype = 'advisory' AND l.objid = 72707369 AND l.pid <> pg_backend_pid()",
    );
    console.warn(`[preparar-bd] Conexiones con el bloqueo de migraciones cerradas: ${filas.length}.`);
  } catch (e) {
    console.warn("[preparar-bd] No se pudo liberar el bloqueo:", e.message);
  } finally {
    await directo.$disconnect();
  }
}

async function migrar() {
  try {
    return cli("migrate deploy");
  } catch (e) {
    const salida = `${e.stdout ?? ""}${e.stderr ?? ""}`;
    if (!salida.includes("P1002")) throw e;
  }
  // P1002: el bloqueo de migraciones está ocupado.
  await liberarBloqueo();
  try {
    return cli("migrate deploy");
  } catch (e) {
    const salida = `${e.stdout ?? ""}${e.stderr ?? ""}`;
    if (!salida.includes("P1002")) throw e;
    console.warn("[preparar-bd] Sigue ocupado: se migra sin bloqueo.");
    return cli("migrate deploy", { PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1" });
  }
}

try {
  await migrar();
} catch (e) {
  const salida = `${e.stdout ?? ""}${e.stderr ?? ""}`;
  // P3005: la base de datos ya tenía tablas pero no historial de migraciones
  // (se creó con `prisma db push`). Se marcan como aplicadas las migraciones
  // que ya reflejaba y se aplica el resto.
  if (!salida.includes("P3005")) {
    console.error(salida);
    throw e;
  }
  console.warn("[preparar-bd] Base de datos sin historial de migraciones: se registra la línea base.");
  for (const m of ["20260728123317_init", "20260729142102_add_reset_password"]) {
    cli(`migrate resolve --applied ${m}`);
  }
  await migrar();
}
console.log("[preparar-bd] Migraciones al día.");

const prisma = new PrismaClient();

try {
  const iniciales = JSON.parse(
    readFileSync(path.join(raiz, "prisma", "proyectos-iniciales.json"), "utf8"),
  );
  const rutaLocal = (slug, tipo) => {
    const archivo = `epictecno-${slug}-${tipo}.webp`;
    return existsSync(path.join(raiz, "public", "proyectos", archivo))
      ? `/proyectos/${archivo}`
      : null;
  };

  // 0. Proyectos que ya existían antes del rediseño: sin dirección legible
  //    (la migración les puso el id) ni resumen. Se completan una vez.
  const slugDe = (t) =>
    t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  const antiguos = await prisma.proyecto.findMany({
    where: { OR: [{ resumen: "" }] },
    select: { id: true, slug: true, titulo: true, descripcion: true, resumen: true },
  });
  for (const p of antiguos) {
    const datos = {};
    if (p.slug === p.id) {
      let candidato = slugDe(p.titulo) || p.id;
      if (await prisma.proyecto.findUnique({ where: { slug: candidato } })) {
        candidato = `${candidato}-${p.id.slice(-5)}`;
      }
      datos.slug = candidato;
    }
    if (!p.resumen) {
      const texto = p.descripcion.replace(/\s+/g, " ").trim();
      datos.resumen = texto.length > 160 ? `${texto.slice(0, 157).trimEnd()}...` : texto;
    }
    if (Object.keys(datos).length) await prisma.proyecto.update({ where: { id: p.id }, data: datos });
  }
  if (antiguos.length) console.log(`[preparar-bd] ${antiguos.length} proyectos anteriores completados.`);

  // 1. Importación del portafolio: una sola vez. Añade los que falten aunque
  //    ya hubiera proyectos, y deja una marca para no resucitar nunca los que
  //    se borren después desde el panel.
  //    Cada lote tiene su marca, así los proyectos añadidos después al JSON
  //    también entran aunque el primer lote ya se importara.
  const lotes = [...new Set(iniciales.map((p) => p.lote ?? 1))].sort();
  for (const lote of lotes) {
    const MARCA = `importacion-portafolio-v${lote}`;
    if (await prisma.ajuste.findUnique({ where: { clave: MARCA } })) continue;
    const existentes = new Set(
      (await prisma.proyecto.findMany({ select: { slug: true } })).map((p) => p.slug),
    );
    const delLote = iniciales.filter((p) => (p.lote ?? 1) === lote);
    const nuevos = delLote.filter((p) => !existentes.has(p.slug));
    const desplazamiento = lote === 1 ? existentes.size : 0;
    if (nuevos.length) {
      await prisma.proyecto.createMany({
        data: nuevos.map((p) => ({
          slug: p.slug,
          titulo: p.titulo,
          categoria: p.categoria,
          sector: p.sector,
          resumen: p.resumen,
          descripcion: p.descripcion,
          tecnologias: p.tecnologias,
          urlDemo: p.urlDemo ?? null,
          destacado: p.destacado,
          publicado: p.publicado,
          orden: p.orden + desplazamiento,
          imagenUrl: rutaLocal(p.slug, "portada"),
          imagenCompletaUrl: rutaLocal(p.slug, "completa"),
        })),
        skipDuplicates: true,
      });
    }
    await prisma.ajuste.create({ data: { clave: MARCA, valor: new Date().toISOString() } });
    console.log(`[preparar-bd] Lote ${lote}: ${nuevos.length} proyectos nuevos (${delLote.length - nuevos.length} ya existían).`);
  }

  // 2. Completa las imágenes de los proyectos importados que aún no tengan.
  const sinImagen = await prisma.proyecto.findMany({
    where: { imagenUrl: null, slug: { in: iniciales.map((p) => p.slug) } },
    select: { id: true, slug: true },
  });
  let completados = 0;
  for (const p of sinImagen) {
    const portada = rutaLocal(p.slug, "portada");
    if (!portada) continue;
    await prisma.proyecto.update({
      where: { id: p.id },
      data: { imagenUrl: portada, imagenCompletaUrl: rutaLocal(p.slug, "completa") },
    });
    completados++;
  }
  if (completados) console.log(`[preparar-bd] Imágenes asignadas a ${completados} proyectos.`);

  // 2b. Etiquetas de tecnología y enfoque (dic. 2026). Una sola vez y sin pisar
  //     lo editado en el panel: las tecnologías solo se ponen si el proyecto no
  //     tiene ninguna, y la categoría solo cambia si sigue siendo la anterior.
  // 2c. Artículos del blog escritos en prisma/blog/*.md. Cada uno se importa
  //     una sola vez: si luego se borra o se cambia en el panel, no vuelve.
  const MARCA_BLOG = "blog-importados";
  const carpetaBlog = path.join(raiz, "prisma", "blog");
  if (existsSync(carpetaBlog)) {
    const marcaBlog = await prisma.ajuste.findUnique({ where: { clave: MARCA_BLOG } });
    const yaImportados = new Set(marcaBlog ? JSON.parse(marcaBlog.valor) : []);
    const leer = (texto) => {
      const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(texto.replace(/\r\n?/g, "\n"));
      if (!m) return null;
      const meta = {};
      for (const linea of m[1].split("\n")) {
        const i = linea.indexOf(":");
        if (i > 0) meta[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
      }
      return meta.slug && meta.titulo ? { meta, contenido: m[2].trim() } : null;
    };
    let nuevosArticulos = 0;
    for (const archivo of readdirSync(carpetaBlog).filter((f) => f.endsWith(".md")).sort()) {
      const a = leer(readFileSync(path.join(carpetaBlog, archivo), "utf8"));
      if (!a || yaImportados.has(a.meta.slug)) continue;
      yaImportados.add(a.meta.slug);
      if (await prisma.articulo.findUnique({ where: { slug: a.meta.slug } })) continue;
      await prisma.articulo.create({
        data: {
          slug: a.meta.slug,
          titulo: a.meta.titulo,
          resumen: a.meta.resumen ?? "",
          contenido: a.contenido,
          categoria: a.meta.categoria ?? "",
          etiquetas: (a.meta.etiquetas ?? "").split(",").map((e) => e.trim()).filter(Boolean),
          seoTitulo: a.meta.seoTitulo || null,
          seoDescripcion: a.meta.seoDescripcion || null,
          destacado: a.meta.destacado === "si",
          publicadoEn: a.meta.fecha ? new Date(a.meta.fecha) : new Date(),
        },
      });
      nuevosArticulos++;
    }
    await prisma.ajuste.upsert({
      where: { clave: MARCA_BLOG },
      create: { clave: MARCA_BLOG, valor: JSON.stringify([...yaImportados]) },
      update: { valor: JSON.stringify([...yaImportados]) },
    });
    if (nuevosArticulos) console.log(`[preparar-bd] ${nuevosArticulos} artículos del blog importados.`);
  }

  // 2d. Publicar ya los artículos que estaban programados (17 dic. 2026). Se
  //     les pone la fecha del archivo, que ahora es de hoy. Una sola vez.
  const MARCA_PUBLICAR = "blog-publicar-programados-v1";
  if (existsSync(carpetaBlog) && !(await prisma.ajuste.findUnique({ where: { clave: MARCA_PUBLICAR } }))) {
    const ahora = new Date();
    let adelantados = 0;
    for (const archivo of readdirSync(carpetaBlog).filter((f) => f.endsWith(".md"))) {
      const texto = readFileSync(path.join(carpetaBlog, archivo), "utf8");
      const slug = /^slug:\s*(.+)$/m.exec(texto)?.[1]?.trim();
      const fecha = /^fecha:\s*(.+)$/m.exec(texto)?.[1]?.trim();
      if (!slug || !fecha) continue;
      const r = await prisma.articulo.updateMany({
        where: { slug, publicadoEn: { gt: ahora } },
        data: { publicadoEn: new Date(fecha) },
      });
      adelantados += r.count;
    }
    await prisma.ajuste.create({ data: { clave: MARCA_PUBLICAR, valor: ahora.toISOString() } });
    if (adelantados) console.log(`[preparar-bd] ${adelantados} artículos programados publicados ya.`);
  }

  const MARCA_ETIQUETAS = "etiquetas-portafolio-v1";
  if (!(await prisma.ajuste.findUnique({ where: { clave: MARCA_ETIQUETAS } }))) {
    let etiquetados = 0;
    for (const p of iniciales) {
      const actual = await prisma.proyecto.findUnique({
        where: { slug: p.slug },
        select: { id: true, categoria: true, tecnologias: true },
      });
      if (!actual) continue;
      const data = {};
      const sinTocar =
        actual.tecnologias.length === 0 ||
        (p.tecnologiasAnteriores && actual.tecnologias.join("|") === p.tecnologiasAnteriores.join("|"));
      if (sinTocar && p.tecnologias?.length) data.tecnologias = p.tecnologias;
      if (p.categoriaAnterior && actual.categoria === p.categoriaAnterior) data.categoria = p.categoria;
      if (Object.keys(data).length === 0) continue;
      await prisma.proyecto.update({ where: { id: actual.id }, data });
      etiquetados++;
    }
    await prisma.ajuste.create({ data: { clave: MARCA_ETIQUETAS, valor: new Date().toISOString() } });
    console.log(`[preparar-bd] Etiquetas añadidas a ${etiquetados} proyectos.`);
  }

  // 3. Títulos y descripción de la auditoría SEO (nov. 2026): se cambian solo si
  //    siguen los textos por defecto anteriores, nunca si se editaron a mano.
  const ANTERIORES = {
    "seo.titulo": "Epictecno | Desarrollo web y programación a medida",
    "seo.descripcion":
      "Desarrollo web a medida: tiendas online, webs corporativas, sistemas e integraciones. Un equipo de programadores con soporte directo en América y Europa.",
  };
  const NUEVOS = {
    "seo.titulo": "Desarrollo web a medida, sistemas e integraciones | Epictecno",
    "seo.descripcion":
      "Desarrollamos webs, tiendas online, aplicaciones y sistemas a medida. Integramos APIs y automatizamos procesos para empresas. Cuéntanos tu proyecto.",
  };
  for (const [clave, anterior] of Object.entries(ANTERIORES)) {
    const r = await prisma.ajuste.updateMany({ where: { clave, valor: anterior }, data: { valor: NUEVOS[clave] } });
    if (r.count) console.log(`[preparar-bd] ${clave} actualizado.`);
  }

  // 4. Contenedor de Google Tag Manager: se rellena una vez si el campo está vacío.
  //    El contenedor (publicado el 30/11/2026) ya incluye GA4 G-W16LWMXD3C.
  const GTM = "GTM-NH86R4V8";
  const MARCA_GTM = "configuracion-gtm-v1";
  if (GTM.startsWith("GTM-") && !(await prisma.ajuste.findUnique({ where: { clave: MARCA_GTM } }))) {
    const actual = await prisma.ajuste.findUnique({ where: { clave: "analitica.gtm" } });
    if (!actual?.valor) {
      await prisma.ajuste.upsert({
        where: { clave: "analitica.gtm" },
        update: { valor: GTM },
        create: { clave: "analitica.gtm", valor: GTM },
      });
      console.log(`[preparar-bd] Tag Manager ${GTM} activado.`);
    }
    await prisma.ajuste.create({ data: { clave: MARCA_GTM, valor: new Date().toISOString() } });
  }

  // 5. Píxel de Meta y verificación del dominio (1/12/2026): se rellenan una vez si están vacíos.
  const MARCA_META = "configuracion-meta-v1";
  if (!(await prisma.ajuste.findUnique({ where: { clave: MARCA_META } }))) {
    for (const [clave, valor] of [
      ["analitica.pixel", "1689326399457553"],
      ["seo.facebook", "bt3tv939t4qliuq5ae5e393rdg0mm1"],
    ]) {
      const actual = await prisma.ajuste.findUnique({ where: { clave } });
      if (!actual?.valor) {
        await prisma.ajuste.upsert({ where: { clave }, update: { valor }, create: { clave, valor } });
        console.log(`[preparar-bd] ${clave} configurado.`);
      }
    }
    await prisma.ajuste.create({ data: { clave: MARCA_META, valor: new Date().toISOString() } });
  }
} finally {
  await prisma.$disconnect();
}
