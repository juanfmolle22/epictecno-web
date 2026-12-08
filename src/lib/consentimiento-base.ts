/** Constantes del consentimiento compartidas por servidor y cliente. */
export const CLAVE = "epictecno-consentimiento";
/** Se sube si cambian las categorías o los proveedores: obliga a preguntar de nuevo. */
export const VERSION = 1;
/** La AEPD recomienda volver a pedir el consentimiento como máximo cada 24 meses; usamos 12. */
export const VIGENCIA_DIAS = 365;

/**
 * Script que va en <head> antes de pintar: marca si ya hay una elección vigente
 * para que el aviso (que viene en el HTML) no parpadee.
 */
export const SCRIPT_DECISION = `try{var g=JSON.parse(localStorage.getItem("${CLAVE}"));var d=(Date.now()-new Date(g.fecha).getTime())/864e5;if(g&&g.v===${VERSION}&&d>=0&&d<${VIGENCIA_DIAS})document.documentElement.dataset.cookies="decidido"}catch(e){}`;
