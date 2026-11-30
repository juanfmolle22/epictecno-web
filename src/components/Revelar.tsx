/**
 * Hace aparecer su contenido al entrar en pantalla con una animación ligada al
 * scroll, solo con CSS. Donde el navegador no la admite (o con movimiento
 * reducido) el contenido se muestra tal cual, sin esperar a JavaScript.
 */
export function Revelar({
  children,
  retraso = 0,
  className,
}: {
  children: React.ReactNode;
  retraso?: number;
  className?: string;
}) {
  const inicio = Math.min(40, Math.round(retraso * 60));
  return (
    <div
      className={`revelar ${className ?? ""}`}
      style={{ animationRange: `entry ${inicio}% entry ${inicio + 55}%` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
