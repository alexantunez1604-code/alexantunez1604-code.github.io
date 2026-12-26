export default {
  slug: "hotel-tucan-suites",
  titulo: "Hotel Tucán Suites",
  subtitulo: "Levantamiento 3D en BIM",
  periodo: { inicio: 2025, fin: 2025, etiqueta: "2025" },
  lugar: null,
  disciplinas: ["BIM"],
  tipologia: "Hotelería",
  naturaleza: "Colaboración profesional",
  estado: null,
  destacado: null,
  resumen: "{{subtitulo}} del hotel, {{frase:orden}}.",
  participacion: { cargo: null, alcance: "Levantamiento 3D y modelado BIM." },
  creditos: [["Proyecto","Bienestudio Arquitectura"],["Modelado y coordinación BIM","Alexander Antúnez"]],
  datos: [],
  portada: { src: "cub-hotel-tucan.webp", alt: "Modelo BIM del {{titulo}}, de varios niveles, sobre su terreno." },
  relacionados: ["gocta-andes-lodge","pumarrinri-amazon-lodge","mastil-2"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    orden: "ordenado por niveles, con sus puertas, ventanas, escaleras y muros cortina"
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelo BIM", slugs: ["hotel-tucan"] }
  ]
};
