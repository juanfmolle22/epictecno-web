"use client";

import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type TargetAndTransition,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SERVICIOS, wa } from "@/content/site";

type Modo = "apagada" | "calida" | "azul";

const LUZ: Record<Exclude<Modo, "apagada">, string> = {
  calida: "255,207,122",
  azul: "157,176,255",
};
const SIGUIENTE: Record<Modo, Modo> = { apagada: "calida", calida: "azul", azul: "apagada" };
const NOMBRE: Record<Modo, string> = {
  apagada: "apagada",
  calida: "encendida con luz cálida",
  azul: "encendida con luz azul",
};

/**
 * Dos encuadres de la misma escena. Coordenadas en unidades del viewBox.
 * cabeza: articulación de la pantalla; giro: hacia dónde apunta la boca.
 * cono: polígono de luz; cordon: de dónde cuelga y hasta dónde llega.
 */
const ESCENAS = {
  ancha: {
    vb: [600, 500],
    base: [110, 470],
    codo: [80, 320],
    cabeza: [190, 160],
    giro: 27,
    cono: "273,152 640,40 640,520 470,520 232,232",
    cordon: [205, 196, 290],
    clase: "hidden sm:block",
  },
  alta: {
    vb: [600, 900],
    base: [110, 270],
    codo: [80, 170],
    cabeza: [240, 110],
    giro: 62,
    cono: "312,151 660,620 660,940 -60,940 -60,820 233,193",
    cordon: [232, 148, 240],
    clase: "sm:hidden",
  },
} as const;

type Escena = (typeof ESCENAS)[keyof typeof ESCENAS];

