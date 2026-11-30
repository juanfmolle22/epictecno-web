"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Marco de navegador con la captura de un proyecto. Se pinta la portada
 * (ligera: es la imagen principal de la página). La captura completa se
 * descarga en segundo plano cuando la página ya ha cargado y se muestra en
 * cuanto el visitante interactúa con el marco, para recorrerla con scroll.
 * Las dos empiezan igual, así que el cambio no se nota ni mueve nada.
 */
export function CapturaProyecto({
  portada,
  completa,
  alt,
  titulo,
  altoCompleta = 900,
}: {
  portada: string;
  completa: string | null;
  alt: string;
  titulo: string;
  /** Alto real de la captura completa a 1200 de ancho */
  altoCompleta?: number;
}) {
  const recorrible = !!completa && completa !== portada;
  const [descargar, setDescargar] = useState(false);
  const [cargada, setCargada] = useState(false);
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    if (!recorrible) return;
    const empezar = () => setDescargar(true);
    const conIdle = "requestIdleCallback" in window;
    const id = conIdle ? window.requestIdleCallback(empezar, { timeout: 4000 }) : window.setTimeout(empezar, 2000);
    return () => (conIdle ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [recorrible]);

  const activar = () => {
    if (!recorrible) return;
    setDescargar(true);
    setActiva(true);
  };
  const mostrarCompleta = activa && cargada;

  return (
    <div
      tabIndex={recorrible ? 0 : undefined}
      role={recorrible ? "group" : undefined}
      aria-label={recorrible ? `Captura completa de ${titulo}. Desplázate para recorrerla.` : undefined}
      onPointerEnter={activar}
      onTouchStart={activar}
      onFocus={activar}
      onWheel={activar}
      className="relative aspect-[4/3] overflow-y-auto overscroll-contain"
    >
      {!mostrarCompleta && (
        <Image
          src={portada}
          alt={alt}
          width={1200}
          height={900}
          sizes="(max-width: 1024px) calc(100vw - 2.5rem), 720px"
          quality={60}
          preload
          fetchPriority="high"
          className="h-auto w-full"
        />
      )}
      {descargar && completa && (
        <Image
          src={completa}
          alt={mostrarCompleta ? alt : ""}
          width={1200}
          height={altoCompleta}
          sizes="(max-width: 1024px) 100vw, 720px"
          loading="eager"
          onLoad={() => setCargada(true)}
          className={mostrarCompleta ? "h-auto w-full" : "hidden"}
        />
      )}
    </div>
  );
}
