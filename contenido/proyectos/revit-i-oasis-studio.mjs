export default {
  slug: "revit-i-oasis-studio",
  titulo: "Revit I",
  subtitulo: "Curso de {{credito:Institución}}",
  periodo: null,
  lugar: null,
  disciplinas: ["Docencia"],
  tipologia: "Formación",
  naturaleza: "Docencia",
  estado: null,
  recorrido: ["docencia", 1],
  resumen: "Curso {{titulo}}, de nivel básico a intermedio: aprender haciendo, sobre un proyecto real.",
  participacion: { cargo: "Docente principal", alcance: "Nivel básico a intermedio, virtual, sobre un solo proyecto: vivienda unifamiliar." },
  creditos: [["Institución","Oasis Studio"]],
  cantidades: { sesiones: 7, horas: 3, semanas: 4 },
  datos: [["{{cantidad:sesiones*horas}}","horas en {{cantidad:semanas}} semanas, {{cantidad:horas}} horas por sesión"],["{{cantidad:sesiones}}","sesiones"]],
  portada: { dibujo: "sesiones", n: "{{cantidad:sesiones}}", rotulo: "{{cantidad:sesiones}} sesiones de {{cantidad:horas}} horas", alt: "{{cantidad:sesiones|letras|may}} láminas, una por cada sesión del curso" },
  relacionados: ["creatividad-01-faua-uni","maestria-esan","plantilla-estructural-lod-300"],
  /* lo que citan el inicio y Proyectos */
  menciones: { institucion: "{{credito:Institución}}" },
  bloques: [
    { tipo: "figura", titulo: "Una sesión en pantalla", figura: "docencia", rotulo: "{{titulo}} · {{credito:Institución}} · {{cantidad:sesiones}} sesiones", cifra: "{{cantidad:sesiones*horas}} horas", leyenda: ["Diapositiva: sesión de {{cantidad:horas}} h", "Sesión en pantalla", "Un proyecto: vivienda"] },
    { tipo: "sesiones", cuenta: "{{cantidad:sesiones}}", titulo: "Sesión por sesión", nota: "{{cantidad:sesiones|letras|may}} sesiones de {{cantidad:horas|letras}} horas.", sesiones: [
      ['Estructura','Introducción a Revit y estructura del proyecto arquitectónico',['Configuración inicial del archivo, unidades, niveles y ejes.','Vistas básicas: plantas, cortes y 3D.','Navegación eficiente y primeros atajos.'],'Comprensión estructural del sistema, evitando el modelado prematuro: primero se entiende cómo piensa Revit.','El estudiante comprende la lógica base del programa y estructura correctamente un archivo arquitectónico desde cero.'],
      ['Muros','Muros y configuración espacial básica',['Muros perimetrales e interiores de la vivienda.','Alturas y restricciones de los muros.','Revisión del proyecto con cortes automáticos.'],'Aprendizaje espacial y no gráfico: entender el proyecto en sección y volumen, no solo en planta.','El estudiante modela la envolvente básica del proyecto y comprende cómo las decisiones en planta afectan el espacio tridimensional.'],
      ['Vanos y losas','Vanos y losas: construcción del espacio habitable',['Inserción y ajuste de puertas y ventanas.','Losas de entrepiso y de techo.','Revisión espacial del proyecto en 3D.'],'Aprendizaje contextualizado: cada herramienta responde a una necesidad arquitectónica real.','El estudiante configura espacios habitables coherentes y empieza a leer su proyecto como un conjunto funcional y espacial.'],
      ['Lectura espacial','Lectura espacial y coordinación del proyecto',['Importación de un plano DWG como referencia.','Correcciones a partir de cortes y vistas 3D.','Organización del navegador de proyecto.'],'Retroalimentación visual: usar el modelo para tomar decisiones arquitectónicas informadas.','El estudiante usa Revit como herramienta de control espacial y de coordinación básica del proyecto.'],
      ['Escaleras y cubiertas','Circulación vertical y cubiertas',['Escaleras con criterios arquitectónicos.','Ajuste de niveles y conexiones verticales.','Cubiertas simples y corrección de conflictos.'],'Resolución de problemas: se enfrentan de forma guiada las herramientas más complejas del software.','El estudiante resuelve la circulación vertical y completa la volumetría general del proyecto.'],
      ['Documentación','Documentación arquitectónica básica',['Acotado, textos y etiquetas.','Organización de vistas para presentación.','Hojas con planos arquitectónicos.'],'Práctica profesional: claridad, legibilidad y orden.','El estudiante produce un set básico de planos arquitectónicos correctamente organizados.'],
      ['Cierre','Integración final y cierre del proyecto',['Revisión integral del proyecto.','Ajustes finales del modelo y de los planos.','Presentación del proyecto completo.'],'Aprendizaje integrador: se consolida lo trabajado sesión a sesión en un solo resultado coherente.','El estudiante entrega un proyecto arquitectónico básico, técnicamente coherente y documentado en Revit.']
    ] }
  ]
};
