export default {
  slug: "casa-nilo",
  titulo: "Casa Nilo",
  subtitulo: "Vivienda",
  periodo: { inicio: 2022, fin: 2022, etiqueta: "2022" },
  lugar: null,
  disciplinas: ["Arquitectura","BIM"],
  tipologia: "Vivienda",
  naturaleza: "Proyecto propio",
  estado: null,
  destacado: null,
  resumen: "Proyecto desarrollado para {{credito:Para}}, {{frase:cliente}}. {{frase:modelo}}",
  participacion: { cargo: null, alcance: "Proyecto y modelo." },
  creditos: [["Proyecto y modelo","Alexander Antúnez"],["Para","BERMEZ"]],
  datos: [],
  portada: { src: "cub-casa-nilo.webp", alt: "Modelo de diseño de {{titulo}}." },
  relacionados: ["casa-violeta","casa-h","las-lagunas"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    cliente: "para un tercero",
    modelo: "Modelo de diseño en Revit: volumetría y distribución por niveles."
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["casa-nilo"] }
  ]
};
