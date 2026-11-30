import { SERVICIOS, type TipoId } from "@/content/site";

/**
 * Páginas de servicio (/servicios/<slug>). Cada una apunta a una búsqueda
 * distinta para no competir entre sí:
 * - tiendas-online ............... desarrollo de tiendas online / WooCommerce
 * - paginas-web-corporativas ..... diseño y desarrollo de webs corporativas y landing pages
 * - software-a-medida ............ software y aplicaciones web a medida
 * - integraciones-api-automatizacion  integración de APIs y automatización de procesos
 * - mantenimiento-web ............ mantenimiento, optimización y migración web
 * - desarrollo-wordpress ......... desarrollo WordPress (plugins, temas, rendimiento)
 */
export type PaginaServicio = {
  slug: string;
  /** Servicio del que hereda tecnologías y "qué incluye"; también filtra proyectos */
  servicio: TipoId;
  nombre: string;
  tituloSeo: string;
  descripcionSeo: string;
  h1: string;
  entradilla: string;
  cuando: { titulo: string; texto: string }[];
  incluye: string[];
  pasos: { titulo: string; texto: string }[];
  tecnologias: string[];
  preguntas: { pregunta: string; respuesta: string }[];
  /** Tecnología que deben tener los proyectos relacionados (si no, se filtra por servicio) */
  tecnologiaProyectos?: string[];
  mensaje: string;
};

const base = (id: TipoId) => SERVICIOS.find((s) => s.id === id)!;

