// Se ejecuta antes de `next build`. Aplica las migraciones pendientes y carga
// los proyectos iniciales. Sin DATABASE_URL no hace nada.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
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

function cli(comando) {
  return execSync(`npx prisma ${comando}`, {
    stdio: "pipe",
    cwd: raiz,
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL: urlDirecta() },
  });
}

function migrar() {
  try {
    return cli("migrate deploy");
  } catch (e) {
    const salida = `${e.stdout ?? ""}${e.stderr ?? ""}`;
    // P1002: tiempo agotado esperando el bloqueo (p. ej. otro despliegue migrando a la vez).
    if (!salida.includes("P1002")) throw e;
    console.warn("[preparar-bd] Bloqueo ocupado, se reintenta en 15 s.");
    execSync("sleep 15");
    return cli("migrate deploy");
  }
}

try {
  migrar();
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
  migrar();
}
console.log("[preparar-bd] Migraciones al día.");

const { PrismaClient } = await import("@prisma/client");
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
  const MARCA = "importacion-portafolio-v1";
  if (!(await prisma.ajuste.findUnique({ where: { clave: MARCA } }))) {
    const existentes = new Set(
      (await prisma.proyecto.findMany({ select: { slug: true } })).map((p) => p.slug),
    );
    const nuevos = iniciales.filter((p) => !existentes.has(p.slug));
    const desplazamiento = existentes.size; // los nuevos van después de los que ya había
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
    console.log(`[preparar-bd] Portafolio importado: ${nuevos.length} proyectos nuevos (${existentes.size} ya existían).`);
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
} finally {
  await prisma.$disconnect();
}
