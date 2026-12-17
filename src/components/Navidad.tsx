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
 * Reno que se asoma por el borde derecho del hero: entra de perfil mirando
 * hacia el texto, gira la cabeza hacia el visitante, saluda y se vuelve a
 * esconder (ciclo de 18 s). El hero tiene overflow-hidden, así que entra y sale
 * por su borde.
 */
export function RenoHero() {
  const navidad = useNavidad();
  if (!navidad) return null;
  return (
    <div aria-hidden className="navidad-reno pointer-events-none absolute -right-1 top-[58%] z-0 w-24 sm:top-[8%] sm:w-32 md:w-40">
      <svg viewBox="0 0 200 240" className="h-auto w-full overflow-visible">
        <defs>
          <linearGradient id="reno-pelo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6e4a30" />
            <stop offset="1" stopColor="#4a2f1e" />
          </linearGradient>
          <linearGradient id="reno-cara" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a3a25" />
            <stop offset="0.55" stopColor="#87603f" />
            <stop offset="1" stopColor="#b08760" />
          </linearGradient>
          <linearGradient id="reno-asta" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#5e4630" />
            <stop offset="1" stopColor="#dcc6a0" />
          </linearGradient>
          <linearGradient id="reno-frente" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a3a25" />
            <stop offset="0.6" stopColor="#8f6646" />
            <stop offset="1" stopColor="#b48d66" />
          </linearGradient>
          <radialGradient id="reno-bola" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#e85a5f" />
            <stop offset="1" stopColor="#8e111c" />
          </radialGradient>
          <clipPath id="reno-bufanda">
            <path d="M136 176 C 156 168, 182 166, 204 170 L 204 198 C 182 194, 160 196, 140 204 Z M150 198 L 144 234 L 162 234 L 163 198 Z" />
          </clipPath>
        </defs>

        {/* cuello, con el pelo largo de la garganta */}
        <path d="M202 250 L202 122 C 186 110, 164 110, 148 120 C 138 136, 136 160, 140 190 C 144 212, 152 232, 162 250 Z" fill="url(#reno-pelo)" />
        <path d="M150 132 L138 150 L148 147 L140 166 L151 161 L144 180 L155 175 L151 194 L162 186 L163 168 L157 148 Z" fill="#c4a682" opacity="0.85" />
        <g fill="none" stroke="#8d6644" strokeWidth="1.4" strokeLinecap="round" opacity="0.5">
          <path d="M172 126 c 4 6, 6 12, 6 18 M186 128 c 3 7, 4 13, 3 19 M176 150 c 3 6, 4 12, 3 18" />
        </g>

        {/* bufanda de cuadros */}
        <g clipPath="url(#reno-bufanda)">
          <rect x="130" y="160" width="80" height="80" fill="#b3202b" />
          <g fill="#7a1018" opacity="0.75">
            <rect x="140" y="160" width="7" height="80" /><rect x="158" y="160" width="7" height="80" />
            <rect x="176" y="160" width="7" height="80" /><rect x="194" y="160" width="7" height="80" />
            <rect x="130" y="178" width="80" height="6" /><rect x="130" y="196" width="80" height="6" />
            <rect x="130" y="214" width="80" height="6" />
          </g>
          <g stroke="#f1e6d2" strokeWidth="1" opacity="0.55">
            <path d="M152 160 v80 M170 160 v80 M188 160 v80 M130 190 h80 M130 208 h80" />
          </g>
        </g>

        <g className="navidad-reno-perfil">
          {/* asta del fondo */}
          <g fill="none" stroke="#4e3a28" strokeWidth="4" strokeLinecap="round" transform="translate(132 66) scale(1.35) translate(-132 -66)">
            <path d="M132 66 C 136 46, 144 30, 160 18 M139 44 C 149 42, 157 36, 163 28 M135 54 C 128 46, 126 36, 128 26" />
          </g>
          {/* oreja */}
          <path d="M124 78 C 134 61, 152 51, 172 50 C 166 62, 152 77, 133 86 Z" fill="#6a4630" />
          <path d="M131 79 C 141 67, 153 59, 165 55 C 157 65, 147 75, 135 83 Z" fill="#c9a27e" opacity="0.55" />
          {/* cabeza */}
          <path
            d="M150 118 C 150 96, 140 78, 122 72 C 108 68, 96 74, 86 84 C 74 96, 58 104, 44 108 C 34 111, 30 122, 38 128 C 46 134, 62 136, 76 138 C 96 142, 118 146, 134 146 C 144 145, 150 134, 150 118 Z"
            fill="url(#reno-cara)"
          />
          <ellipse cx="62" cy="122" rx="23" ry="12" transform="rotate(-8 62 122)" fill="#caa47f" opacity="0.55" />
          <g fill="none" stroke="#5a3a25" strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
            <path d="M112 84 c 6 4, 10 10, 12 16 M120 100 c 5 4, 8 9, 9 14 M104 108 c 4 4, 6 8, 6 12" />
          </g>
          {/* nariz y boca */}
          <path d="M34 112 C 40 106, 52 108, 54 116 C 55 124, 48 129, 40 127 C 33 125, 30 118, 34 112 Z" fill="#2a1c15" />
          <ellipse cx="42" cy="117" rx="3" ry="2" fill="#120b08" />
          <ellipse cx="40" cy="111" rx="4" ry="1.6" fill="#fff" opacity="0.25" />
          <path d="M44 130 C 54 134, 64 134, 72 131" fill="none" stroke="#3a261a" strokeWidth="1.5" strokeLinecap="round" />
          {/* ojo */}
          <ellipse cx="98" cy="92" rx="10" ry="7" fill="#4a3020" opacity="0.5" />
          <g className="navidad-reno-ojo">
            <ellipse cx="97" cy="91" rx="5.5" ry="4.5" fill="#120b08" />
            <circle cx="95.4" cy="89.6" r="1.5" fill="#fff" />
          </g>
          <path d="M89 86 C 94 82, 102 82, 106 86" fill="none" stroke="#3e281a" strokeWidth="1.6" strokeLinecap="round" />
          {/* asta del frente, con sus puntas y una bola colgada */}
          <g transform="translate(118 74) scale(1.4) translate(-118 -74)">
          <g fill="none" stroke="url(#reno-asta)" strokeLinecap="round">
            <path d="M118 74 C 112 52, 114 32, 126 12" strokeWidth="7" />
            <path d="M115 54 C 104 48, 98 38, 98 26" strokeWidth="4.5" />
            <path d="M117 40 C 109 32, 105 24, 107 14" strokeWidth="4" />
            <path d="M121 26 C 129 20, 135 12, 137 4" strokeWidth="4" />
            <path d="M116 68 C 104 68, 96 62, 92 54" strokeWidth="4" />
          </g>
          <path d="M98 28 L 96 42" stroke="#d8c3a5" strokeWidth="0.8" />
          <rect x="93.5" y="41" width="5" height="3.5" rx="1" fill="#c9a96a" />
          <circle cx="96" cy="50" r="6" fill="url(#reno-bola)" />
          </g>
        </g>
        {/* pata delantera que saluda mientras mira al visitante */}
        <g className="navidad-reno-pata">
          <path d="M150 232 C 140 214, 124 196, 110 176 C 104 168, 98 160, 94 152 L 106 146 C 112 156, 120 166, 128 176 C 142 194, 156 210, 166 226 Z" fill="url(#reno-pelo)" />
          <path d="M96 154 C 92 150, 90 146, 92 142 L 108 136 C 110 140, 110 144, 106 148 Z" fill="#cdb18c" />
          <path d="M90 142 C 86 134, 88 126, 94 124 L 99 136 Z M99 136 L 94 124 C 100 120, 108 124, 110 132 Z" fill="#2a1c15" />
        </g>
        {/* cabeza de frente: mira al visitante y saluda */}
        <g className="navidad-reno-frente">
          <g transform="translate(166 150) scale(1.18) translate(-166 -150) translate(-30 0)">
          <g className="navidad-reno-saludo">
            <g fill="none" stroke="url(#reno-asta)" strokeLinecap="round">
              <path d="M154 64 C 144 44, 138 30, 126 16" strokeWidth="6.5" />
              <path d="M147 48 C 138 46, 130 40, 125 31" strokeWidth="4" />
              <path d="M142 36 C 136 28, 134 20, 136 11" strokeWidth="3.5" />
              <path d="M151 59 C 143 58, 137 53, 134 46" strokeWidth="3.5" />
              <path d="M178 64 C 188 44, 194 30, 206 16" strokeWidth="6.5" />
              <path d="M185 48 C 194 46, 202 40, 207 31" strokeWidth="4" />
              <path d="M190 36 C 196 28, 198 20, 196 11" strokeWidth="3.5" />
              <path d="M181 59 C 189 58, 195 53, 198 46" strokeWidth="3.5" />
            </g>
            <path d="M125 32 L 124 44" stroke="#d8c3a5" strokeWidth="0.8" />
            <rect x="121.5" y="43" width="5" height="3.5" rx="1" fill="#c9a96a" />
            <circle cx="124" cy="52" r="6" fill="url(#reno-bola)" />
            <ellipse cx="134" cy="76" rx="16" ry="7" transform="rotate(-28 134 76)" fill="#6a4630" />
            <ellipse cx="135" cy="76" rx="10" ry="3.6" transform="rotate(-28 135 76)" fill="#c9a27e" opacity="0.55" />
            <ellipse cx="198" cy="76" rx="16" ry="7" transform="rotate(28 198 76)" fill="#6a4630" />
            <ellipse cx="197" cy="76" rx="10" ry="3.6" transform="rotate(28 197 76)" fill="#c9a27e" opacity="0.55" />
            <path d="M166 60 C 186 60, 197 74, 195 93 C 193 111, 184 128, 179 142 C 175 151, 157 151, 153 142 C 148 128, 139 111, 137 93 C 135 74, 146 60, 166 60 Z" fill="url(#reno-frente)" />
            <path d="M166 64 C 174 72, 176 90, 172 112 L 160 112 C 156 90, 158 72, 166 64 Z" fill="#a47b55" opacity="0.45" />
            <ellipse cx="166" cy="139" rx="15" ry="11" fill="#c8a37d" />
            <g className="navidad-reno-ojo-f">
              <ellipse cx="151" cy="95" rx="4.6" ry="4" fill="#120b08" />
              <ellipse cx="181" cy="95" rx="4.6" ry="4" fill="#120b08" />
              <circle cx="149.8" cy="93.8" r="1.3" fill="#fff" />
              <circle cx="179.8" cy="93.8" r="1.3" fill="#fff" />
            </g>
            <path d="M144 88 C 148 85, 154 85, 157 88 M175 88 C 178 85, 184 85, 188 88" fill="none" stroke="#3e281a" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M156 131 C 158 125, 174 125, 176 131 C 178 138, 172 142, 166 142 C 160 142, 154 138, 156 131 Z" fill="#2a1c15" />
            <ellipse cx="161.5" cy="135" rx="2.4" ry="1.6" fill="#120b08" />
            <ellipse cx="170.5" cy="135" rx="2.4" ry="1.6" fill="#120b08" />
            <path d="M160 146 C 163 148, 169 148, 172 146" fill="none" stroke="#3a261a" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          </g>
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
