-- Blog
CREATE TABLE "Articulo" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL DEFAULT '',
    "contenido" TEXT NOT NULL,
    "categoria" TEXT NOT NULL DEFAULT '',
    "etiquetas" TEXT[],
    "seoTitulo" TEXT,
    "seoDescripcion" TEXT,
    "imagenUrl" TEXT,
    "autor" TEXT NOT NULL DEFAULT 'Juan Francisco Mollega',
    "publicado" BOOLEAN NOT NULL DEFAULT true,
    "destacado" BOOLEAN NOT NULL DEFAULT false,
    "publicadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Articulo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Articulo_slug_key" ON "Articulo"("slug");
CREATE INDEX "Articulo_publicado_publicadoEn_idx" ON "Articulo"("publicado", "publicadoEn");
