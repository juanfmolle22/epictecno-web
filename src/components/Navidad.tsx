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
