"use client";

import { useNavidad } from "@/lib/temporada";

/*
 * Detalles de Navidad, discretos y temporales (1 dic. – 6 ene.).
 * Para quitarlos: borra este archivo, src/lib/temporada.ts, el GorroNavidad
 * de Lampara.tsx, el bloque "Navidad" de globals.css y sus usos
 * (Navbar, HeroInicio y Footer).
 */

const COLORES = ["#ffcf7a", "#e5484d", "#8fd6a8", "#8ca5ff"];

/** Hilo de bombillas diminutas en el borde inferior de la cabecera. */
export function LucesNavidad() {
  const navidad = useNavidad();
  if (!navidad) return null;
  const total = 22;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 14"
      preserveAspectRatio="none"
      className="navidad-luces pointer-events-none absolute inset-x-8 -bottom-[7px] h-3.5 w-[calc(100%-4rem)]"
    >
      <path d="M0 2 Q 25 9 50 2 T 100 2 T 150 2 T 200 2 T 250 2 T 300 2 T 350 2 T 400 2 T 450 2 T 500 2 T 550 2 T 600 2 T 650 2 T 700 2 T 750 2 T 800 2 T 850 2 T 900 2 T 950 2 T 1000 2" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: total }, (_, i) => {
        const x = 25 + (i * 950) / (total - 1);
        return (
          <ellipse
            key={i}
            cx={x}
            cy="8"
            rx="3.2"
            ry="3"
            fill={COLORES[i % COLORES.length]}
            style={{ animationDelay: `${(i * 0.37) % 3}s` }}
            className="navidad-bombilla"
          />
        );
      })}
    </svg>
  );
}

/** Unos pocos copos lentos y tenues detrás del contenido del hero. */
export function NieveHero() {
  const navidad = useNavidad();
  if (!navidad) return null;
  // Posiciones fijas (no aleatorias) para que no cambien entre visitas.
  const copos = [
    [6, 0, 16, 3], [14, 4, 22, 2], [23, 9, 19, 2.5], [34, 2, 25, 2], [47, 6, 18, 3],
    [58, 11, 24, 2], [69, 3, 20, 2.5], [78, 8, 17, 2], [88, 1, 23, 3], [95, 12, 21, 2],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {copos.map(([left, retraso, duracion, tam], i) => (
        <span
          key={i}
          className="navidad-copo"
          style={{
            left: `${left}%`,
            width: `${tam * 2}px`,
            height: `${tam * 2}px`,
            animationDelay: `-${retraso}s`,
            animationDuration: `${duracion}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Reno que se asoma por el borde derecho del hero, saluda con la cabeza y se
 * vuelve a esconder (ciclo de 18 s). El hero tiene overflow-hidden, así que
 * entra y sale por su borde.
 */
export function RenoHero() {
  const navidad = useNavidad();
  if (!navidad) return null;
  return (
    <div aria-hidden className="navidad-reno pointer-events-none absolute -right-1 top-[60%] z-0 w-20 sm:top-[10%] sm:w-28 md:w-36">
      <svg viewBox="0 0 150 170" className="h-auto w-full overflow-visible">
        {/* cuello que sale del borde */}
        <path d="M152 240 L152 92 C 132 86, 112 92, 104 108 C 100 138, 106 168, 122 190 C 132 204, 144 220, 152 240 Z" fill="#7a4e33" />
        {/* bufanda */}
        <path d="M100 128 C 116 120, 136 120, 152 126 L 152 142 C 136 136, 116 136, 98 144 Z" fill="#c8202f" />
        <path d="M112 124 L 108 140 M126 121 L 124 137 M140 122 L 140 138" stroke="#f5f3ef" strokeWidth="3" opacity="0.8" />
        <g className="navidad-reno-cabeza">
          {/* astas */}
          <g fill="none" stroke="#d8b98a" strokeWidth="5" strokeLinecap="round">
            <path d="M98 52 C 96 34, 104 20, 116 10 M104 32 C 112 30, 120 24, 124 16 M100 42 C 90 36, 86 26, 88 16" />
            <path d="M118 56 C 124 40, 136 32, 148 30 M130 42 C 132 32, 140 24, 146 18" />
          </g>
          {/* orejas */}
          <ellipse cx="84" cy="62" rx="12" ry="6" transform="rotate(-25 84 62)" fill="#6a4129" />
          <ellipse cx="128" cy="64" rx="12" ry="6" transform="rotate(30 128 64)" fill="#6a4129" />
          {/* cabeza y hocico */}
          <path d="M120 60 C 132 76, 128 104, 108 112 C 92 118, 70 116, 58 104 C 48 94, 54 80, 66 74 C 80 66, 104 52, 120 60 Z" fill="#8a5a3b" />
          <path d="M66 86 C 54 90, 52 104, 62 110 C 72 116, 88 112, 92 102 C 94 92, 80 82, 66 86 Z" fill="#b98a62" />
          {/* nariz */}
          <ellipse cx="58" cy="98" rx="9" ry="7.5" fill="#3a2418" />
          <circle cx="55" cy="95" r="2.2" fill="#fff" opacity="0.6" />
          {/* ojo con parpadeo */}
          <g className="navidad-reno-ojo">
            <circle cx="96" cy="80" r="5" fill="#10162f" />
            <circle cx="94.5" cy="78.5" r="1.6" fill="#fff" />
          </g>
          <path d="M90 72 C 94 69, 100 69, 103 72" fill="none" stroke="#5a3722" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

/** Felicitación en el pie de página. */
export function FelicitacionNavidad() {
  const navidad = useNavidad();
  if (!navidad) return null;
  const año = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();
  return (
    <p className="flex items-center gap-2 text-sm text-white/70">
      <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" />
      </svg>
      Felices fiestas. Nos vemos en {año}.
    </p>
  );
}
