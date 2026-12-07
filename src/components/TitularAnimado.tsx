import { Fragment } from "react";

/**
 * H1 cuyas palabras suben una a una al cargar, solo con CSS: el texto está en
 * el HTML desde el primer momento y no espera a que cargue JavaScript.
 * Para lectores de pantalla y buscadores sigue siendo un único texto.
 *
 * Lleva el texto dos veces: la frase entera (oculta a la vista) y las
 * palabras animadas (ocultas a lectores de pantalla y al traductor). Cuando
 * el traductor de Google traduce la página, se muestra la frase entera para
 * que se traduzca con sentido y no palabra por palabra.
 */
export function TitularAnimado({
  texto,
  className,
}: {
  texto: string;
  className?: string;
}) {
  const palabras = texto.split(" ");
  return (
    <h1 className={className}>
      <span className="titular-frase">{texto}</span>
      <span aria-hidden translate="no" className="titular-palabras notranslate">
        {palabras.map((palabra, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span className="palabra-sube inline-block" style={{ animationDelay: `${i * 0.04}s` }}>
                {palabra}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </h1>
  );
}
