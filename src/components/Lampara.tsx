"use client";

import {
  animate,
  m as motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SERVICIOS, wa, type TipoId } from "@/content/site";
import { useNavidad } from "@/lib/temporada";

/** Color de la luz según lo que el visitante dice que necesita. */
const LUZ: Record<TipoId | "" | "otro", string> = {
  "": "255,207,122", // cálida
  otro: "255,224,150", // dorada
  tienda: "255,196,92", // ámbar
  web: "140,165,255", // azul Epictecno
  sistema: "110,231,183", // menta
  integracion: "196,160,255", // violeta
  mejora: "255,146,112", // coral
};

type Punto = readonly [number, number];
type Escena = {
  vb: Punto;
  /** Escala de la lámpara alrededor de la base */
  k: number;
  base: Punto;
  codo: Punto;
  cabeza: Punto;
  giro: number;
  /** Polígono de luz, en coordenadas sin escalar */
  cono: string;
  /** Punto de la pantalla del que cuelga el cordón (local a la pantalla) y su largo */
  cordon: { anclaje: Punto; largo: number };
};

const ANCLAJE: Punto = [30, 25];

const ESCENAS: Record<"ancha" | "alta", Escena> = {
  ancha: {
    vb: [600, 500],
    k: 1.18,
    base: [95, 480],
    codo: [60, 320],
    cabeza: [165, 150],
    giro: 30,
    cono: "248,146 660,10 660,520 470,520 203,224",
    cordon: { anclaje: ANCLAJE, largo: 100 },
  },
  alta: {
    vb: [600, 900],
    k: 1.18,
    base: [100, 290],
    codo: [70, 190],
    cabeza: [220, 120],
    giro: 62,
    cono: "292,161 660,640 660,960 -60,960 -60,840 213,203",
    cordon: { anclaje: ANCLAJE, largo: 92 },
  },
};

/**
 * Grupo SVG cuya transformación sigue a un MotionValue de texto. Se escribe en
 * el atributo `transform`, que es lo que entiende SVG (no la propiedad CSS).
 */
function GAnim({ t, children }: { t: MotionValue<string>; children: React.ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const poner = (v: string) => ref.current?.setAttribute("transform", v);
    poner(t.get());
    return t.on("change", poner);
  }, [t]);
  return (
    <g ref={ref} transform={t.get()}>
      {children}
    </g>
  );
}

const rad = (g: number) => (g * Math.PI) / 180;

/** Punto local de la pantalla → coordenadas de la escena, sin escalar. */
function enEscena(e: Escena, local: Punto, giroExtra = 0): Punto {
  const a = rad(e.giro + giroExtra);
  return [
    e.cabeza[0] + local[0] * Math.cos(a) - local[1] * Math.sin(a),
    e.cabeza[1] + local[0] * Math.sin(a) + local[1] * Math.cos(a),
  ];
}

/** Aplica la escala de la lámpara alrededor de su base. */
const escalar = (e: Escena, p: Punto): Punto => [
  e.base[0] + e.k * (p[0] - e.base[0]),
  e.base[1] + e.k * (p[1] - e.base[1]),
];

type Animables = {
  salto: MotionValue<number>;
  aplaste: MotionValue<number>;
  cabeceo: MotionValue<number>;
  /** Giro extra hacia el cursor, ya suavizado con un muelle */
  mira: MotionValue<number>;
  tiron: MotionValue<number>;
};

function useTransformaciones(e: Escena, m: Animables) {
  const grupo = useTransform(
    [m.salto, m.aplaste],
    ([s, a]: number[]) =>
      `translate(0 ${s}) translate(${e.base[0]} ${e.base[1]}) scale(${e.k * (2 - a)} ${e.k * a}) translate(${-e.base[0]} ${-e.base[1]})`,
  );
  const giro = useTransform([m.cabeceo, m.mira], ([c, r]: number[]) => c + r);
  const pantalla = useTransform(
    giro,
    (g) => `translate(${e.cabeza[0]} ${e.cabeza[1]}) rotate(${e.giro + g})`,
  );
  const cono = useTransform(giro, (g) => `rotate(${g} ${e.cabeza[0]} ${e.cabeza[1]})`);
  const cx = useTransform(giro, (g) => enEscena(e, e.cordon.anclaje, g)[0]);
  const cy = useTransform(giro, (g) => enEscena(e, e.cordon.anclaje, g)[1]);
  // El tirón se mide en píxeles de pantalla; se pasa a unidades del dibujo de forma aproximada.
  const fin = useTransform([cy, m.tiron], ([y, t]: number[]) => y + e.cordon.largo + t / e.k);
  return { grupo, pantalla, cono, cx, cy, fin };
}

