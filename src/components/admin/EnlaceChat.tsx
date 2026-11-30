"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Enlace "Chat" del menú del panel con el número de mensajes sin leer, siempre al día. */
export function EnlaceChat({ inicial }: { inicial: number }) {
  const [total, setTotal] = useState(inicial);
  const ruta = usePathname();

  useEffect(() => {
    let vivo = true;
    const consultar = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await fetch("/api/admin/chat/no-leidos", { cache: "no-store" });
        if (r.ok && vivo) setTotal((await r.json()).total);
      } catch {
        /* se reintenta */
      }
    };
    // Al cambiar de página (por ejemplo, al abrir una conversación) y cada 10 s.
    const primera = window.setTimeout(consultar, 600);
    const intervalo = window.setInterval(consultar, 10_000);
    return () => {
      vivo = false;
      clearTimeout(primera);
      clearInterval(intervalo);
    };
  }, [ruta]);

  return (
    <Link href="/admin/chat" className="flex items-center gap-2 rounded-full px-4 py-2 font-medium hover:bg-papel">
      Chat
      {total > 0 && (
        <span className="grid min-w-6 place-items-center rounded-full bg-llama px-1.5 text-sm font-bold">
          {total}
          <span className="sr-only"> sin leer</span>
        </span>
      )}
    </Link>
  );
}
