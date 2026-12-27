/**
 * ============================================================================
 * CONFIGURACIÓN CENTRAL DE LA LANDING PAGE — TEDATEA
 * ============================================================================
 * Edita únicamente este archivo para:
 *  1. Cambiar el enlace del botón "Registrarse" (registerUrl).
 *  2. Agregar o reemplazar los archivos PDF del visor interno (pdfs).
 *  3. Agregar links de videos (YouTube, Vimeo, Google Drive o MP4) que se
 *     previsualizan, auto-organizan y auto-ordenan automáticamente (videos).
 * ============================================================================
 */

window.TEDATEA_CONFIG = {
  // Enlace al que redirige el botón superior derecho "Registrarse" y los CTAs
  registerUrl: "https://tedatea.com/login",
  termsUrl: "https://tedatea.com/legal/terminos",

  // --------------------------------------------------------------------------
  // 1. DOCUMENTOS PDF PARA EL PREVISUALIZADOR INTERNO
  //    Coloca tus archivos .pdf en la carpeta "assets/docs/" (o usa una URL https)
  //    y agrégalos a esta lista. El visor interno los cargará automáticamente.
  // --------------------------------------------------------------------------
  pdfs: [
    {
      id: "brochure-institucional",
      titulo: "Brochure Institucional TEDATEA 2026",
      categoria: "Institucional",
      fecha: "2026-04-01",
      descripcion:
        "Presentación corporativa de TEDATEA: propuesta de valor, alcance comunitario y modelo de conexión local en el Perú.",
      src: "assets/docs/brochure-institucional-tedatea.pdf"
    },
    {
      id: "guia-anunciantes",
      titulo: "Guía de Publicación y Buenas Prácticas",
      categoria: "Normativa y Uso",
      fecha: "2026-03-18",
      descripcion:
        "Lineamientos para anunciantes, estándares de calidad, seguridad y cumplimiento de la Ley N.º 29733.",
      src: "assets/docs/guia-anunciantes-tedatea.pdf"
    }
  ],

  // --------------------------------------------------------------------------
  // 2. LINKS DE VIDEOS (AUTO-PREVISUALIZACIÓN Y AUTO-ORDENAMIENTO)
  //    Solo pega el enlace (YouTube, youtu.be, Shorts, Vimeo, Google Drive o MP4).
  //    La landing extrae la miniatura, detecta la plataforma y los ordena
  //    automáticamente según: destacados -> orden -> fecha más reciente -> A-Z.
  // --------------------------------------------------------------------------
  videoAutoSort: "smart", // Opciones: "smart" | "date_desc" | "title_asc" | "category"

  videos: [
    {
      url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      titulo: "Conoce TEDATEA: La voz de tu comunidad",
      categoria: "Institucional",
      fecha: "2026-04-10",
      descripcion:
        "Descubre cómo conectamos vecinos, emprendedores y servicios locales de manera ágil y segura.",
      destacado: true,
      orden: 1
    },
    {
      url: "https://youtu.be/YE7VzlLtp-4",
      titulo: "Cómo publicar tu primer anuncio en minutos",
      categoria: "Tutoriales",
      fecha: "2026-03-28",
      descripcion:
        "Paso a paso para crear tu cuenta, verificar tu perfil y llegar a clientes en tu distrito.",
      destacado: false,
      orden: 2
    },
    {
      url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
      titulo: "Eventos locales y crecimiento comunitario",
      categoria: "Comunidad",
      fecha: "2026-04-05",
      descripcion:
        "Impulsa ferias, actividades vecinales y servicios de confianza con visibilidad organizada.",
      destacado: false,
      orden: 3
    }
  ]
};
