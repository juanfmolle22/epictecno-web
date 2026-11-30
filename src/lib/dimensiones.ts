import "server-only";
import { openSync, readSync, closeSync, existsSync } from "fs";
import path from "path";

/**
 * Ancho y alto de una imagen WebP de /public leyendo solo su cabecera.
 * Devuelve null si no es un archivo local o no se reconoce el formato.
 */
export function dimensionesWebp(ruta: string | null): { ancho: number; alto: number } | null {
  if (!ruta || !ruta.startsWith("/") || !ruta.endsWith(".webp")) return null;
  const archivo = path.join(process.cwd(), "public", ruta);
  if (!existsSync(archivo)) return null;
  const b = Buffer.alloc(30);
  const fd = openSync(archivo, "r");
  try {
    readSync(fd, b, 0, 30, 0);
  } finally {
    closeSync(fd);
  }
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") return null;
  const tipo = b.toString("ascii", 12, 16);
  if (tipo === "VP8X") return { ancho: 1 + b.readUIntLE(24, 3), alto: 1 + b.readUIntLE(27, 3) };
  if (tipo === "VP8 ") return { ancho: b.readUInt16LE(26) & 0x3fff, alto: b.readUInt16LE(28) & 0x3fff };
  if (tipo === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { ancho: (bits & 0x3fff) + 1, alto: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}
