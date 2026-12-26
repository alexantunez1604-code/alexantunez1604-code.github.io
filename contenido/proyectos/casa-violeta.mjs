export default {
  slug: "casa-violeta",
  titulo: "Casa Violeta",
  subtitulo: "Casa habitación",
  periodo: { inicio: 2022, fin: 2022, etiqueta: "2022" },
  lugar: "Huarmey",
  disciplinas: ["Arquitectura","BIM"],
  tipologia: "Vivienda",
  naturaleza: "Proyecto propio",
  estado: null,
  destacado: null,
  resumen: "{{subtitulo}} en {{lugar}}, {{frase:lote}}.",
  participacion: { cargo: null, alcance: "Proyecto y modelo." },
  creditos: [["Proyecto y modelo","Alexander Antúnez"]],
  cantidades: { ancho: 10, fondo: 20 },
  datos: [],
  portada: { src: "cub-casa-violeta.webp", alt: "Modelo de diseño de {{titulo}}." },
  relacionados: ["casa-nilo","casa-h","mastil-2"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    lote: "sobre un lote de {{cantidad:ancho}}×{{cantidad:fondo}} m"
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["casa-violeta"] }
  ]
};
