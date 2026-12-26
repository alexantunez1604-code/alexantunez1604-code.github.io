export default {
  slug: "alpes-2",
  titulo: "Alpes 2",
  subtitulo: "Edificio multifamiliar de 11 pisos",
  periodo: { inicio: 2023, fin: 2024, etiqueta: "2023 a 2024" },
  lugar: "Lima",
  disciplinas: ["Obra"],
  tipologia: "Vivienda",
  naturaleza: "Experiencia de obra",
  estado: null,
  destacado: null,
  resumen: "Control de calidad de acabados en {{dato:departamentos controlados}} departamentos: mueblería de melamina, puertas y enchapes.",
  participacion: { cargo: "Supervisor de calidad de acabados (QA/QC)", alcance: "Supervisión diaria de acabados y levantamiento de observaciones." },
  creditos: [["Empresa", "BRAVEN E.I.R.L."]],
  datos: [["24", "departamentos controlados"], ["≈ 25", "actas de observaciones corregidas en dos semanas de trabajo"]],
  portada: { dibujo: "celdas", n: "{{dato:departamentos controlados|n}}", columnas: 8, rotulo: "24 departamentos", alt: "Cuadrícula de 24 celdas, una por cada departamento controlado" },
  relacionados: ["monte-alegre", "tiendas-3a", "las-lagunas"],
  /* frases de este proyecto que se citan en Perfil */
  menciones: {
    edificio: "edificio multifamiliar {{titulo}}, 11 pisos",
    alpes: "{{titulo}}: {{dato:departamentos controlados}} departamentos controlados y unas {{dato:actas|n}} actas de observaciones corregidas en dos semanas de trabajo."
  },
  bloques: [
    { tipo: "departamentos", titulo: "Lo que se controló", n: "{{dato:departamentos controlados|n}}", lectura: "Departamento {k} de {n}: 6 ml de mueblería, 6 puertas y 15 m² de enchape.", nota: "Cada celda es un departamento. Recórrelas para ver lo controlado en cada uno.", totales: [["144 ml", "de mueblería de melamina", "6 ml por departamento × 24"], ["144", "puertas", "6 por departamento × 24"], ["360 m²", "de enchape en baños y cocinas", "15 m² por departamento × 24"]], pie: "Los totales son el producto de las cantidades por departamento por los 24 departamentos." },
    { tipo: "alcance", titulo: "Alcance", items: ["Mueblería de melamina, puertas y enchapes de baños y cocinas en cada departamento.", "Observaciones registradas en acta y levantadas de forma continua.", "El cargo incluía además ventanas, pintura y luminarias, con supervisión diaria de acabados."], exigio: "Un control repetitivo y sostenido: las mismas tres líneas de control en 24 departamentos, con observaciones que se levantaban de forma continua." }
  ]
};
