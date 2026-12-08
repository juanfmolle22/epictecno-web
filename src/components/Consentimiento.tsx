"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useId, useState } from "react";
import {
  EVENTO_ABRIR,
  abrirConfiguracion,
  guardarPreferencias,
  usePreferencias,
  type Preferencias,
} from "@/lib/consentimiento";
import type { Seguimiento } from "@/lib/ajustes";

/**
 * Aviso de cookies y carga de las etiquetas de medición.
 * - Nada de terceros se descarga sin permiso.
 * - Rechazar, Configurar y Aceptar tienen el mismo peso visual (guía de la AEPD).
 * - Analítica y publicidad se aceptan por separado.
 */
export function Consentimiento({ ids }: { ids: Seguimiento }) {
  const prefs = usePreferencias();
  const [abierto, setAbierto] = useState(false);
  const [configurar, setConfigurar] = useState(false);

  useEffect(() => {
    const abrir = () => {
      setAbierto(true);
      setConfigurar(true);
    };
    window.addEventListener(EVENTO_ABRIR, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR, abrir);
  }, []);

  const hayAnalitica = !!(ids.ga || ids.gtm);
  const hayPublicidad = !!ids.pixel;
  if (!hayAnalitica && !hayPublicidad) return null;

  const elegidas = prefs !== "pendiente" && prefs ? prefs : null;
  const etiquetas = elegidas && (elegidas.analitica || elegidas.publicidad) ? <Etiquetas ids={ids} prefs={elegidas} /> : null;
  // "pendiente" = servidor e hidratación: el aviso va en el HTML desde el
  // principio y, si ya había decisión, el CSS lo oculta antes de pintarse.
  const mostrar = prefs === "pendiente" || prefs === null || abierto;

  const decidir = (p: Preferencias) => {
    setAbierto(false);
    setConfigurar(false);
    guardarPreferencias(p);
  };

  return (
    <>
      {etiquetas}
      {mostrar && (
        <section
          aria-label="Aviso de cookies"
          className="aviso-cookies fixed inset-x-3 bottom-3 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl bg-tinta p-5 text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] ring-1 ring-white/15 sm:inset-x-auto sm:left-5 sm:bottom-24 sm:max-w-md md:left-7 md:bottom-28"
        >
          {configurar ? (
            <Configuracion
              inicial={elegidas ?? { analitica: false, publicidad: false }}
              hayAnalitica={hayAnalitica}
              hayPublicidad={hayPublicidad}
              onGuardar={decidir}
            />
          ) : (
            <>
              <p className="font-semibold">¿Nos dejas medir las visitas?</p>
              <p className="mt-2 text-sm text-white/75">
                Usamos cookies propias técnicas para que la web funcione y, solo si las aceptas,
                cookies de terceros para analizar las visitas
                {hayPublicidad ? " y medir nuestros anuncios" : ""}. Puedes aceptarlas,
                rechazarlas o elegir cuáles.{" "}
                <Link href="/politica-de-cookies" className="underline">
                  Política de cookies
                </Link>
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => decidir({ analitica: false, publicidad: false })} className={boton}>
                  Rechazar
                </button>
                <button type="button" onClick={() => setConfigurar(true)} className={boton}>
                  Configurar
                </button>
                <button
                  type="button"
                  onClick={() => decidir({ analitica: hayAnalitica, publicidad: hayPublicidad })}
                  className={boton}
                >
                  Aceptar
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}

// Mismo estilo para las tres opciones: ninguna destaca sobre las demás.
const boton =
  "rounded-full border border-white/40 px-3 py-2.5 text-sm font-semibold hover:bg-white hover:text-tinta focus-visible:bg-white focus-visible:text-tinta";

function Configuracion({
  inicial,
  hayAnalitica,
  hayPublicidad,
  onGuardar,
}: {
  inicial: Preferencias;
  hayAnalitica: boolean;
  hayPublicidad: boolean;
  onGuardar: (p: Preferencias) => void;
}) {
  const [p, setP] = useState(inicial);
  return (
    <>
      <p className="font-semibold">Elige qué cookies aceptas</p>
      <ul className="mt-3 divide-y divide-white/15 text-sm">
        <Categoria
          titulo="Técnicas"
          texto="Guardan tu elección de cookies, el idioma, la conversación del chat y la sesión del panel. Son necesarias y no se pueden desactivar."
          activa
          fija
        />
        {hayAnalitica && (
          <Categoria
            titulo="Analítica"
            texto="Google Analytics, a través de Google Tag Manager: cuenta visitas y qué páginas se consultan, de forma agregada."
            activa={p.analitica}
            onCambio={(v) => setP({ ...p, analitica: v })}
          />
        )}
        {hayPublicidad && (
          <Categoria
            titulo="Publicidad"
            texto="Píxel de Meta: mide si nuestros anuncios en Facebook e Instagram traen visitas y contactos."
            activa={p.publicidad}
            onCambio={(v) => setP({ ...p, publicidad: v })}
          />
        )}
      </ul>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => onGuardar({ analitica: false, publicidad: false })} className={boton}>
          Rechazar
        </button>
        <button type="button" onClick={() => onGuardar(p)} className={boton}>
          Guardar
        </button>
        <button type="button" onClick={() => onGuardar({ analitica: hayAnalitica, publicidad: hayPublicidad })} className={boton}>
          Aceptar
        </button>
      </div>
      <p className="mt-3 text-xs text-white/60">
        Puedes cambiarlo cuando quieras desde «Configurar cookies», al pie de la web.{" "}
        <Link href="/politica-de-cookies" className="underline">
          Más información
        </Link>
      </p>
    </>
  );
}

function Categoria({
  titulo,
  texto,
  activa,
  fija = false,
  onCambio,
}: {
  titulo: string;
  texto: string;
  activa: boolean;
  fija?: boolean;
  onCambio?: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <li className="flex items-start gap-4 py-3">
      <div className="flex-1">
        <label htmlFor={id} className="font-semibold">
          {titulo}
        </label>
        <p id={`${id}-texto`} className="mt-1 text-white/70">
          {texto}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={activa}
        aria-describedby={`${id}-texto`}
        disabled={fija}
        onClick={() => onCambio?.(!activa)}
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${activa ? "bg-cobalto" : "bg-white/25"}`}
      >
        <span className="sr-only">{fija ? "Siempre activas" : activa ? "Activadas" : "Desactivadas"}</span>
        <span
          aria-hidden
          className={`absolute left-0 top-0.5 size-5 rounded-full bg-white transition-transform ${activa ? "translate-x-5.5" : "translate-x-0.5"}`}
        />
      </button>
    </li>
  );
}

/** Señales de Consent Mode v2 según lo que haya aceptado el visitante. */
function consentMode(p: Preferencias) {
  const a = p.analitica ? "granted" : "denied";
  const ad = p.publicidad ? "granted" : "denied";
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('consent','default',{analytics_storage:'${a}',ad_storage:'${ad}',ad_user_data:'${ad}',ad_personalization:'${ad}'});`;
}

function Etiquetas({ ids, prefs }: { ids: Seguimiento; prefs: Preferencias }) {
  // Los identificadores se validan al guardarlos en el panel (solo letras, números y guiones).
  // Con Tag Manager, Analytics se configura dentro del contenedor: no se carga dos veces.
  const gtm = ids.gtm && prefs.analitica;
  const gaDirecto = ids.ga && !ids.gtm && prefs.analitica;
  const pixel = ids.pixel && prefs.publicidad;
  return (
    <>
      <Script id="consentimiento" strategy="afterInteractive">
        {consentMode(prefs)}
      </Script>
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`window.__gtmCargado=true;(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${ids.gtm}');`}
        </Script>
      )}
      {gaDirecto && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ids.ga}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ids.ga}');`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${ids.pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

/** Enlace del pie para volver a abrir la configuración. */
export function CambiarCookies() {
  return (
    <button type="button" onClick={abrirConfiguracion} className="hover:underline">
      Configurar cookies
    </button>
  );
}
