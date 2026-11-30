-- Caso de éxito en los proyectos
ALTER TABLE "Proyecto" ADD COLUMN "reto" TEXT;
ALTER TABLE "Proyecto" ADD COLUMN "solucion" TEXT;
ALTER TABLE "Proyecto" ADD COLUMN "resultado" TEXT;

-- Chat de la web
CREATE TABLE "Conversacion" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "nombre" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "tema" TEXT NOT NULL DEFAULT '',
    "pagina" TEXT NOT NULL DEFAULT '',
    "abierta" BOOLEAN NOT NULL DEFAULT true,
    "noLeidas" INTEGER NOT NULL DEFAULT 0,
    "vistoVisitante" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "avisoEquipo" TIMESTAMP(3),
    "ultimoMensaje" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Conversacion_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Conversacion_tokenHash_key" ON "Conversacion"("tokenHash");
CREATE INDEX "Conversacion_ultimoMensaje_idx" ON "Conversacion"("ultimoMensaje");

CREATE TABLE "MensajeChat" (
    "id" TEXT NOT NULL,
    "conversacionId" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MensajeChat_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MensajeChat_conversacionId_createdAt_idx" ON "MensajeChat"("conversacionId", "createdAt");
ALTER TABLE "MensajeChat" ADD CONSTRAINT "MensajeChat_conversacionId_fkey" FOREIGN KEY ("conversacionId") REFERENCES "Conversacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
