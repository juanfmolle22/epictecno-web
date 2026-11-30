"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Vuelve a pedir la página al servidor cada `cada` segundos (solo con la pestaña visible). */
export function Refrescar({ cada }: { cada: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, cada * 1000);
    return () => clearInterval(t);
  }, [cada, router]);
  return null;
}