function Dibujo({
  e,
  id,
  rgb,
  encendida,
  destello,
  clave,
  m,
  className,
}: {
  e: Escena;
  id: string;
  rgb: string;
  encendida: boolean;
  destello: TargetAndTransition;
  clave: string;
  m: Animables;
  className: string;
}) {
  const t = useTransformaciones(e, m);
  const navidad = useNavidad();
  const [w, h] = e.vb;

  return (
    <>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden className={`absolute inset-0 size-full overflow-visible ${className}`}>
        <defs>
          <linearGradient id={`metal-${id}`} x1="0" x2="1">
            <stop offset="0" stopColor="#2a3150" />
            <stop offset="0.5" stopColor="#5a648f" />
            <stop offset="1" stopColor="#1b2140" />
          </linearGradient>
          <radialGradient id={`bombilla-${id}`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.45" stopColor={`rgb(${rgb})`} />
            <stop offset="1" stopColor={`rgb(${rgb})`} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* sombra en la mesa: se encoge cuando la lámpara salta */}
        <motion.ellipse
          cx={e.base[0]}
          cy={e.base[1] + 9}
          rx={useTransform(m.salto, (s) => 78 * e.k * (1 + s / 120))}
          ry="11"
          fill="#060918"
        />
        <GAnim t={t.grupo}>
          <path
            d={`M${e.base[0] - 56} ${e.base[1] + 6} Q${e.base[0]} ${e.base[1] - 22} ${e.base[0] + 56} ${e.base[1] + 6} Z`}
            fill={`url(#metal-${id})`}
          />
          <line x1={e.base[0]} y1={e.base[1] - 8} x2={e.codo[0]} y2={e.codo[1]} stroke={`url(#metal-${id})`} strokeWidth="10" strokeLinecap="round" />
          <circle cx={e.codo[0]} cy={e.codo[1]} r="10" fill="#5a648f" />
          <line x1={e.codo[0]} y1={e.codo[1]} x2={e.cabeza[0]} y2={e.cabeza[1]} stroke={`url(#metal-${id})`} strokeWidth="9" strokeLinecap="round" />
          <circle cx={e.cabeza[0]} cy={e.cabeza[1]} r="9" fill="#5a648f" />
          <GAnim t={t.pantalla}>
            <path d="M0 -12 L0 12 L70 45 L70 -45 Z" fill={`url(#metal-${id})`} />
            <path d="M70 -45 L70 45" stroke="#6e79a8" strokeWidth="3" />
            <motion.circle key={clave} cx="64" cy="0" r="34" fill={`url(#bombilla-${id})`} initial={{ opacity: 0 }} animate={destello} />
            <circle cx="62" cy="0" r="9" fill={encendida ? "#fffaf0" : "#3a4266"} />
            {navidad && <GorroNavidad />}
          </GAnim>
          {/* cordón con su tirador */}
          <motion.line x1={t.cx} y1={t.cy} x2={t.cx} y2={t.fin} stroke="#c9cfe6" strokeWidth="1.8" />
          <motion.circle
            cx={t.cx}
            cy={t.fin}
            r="7"
            fill="#10162f"
            stroke="#c9cfe6"
            strokeWidth="2.5"
            style={{ filter: encendida ? `drop-shadow(0 0 6px rgba(${rgb},0.9))` : "none" }}
          />
        </GAnim>
      </svg>
      <ConoLuz e={e} id={id} rgb={rgb} destello={destello} clave={clave} grupo={t.grupo} cono={t.cono} className={className} />
    </>
  );
}

/**
 * Gorro de Papá Noel apoyado en el borde superior de la pantalla (coordenadas
 * locales de la pantalla: el borde va de (0,-12) a (70,-45)). Temporada: ver lib/temporada.
 */
function GorroNavidad() {
  return (
    <g transform="translate(30 -27) rotate(-25)">
      {/* cuerpo rojo que cae hacia atrás */}
      <path d="M-19 -4 C -20 -22, -30 -38, -45 -43 C -34 -51, -12 -47, -1 -34 C 8 -24, 15 -14, 20 -4 Z" fill="#c8202f" />
      <path d="M-19 -4 C -20 -22, -30 -38, -45 -43 C -32 -36, -22 -22, -9 -4 Z" fill="#9e1420" opacity="0.6" />
      {/* borde de pelo */}
      <rect x="-23" y="-8" width="47" height="11" rx="5.5" fill="#f5f3ef" />
      {/* pompón */}
      <circle cx="-46" cy="-43" r="7" fill="#f5f3ef" />
    </g>
  );
}

