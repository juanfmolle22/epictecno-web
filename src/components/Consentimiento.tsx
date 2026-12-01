"use client";

import Link from "next/link";
import Script from "next/script";
import { decidir, useDecision } from "@/lib/consentimiento";
import type { Seguimiento } from "@/lib/ajustes";

/**
 * Aviso de cookies y carga de las etiquetas de medición. Nada de terceros se
 * descarga hasta que el visitante pulsa «Aceptar».
 */
export function Consentimiento({ ids }: { ids: Seguimiento }) {
  const decision = useDecision();
  const hayMedicion = !!(ids.ga || ids.gtm || ids.pixel);
  if (!hayMedicion) return null;
  // "pendiente" = servidor e hidratación: el aviso va en el HTML desde el
  // principio y, si ya había decisión, el CSS lo oculta antes de pintarse.

  if (decision === "aceptado") return <Etiquetas ids={ids} />;
  if (decision === "rechazado") return null;

  return (
    <section
      aria-label="Aviso de cookies"
      className="aviso-cookies fixed inset-x-3 bottom-3 z-50 rounded-2xl bg-tinta p-5 text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] ring-1 ring-white/15 sm:inset-x-auto sm:left-5 sm:bottom-24 sm:max-w-md md:left-7 md:bottom-28"
    >
      <p className="font-semibold">¿Nos dejas medir las visitas?</p>
      <p className="mt-2 text-sm text-white/75">
        Usamos cookies de medición para saber qué páginas funcionan y mejorar la
        web. Solo se activan si las aceptas.{" "}
        <Link href="/politica-de-cookies" className="underline">
          Política de cookies
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => decidir("rechazado")}
          className="rounded-full border border-white/30 px-4 py-2.5 text-sm font-semibold hover:bg-white/10"
        >
          Rechazar
        </button>
        <button
          type="button"
          onClick={() => decidir("aceptado")}
          className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-tinta hover:bg-papel"
        >
          Aceptar
        </button>
      </div>
    </section>
  );
}

/** Señales de Consent Mode v2: solo se llega aquí tras pulsar «Aceptar». */
const CONSENTIMIENTO = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});`;

function Etiquetas({ ids }: { ids: Seguimiento }) {
  // Los identificadores se validan al guardarlos en el panel (solo letras, números y guiones).
  // Con Tag Manager, Analytics se configura dentro del contenedor: no se carga dos veces.
  const gaDirecto = ids.ga && !ids.gtm;
  return (
    <>
      <Script id="consentimiento" strategy="afterInteractive">
        {CONSENTIMIENTO}
      </Script>
      {ids.gtm && (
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
      {ids.pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${ids.pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

/** Enlace del pie para volver a mostrar el aviso. */
export function CambiarCookies() {
  return (
    <button type="button" onClick={() => decidir(null)} className="hover:underline">
      Configurar cookies
    </button>
  );
}