export const PAGINAS_SERVICIO: PaginaServicio[] = [
  {
    slug: "tiendas-online",
    servicio: "tienda",
    nombre: "Tiendas online",
    tituloSeo: "Desarrollo de tiendas online con WooCommerce, PrestaShop o Shopify",
    descripcionSeo:
      "Creamos tu tienda online lista para vender: catálogo, pagos, envíos, impuestos y un panel fácil de usar. Migramos tu tienda actual sin perder productos ni pedidos.",
    h1: "Desarrollo de tiendas online que tu equipo puede gestionar",
    entradilla:
      "Diseñamos y programamos tiendas online pensadas para vender desde el móvil y para que tú controles productos, pedidos y stock sin depender de nadie. Elegimos la plataforma según tu catálogo, tu volumen y cómo trabajas.",
    cuando: [
      {
        titulo: "Empiezas a vender por internet",
        texto:
          "Tienes producto y clientes, pero hoy vendes por Instagram, WhatsApp o en tienda física y necesitas un canal propio con pagos y envíos automatizados.",
      },
      {
        titulo: "Tu tienda actual se ha quedado corta",
        texto:
          "Va lenta, el checkout pierde ventas, no se adapta bien al móvil o cada cambio requiere un desarrollador. La rehacemos o la migramos conservando productos, clientes y pedidos.",
      },
      {
        titulo: "Necesitas algo que la plantilla no trae",
        texto:
          "Precios por cliente, productos configurables, suscripciones, venta mayorista o conexión con tu ERP. Lo programamos sobre la plataforma para no reinventar lo que ya funciona.",
      },
    ],
    incluye: [
      ...base("tienda").incluye,
      "Configuración de SEO técnico para fichas de producto y categorías",
      "Analítica de ventas y eventos de compra conectados",
    ],
    pasos: [
      { titulo: "Catálogo y operativa", texto: "Revisamos tus productos, variantes, envíos, impuestos y métodos de pago para elegir la plataforma adecuada." },
      { titulo: "Diseño de la tienda", texto: "Diseñamos portada, categorías, ficha de producto y checkout para móvil primero." },
      { titulo: "Montaje y carga", texto: "Configuramos pagos, envíos y emails, y cargamos o migramos el catálogo." },
      { titulo: "Pruebas y lanzamiento", texto: "Hacemos pedidos de prueba con cada método de pago, te formamos y publicamos." },
    ],
    tecnologias: ["WooCommerce", "PrestaShop", "Shopify", "Stripe", "PayPal", "Redsys"],
    preguntas: [
      {
        pregunta: "¿WooCommerce, PrestaShop o Shopify?",
        respuesta:
          "Depende de tu catálogo y de cómo quieras trabajar. WooCommerce da mucha libertad y no tiene cuotas por venta; Shopify es más cerrado pero muy cómodo de mantener; PrestaShop encaja bien con catálogos grandes. Te recomendamos una por escrito, con sus pros y contras para tu caso.",
      },
      {
        pregunta: "¿Podéis migrar mi tienda sin perder pedidos ni posicionamiento?",
        respuesta:
          "Sí. Migramos productos, clientes y pedidos, y mantenemos las URL o creamos redirecciones 301 desde las antiguas para no perder el posicionamiento que ya tienes.",
      },
      {
        pregunta: "¿Qué pasarelas de pago puedo usar?",
        respuesta:
          "Las habituales: tarjeta con Stripe o Redsys, PayPal, Bizum a través de tu banco, transferencia y contra reembolso. Las configuramos y probamos antes de publicar.",
      },
    ],
    mensaje: base("tienda").mensaje,
  },
  {
    slug: "paginas-web-corporativas",
    servicio: "web",
    nombre: "Webs corporativas y landing pages",
    tituloSeo: "Diseño y desarrollo de páginas web corporativas y landing pages",
    descripcionSeo:
      "Webs corporativas y landing pages rápidas, con diseño propio, SEO técnico y formularios conectados. Te entregamos un gestor para que actualices los contenidos tú mismo.",
    h1: "Páginas web corporativas y landing pages que convierten visitas en contactos",
    entradilla:
      "Una web de empresa tiene que explicar en segundos qué haces, demostrar que lo haces bien y facilitar que te contacten. La diseñamos desde cero para tu negocio, rápida en móvil y preparada para posicionar en Google.",
    cuando: [
      {
        titulo: "Tu negocio no tiene web o la tiene desactualizada",
        texto:
          "La web no refleja lo que haces hoy, no se ve bien en el móvil o te da vergüenza enviarla a un cliente.",
      },
      {
        titulo: "Lanzas un servicio o una campaña",
        texto:
          "Necesitas una landing page enfocada en una sola acción, con formulario o WhatsApp y la medición preparada para tus anuncios.",
      },
      {
        titulo: "Quieres que la web te traiga clientes",
        texto:
          "Más allá de una tarjeta de visita: estructura por servicios, textos pensados para buscar en Google y llamadas a la acción claras.",
      },
    ],
    incluye: base("web").incluye,
    pasos: [
      { titulo: "Estructura y mensajes", texto: "Definimos qué páginas necesitas, qué busca tu cliente y qué tiene que hacer al llegar." },
      { titulo: "Diseño", texto: "Diseñamos la web con tu identidad y la revisas en un enlace antes de programar." },
      { titulo: "Desarrollo y SEO técnico", texto: "Programamos, optimizamos velocidad, metadatos y datos estructurados, y conectamos formularios y analítica." },
      { titulo: "Publicación y formación", texto: "Publicamos en tu dominio y te enseñamos a editar textos, fotos y páginas." },
    ],
    tecnologias: base("web").tecnologias,
    preguntas: [
      {
        pregunta: "¿Qué diferencia hay entre una web corporativa y una landing page?",
        respuesta:
          "La web corporativa presenta toda la empresa en varias páginas. La landing page es una sola página centrada en un objetivo concreto, como pedir presupuesto para un servicio o apuntarse a una campaña.",
      },
      {
        pregunta: "¿Me ayudáis con los textos?",
        respuesta:
          "Sí. Te proponemos la estructura y los textos de cada página a partir de lo que nos cuentas, y tú los revisas. Si ya los tienes, los adaptamos para que se lean bien en pantalla y en Google.",
      },
      {
        pregunta: "¿Con qué tecnología hacéis la web?",
        respuesta:
          "Normalmente con WordPress, para que puedas editarla sin conocimientos técnicos. Si el proyecto necesita más rendimiento o funciones a medida, la programamos con Next.js y React.",
      },
    ],
    mensaje: base("web").mensaje,
  },
  {
    slug: "software-a-medida",
    servicio: "sistema",
    nombre: "Software a medida",
    tituloSeo: "Desarrollo de software y aplicaciones web a medida para empresas",
    descripcionSeo:
      "Programamos aplicaciones web a medida: paneles de gestión, reservas, inventarios, CRM y herramientas internas. Analizamos tu proceso y construimos solo lo que vas a usar.",
    h1: "Desarrollo de software y aplicaciones web a medida",
    entradilla:
      "Cuando ningún programa del mercado encaja con tu forma de trabajar, lo programamos. Paneles de gestión, sistemas de reservas, inventarios o la herramienta interna que hoy llevas en hojas de cálculo, accesible desde cualquier navegador.",
    cuando: [
      {
        titulo: "Tu negocio funciona con hojas de cálculo",
        texto:
          "Varias personas editan el mismo Excel, se pierden datos y nadie sabe cuál es la versión buena. Lo convertimos en una aplicación con usuarios, permisos e historial.",
      },
      {
        titulo: "Pagas por un programa que usas a medias",
        texto:
          "Un software genérico con funciones que no necesitas y sin las que sí. Una herramienta a medida hace exactamente tu proceso.",
      },
      {
        titulo: "Quieres ofrecer un servicio digital",
        texto:
          "Un portal para tus clientes, un área privada o una plataforma con pagos. La diseñamos y programamos para que pueda crecer.",
      },
    ],
    incluye: base("sistema").incluye,
    pasos: [
      { titulo: "Análisis del proceso", texto: "Entendemos cómo trabajas hoy, quién usa la herramienta y qué datos maneja." },
      { titulo: "Prototipo", texto: "Antes de programar, ves las pantallas principales y validamos el flujo contigo." },
      { titulo: "Desarrollo por entregas", texto: "Programamos por partes y puedes probar cada entrega en un entorno de pruebas." },
      { titulo: "Puesta en marcha", texto: "Migramos tus datos, formamos al equipo y dejamos la documentación y el código a tu nombre." },
    ],
    tecnologias: base("sistema").tecnologias,
    preguntas: [
      {
        pregunta: "¿El código será mío?",
        respuesta:
          "Sí. El código, la base de datos y los servidores quedan a tu nombre. Lo documentamos para que puedas seguir con nosotros o con otro equipo.",
      },
      {
        pregunta: "¿Podéis empezar por una versión pequeña?",
        respuesta:
          "Es lo que recomendamos: una primera versión con lo imprescindible, que se usa de verdad, y después se amplía según lo que pida el día a día.",
      },
      {
        pregunta: "¿Se puede conectar con los programas que ya uso?",
        respuesta:
          "Si tienen API o permiten exportar datos, sí. Lo vemos en el análisis y lo incluimos en la propuesta.",
      },
    ],
    mensaje: base("sistema").mensaje,
  },
  {
    slug: "integraciones-api-automatizacion",
    servicio: "integracion",
    nombre: "Integraciones con APIs y automatización",
    tituloSeo: "Integración de APIs y automatización de procesos para empresas",
    descripcionSeo:
      "Conectamos tu web, tienda, CRM, ERP, pasarelas de pago y WhatsApp para que los datos pasen solos de un sistema a otro. Automatización de procesos con registro de errores.",
    h1: "Integración de APIs y automatización de procesos",
    entradilla:
      "Si en tu empresa alguien copia datos de un programa a otro, eso se puede automatizar. Conectamos las herramientas que ya usas mediante sus APIs para que pedidos, clientes, facturas y avisos fluyan sin intervención manual.",
    cuando: [
      {
        titulo: "Copias y pegas datos entre programas",
        texto:
          "Pedidos de la tienda que se pasan a mano a facturación o al almacén, contactos de la web que acaban en una hoja de cálculo.",
      },
      {
        titulo: "Quieres avisos automáticos",
        texto:
          "Confirmaciones por WhatsApp o email, recordatorios de citas o alertas internas cuando pasa algo importante.",
      },
      {
        titulo: "Necesitas una API propia",
        texto:
          "Para tu app móvil, para que tus socios consulten stock o precios, o para conectar un sistema heredado con servicios modernos.",
      },
    ],
    incluye: base("integracion").incluye,
    pasos: [
      { titulo: "Mapa de datos", texto: "Dibujamos qué información sale de cada sistema, a dónde va y cuándo." },
      { titulo: "Revisión de las APIs", texto: "Comprobamos qué permite cada servicio, sus límites y su seguridad." },
      { titulo: "Desarrollo y pruebas", texto: "Programamos la integración y la probamos con datos reales en un entorno de pruebas." },
      { titulo: "Vigilancia", texto: "Dejamos registro de errores y avisos para enterarte si un servicio externo falla." },
    ],
    tecnologias: base("integracion").tecnologias,
    preguntas: [
      {
        pregunta: "¿Qué herramientas podéis conectar?",
        respuesta:
          "Cualquier servicio con API o webhooks: tiendas online, CRM, ERP, programas de facturación, pasarelas de pago, WhatsApp Business, email y hojas de cálculo, entre otros.",
      },
      {
        pregunta: "¿Qué pasa si un servicio externo cambia o se cae?",
        respuesta:
          "Las integraciones registran cada error y reintentan cuando tiene sentido. Si algo falla de forma continuada, se envía un aviso para revisarlo.",
      },
      {
        pregunta: "¿Es mejor una herramienta de automatización sin código?",
        respuesta:
          "Para flujos sencillos puede bastar. Cuando hay mucho volumen, lógica propia o datos sensibles, una integración programada suele ser más fiable y más barata a largo plazo. Te lo decimos en cada caso.",
      },
    ],
    mensaje: base("integracion").mensaje,
  },
  {
    slug: "mantenimiento-web",
    servicio: "mejora",
    nombre: "Mantenimiento, optimización y migración web",
    tituloSeo: "Mantenimiento web, optimización de velocidad y migraciones",
    descripcionSeo:
      "Nos hacemos cargo de tu web o tienda: actualizaciones, copias de seguridad, seguridad, mejora de velocidad, corrección de errores y migración de hosting o de plataforma.",
    h1: "Mantenimiento web, optimización y migraciones",
    entradilla:
      "Tu web ya existe pero va lenta, da errores o nadie la actualiza desde hace tiempo. Nos hacemos cargo de webs y tiendas hechas por otros: la revisamos, arreglamos lo urgente y la mantenemos rápida, segura y al día.",
    cuando: [
      {
        titulo: "La web va lenta o da errores",
        texto:
          "Páginas que tardan en cargar, formularios que no llegan o pantallas en blanco. Auditamos velocidad, código y servidor y lo corregimos.",
      },
      {
        titulo: "Has sufrido un hackeo o tienes malware",
        texto:
          "Limpiamos la web, cerramos el agujero por el que entraron y dejamos copias de seguridad y medidas para que no vuelva a pasar.",
      },
      {
        titulo: "Cambias de hosting o de plataforma",
        texto:
          "Migramos la web con su contenido, correo y posicionamiento, con redirecciones y sin cortes para tus clientes.",
      },
    ],
    incluye: base("mejora").incluye,
    pasos: [
      { titulo: "Auditoría", texto: "Revisamos velocidad, seguridad, errores y SEO técnico, y te entregamos un informe con prioridades." },
      { titulo: "Lo urgente primero", texto: "Corregimos lo que afecta a ventas o seguridad antes que nada." },
      { titulo: "Optimización", texto: "Mejoramos tiempos de carga, imágenes, caché y Core Web Vitals." },
      { titulo: "Mantenimiento continuo", texto: "Actualizaciones, copias de seguridad y soporte para cambios, con un responsable fijo." },
    ],
    tecnologias: base("mejora").tecnologias,
    preguntas: [
      {
        pregunta: "¿Mantenéis webs que no habéis hecho vosotros?",
        respuesta:
          "Sí, es buena parte de nuestro trabajo. Empezamos con una revisión para saber en qué estado está y qué conviene arreglar primero.",
      },
      {
        pregunta: "¿Cómo se mide si la web es rápida?",
        respuesta:
          "Con las métricas Core Web Vitals de Google (LCP, INP y CLS) y con PageSpeed Insights. Te enseñamos los valores antes y después de cada mejora.",
      },
      {
        pregunta: "¿Una migración afecta al posicionamiento?",
        respuesta:
          "Si se hace bien, no. Conservamos las URL o creamos redirecciones 301, revisamos el sitemap y vigilamos Search Console después del cambio.",
      },
    ],
    mensaje: base("mejora").mensaje,
  },
  {
    slug: "desarrollo-wordpress",
    servicio: "web",
    nombre: "Desarrollo WordPress",
    tituloSeo: "Desarrollo WordPress a medida: plugins, temas y rendimiento",
    descripcionSeo:
      "Programadores de WordPress y WooCommerce: temas a medida, plugins propios, integraciones, mejoras de velocidad y soporte para webs existentes.",
    h1: "Desarrollo WordPress a medida",
    entradilla:
      "WordPress mueve buena parte de las webs del mundo y bien programado es rápido y seguro. Desarrollamos temas propios, plugins a medida y funciones que un constructor visual no puede ofrecer, en webs nuevas o en la que ya tienes.",
    cuando: [
      {
        titulo: "Necesitas una función que ningún plugin hace",
        texto:
          "Calculadoras, reservas con reglas propias, áreas privadas o conexiones con tu software. Programamos un plugin a medida y mantenible.",
      },
      {
        titulo: "Tu WordPress acumula plugins y va lento",
        texto:
          "Revisamos qué sobra, sustituimos plugins pesados por código propio y optimizamos el tema para mejorar los tiempos de carga.",
      },
      {
        titulo: "Quieres un diseño que no parezca una plantilla",
        texto:
          "Creamos un tema a medida, ligero y editable con el editor de bloques, para que tú sigas gestionando los contenidos.",
      },
    ],
    incluye: [
      "Temas a medida compatibles con el editor de bloques",
      "Plugins propios para funciones específicas",
      "Desarrollo y personalización de WooCommerce",
      "Integraciones con APIs, CRM y pasarelas de pago",
      "Optimización de velocidad y seguridad",
      "Soporte y mantenimiento de webs existentes",
    ],
    pasos: [
      { titulo: "Revisión", texto: "Vemos qué tienes, qué necesitas y si conviene ampliar lo existente o crear algo nuevo." },
      { titulo: "Propuesta técnica", texto: "Te explicamos qué haremos con código propio y qué con plugins de confianza." },
      { titulo: "Desarrollo", texto: "Programamos siguiendo los estándares de WordPress, en un entorno de pruebas." },
      { titulo: "Entrega", texto: "Publicamos, documentamos y te dejamos todo editable desde el escritorio de WordPress." },
    ],
    tecnologias: ["WordPress", "WooCommerce", "PHP", "JavaScript", "MySQL", "REST API"],
    tecnologiaProyectos: ["WordPress", "WooCommerce"],
    preguntas: [
      {
        pregunta: "¿Trabajáis con Elementor u otros constructores?",
        respuesta:
          "Sí, mantenemos y ampliamos webs hechas con Elementor y otros constructores. Para webs nuevas solemos recomendar un tema a medida con el editor de bloques, que es más ligero.",
      },
      {
        pregunta: "¿Podéis hacer un plugin solo para mi web?",
        respuesta:
          "Sí. Programamos plugins propios para funciones concretas, con su panel de ajustes, y el código queda a tu nombre.",
      },
      {
        pregunta: "¿WordPress es seguro?",
        respuesta:
          "Lo es si se mantiene: actualizaciones al día, pocos plugins y de confianza, buenas contraseñas y copias de seguridad. Es justo lo que incluye nuestro mantenimiento.",
      },
    ],
    mensaje: "Hola Epictecno, necesito un desarrollador WordPress. Os cuento:",
  },
];

export const paginaServicio = (slug: string) => PAGINAS_SERVICIO.find((p) => p.slug === slug);
/** Página principal de cada tipo de servicio (la primera que lo usa). */
export const paginaDeTipo = (id: TipoId) => PAGINAS_SERVICIO.find((p) => p.servicio === id)!;