function ConoLuz({
  e,
  id,
  rgb,
  destello,
  clave,
  grupo,
  cono,
  className,
}: {
  e: Escena;
  id: string;
  rgb: string;
  destello: TargetAndTransition;
  clave: string;
  grupo: MotionValue<string>;
  cono: MotionValue<string>;
  className: string;
}) {
  const [w, h] = e.vb;
  return (
    // El parpadeo anima la opacidad del <svg> entero (una capa propia en la
    // GPU), así el desenfoque del haz se pinta una vez y no en cada fotograma.
    <motion.svg
      key={clave}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      initial={{ opacity: 0 }}
      animate={destello}
      style={{ willChange: "opacity" }}
      className={`pointer-events-none absolute inset-0 z-20 size-full overflow-visible mix-blend-screen ${className}`}
    >
      <defs>
        <radialGradient id={`haz-${id}`} gradientUnits="userSpaceOnUse" cx={e.cabeza[0]} cy={e.cabeza[1]} r={Math.max(w, h) * 0.8}>
          <stop offset="0" stopColor={`rgb(${rgb})`} stopOpacity="0.55" />
          <stop offset="0.45" stopColor={`rgb(${rgb})`} stopOpacity="0.2" />
          <stop offset="1" stopColor={`rgb(${rgb})`} stopOpacity="0" />
        </radialGradient>
        <filter id={`suave-${id}`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <GAnim t={grupo}>
        <GAnim t={cono}>
          <polygon points={e.cono} fill={`url(#haz-${id})`} filter={`url(#suave-${id})`} />
        </GAnim>
      </GAnim>
    </motion.svg>
  );
}

/** Posición del tirador en porcentajes del contenedor, para el área táctil. */
function posTirador(e: Escena) {
  const [x, y] = enEscena(e, e.cordon.anclaje);
  const [px, py] = escalar(e, [x, y + e.cordon.largo]);
  return { left: `${(px / e.vb[0]) * 100}%`, top: `${(py / e.vb[1]) * 100}%` };
}

/**
 * Lámpara de escritorio con cordón. Se enciende con un parpadeo, ilumina la
 * tarjeta de presupuesto y su luz cambia de color con lo que el visitante
 * elige. De vez en cuando salta, asiente o parpadea.
 */
export function Lampara() {
  const reducido = useReducedMotion();
  const [encendida, setEncendida] = useState(false);
  const [vez, setVez] = useState(0);
  const [tipo, setTipo] = useState<TipoId | "" | "otro">("");
  const [idea, setIdea] = useState("");
  const arrastrado = useRef(false);

  const m: Animables = {
    salto: useMotionValue(0),
    aplaste: useMotionValue(1),
    cabeceo: useMotionValue(0),
    mira: useSpring(0, { stiffness: 60, damping: 14, mass: 0.8 }),
    tiron: useMotionValue(0),
  };
  const { salto, aplaste, cabeceo, mira, tiron } = m;
  const escena = useRef<HTMLDivElement>(null);

  // La pantalla se orienta un poco hacia el cursor, como si buscara la luz.
  useEffect(() => {
    if (reducido || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const e = ESCENAS.ancha;
    const LIMITE = 14;
    const mover = (ev: PointerEvent) => {
      const caja = escena.current?.getBoundingClientRect();
      if (!caja || caja.width === 0) return;
      const [hx, hy] = escalar(e, e.cabeza);
      const x = caja.left + (hx / e.vb[0]) * caja.width;
      const y = caja.top + (hy / e.vb[1]) * caja.height;
      const angulo = (Math.atan2(ev.clientY - y, ev.clientX - x) * 180) / Math.PI;
      let delta = angulo - e.giro;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      mira.set(Math.max(-LIMITE, Math.min(LIMITE, delta * 0.35)));
    };
    const salir = () => mira.set(0);
    window.addEventListener("pointermove", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    return () => {
      window.removeEventListener("pointermove", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
    };
  }, [reducido, mira]);

  // Se enciende sola al cargar.
  useEffect(() => {
    const t = setTimeout(() => setEncendida(true), reducido ? 0 : 700);
    return () => clearTimeout(t);
  }, [reducido]);

  // Vida propia: cada pocos segundos hace algo.
  useEffect(() => {
    if (reducido || !encendida) return;
    let temporizador: ReturnType<typeof setTimeout>;
    let ultimo = -1;
    const actuar = () => {
      if (document.visibilityState === "visible") {
        let gesto = Math.floor(Math.random() * 3);
        if (gesto === ultimo) gesto = (gesto + 1) % 3;
        ultimo = gesto;
        if (gesto === 0) {
          // Salto: se agacha, sale despedida y aterriza aplastándose.
          animate(aplaste, [1, 0.82, 1.08, 0.9, 1], { duration: 0.9, times: [0, 0.18, 0.45, 0.75, 1] });
          animate(salto, [0, 0, -38, 0, 0], { duration: 0.9, times: [0, 0.18, 0.45, 0.72, 1], ease: "easeInOut" });
        } else if (gesto === 1) {
          // Asiente mirando a la tarjeta.
          animate(cabeceo, [0, -10, 6, -3, 0], { duration: 1.4, ease: "easeInOut" });
        } else {
          // Parpadeo de bombilla.
          setVez((n) => n + 1);
        }
      }
      temporizador = setTimeout(actuar, 5500 + Math.random() * 4000);
    };
    temporizador = setTimeout(actuar, 3500);
    return () => clearTimeout(temporizador);
  }, [reducido, encendida, aplaste, salto, cabeceo]);

  const tirar = () => {
    setEncendida((v) => !v);
    setVez((n) => n + 1);
    if (!reducido) animate(cabeceo, [0, 4, -2, 0], { duration: 0.5 });
  };

  const soltar = () => {
    if (tiron.get() > 18) tirar();
    animate(tiron, 0, { type: "spring", stiffness: 520, damping: 12 });
  };

  const elegir = (valor: TipoId | "" | "otro") => {
    setTipo(valor);
    // Al cambiar de color la luz da un pequeño destello.
    if (encendida) setVez((n) => n + 1);
  };

  const rgb = LUZ[tipo];
  const clave = `${vez}-${encendida}`;
  const destello: TargetAndTransition =
    encendida && !reducido
      ? { opacity: [0, 0.9, 0.1, 1, 0.45, 1], transition: { duration: 0.9, times: [0, 0.1, 0.2, 0.4, 0.55, 1] } }
      : { opacity: encendida ? 1 : 0, transition: { duration: 0.3 } };

  const servicio = SERVICIOS.find((s) => s.id === tipo);
  const mensaje = `Hola Epictecno, ${
    servicio
      ? `necesito ${servicio.necesito}`
      : tipo === "otro"
        ? "necesito un proyecto a medida que no está en vuestra lista"
        : "quiero contaros un proyecto"
  }.${idea.trim() ? ` ${idea.trim()}` : ""}`;

  const areaTirador = (e: Escena, visible: string) => (
    <motion.button
      type="button"
      drag="y"
      dragConstraints={{ top: 0, bottom: 56 }}
      dragElastic={0.12}
      dragMomentum={false}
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
      style={{ ...posTirador(e), y: tiron }}
      aria-pressed={encendida}
      aria-label={encendida ? "Apagar la lámpara tirando del cordón" : "Encender la lámpara tirando del cordón"}
      className={`absolute z-30 -ml-6 -mt-6 size-12 cursor-grab touch-none rounded-full active:cursor-grabbing ${visible}`}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div ref={escena} className="relative mx-auto aspect-[2/3] w-full max-w-[38rem] sm:aspect-[6/5]">
        <Dibujo e={ESCENAS.ancha} id="a" rgb={rgb} encendida={encendida} destello={destello} clave={clave} m={m} className="hidden sm:block" />
        <Dibujo e={ESCENAS.alta} id="b" rgb={rgb} encendida={encendida} destello={destello} clave={clave} m={m} className="sm:hidden" />
        {areaTirador(ESCENAS.ancha, "hidden sm:block")}
        {areaTirador(ESCENAS.alta, "sm:hidden")}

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
          className="absolute left-[4%] top-[40%] z-10 w-[92%] rounded-2xl bg-[#141a38] p-5 transition-shadow duration-700 sm:left-auto sm:right-0 sm:top-[26%] sm:w-[50%] sm:p-6"
          style={{
            boxShadow: encendida
              ? `0 0 0 1px rgba(${rgb},0.5), 0 0 90px -12px rgba(${rgb},0.65)`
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
            onChange={(ev) => elegir(ev.target.value as TipoId | "" | "otro")}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white [&>option]:text-tinta"
          >
            <option value="">Elige una opción</option>
            {SERVICIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo}
              </option>
            ))}
            <option value="otro">Otro servicio o proyecto a medida</option>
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

        <p aria-hidden className="absolute left-[50%] top-[33%] text-xs text-white/50 sm:left-[24%] sm:top-[74%]">
          Tira del cordón
        </p>
      </div>
    </MotionConfig>
  );
}
