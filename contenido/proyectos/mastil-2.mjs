export default {
  slug: "mastil-2",
  titulo: "Mástil 2",
  subtitulo: "Proyecto con {{entidad:Para}}",
  periodo: { inicio: 2024, fin: 2024, etiqueta: "2024" },
  lugar: null,
  disciplinas: ["Arquitectura","BIM"],
  tipologia: null,
  naturaleza: "Proyecto propio",
  estado: null,
  destacado: null,
  resumen: "Proyecto desarrollado para {{credito:Para}}, para un cliente particular. Modelo de diseño en Revit: volumetría y distribución por niveles.",
  participacion: { cargo: null, alcance: "Proyecto y modelo." },
  creditos: [["Proyecto y modelo","Alexander Antúnez"],["Para",{ nombre: "BERMEZ y SRT", precision: "en asociación" }]],
  datos: [],
  portada: { src: "cub-mastil-2.webp", alt: "Modelo de diseño de {{titulo}}." },
  relacionados: ["casa-h","casa-nilo","las-lagunas"],
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["mastil-2"] }
  ]
};
