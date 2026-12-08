/**
 * Ilustración de la página 404: un neandertal tira del cable, el enchufe sale
 * de la pared y la pantalla se apaga. Todo es SVG con animaciones CSS (ver
 * .neandertal en globals.css), sin JavaScript, así que no pesa en la carga.
 */
export function Neandertal404({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      className={`neandertal ${className}`}
      role="img"
      aria-labelledby="neandertal-titulo"
    >
      <title id="neandertal-titulo">
        Un neandertal desenchufa el cable de la pared y la pantalla se apaga
      </title>

      <g className="neandertal-escena">
        {/* Suelo */}
        <line x1="12" y1="281" x2="628" y2="281" stroke="#10162f" strokeWidth="2" strokeLinecap="round" />

        {/* Pantalla */}
        <g>
          <rect x="40" y="128" width="150" height="104" rx="14" fill="#10162f" />
          <rect x="50" y="138" width="130" height="84" rx="8" fill="#2b4bff" />
          <g fill="#ffffff" opacity=".85">
            <rect x="62" y="152" width="62" height="7" rx="3.5" />
            <rect x="62" y="167" width="96" height="7" rx="3.5" opacity=".7" />
            <rect x="62" y="182" width="78" height="7" rx="3.5" opacity=".7" />
            <rect x="62" y="197" width="44" height="7" rx="3.5" opacity=".7" />
          </g>
          <g className="neandertal-apagado">
            <rect x="50" y="138" width="130" height="84" rx="8" fill="#0b1024" />
            <text
              x="115"
              y="191"
              textAnchor="middle"
              fill="#ff5a36"
              fontSize="30"
              fontWeight="700"
              fontFamily="var(--font-display), system-ui, sans-serif"
            >
              404
            </text>
          </g>
          <rect x="104" y="232" width="22" height="30" fill="#10162f" />
          <rect x="78" y="262" width="74" height="14" rx="7" fill="#10162f" />
        </g>

        {/* Cable fijo: de la pantalla por el suelo */}
        <path d="M152 270 C 170 280, 180 281, 200 281 L 240 281" fill="none" stroke="#10162f" strokeWidth="5" strokeLinecap="round" />

        {/* Enchufe con su cable: sale de la pared al tirar */}
        <g className="neandertal-enchufe">
          <path
            d="M336 171 C 356 172, 352 236, 336 262 C 326 278, 300 281, 280 281 L 180 281"
            fill="none"
            stroke="#10162f"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="298" y="163" width="14" height="4" rx="1" fill="#4a5273" />
          <rect x="298" y="175" width="14" height="4" rx="1" fill="#4a5273" />
          <rect x="310" y="158" width="28" height="26" rx="6" fill="#10162f" />
        </g>

        {/* Toma de corriente */}
        <rect x="278" y="146" width="30" height="50" rx="7" fill="#ffffff" stroke="#d5dcec" strokeWidth="2" />
        <circle cx="293" cy="165" r="3" fill="#10162f" />
        <circle cx="293" cy="177" r="3" fill="#10162f" />

        {/* Chispa */}
        <g className="neandertal-chispa" fill="#ff5a36">
          <path d="M303 171 l 10 -16 l -2 13 l 14 -4 l -12 10 l 14 6 l -16 -1 l 4 14 l -10 -12 l -6 12 l 1 -14 l -12 4 z" />
        </g>

        {/* Neandertal */}
        <g className="neandertal-cuerpo">
          {/* Piernas */}
          <path d="M378 228 L 372 279" stroke="#c98a63" strokeWidth="15" strokeLinecap="round" />
          <path d="M402 228 L 410 279" stroke="#c98a63" strokeWidth="15" strokeLinecap="round" />
          <ellipse cx="366" cy="280" rx="14" ry="6" fill="#10162f" />
          <ellipse cx="414" cy="280" rx="14" ry="6" fill="#10162f" />

          {/* Brazo de atrás */}
          <path d="M398 150 C 380 168, 360 172, 346 173" stroke="#b97a55" strokeWidth="14" strokeLinecap="round" fill="none" />

          {/* Túnica de piel */}
          <path
            d="M372 140 C 392 130, 418 136, 424 152 L 428 236 L 420 243 L 412 236 L 404 244 L 396 236 L 388 244 L 380 236 L 371 243 L 362 234 L 366 160 Z"
            fill="#ff5a36"
          />
          <path d="M366 160 L 424 152" stroke="#10162f" strokeWidth="3" opacity=".25" />
          <g fill="#10162f" opacity=".35">
            <ellipse cx="384" cy="176" rx="6" ry="4" />
            <ellipse cx="408" cy="196" rx="7" ry="4.5" />
            <ellipse cx="380" cy="214" rx="5" ry="3.5" />
            <ellipse cx="412" cy="224" rx="5" ry="3" />
          </g>

          {/* Cabeza */}
          <g className="neandertal-cabeza">
            {/* Melena */}
            <path
              d="M372 90 L 364 74 L 377 78 L 378 60 L 391 70 L 398 52 L 407 67 L 420 56 L 421 73 L 436 68 L 430 85 L 445 90 L 432 100 L 443 112 L 428 115 L 434 130 L 419 125 L 414 138 L 404 124 Z"
              fill="#10162f"
            />
            <circle cx="396" cy="106" r="27" fill="#d99a72" />
            {/* Flequillo */}
            <path d="M370 96 C 374 80, 398 72, 422 82 L 415 90 L 408 85 L 401 94 L 394 86 L 387 95 L 380 88 Z" fill="#10162f" />
            {/* Ceja, ojo y nariz */}
            <path d="M367 99 L 393 97" stroke="#10162f" strokeWidth="7" strokeLinecap="round" />
            <circle cx="381" cy="106" r="3" fill="#10162f" />
            <path d="M372 104 C 358 104, 356 120, 370 119 C 374 116, 375 110, 372 104 Z" fill="#c98a63" />
            {/* Barba */}
            <path
              d="M371 120 C 372 126, 376 128, 380 126 C 386 122, 398 120, 408 112 L 420 114 L 418 124 L 424 132 L 412 134 L 412 144 L 401 138 L 394 148 L 388 138 L 378 144 L 378 134 L 368 134 Z"
              fill="#10162f"
            />
          </g>

          {/* Brazo de delante y manos sobre el enchufe */}
          <path d="M402 152 C 388 172, 366 176, 344 172" stroke="#d99a72" strokeWidth="15" strokeLinecap="round" fill="none" />
          <circle cx="342" cy="172" r="9" fill="#d99a72" />
        </g>

        {/* Duda */}
        <text
          className="neandertal-duda"
          x="474"
          y="60"
          fill="#2b4bff"
          fontSize="40"
          fontWeight="700"
          fontFamily="var(--font-display), system-ui, sans-serif"
        >
          ?
        </text>
      </g>
    </svg>
  );
}
