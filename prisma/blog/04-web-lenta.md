---
slug: por-que-tu-web-tarda-en-cargar
titulo: Por qué tu web tarda en cargar y qué puedes arreglar hoy mismo
resumen: Una web lenta pierde visitas y posiciones en Google. Estas son las causas que más encuentro cuando reviso webs y lo que puedes hacer sin ser programador.
categoria: Técnica
etiquetas: velocidad web, rendimiento, pagespeed, seo técnico
seoTitulo: Por qué tu web va lenta y cómo mejorarla
seoDescripcion: Las causas más comunes de una web lenta (imágenes, plugins, alojamiento, fuentes) y qué puedes mejorar hoy sin ser programador para cargar más rápido.
fecha: 2026-12-17T09:30:00+01:00
---
Cuando alguien me pide que revise su web, lo primero que hago es abrirla en el móvil con los datos, no con el wifi de la oficina. Ahí es donde se ve la realidad: la mayoría de tus visitas llegan así.

Una web que tarda más de tres o cuatro segundos en enseñar algo útil pierde a mucha gente antes de que lea una sola línea. Y Google lo tiene en cuenta para posicionarte.

## Cómo medirlo en dos minutos

Entra en [PageSpeed Insights](https://pagespeed.web.dev), pega tu dirección y mira la pestaña de móvil. No te obsesiones con la nota exacta: fíjate en dos cosas.

- **LCP** (lo que tarda en aparecer el elemento principal): debería estar por debajo de 2,5 segundos.
- **CLS** (cuánto se mueve la página mientras carga): cuanto más cerca de cero, mejor.

Si estás en rojo, sigue leyendo.

## Las cinco causas que más encuentro

### 1. Imágenes enormes

Es la causa número uno, con diferencia. Una foto sacada con el móvil puede pesar 4 o 5 MB y mostrarse en un hueco de 400 píxeles. Multiplica eso por las diez fotos de la portada.

**Qué hacer hoy:** redimensiona las imágenes a su tamaño real antes de subirlas y conviértelas a WebP o AVIF. Herramientas gratuitas como Squoosh lo hacen en el navegador.

### 2. Demasiados plugins

En WordPress, cada plugin puede añadir sus propios archivos en todas las páginas, aunque solo se use en una. He visto webs con cuarenta plugins activos donde hacían falta ocho.

**Qué hacer hoy:** revisa la lista y desactiva lo que no uses. Si dudas de alguno, desactívalo en una copia de prueba, no en la web real.

### 3. Un alojamiento demasiado justo

Los planes más baratos comparten servidor con cientos de webs. Funcionan, pero cuando hay tráfico se nota.

**Qué hacer hoy:** mira en PageSpeed el dato de «tiempo de respuesta del servidor». Si supera un segundo de forma habitual, el alojamiento es parte del problema.

### 4. Fuentes y scripts de terceros

Fuentes externas, chats, mapas incrustados, píxeles de publicidad, vídeos de YouTube en la portada… Cada uno es una conexión más a otro servidor.

**Qué hacer hoy:** pregúntate si cada pieza aporta lo que cuesta. Un mapa puede ser una imagen con enlace. Un vídeo puede cargarse solo cuando alguien pulsa el botón de reproducir.

### 5. Animaciones al cargar

Los sliders gigantes de la portada y los efectos de entrada en cada bloque quedan bonitos en la presentación, pero retrasan lo que de verdad importa.

## Lo que requiere un desarrollador

Hay mejoras que ya no son de «hazlo tú mismo»: cargar el código por partes, generar imágenes en varios tamaños automáticamente, configurar la caché del servidor o ajustar cómo se cargan las fuentes. Es trabajo técnico, pero suele dar resultados muy visibles.

En esta misma web, por ejemplo, trabajamos para que PageSpeed marque 100 en móvil: imágenes WebP con su tamaño exacto, fuentes propias, nada de terceros hasta que el visitante acepta las cookies y animaciones que no bloquean la carga.

## Un consejo final

No persigas el 100 a toda costa. Persigue que la página se vea rápido en un móvil normal. Si quieres que revise la tuya, lo incluyo en el servicio de [mantenimiento web](/servicios/mantenimiento-web), o [escríbeme](/contacto) y te digo por dónde empezaría.
