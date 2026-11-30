"use client";

import Script from "next/script";
import { useEffect, useId, useRef, useState } from "react";

const CLAVE_SITIO = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Turnstile = {
  render: (el: HTMLElement, opciones: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/**
 * Campos antispam para cualquier formulario: campo trampa, hora de inicio y
 * Cloudflare Turnstile. El captcha solo se ve si Cloudflare duda del visitante.
 *
 * `onToken` sirve para formularios que no envían FormData (login, chat).
 * Cambia `reinicio` para pedir un token nuevo tras un envío fallido (el token
 * de Turnstile solo vale una vez).
 */
export function Antispam({
  onToken,
  oscuro = false,
  reinicio,
}: {
  onToken?: (token: string) => void;
  oscuro?: boolean;
  /** Cualquier valor: cuando cambia, se pide un token nuevo. */
  reinicio?: unknown;
}) {
  const id = useId();
  const caja = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const aviso = useRef(onToken);
  const [inicio] = useState(() => Date.now());
  const [listo, setListo] = useState(() => typeof window !== "undefined" && !!window.turnstile);

  useEffect(() => {
    aviso.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!CLAVE_SITIO || !listo || !caja.current || !window.turnstile) return;
    const t = window.turnstile;
    widget.current = t.render(caja.current, {
      sitekey: CLAVE_SITIO,
      appearance: "interaction-only",
      theme: oscuro ? "dark" : "light",
      language: "es",
      callback: (token: string) => aviso.current?.(token),
      "expired-callback": () => aviso.current?.(""),
    });
    return () => {
      if (widget.current) t.remove(widget.current);
      widget.current = null;
    };
  }, [listo, oscuro]);

  const anterior = useRef(reinicio);
  useEffect(() => {
    if (anterior.current === reinicio) return;
    anterior.current = reinicio;
    if (widget.current && window.turnstile) {
      aviso.current?.("");
      window.turnstile.reset(widget.current);
    }
  }, [reinicio]);

  return (
    <>
      {CLAVE_SITIO && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={() => setListo(true)}
        />
      )}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-trampa`}>No rellenes este campo</label>
        <input id={`${id}-trampa`} name="empresa_web" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="t_inicio" value={inicio} />
      {CLAVE_SITIO && <div ref={caja} className="empty:hidden [&>div]:mt-4" />}
    </>
  );
}
