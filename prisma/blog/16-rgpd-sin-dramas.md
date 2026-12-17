---
slug: rgpd-en-tu-web-lo-minimo-que-tienes-que-tener
titulo: El RGPD en tu web sin dramas: lo mínimo que tienes que tener
resumen: Aviso legal, privacidad, cookies y formularios. Lo que suele exigirse a una web de empresa en España, explicado por un desarrollador que lo implementa a diario.
categoria: Negocio
etiquetas: rgpd, cookies, privacidad, aviso legal, lssi
seoTitulo: RGPD en tu web: lo mínimo que necesitas
seoDescripcion: Qué necesita una web de empresa en España para cumplir el RGPD y la LSSI: aviso legal, política de privacidad, cookies con consentimiento y formularios.
fecha: 2027-01-16T09:00:00+01:00
---
Antes de nada: no soy abogado. Soy el que lo implementa. Este artículo resume lo que suele pedirse a una web de empresa en España y cómo lo resuelvo técnicamente. Para tu caso concreto, consulta con un profesional del derecho o con tu gestoría.

Dicho esto, la mayoría de webs que reviso fallan en lo mismo, y casi siempre tiene fácil arreglo.

## Las tres páginas legales

### Aviso legal

Identifica quién está detrás de la web: nombre o razón social, NIF, domicilio, email y, si aplica, datos de inscripción. Lo exige la LSSI a quien tenga una actividad económica en internet.

### Política de privacidad

Explica qué datos personales recoges, para qué, con qué base legal, cuánto tiempo los guardas, con quién los compartes y cómo puede la gente ejercer sus derechos. No vale una plantilla genérica: tiene que describir lo que tu web hace de verdad.

### Política de cookies

Qué cookies usa tu web, de quién son, para qué sirven y cuánto duran. Mejor en una tabla.

## El aviso de cookies

Aquí es donde más errores veo. Lo que suele exigirse, siguiendo la guía de la Agencia Española de Protección de Datos:

- **Nada de cookies de analítica o publicidad antes de que el visitante acepte.** El script de Google Analytics o del píxel de Meta no debería cargarse hasta entonces.
- **Rechazar debe ser tan fácil como aceptar.** Botones del mismo tamaño y en el mismo nivel.
- **Poder elegir por categorías**: analítica por un lado, publicidad por otro.
- **Poder cambiar de opinión** en cualquier momento, con un enlace visible.
- **Volver a preguntar** pasado un tiempo razonable.

Un aviso que solo tiene un botón de «Aceptar», o que esconde el rechazo en un segundo nivel, no cumple.

## Los formularios

Cada formulario que recoge datos personales debería:

1. Incluir una **casilla sin marcar** para aceptar la política de privacidad.
2. Mostrar debajo la **información básica**: responsable, finalidad, base legal, destinatarios y derechos.
3. Comprobar en el servidor que la casilla se ha marcado, no solo en el navegador.
4. Pedir **solo los datos necesarios**. Si no vas a llamar, no pidas el teléfono.

## Lo que no se ve pero también cuenta

- **Plazos de conservación:** no guardar mensajes de contacto para siempre. Lo ideal es que se borren solos pasado un tiempo.
- **Proveedores:** tu hosting, tu herramienta de correo y tu CRM tratan datos por ti. Deben ofrecer garantías del RGPD y, si están fuera de la UE, mecanismos de transferencia válidos.
- **Seguridad:** HTTPS, contraseñas robustas y accesos limitados al panel.

## Cómo lo hicimos en esta web

En epictecno.com el aviso de cookies tiene rechazar, configurar y aceptar al mismo nivel. Analítica y publicidad se aceptan por separado y la elección caduca a los doce meses. Los formularios tienen su casilla y su información básica, y los mensajes antiguos se borran solos pasados veinticuatro meses. Puedes verlo en la [política de privacidad](/politica-de-privacidad).

Si quieres que revise cómo está la tuya, o que la dejemos en orden, [escríbeme](/contacto).
