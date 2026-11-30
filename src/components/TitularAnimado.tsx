import { Fragment } from "react";

/**
 * H1 cuyas palabras suben una a una al cargar, solo con CSS: el texto está en
 * el HTML desde el primer momento y no espera a que cargue JavaScript.
 * Para lectores de pantalla y buscadores sigue siendo un único texto.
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
    <h1 className={className} aria-label={texto}>
      {palabras.map((palabra, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <span className="palabra-sube inline-block" style={{ animationDelay: `${i * 0.07}s` }}>
              {palabra}
            </span>
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
