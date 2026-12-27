export default {
  slug: "gocta-andes-lodge",
  titulo: "Gocta Andes Lodge",
  subtitulo: "Módulos 1A y 1B",
  periodo: { inicio: 2025, fin: 2025, etiqueta: "2025" },
  lugar: null,
  disciplinas: ["BIM"],
  tipologia: "Hotelería",
  naturaleza: "Colaboración profesional",
  estado: null,
  recorrido: ["bim", 2],
  inicio: 2,
  resumen: "Dos módulos del conjunto: el 1B, con {{frase:estructura}} y {{frase:uniones}}; y el 1A, que {{frase:fase}} de lo nuevo.",
  participacion: { cargo: null, alcance: "Modelado y coordinación BIM. Coordinación con JJCC Ingenieros para resolver incompatibilidades." },
  creditos: [["Proyecto","Bienestudio Arquitectura"],["Modelado y coordinación BIM","Alexander Antúnez"]],
  cantidades: { uniones: 351, piezas: 13 },
  datos: [],
  portada: { src: "cub-gocta-1b.webp", alt: "Modelo BIM del Módulo 1B de {{titulo}}, con cubierta, muros y estructura." },
  relacionados: ["pumarrinri-amazon-lodge","plantilla-estructural-lod-300","hotel-tucan-suites"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    estructura: "pilares y vigas en acero, concreto y madera",
    uniones: "{{cantidad:uniones}} uniones metálicas modeladas como elementos propios",
    fase: "separa por fase lo existente"
  },
  bloques: [
    { tipo: "modelos", titulo: "Modelos del conjunto", slugs: ["gocta-1b","gocta-1a"] },
    { tipo: "figura", titulo: "Una unión, pieza por pieza", figura: "bim", rotulo: "Metálicas, modeladas como elementos propios · {{titulo|palabra}} 1B", cifra: "{{cantidad:uniones}} uniones", leyenda: ["Podio de concreto", "Madera quinilla: CM2-A y CM2-B", "Acero A36: {{cantidad:piezas}} piezas + pernería"] }
  ]
};
