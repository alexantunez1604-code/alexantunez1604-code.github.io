export default {
  slug: "la-huaraca",
  titulo: "La Huaraca",
  subtitulo: "Estructura metálica del patio-teatro",
  periodo: { inicio: "2023-02", fin: "2023-02", etiqueta: "Febrero de 2023" },
  lugar: "Lomas de Carabayllo, Lima Norte",
  disciplinas: ["Diseño", "BIM", "Obra"],
  tipologia: "Equipamiento",
  naturaleza: "Colaboración profesional",
  estado: "Ejecutada",
  recorrido: ["diseno", 2],
  resumen: "Cubrir todo el patio-teatro, como {{frase:etapa}}. Estructura nueva, anclada {{frase:anclaje}}.",
  participacion: { cargo: null, alcance: "Diseño, modelado, documentación, coordinación y supervisión de la ejecución." },
  creditos: [["Institución", { nombre: "Escuela de Teatro Puckllay", corto: "Puckllay" }], ["Equipo", "AOZ Arquitectos, coordinado con un equipo independiente privado"]],
  cantidades: { alto: 12, acero: 3, meses: 1.5 },
  datos: [["{{cantidad:alto}} m", "de alto"], ["{{cantidad:acero}} t", "de acero"], ["{{cantidad:meses}} meses", "del encargo al montaje"]],
  portada: { src: "puck-obra-1.webp", alt: "Estructura metálica pintada de rojo vista desde abajo, montada sobre el muro de ladrillo de la escuela.", encuadre: "50% 35%", pie: "Solo la estructura roja corresponde a este proyecto." },
  relacionados: ["pumarrinri-amazon-lodge", "gocta-andes-lodge", "alameda-central-uni"],
  /* imágenes que usa el Método (src/plantillas/metodo.mjs) y que pertenecen a este proyecto */
  activos: ["puck-boceto.webp", "puck-modelo.webp", "puck-lamina-a05.webp", "puck-det03.webp", "puck-det05.webp", "puck-obra-1.webp", "puck-obra-2.webp", "puck-obra-3.webp"],
  /* lo que esta ficha dice en más de un lugar, o que citan sus modelos y la portada: {{frase:clave}} */
  frases: {
    anclaje: "sobre las columnas y los muros existentes",
    etapa: "primera etapa para techarlo después"
  },
  bloques: [
    { tipo: "ficha", titulo: "El encargo", filas: [
      ["Encargo", "La escuela necesitaba una estructura que cubriera todo {{titulo}}, su patio-teatro: {{frase:etapa}} y ampliar la asistencia. Ya existían columnas y muros perimetrales de concreto y ladrillo, sobre los que se anclaron las nuevas estructuras metálicas."],
      ["Escuela", "Formación artística y humana de niñez y juventud en contextos comunitarios, en {{lugar}}"],
      ["Alcance", "Estructura metálica de {{cantidad:acero}} toneladas de acero, ejecutada en {{periodo|min}}. La cubierta es un proyecto aparte, a cargo de la administración de {{corto:Institución}}"],
      ["Plazo y recursos", "{{cantidad:meses|de:mes|may}} del encargo al montaje. Presupuesto limitado, con apoyo financiero del Ministerio de Cultura"],
      ["Equipo", "{{credito:Equipo}}"]
    ] },
    { tipo: "metodo" }
  ]
};
