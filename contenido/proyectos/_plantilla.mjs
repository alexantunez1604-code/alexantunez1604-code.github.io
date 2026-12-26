/* Plantilla para un proyecto nuevo. Los archivos que empiezan con «_» no se publican.
   1. Copia este archivo como contenido/proyectos/<slug>.mjs; el nombre y el campo slug deben coincidir (minúsculas y guiones).
   2. Guarda las imágenes en public/img (WebP) y ejecuta node tools/img/tamanos.mjs para crear los tamaños de 640 y 1200 px.
   3. Borra lo que no aplique: un campo ausente no se muestra. No completes con datos sin confirmar.
   La portada, la galería, el archivo, los filtros, los contadores y el mapa del sitio se actualizan solos.
   Vocabularios de disciplinas, tipologías y naturalezas: contenido/sitio.mjs. Tipos de bloque: src/plantillas/bloques.mjs. */
export default {
  slug: "plantilla",
  titulo: "Nombre del proyecto",
  subtitulo: "Qué parte se desarrolló",
  periodo: { inicio: 2026, fin: 2026, etiqueta: "2026" },   // sin fecha confirmada: null
  lugar: "Distrito, ciudad",
  disciplinas: ["Arquitectura"],
  tipologia: "Vivienda",
  naturaleza: "Proyecto propio",                            // «Colaboración profesional» obliga a llevar créditos
  estado: null,                                             // solo si está confirmado
  publicacion: "borrador",                                  // publicado | borrador | privado
  destacado: null,                                          // 1, 2, 3… para la selección del inicio
  resumen: "Una frase que diga qué es y qué se hizo.",
  participacion: { cargo: "Cargo", alcance: "Qué se hizo, con verbos concretos." },
  creditos: [["Estudio", "Nombre"]],
  datos: [],
  portada: { src: "por-alameda.webp", alt: "Descripción de la imagen para quien no la ve." },
  relacionados: [],
  /* menciones: { clave: "Frase de este proyecto que Perfil cita con [[slug:clave]]" }, */
  bloques: [
    { tipo: "alcance", titulo: "Alcance", items: ["Primer punto.", "Segundo punto."] }
  ]
};
