"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// Las funciones de animación (incluido arrastrar y "layout") se descargan
// después de la carga inicial: la página se pinta sin esperarlas.
const funciones = () => import("@/lib/motion-funciones").then((m) => m.default);

export function Movimiento({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={funciones} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
