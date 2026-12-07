/**
 * Traducción automática de la web con el traductor de Google.
 *
 * El idioma elegido se guarda en la cookie `googtrans` (formato "/es/en"),
 * que es la que lee el traductor. El script de Google solo se descarga
 * cuando alguien elige un idioma distinto del español: quien navega en
 * español no carga nada extra y PageSpeed no cambia.
 */

export const IDIOMAS = [
  { codigo: "es", nombre: "Español", corto: "ES" },
  { codigo: "en", nombre: "English", corto: "EN" },
  { codigo: "fr", nombre: "Français", corto: "FR" },
  { codigo: "de", nombre: "Deutsch", corto: "DE" },
  { codigo: "pt", nombre: "Português", corto: "PT" },
  { codigo: "ca", nombre: "Català", corto: "CA" },
  { codigo: "ru", nombre: "Русский", corto: "RU" },
  { codigo: "zh-CN", nombre: "中文", corto: "中文" },
] as const;

export type CodigoIdioma = (typeof IDIOMAS)[number]["codigo"];

const COOKIE = "googtrans";

/** Idioma activo según la cookie del traductor ("es" si no hay ninguno). */
export function idiomaActual(): CodigoIdioma {
  if (typeof document === "undefined") return "es";
  const valor = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/)?.[1];
  const codigo = valor ? decodeURIComponent(valor).split("/")[2] : "";
  return IDIOMAS.some((i) => i.codigo === codigo) ? (codigo as CodigoIdioma) : "es";
}

/** Guarda el idioma y recarga la página para aplicarlo. */
export function cambiarIdioma(codigo: CodigoIdioma) {
  const dominio = location.hostname.replace(/^www\./, "");
  const caducada = "expires=Thu, 01 Jan 1970 00:00:00 GMT";
  // El traductor puede haber guardado la cookie en el dominio y en el subdominio: se limpian las dos.
  for (const extra of ["", `; domain=.${dominio}`, `; domain=${dominio}`]) {
    document.cookie = `${COOKIE}=; path=/; ${caducada}${extra}`;
  }
  if (codigo !== "es") {
    const valor = `/es/${codigo}`;
    document.cookie = `${COOKIE}=${valor}; path=/; max-age=31536000; SameSite=Lax`;
    if (dominio.includes(".")) {
      document.cookie = `${COOKIE}=${valor}; path=/; max-age=31536000; SameSite=Lax; domain=.${dominio}`;
    }
  }
  location.reload();
}

/**
 * El traductor cambia los textos de la página por fuera de React. Sin este
 * parche, React puede fallar al actualizar un texto que ya no existe tal cual
 * (error conocido de React con Google Translate). Solo se activa al traducir.
 */
export function protegerReact() {
  const w = window as Window & { __reactProtegido?: boolean };
  if (w.__reactProtegido) return;
  w.__reactProtegido = true;

  const quitar = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, hijo: T): T {
    if (hijo.parentNode !== this) return hijo;
    return quitar.call(this, hijo) as T;
  };

  const insertar = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, nuevo: T, referencia: Node | null): T {
    if (referencia && referencia.parentNode !== this) return nuevo;
    return insertar.call(this, nuevo, referencia) as T;
  };
}
