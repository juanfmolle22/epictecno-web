"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

function Contador({ valor, sufijo = "" }: { valor: number; sufijo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reducido = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!visible || reducido) return;
    const control = animate(0, valor, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => control.stop();
  }, [visible, reducido, valor]);

  return (
    <span ref={ref} className="tabular-nums">
      {/* El valor final siempre está disponible para lectores de pantalla */}
      <span aria-hidden>
        {reducido ? valor : n}
        {sufijo}
      </span>
      <span className="sr-only">
        {valor}
        {sufijo}
      </span>
    </span>
  );
}

export type Cifra = { valor: number; sufijo?: string; texto: string };

export function Cifras({ cifras }: { cifras: Cifra[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-bruma ring-1 ring-bruma lg:grid-cols-4">
      {cifras.map((c) => (
        <div key={c.texto} className="flex flex-col-reverse justify-end bg-white px-6 py-7 md:px-8 md:py-9">
          <dt className="mt-2 text-tinta-suave">{c.texto}</dt>
          <dd className="font-display text-5xl font-bold tracking-tight text-cobalto md:text-6xl">
            <Contador valor={c.valor} sufijo={c.sufijo} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
