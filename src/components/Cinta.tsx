/** Cinta de tecnologías en movimiento continuo. Se detiene al pasar el cursor o con movimiento reducido. */
export function Cinta({ elementos }: { elementos: string[] }) {
  const fila = (oculta: boolean) => (
    <ul
      aria-hidden={oculta || undefined}
      className="cinta-fila flex shrink-0 items-center gap-10 pr-10 font-display text-4xl font-semibold md:gap-14 md:pr-14 md:text-6xl"
    >
      {elementos.map((t, i) => (
        <li key={t} className={i % 3 === 1 ? "text-cobalto" : "text-tinta/30"}>
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="cinta flex overflow-hidden py-2">
      {fila(false)}
      {fila(true)}
    </div>
  );
}
