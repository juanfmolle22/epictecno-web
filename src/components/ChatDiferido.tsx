"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Chat = dynamic(() => import("@/components/Chat").then((m) => m.Chat), { ssr: false });

/**
 * El chat se descarga cuando la página ya está cargada y el navegador está
 * libre, para no competir con el contenido principal.
 */
export function ChatDiferido() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const activar = () => setListo(true);
    const conIdle = "requestIdleCallback" in window;
    const id = conIdle
      ? window.requestIdleCallback(activar, { timeout: 2500 })
      : window.setTimeout(activar, 1200);
    return () => (conIdle ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, []);
  return listo ? <Chat /> : null;
}
