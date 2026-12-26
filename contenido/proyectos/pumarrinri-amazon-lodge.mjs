export default {
  slug: "pumarrinri-amazon-lodge",
  titulo: "Pumarrinri Amazon Lodge",
  subtitulo: "Módulo 3A y baños de recepción",
  periodo: { inicio: 2025, fin: 2025, etiqueta: "2025" },
  lugar: null,
  disciplinas: ["BIM"],
  tipologia: "Hotelería",
  naturaleza: "Colaboración profesional",
  estado: null,
  destacado: 2,
  resumen: "El Módulo 3A, de tres habitaciones, con estructura de pilares y vigas de madera sobre terreno en pendiente; y los baños nuevos de la recepción, también en madera.",
  participacion: { cargo: null, alcance: "Modelado y coordinación BIM." },
  creditos: [["Proyecto","Bienestudio Arquitectura"],["Modelado y coordinación BIM","Alexander Antúnez"]],
  datos: [],
  portada: { src: "cub-pumarrinri-mod3a.webp", alt: "Modelo BIM del Módulo 3A de Pumarrinri Amazon Lodge: edificación de madera sobre terreno en pendiente." },
  relacionados: ["gocta-andes-lodge","la-huaraca","hotel-tucan-suites"],
  /* modelo y vista fija de la portada del sitio */
  activos: ["hero-3d.webp"], modelo3d: "pumarrinri-modulo.glb",
  bloques: [
    { tipo: "modelos", titulo: "Modelos del conjunto", slugs: ["pumarrinri-mod3a","pumarrinri-banos"] }
  ]
};
