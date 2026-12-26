export default {
  slug: "alpes-2",
  titulo: "Alpes 2",
  subtitulo: "Edificio multifamiliar de {{cantidad:pisos}} pisos",
  periodo: { inicio: 2023, fin: 2024, etiqueta: "2023 a 2024" },
  lugar: "Lima",
  disciplinas: ["Obra"],
  tipologia: "Vivienda",
  naturaleza: "Experiencia de obra",
  estado: null,
  destacado: null,
  resumen: "Control de calidad de acabados en {{cantidad:departamentos}} departamentos: {{frase:partidas}}.",
  participacion: { cargo: "Supervisor de calidad de acabados (QA/QC)", alcance: "Supervisión diaria de acabados y levantamiento de observaciones." },
  creditos: [["Empresa", "BRAVEN E.I.R.L."]],
  cantidades: { departamentos: 24, actas: 25, pisos: 11, mueble: 6, puertas: 6, enchape: 15, semanas: 2 },
  datos: [["{{cantidad:departamentos}}", "departamentos controlados"], ["≈ {{cantidad:actas}}", "actas de observaciones corregidas en {{cantidad:semanas|letras}} semanas de trabajo"]],
  portada: { dibujo: "celdas", n: "{{cantidad:departamentos}}", columnas: 8, rotulo: "{{cantidad:departamentos}} departamentos", alt: "Cuadrícula de {{cantidad:departamentos}} celdas, una por cada departamento controlado" },
  relacionados: ["monte-alegre", "tiendas-3a", "las-lagunas"],
  /* frases de este proyecto que se citan en Perfil */
  menciones: {
    edificio: "edificio multifamiliar {{titulo}}, {{cantidad:pisos}} pisos",
    alpes: "{{titulo}}: {{cantidad:departamentos}} departamentos controlados y unas {{cantidad:actas}} {{rotulo:1}}."
  },
  frases: { partidas: "mueblería de melamina, puertas y enchapes" },
  bloques: [
    { tipo: "departamentos", titulo: "Lo que se controló", n: "{{cantidad:departamentos}}", lectura: "Departamento {k} de {n}: {{cantidad:mueble}} ml de mueblería, {{cantidad:puertas}} puertas y {{cantidad:enchape}} m² de enchape.", nota: "Cada celda es un departamento. Recórrelas para ver lo controlado en cada uno.", totales: [["{{cantidad:departamentos*mueble}} ml", "de mueblería de melamina", "{{cantidad:mueble}} ml por departamento × {{cantidad:departamentos}}"], ["{{cantidad:departamentos*puertas}}", "puertas", "{{cantidad:puertas}} por departamento × {{cantidad:departamentos}}"], ["{{cantidad:departamentos*enchape}} m²", "de enchape en baños y cocinas", "{{cantidad:enchape}} m² por departamento × {{cantidad:departamentos}}"]], pie: "Los totales son el producto de las cantidades por departamento por los {{cantidad:departamentos}} departamentos." },
    { tipo: "alcance", titulo: "Alcance", items: ["{{frase:partidas|may}} de baños y cocinas en cada departamento.", "Observaciones registradas en acta y levantadas de forma continua.", "El cargo incluía además ventanas, pintura y luminarias, con supervisión diaria de acabados."], exigio: "Un control repetitivo y sostenido: las mismas tres líneas de control en {{cantidad:departamentos}} departamentos, con observaciones que se levantaban de forma continua." }
  ]
};
