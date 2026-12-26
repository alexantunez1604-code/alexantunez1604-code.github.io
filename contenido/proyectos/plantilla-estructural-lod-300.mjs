export default {
  slug: "plantilla-estructural-lod-300",
  titulo: "Plantilla estructural LOD 300",
  subtitulo: "Acero y concreto",
  periodo: null,
  lugar: null,
  disciplinas: ["BIM"],
  tipologia: null,
  naturaleza: "Modelo de muestra",
  estado: null,
  destacado: null,
  resumen: "Modelo de muestra para {{frase:muestra}}. Una plantilla estructural en {{subtitulo|min}}: la base sobre la que un estudio empieza a trabajar en BIM.",
  participacion: { cargo: null, alcance: "Desarrollo de la plantilla en Revit, con familias paramétricas, etiquetas y tablas de planificación." },
  creditos: [["Desarrollo","Alexander Antúnez"],["Para","JJCC Ingenieros"]],
  datos: [],
  portada: { src: "cub-plantilla-jjcc.webp", alt: "Modelo de la plantilla estructural en {{subtitulo|min}}." },
  relacionados: ["gocta-andes-lodge","casa-h","edificio-bicameralidad"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    muestra: "un estudio de ingeniería que quería implementar BIM"
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["plantilla-jjcc"] }
  ]
};