function Dibujo({
  e,
  rgb,
  encendida,
  destello,
  clave,
  largoCordon,
}: {
  e: Escena;
  rgb: string;
  encendida: boolean;
  destello: TargetAndTransition;
  clave: string;
  largoCordon: ReturnType<typeof useTransform<number, number>>;
}) {
  const [w, h] = e.vb;
  const id = e.clase.includes("hidden sm") ? "a" : "b";
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className={`absolute inset-0 size-full overflow-visible ${e.clase}`}
    >
      <defs>
        <linearGradient id={`metal-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#2a3150" />
          <stop offset="0.5" stopColor="#56608a" />
          <stop offset="1" stopColor="#1b2140" />
        </linearGradient>
        <radialGradient id={`bombilla-${id}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor={`rgb(${rgb})`} />
          <stop offset="1" stopColor={`rgb(${rgb})`} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* base y brazos */}
      <ellipse cx={e.base[0]} cy={e.base[1] + 8} rx="70" ry="10" fill="#070a1c" />
      <path
        d={`M${e.base[0] - 56} ${e.base[1] + 6} Q${e.base[0]} ${e.base[1] - 22} ${e.base[0] + 56} ${e.base[1] + 6} Z`}
        fill={`url(#metal-${id})`}
      />
      <line x1={e.base[0]} y1={e.base[1] - 8} x2={e.codo[0]} y2={e.codo[1]} stroke={`url(#metal-${id})`} strokeWidth="10" strokeLinecap="round" />
      <circle cx={e.codo[0]} cy={e.codo[1]} r="10" fill="#56608a" />
      <line x1={e.codo[0]} y1={e.codo[1]} x2={e.cabeza[0]} y2={e.cabeza[1]} stroke={`url(#metal-${id})`} strokeWidth="9" strokeLinecap="round" />
      <circle cx={e.cabeza[0]} cy={e.cabeza[1]} r="9" fill="#56608a" />
      {/* pantalla, con la boca hacia la tarjeta */}
      <g transform={`translate(${e.cabeza[0]} ${e.cabeza[1]}) rotate(${e.giro})`}>
        <path d="M0 -12 L0 12 L70 45 L70 -45 Z" fill={`url(#metal-${id})`} />
        <path d="M70 -45 L70 45" stroke="#6a75a3" strokeWidth="3" />
        <motion.circle
          key={clave}
          cx="64"
          cy="0"
          r="34"
          fill={`url(#bombilla-${id})`}
          initial={{ opacity: 0 }}
          animate={destello}
        />
        <circle cx="62" cy="0" r="9" fill={encendida ? "#fffaf0" : "#3a4266"} />
      </g>
      {/* cordón */}
      <motion.line
        x1={e.cordon[0]}
        y1={e.cordon[1]}
        x2={e.cordon[0]}
        y2={largoCordon}
        stroke="#c9cfe6"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function Cono({ e, rgb, destello, clave }: { e: Escena; rgb: string; destello: TargetAndTransition; clave: string }) {
  const [w, h] = e.vb;
  const id = e.clase.includes("hidden sm") ? "a" : "b";
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-20 size-full overflow-visible mix-blend-screen ${e.clase}`}
    >
      <defs>
        <radialGradient
          id={`haz-${id}`}
          gradientUnits="userSpaceOnUse"
          cx={e.cabeza[0]}
          cy={e.cabeza[1]}
          r={Math.max(w, h) * 0.85}
        >
          <stop offset="0" stopColor={`rgb(${rgb})`} stopOpacity="0.55" />
          <stop offset="0.45" stopColor={`rgb(${rgb})`} stopOpacity="0.2" />
          <stop offset="1" stopColor={`rgb(${rgb})`} stopOpacity="0" />
        </radialGradient>
        <filter id={`suave-${id}`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <motion.polygon
        key={clave}
        points={e.cono}
        fill={`url(#haz-${id})`}
        filter={`url(#suave-${id})`}
        initial={{ opacity: 0 }}
        animate={destello}
      />
    </svg>
  );
}

/**
 * Lámpara de escritorio con cordón: al tirar se enciende con un parpadeo y su
 * luz descubre la tarjeta de presupuesto. Cada tirón cambia el tono.
 */
export function Lampara() {
  const reducido = useReducedMotion();
  const [modo, setModo] = useState<Modo>("apagada");
  const [vez, setVez] = useState(0);
  const [tipo, setTipo] = useState("");
  const [idea, setIdea] = useState("");
  const arrastrado = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setModo("calida"), reducido ? 0 : 700);
    return () => clearTimeout(t);
  }, [reducido]);

  const tirar = () => {
    setModo((m) => SIGUIENTE[m]);
    setVez((n) => n + 1);
  };

  const y = useMotionValue(0);
  const cordonAncha = useTransform(y, (v) => ESCENAS.ancha.cordon[2] + v * 1.1);
  const cordonAlta = useTransform(y, (v) => ESCENAS.alta.cordon[2] + v * 1.6);

  const soltar = () => {
    if (y.get() > 20) tirar();
    animate(y, 0, { type: "spring", stiffness: 520, damping: 13 });
  };

  const encendida = modo !== "apagada";
  const rgb = encendida ? LUZ[modo] : LUZ.calida;
  const clave = `${vez}-${modo}`;
  const destello: TargetAndTransition =
    encendida && !reducido
      ? { opacity: [0, 0.9, 0.1, 1, 0.45, 1], transition: { duration: 0.9, times: [0, 0.1, 0.2, 0.4, 0.55, 1] } }
      : { opacity: encendida ? 1 : 0, transition: { duration: 0.3 } };

  const servicio = SERVICIOS.find((s) => s.id === tipo);
  const mensaje = `Hola Epictecno, ${
    servicio ? `necesito ${servicio.necesito}` : "quiero contaros un proyecto"
  }.${idea.trim() ? ` ${idea.trim()}` : ""}`;

  const tirador =
    "absolute z-30 -ml-[22px] -mt-[22px] grid size-11 cursor-grab touch-none place-items-center active:cursor-grabbing";

  const botonTirador = (posicion: string) => (
    <motion.button
      type="button"
      drag="y"
      dragConstraints={{ top: 0, bottom: 56 }}
      dragElastic={0.12}
      onDragStart={() => (arrastrado.current = true)}
      onDragEnd={soltar}
      onClick={() => {
        // Un arrastre ya cuenta como tirón: el clic que lo sigue se ignora.
        if (arrastrado.current) {
          arrastrado.current = false;
          return;
        }
        tirar();
      }}
      style={{ y }}
      aria-pressed={encendida}
      aria-label={`Tirar del cordón de la lámpara. Ahora está ${NOMBRE[modo]}.`}
      className={`${tirador} ${posicion}`}
    >
      <span
        className="block size-4 rounded-full border-2 border-[#c9cfe6] bg-tinta"
        style={{ boxShadow: encendida ? `0 0 16px 3px rgba(${rgb},0.85)` : "none" }}
      />
    </motion.button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative mx-auto aspect-[2/3] w-full max-w-[36rem] sm:aspect-[6/5]">
        <Dibujo e={ESCENAS.ancha} rgb={rgb} encendida={encendida} destello={destello} clave={clave} largoCordon={cordonAncha} />
        <Dibujo e={ESCENAS.alta} rgb={rgb} encendida={encendida} destello={destello} clave={clave} largoCordon={cordonAlta} />

        {/* El tirador cuelga del extremo del cordón de cada encuadre */}
        <div className="hidden sm:contents">{botonTirador("left-[34.2%] top-[58%]")}</div>
        <div className="contents sm:hidden">{botonTirador("left-[38.7%] top-[26.7%]")}</div>

        <motion.form
          onSubmit={(ev) => {
            ev.preventDefault();
            window.open(wa(mensaje), "_blank", "noopener,noreferrer");
          }}
          animate={{
            opacity: encendida ? 1 : 0.22,
            filter: encendida ? "brightness(1)" : "brightness(0.4)",
          }}
          transition={{ duration: encendida && !reducido ? 0.9 : 0.3 }}
          className="absolute left-[4%] top-[34%] z-10 w-[92%] rounded-2xl bg-[#141a38] p-5 sm:left-auto sm:right-0 sm:top-[22%] sm:w-[54%] sm:p-6"
          style={{
            boxShadow: encendida
              ? `0 0 0 1px rgba(${rgb},0.45), 0 0 80px -12px rgba(${rgb},0.6)`
              : "0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <p className="font-display text-xl font-semibold text-white sm:text-2xl">
            Cuéntanos tu proyecto
          </p>
          <p className="mt-1 text-sm text-white/65">Te respondemos por WhatsApp.</p>

          <label htmlFor="lampara-tipo" className="mt-4 block text-sm font-medium text-white/80">
            Qué necesitas
          </label>
          <select
            id="lampara-tipo"
            value={tipo}
            onChange={(ev) => setTipo(ev.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white [&>option]:text-tinta"
          >
            <option value="">Elige una opción</option>
            {SERVICIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo}
              </option>
            ))}
          </select>

          <label htmlFor="lampara-idea" className="mt-3 block text-sm font-medium text-white/80">
            Tu idea en una frase
          </label>
          <input
            id="lampara-idea"
            value={idea}
            onChange={(ev) => setIdea(ev.target.value)}
            maxLength={300}
            placeholder="Vendo cerámica y quiero vender online"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35"
          />

          <button
            type="submit"
            className="mt-4 w-full rounded-full px-4 py-3 text-sm font-semibold text-tinta transition-colors duration-500"
            style={{ background: encendida ? `rgb(${rgb})` : "#4a5273" }}
          >
            Enviar por WhatsApp
          </button>
        </motion.form>

        <Cono e={ESCENAS.ancha} rgb={rgb} destello={destello} clave={clave} />
        <Cono e={ESCENAS.alta} rgb={rgb} destello={destello} clave={clave} />

        <p className="absolute left-[46%] top-[22%] text-xs text-white/50 sm:left-[28%] sm:top-[70%]" aria-hidden>
          Tira del cordón
        </p>
      </div>
    </MotionConfig>
  );
}
