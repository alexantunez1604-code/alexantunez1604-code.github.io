export default {
  slug: "casa-h",
  titulo: "Casa H",
  subtitulo: "Encargo particular",
  periodo: { inicio: 2024, fin: 2024, etiqueta: "2024" },
  lugar: null,
  disciplinas: ["Arquitectura","BIM"],
  tipologia: "Vivienda",
  naturaleza: "Proyecto propio",
  estado: null,
  destacado: null,
  resumen: "Encargo independiente para una persona natural. Modelo de diseño en Revit: volumetría y distribución por niveles.",
  participacion: { cargo: null, alcance: "Proyecto y modelo." },
  creditos: [["Proyecto y modelo","Alexander Antúnez"]],
  datos: [],
  portada: { src: "cub-casa-h.webp", alt: "Modelo de diseño de {{titulo}}." },
  relacionados: ["casa-violeta","casa-nilo","mastil-2"],
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["casa-h"] }
  ]
};
