export default {
  slug: "creatividad-01-faua-uni",
  titulo: "Creatividad 01",
  subtitulo: "Cátedra en la {{credito:Institución}}",
  periodo: { inicio: 2023, fin: 2023, etiqueta: "Ciclos {{frase:ciclos}}" },
  lugar: null,
  disciplinas: ["Docencia"],
  tipologia: "Formación",
  naturaleza: "Docencia",
  estado: null,
  recorrido: ["docencia", 2],
  resumen: "Asistencia principal de la cátedra de {{credito:Docente}}, en el primer ciclo de la carrera.",
  participacion: { cargo: "Asistente principal de cátedra", alcance: "Críticas, evaluaciones y acompañamiento de los alumnos." },
  creditos: [["Docente","Augusto Ortiz de Zevallos"],["Institución","FAUA-UNI"]],
  cantidades: { alumnos: 53, cierres: 2 },
  datos: [["{{cantidad:alumnos}}","alumnos en cada ciclo"],["{{cantidad:cierres}}","cierres de ciclo: EXPO FAUA {{frase:ciclos}}"]],
  portada: { dibujo: "celdas", n: "{{cantidad:alumnos}}", columnas: 10, rotulo: "{{cantidad:alumnos}} alumnos por ciclo", alt: "{{cantidad:alumnos}} celdas, una por cada alumno a cargo en cada ciclo" },
  relacionados: ["maestria-esan","revit-i-oasis-studio","alameda-central-uni"],
  /* lo que citan el inicio y Proyectos */
  menciones: { institucion: "{{credito:Institución}}" },
  frases: { ciclos: "2023-1 y 2023-2" },
  bloques: [
    { tipo: "ficha", titulo: "La cátedra", filas: [
      ["Funciones", "Organicé las críticas y las evaluaciones, di crítica a los alumnos y los guié en sus primeros pasos en la arquitectura."],
      ["Resultado", "Pese a ser de primer ciclo, el curso obtuvo en la EXPO FAUA {{frase:ciclos}} la mejor experiencia y calificación en relación con su ciclo."],
      ["Lo que aprendí", "Aprendí a organizar las ideas de forma directa y a trabajar el discurso. El curso recorrió distintas formas de arte, del cine a la pintura."],
      ["Lo que dejó en mi práctica", "Aprecio el estudio de la arquitectura y su enseñanza sin sesgos. Conservo un criterio propio, sin dejar de influir en el de otros."]
    ] }
  ]
};
