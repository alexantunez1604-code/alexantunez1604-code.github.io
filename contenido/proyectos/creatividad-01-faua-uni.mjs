export default {
  slug: "creatividad-01-faua-uni",
  titulo: "Creatividad 01",
  subtitulo: "Cátedra en la {{credito:Institución}}",
  periodo: { inicio: 2023, fin: 2023, etiqueta: "Ciclos 2023-1 y 2023-2" },
  lugar: null,
  disciplinas: ["Docencia"],
  tipologia: "Formación",
  naturaleza: "Docencia",
  estado: null,
  destacado: null,
  resumen: "Asistencia principal de la cátedra de {{credito:Docente}}, en el primer ciclo de la carrera.",
  participacion: { cargo: "Asistente principal de cátedra", alcance: "Críticas, evaluaciones y acompañamiento de los alumnos." },
  creditos: [["Docente","Augusto Ortiz de Zevallos"],["Institución","FAUA-UNI"]],
  datos: [["53","alumnos en cada ciclo"],["2","cierres de ciclo: EXPO FAUA 2023-1 y 2023-2"]],
  portada: { dibujo: "celdas", n: "{{dato:alumnos|n}}", columnas: 10, rotulo: "53 alumnos por ciclo", alt: "53 celdas, una por cada alumno a cargo en cada ciclo" },
  relacionados: ["maestria-esan","revit-i-oasis-studio","alameda-central-uni"],
  /* lo que citan el inicio y Proyectos */
  menciones: { institucion: "{{credito:Institución}}" },
  bloques: [
    { tipo: "ficha", titulo: "La cátedra", filas: [
      ["Funciones", "Organicé las críticas y las evaluaciones, di crítica a los alumnos y los guié en sus primeros pasos en la arquitectura."],
      ["Resultado", "Pese a ser de primer ciclo, el curso obtuvo en la EXPO FAUA 2023-1 y 2023-2 la mejor experiencia y calificación en relación con su ciclo."],
      ["Lo que aprendí", "Aprendí a organizar las ideas de forma directa y a trabajar el discurso. El curso recorrió distintas formas de arte, del cine a la pintura."],
      ["Lo que dejó en mi práctica", "Aprecio el estudio de la arquitectura y su enseñanza sin sesgos. Conservo un criterio propio, sin dejar de influir en el de otros."]
    ] }
  ]
};
