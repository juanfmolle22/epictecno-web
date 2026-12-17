---
slug: el-codigo-que-nadie-ve-tambien-es-tu-web
titulo: El código que nadie ve también es tu web
resumen: Dos webs pueden verse idénticas y ser completamente distintas por dentro. Explico por qué me importa tanto lo que no se ve y cómo te afecta aunque no seas técnico.
categoria: Oficio
etiquetas: calidad, código limpio, mantenimiento, seguridad
seoTitulo: El código que no se ve también importa en tu web
fecha: 2026-12-17T10:00:00+01:00
---
Hay una conversación que tengo a menudo con clientes que vienen de otra agencia: «la web se ve bien, pero cada vez que cambiamos algo se rompe otra cosa». Casi siempre el problema está en un sitio que nadie mira: el código.

Entiendo que a un dueño de negocio le dé igual cómo está programada su web mientras funcione. El problema es que el código mal hecho no avisa. Funciona hasta que un día deja de hacerlo, y suele ser el peor día posible.

## Dos webs iguales por fuera

Imagina dos casas con la misma fachada. Una tiene la instalación eléctrica bien hecha y documentada. La otra tiene cables empalmados con cinta aislante detrás de cada pared. Desde la calle no se nota ninguna diferencia. Cuando quieres poner un enchufe nuevo, sí.

Con las webs pasa igual. Lo que no se ve decide:

- **Cuánto cuesta cada cambio.** Un código ordenado se modifica en minutos. Uno enredado convierte cada ajuste en una investigación.
- **Si es segura.** Formularios que no validan los datos, contraseñas mal guardadas o librerías sin actualizar son puertas abiertas.
- **Si es rápida.** El código innecesario se descarga en cada visita.
- **Si otra persona podrá continuarla.** Si mañana yo no estoy, otro desarrollador tiene que entender lo que hice sin volverse loco.

## Lo que hago aunque no me lo pidan

Con los años he desarrollado manías que el cliente no ve, pero que le ahorran dinero:

1. **Nombres claros.** Variables y funciones que dicen lo que hacen, en el idioma del proyecto.
2. **Nada de código duplicado.** Si algo se repite, se convierte en una pieza reutilizable.
3. **Validar todo lo que viene de fuera.** Cualquier dato que escribe un visitante se comprueba en el servidor, nunca solo en el navegador.
4. **Comentarios donde hacen falta.** No para explicar qué hace el código, sino por qué se tomó una decisión.
5. **Historial de cambios.** Todo vive en un repositorio Git, con mensajes que explican cada cambio. Si algo falla, se sabe cuándo y por qué.
6. **Pocas dependencias.** Cada librería externa es código de otro que tendré que vigilar.

> Programar para que funcione es la mitad del trabajo. La otra mitad es programar para que alguien lo pueda cambiar mañana.

## Cómo saber si tu web está bien hecha sin saber programar

No necesitas leer código para hacerte una idea. Haz estas preguntas:

- ¿Tengo acceso completo a la web, al hosting y al dominio, a mi nombre?
- ¿Existe una copia de seguridad reciente y sé dónde está?
- ¿El código está en un repositorio que puedo ver o descargar?
- ¿Cuánto tarda mi proveedor en hacer un cambio pequeño? Si cada ajuste lleva días, algo no va bien por dentro.
- ¿Cuándo se actualizó por última vez?

Si alguna respuesta te incomoda, merece la pena pedir una revisión.

## Por qué lo cuento

Porque creo que el cliente debe saber qué está comprando. Una web no es solo un diseño: es un sistema que vas a usar durante años. Y como cualquier sistema, lo barato al principio puede salir caro después.

Si quieres que echemos un vistazo a cómo está hecha la tuya, [cuéntamelo](/contacto). Te diré lo que veo, sin dramatizar.
