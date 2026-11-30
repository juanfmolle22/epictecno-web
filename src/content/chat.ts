import { PREGUNTAS, SERVICIOS, rutaServicio, type TipoId } from "@/content/site";

/**
 * Respuestas guiadas del chat. Cada nodo es lo que contesta el asistente al
 * pulsar una opción. Los textos salen de los mismos datos que la web, así que
 * si cambias un servicio o una pregunta frecuente, el chat se actualiza solo.
 */
export type Nodo = {
  /** Texto del botón que lleva a este nodo */
  boton: string;
  mensajes: string[];
  enlace?: { href: string; texto: string };
  opciones: string[];
  /** Servicio que se apunta como tema si el visitante pasa a hablar con el equipo */
  tema?: TipoId;
};

const respuesta = (inicio: string) =>
  PREGUNTAS.find((p) => p.pregunta.startsWith(inicio))?.respuesta ?? "";

const nodosServicio = Object.fromEntries(
  SERVICIOS.map((s) => [
    `servicio-${s.id}`,
    {
      boton: s.titulo,
      mensajes: [s.resumen, s.detalle],
      enlace: { href: rutaServicio(s), texto: `Ver el servicio de ${s.titulo.toLowerCase()}` },
      opciones: ["humano", "precio", "presupuesto"],
      tema: s.id,
    } satisfies Nodo,
  ]),
);

export const NODOS: Record<string, Nodo> = {
  inicio: {
    boton: "Volver al inicio",
    mensajes: [
      "Hola, soy el asistente de Epictecno.",
      "Elige una opción o escribe tu pregunta. Si hace falta, te pasa con el equipo que programa.",
    ],
    opciones: ["presupuesto", "precio", "plazo", "servicio-mejora", "fuera", "humano"],
  },
  presupuesto: {
    boton: "Quiero un presupuesto",
    mensajes: ["¿Qué tipo de proyecto tienes en mente?"],
    opciones: [...SERVICIOS.map((s) => `servicio-${s.id}`), "otro", "humano"],
  },
  otro: {
    boton: "Otro servicio o proyecto a medida",
    mensajes: [
      "También hacemos proyectos que no encajan en ninguna categoría: cuéntanos la idea y te decimos cómo lo plantearíamos.",
    ],
    opciones: ["humano", "precio", "inicio"],
  },
  precio: {
    boton: "¿Cuánto cuesta?",
    mensajes: [respuesta("¿Cuánto cuesta")],
    opciones: ["humano", "plazo", "inicio"],
  },
  plazo: {
    boton: "¿Cuánto tarda?",
    mensajes: [respuesta("¿Cuánto tarda")],
    opciones: ["humano", "precio", "inicio"],
  },
  fuera: {
    boton: "¿Trabajáis fuera de España?",
    mensajes: [respuesta("¿Trabajáis con clientes fuera")],
    enlace: { href: "/portfolio", texto: "Ver proyectos entregados" },
    opciones: ["humano", "presupuesto", "inicio"],
  },
  ...nodosServicio,
};

// El botón de mejora en el inicio se lee mejor como problema que como servicio.
NODOS["servicio-mejora"] = { ...NODOS["servicio-mejora"], boton: "Ya tengo web y quiero mejorarla" };

/** Opción especial: pasa la conversación a una persona. */
export const HUMANO = "humano";
export const TEXTO_HUMANO = "Hablar con el equipo";
