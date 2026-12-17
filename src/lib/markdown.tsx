import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Markdown sencillo para los artículos del blog, convertido a elementos de React
 * (nunca HTML en crudo, así no se puede colar un script desde el panel).
 *
 * Bloques: ## y ### títulos, párrafos, listas con "-" o "1.", citas con ">",
 * bloques de código con ``` y separadores "---".
 * En línea: **negrita**, *cursiva*, `código` y [texto](https://... o /ruta).
 */

export type Titulo = { id: string; texto: string; nivel: 2 | 3 };

type Bloque =
  | { tipo: "h2" | "h3"; texto: string; id: string }
  | { tipo: "p"; texto: string }
  | { tipo: "ul" | "ol"; items: string[] }
  | { tipo: "cita"; texto: string }
  | { tipo: "codigo"; texto: string }
  | { tipo: "hr" };

export function idTitulo(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[*`[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function analizar(md: string): Bloque[] {
  const lineas = md.replace(/\r\n?/g, "\n").split("\n");
  const bloques: Bloque[] = [];
  const usados = new Map<string, number>();
  const idUnico = (t: string) => {
    const base = idTitulo(t) || "seccion";
    const n = usados.get(base) ?? 0;
    usados.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };

  let i = 0;
  while (i < lineas.length) {
    const l = lineas[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (l.startsWith("```")) {
      const codigo: string[] = [];
      i++;
      while (i < lineas.length && !lineas[i].startsWith("```")) codigo.push(lineas[i++]);
      i++;
      bloques.push({ tipo: "codigo", texto: codigo.join("\n") });
      continue;
    }
    const titulo = /^(#{2,3})\s+(.+)$/.exec(l);
    if (titulo) {
      const texto = titulo[2].trim();
      bloques.push({ tipo: titulo[1].length === 2 ? "h2" : "h3", texto, id: idUnico(texto) });
      i++;
      continue;
    }
    if (/^-{3,}\s*$/.test(l)) {
      bloques.push({ tipo: "hr" });
      i++;
      continue;
    }
    if (/^>\s?/.test(l)) {
      const texto: string[] = [];
      while (i < lineas.length && /^>\s?/.test(lineas[i])) texto.push(lineas[i++].replace(/^>\s?/, ""));
      bloques.push({ tipo: "cita", texto: texto.join(" ") });
      continue;
    }
    const esUl = (s: string) => /^[-*]\s+/.test(s);
    const esOl = (s: string) => /^\d+[.)]\s+/.test(s);
    if (esUl(l) || esOl(l)) {
      const ordenada = esOl(l);
      const items: string[] = [];
      while (i < lineas.length && (ordenada ? esOl(lineas[i]) : esUl(lineas[i]))) {
        let item = lineas[i++].replace(ordenada ? /^\d+[.)]\s+/ : /^[-*]\s+/, "");
        // Líneas que continúan el elemento (sangradas)
        while (i < lineas.length && /^\s{2,}\S/.test(lineas[i])) item += ` ${lineas[i++].trim()}`;
        items.push(item);
      }
      bloques.push({ tipo: ordenada ? "ol" : "ul", items });
      continue;
    }
    const parrafo: string[] = [];
    while (
      i < lineas.length &&
      lineas[i].trim() &&
      !/^(#{2,3}\s|>|```|[-*]\s|\d+[.)]\s|-{3,}\s*$)/.test(lineas[i])
    ) {
      parrafo.push(lineas[i++].trim());
    }
    bloques.push({ tipo: "p", texto: parrafo.join(" ") });
  }
  return bloques;
}

/** Títulos de sección para el índice del artículo. */
export function indice(md: string): Titulo[] {
  return analizar(md)
    .filter((b): b is Extract<Bloque, { tipo: "h2" | "h3" }> => b.tipo === "h2" || b.tipo === "h3")
    .map((b) => ({ id: b.id, texto: textoPlano(b.texto), nivel: b.tipo === "h2" ? 2 : 3 }));
}

/** Texto sin marcas, para descripciones y cálculo de lectura. */
export function textoPlano(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function minutosLectura(md: string) {
  const palabras = textoPlano(md).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 220));
}

const ENLACE_SEGURO = /^(https?:\/\/|\/|#|mailto:)/i;

/** Negrita, cursiva, código y enlaces dentro de una línea. */
function enLinea(texto: string, clave = "t"): ReactNode[] {
  const nodos: ReactNode[] = [];
  const patron = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = patron.exec(texto))) {
    if (m.index > ultimo) nodos.push(texto.slice(ultimo, m.index));
    const k = `${clave}-${n++}`;
    if (m[2] !== undefined) nodos.push(<strong key={k}>{enLinea(m[2], k)}</strong>);
    else if (m[4] !== undefined) nodos.push(<em key={k}>{enLinea(m[4], k)}</em>);
    else if (m[6] !== undefined) nodos.push(<code key={k}>{m[6]}</code>);
    else {
      const [etiqueta, destino] = [m[8], m[9]];
      if (!ENLACE_SEGURO.test(destino)) nodos.push(etiqueta);
      else if (destino.startsWith("/") || destino.startsWith("#"))
        nodos.push(<Link key={k} href={destino}>{enLinea(etiqueta, k)}</Link>);
      else
        nodos.push(
          <a key={k} href={destino} target="_blank" rel="noopener noreferrer">
            {enLinea(etiqueta, k)}
          </a>,
        );
    }
    ultimo = patron.lastIndex;
  }
  if (ultimo < texto.length) nodos.push(texto.slice(ultimo));
  return nodos;
}

export function Markdown({ texto }: { texto: string }) {
  return (
    <>
      {analizar(texto).map((b, i) => {
        switch (b.tipo) {
          case "h2":
            return <h2 key={i} id={b.id}>{enLinea(b.texto, `h${i}`)}</h2>;
          case "h3":
            return <h3 key={i} id={b.id}>{enLinea(b.texto, `h${i}`)}</h3>;
          case "p":
            return <p key={i}>{enLinea(b.texto, `p${i}`)}</p>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{enLinea(it, `l${i}-${j}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{enLinea(it, `l${i}-${j}`)}</li>
                ))}
              </ol>
            );
          case "cita":
            return <blockquote key={i}><p>{enLinea(b.texto, `c${i}`)}</p></blockquote>;
          case "codigo":
            return <pre key={i}><code>{b.texto}</code></pre>;
          case "hr":
            return <hr key={i} />;
        }
      })}
    </>
  );
}
