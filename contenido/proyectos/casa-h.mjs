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
  recorrido: ["diseno", 1],
  inicio: 2,
  resumen: "Encargo independiente {{frase:cliente}}. {{frase:modelo}}",
  participacion: { cargo: null, alcance: "Proyecto y modelo." },
  creditos: [["Proyecto y modelo","Alexander Antúnez"]],
  datos: [],
  portada: { src: "cub-casa-h.webp", alt: "Modelo de diseño de {{titulo}}." },
  relacionados: ["casa-violeta","casa-nilo","mastil-2"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    cliente: "para una persona natural",
    modelo: "Modelo de diseño en Revit: volumetría y distribución por niveles."
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["casa-h"] }
  ]
};
