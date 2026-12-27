export default {
  slug: "paisaje-costero-tuquillo",
  titulo: "Paisaje costero de {{lugar:0}}",
  subtitulo: "Investigación · disertación",
  periodo: null,
  lugar: "Tuquillo, Huarmey",
  disciplinas: ["Investigación", "Concursos"],
  tipologia: "Paisaje y urbanismo",
  naturaleza: "Investigación",
  estado: null,
  recorrido: ["concursos-investigacion", 3],
  resumen: "Variación de los indicadores visuales y su impacto en las preferencias del {{titulo|min}}, {{lugar:1}} ({{cantidad:desde}} a {{cantidad:hasta}}).",
  participacion: null,
  creditos: [["Presentada a", "Concurso de la FAUA-UNI para representar a la facultad en la Medalla del Presidente RIBA 2024, categoría Disertación"]],
  cantidades: { estudiantes: 100, residentes: 20, paginas: 42, desde: "2008", hasta: "2023" },
  datos: [["{{cantidad:estudiantes+residentes}}", "personas encuestadas: {{cantidad:estudiantes}} estudiantes y {{cantidad:residentes}} residentes"], ["{{cantidad:paginas}}", "páginas de informe"], ["{{cantidad:desde}} a {{cantidad:hasta}}", "periodo analizado"]],
  portada: { dibujo: "correlaciones", rotulo: "Correlación con la preferencia", alt: "Gráfico de barras con la correlación de {{cantidad:indicadores|letras}} indicadores visuales con la preferencia del paisaje" },
  relacionados: ["alameda-central-uni", "nuevo-pabellon-faua", "casa-violeta"],
  /* lo que citan el inicio y Proyectos */
  menciones: { tema: "{{titulo|min}}", cajon: "{{lugar}} · informe de {{cantidad:paginas}} páginas", hojas: "{{cantidad:paginas}}", paginas: "{{cantidad:paginas}} páginas" },
  bloques: [
    { tipo: "ficha", titulo: "El estudio", nota: "Es el mismo sitio de mi proyecto de titulación.", filas: [
      ["Pregunta", "La playa de {{lugar:0}} cambió mucho en los últimos años. ¿Cómo afectó esa alteración de los indicadores visuales a lo que prefieren ver los estudiantes (muestra estándar) y los residentes de {{lugar:1}}?"],
      ["Método", "Fotografías de la playa tomadas entre {{cantidad:desde}} y {{cantidad:hasta}}, medidas con software de análisis de imagen, y encuestas a {{cantidad:estudiantes}} estudiantes (muestra estándar) y {{cantidad:residentes}} residentes de {{lugar:1}}. Análisis con el coeficiente de correlación de Pearson."],
      ["Resultado", "Los residentes prefieren más su propio paisaje que la muestra estándar, pero ambos grupos bajaron su preferencia a lo largo de los años."],
      ["Conclusión", "La preferencia del paisaje de {{lugar:0}} disminuyó mucho entre {{cantidad:desde}} y {{cantidad:hasta}} en todas las zonas, por los cambios en los indicadores visuales evaluados."]
    ] },
    /* los ocho coeficientes están en contenido/sitio.mjs (PEARSON); de ellos salen indicadores, negativos y los porcentajes que se citan aquí */
    { tipo: "correlaciones", titulo: "Correlación con la preferencia del paisaje",
      nota: "Muestra estándar, coeficiente de Pearson (r). «Explica» es r al cuadrado: la parte de la variación de la preferencia que acompaña a cada factor. Toca o pasa el cursor por una fila.",
      guia: "Cada barra mide cuánto sube o baja la preferencia cuando cambia un indicador visual. A la izquierda, la preferencia baja; a la derecha, sube." },
    { tipo: "lectura", titulo: "Lectura de conjunto", texto: "Pesa más lo que se construye y se complica que lo natural: los {{cantidad:negativos|letras}} factores negativos explican entre {{cantidad:negativomin}} % y {{cantidad:negativomax}} % de la preferencia; el mejor factor positivo, {{cantidad:positivomax}} %. Coincide con la conclusión del informe: la preferencia por la playa bajó entre {{cantidad:desde}} y {{cantidad:hasta}} al alterarse sus indicadores visuales. Son correlaciones: muestran asociación, no prueban causa.",
      enlace: ["Pedir el informe completo", "/contacto/?tema=informe-de-investigacion"] }
  ]
};
