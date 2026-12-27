export default {
  slug: "maestria-esan",
  titulo: "Maestría en Gestión y Desarrollo Inmobiliario",
  subtitulo: "Cátedra en {{credito:Institución}}",
  periodo: { inicio: "2023-08", fin: "2023-12", etiqueta: "2023-2, de agosto a diciembre de 2023" },
  lugar: null,
  disciplinas: ["Docencia"],
  tipologia: "Formación",
  naturaleza: "Docencia",
  estado: null,
  recorrido: ["docencia", 3],
  resumen: "Asistencia principal de la cátedra de {{credito:Docente}} en la maestría.",
  participacion: { cargo: "Asistente principal de cátedra", alcance: "Organización de la clase, las presentaciones y las notas del docente." },
  creditos: [["Docente","Augusto Ortiz de Zevallos"],["Institución","ESAN"]],
  datos: [],
  portada: { dibujo: "meses", n: "{{meses}}", rotulo: "{{periodo:1|may}}", alt: "{{meses|letras|may}} franjas, una por cada mes de la cátedra" },
  relacionados: ["creatividad-01-faua-uni","revit-i-oasis-studio","edificio-bicameralidad"],
  /* lo que citan el inicio y Proyectos */
  menciones: { institucion: "{{credito:Institución}}" },
  bloques: [
    { tipo: "ficha", titulo: "La cátedra", filas: [
      ["Funciones", "Organicé la clase, las presentaciones y las notas del docente, y participé activamente en el desarrollo de las sesiones y en su lluvia de ideas."],
      ["Lo que aprendí", "Aprendí a revisar y validar ideas de rentabilidad inmobiliaria y a sacar adelante proyectos con propuestas rentables, partiendo del análisis de la realidad peruana."]
    ] }
  ]
};
