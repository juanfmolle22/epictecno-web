"use client";

import { motion, MotionConfig } from "motion/react";

/** H1 cuyas palabras suben una a una al cargar. El texto sigue siendo uno solo para lectores y buscadores. */
export function TitularAnimado({
  texto,
  className,
}: {
  texto: string;
  className?: string;
}) {
  const palabras = texto.split(" ");
  return (
    <MotionConfig reducedMotion="user">
      <h1 className={className} aria-label={texto}>
        {palabras.map((palabra, i) => (
          <span
            key={i}
            aria-hidden
            className="inline-block overflow-hidden pb-[0.12em] align-bottom"
          >
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {palabra}
              {i < palabras.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </h1>
    </MotionConfig>
  );
}
