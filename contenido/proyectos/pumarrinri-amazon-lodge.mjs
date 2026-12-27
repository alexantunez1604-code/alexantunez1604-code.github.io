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
  recorrido: ["bim", 1],
  resumen: "El Módulo 3A, {{frase:habitaciones}}, {{frase:estructura}} sobre terreno en pendiente; y los {{frase:banos}}, también en madera.",
  participacion: { cargo: null, alcance: "Modelado y coordinación BIM." },
  creditos: [["Proyecto","Bienestudio Arquitectura"],["Modelado y coordinación BIM","Alexander Antúnez"]],
  cantidades: { habitaciones: 3 },
  datos: [],
  portada: { src: "cub-pumarrinri-mod3a.webp", alt: "Modelo BIM del Módulo 3A de {{titulo}}: {{frase:terreno}}." },
  relacionados: ["gocta-andes-lodge","la-huaraca","hotel-tucan-suites"],
  /* modelo y vista fija de la portada del sitio */
  activos: ["hero-3d.webp"], modelo3d: "pumarrinri-modulo.glb",
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    habitaciones: "de {{cantidad:habitaciones|letras}} habitaciones",
    estructura: "con estructura de pilares y vigas de madera",
    terreno: "edificación de madera sobre terreno en pendiente",
    banos: "baños nuevos de la recepción"
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelos del conjunto", slugs: ["pumarrinri-mod3a","pumarrinri-banos"] }
  ]
};
