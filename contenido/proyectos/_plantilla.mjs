/* Plantilla para un proyecto nuevo. Los archivos que empiezan con «_» no se publican.
   1. Copia este archivo como contenido/proyectos/<slug>.mjs; el nombre y el campo slug deben coincidir (minúsculas y guiones).
   2. Guarda las imágenes en public/img (WebP) y ejecuta node tools/img/tamanos.mjs para crear los tamaños de 640 y 1200 px.
   3. Borra lo que no aplique: un campo ausente no se muestra. No completes con datos sin confirmar.
      Son obligatorios slug, titulo, subtitulo, disciplinas, naturaleza, resumen, portada y bloques; los demás pueden faltar.
   Todo proyecto publicado entra solo en el archivo (índice y galería), sus filtros, contadores y el mapa del sitio.
   Con «recorrido» entra además en Proyectos, dentro de su grupo, y con «inicio», en los cuatro trabajos del inicio.
   Vocabularios de disciplinas, tipologías y naturalezas: contenido/sitio.mjs. Tipos de bloque: src/plantillas/bloques.mjs. */
export default {
  slug: "plantilla",
  titulo: "Nombre del proyecto",
  subtitulo: "Qué parte se desarrolló",
  periodo: { inicio: 2026, fin: 2026, etiqueta: "2026" },   // con mes confirmado: "2026-02"; sin fecha confirmada: null
  lugar: "Distrito, ciudad",
  disciplinas: ["Arquitectura"],
  tipologia: "Vivienda",
  naturaleza: "Proyecto propio",                            // «Colaboración profesional» obliga a llevar créditos
  estado: null,                                             // solo si está confirmado
  publicacion: "borrador",                                  // publicado | borrador | privado
  recorrido: null,                                          // ["bim", 3]: grupo de Proyectos (RECORRIDO, en contenido/sitio.mjs) y orden dentro de él
  inicio: null,                                             // 1, 2, 3…: se muestran los cuatro primeros
  resumen: "Una frase que diga qué es y qué se hizo.",
  participacion: { cargo: "Cargo", alcance: "Qué se hizo, con verbos concretos." },
  creditos: [["Estudio", "Nombre"]],
  cantidades: {},                                           // { viviendas: 4, area: 320 }: cada cifra se escribe solo aquí y se cita
  datos: [],                                                // [["{{cantidad:viviendas}}", "viviendas"], ["{{cantidad:viviendas*area}} m²", "de área construida"]]
  portada: { src: "por-alameda.webp", alt: "Descripción de la imagen para quien no la ve." },
  relacionados: [],                                         // vacío: se proponen tres por disciplina y tipología
  /* menciones: { clave: "Frase de este proyecto que Perfil cita con [[slug:clave]]" }, */
  /* frases: { clave: "Texto que esta ficha o sus modelos repiten; se cita con {{frase:clave}}" }, */
  /* dentro de esta ficha, «{{titulo}}», «{{lugar}}», «{{periodo}}» o «{{credito:Estudio}}» repiten ese dato sin volver a escribirlo.
     Todas las citas y sus variantes están en citar(), en tools/sitio/datos.mjs. Un crédito puede llevar nombre corto y precisión:
     ["Para", { nombre: "Constructora A y B", corto: "A y B", precision: "en asociación" }] */
  bloques: [
    { tipo: "alcance", titulo: "Alcance", items: ["Primer punto.", "Segundo punto."] }
  ]
};
