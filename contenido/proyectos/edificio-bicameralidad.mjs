export default {
  slug: "edificio-bicameralidad",
  titulo: "Edificio de la Bicameralidad",
  subtitulo: "Adicionales y coordinación de proyecto",
  periodo: { inicio: "2026-06", fin: "2026-08", etiqueta: "Junio a agosto de 2026" },
  lugar: "Jr. Abancay, Lima",
  disciplinas: ["Gestión y presupuestos", "Obra", "BIM"],
  tipologia: "Equipamiento",
  naturaleza: "Experiencia de obra",
  estado: null,
  destacado: 4,
  resumen: "Gestión y coordinación de proyecto: del hallazgo en campo al adicional sustentado ante el comitente.",
  participacion: { cargo: "Coordinador de proyecto", alcance: "Drywall, acabados e instalaciones sanitarias. Informes técnicos de adicionales, metrados y presupuestos." },
  creditos: [["Empresa", { nombre: "Fractal Construcciones Generales", corto: "Fractal" }], ["Comitente", "Unidad Ejecutora de la Bicameralidad (UEB)"]],
  cantidades: { informes: 12, exceso: 68.1, drenaje: 197 },
  datos: [["{{cantidad:informes}}", "informes técnicos de adicionales sustentados ante el comitente"], ["+{{cantidad:exceso}} %", "de metrado ejecutado sobre el contractual, validado con el as-built modelado en BIM"], ["{{cantidad:drenaje}}", "puntos de drenaje de equipos de aire acondicionado, verificados en campo contra el proyecto aprobado"]],
  portada: { src: "pr-fr-5.webp", alt: "Fachada de la edificación cubierta por andamios, con operarios trabajando en el friso superior y un paño de vidrio en el último nivel.", encuadre: "45% 40%" },
  relacionados: ["las-lagunas", "monte-alegre", "gocta-andes-lodge"],
  /* frases de este proyecto que se citan en Perfil */
  menciones: {
    edificio: "{{titulo}} ({{lugar:0}})",
    informes: "{{cantidad:informes}} informes técnicos de adicionales con evidencia fotográfica georreferenciada.",
    diferencia: "Diferencia de +{{cantidad:exceso}} % entre el metrado contractual y el modelado en BIM."
  },
  bloques: [
    { tipo: "cifras", titulo: "Lo sustentado", cifras: [
      { clave: "inf", valor: "{{cantidad:informes}}", n: "{{cantidad:informes}}", lecturas: { uno: "Informe {k} de {n}, con evidencia fotográfica georreferenciada." }, texto: "informes técnicos de adicionales sustentados ante el comitente", alt: "{{cantidad:informes|letras|may}} hojas apiladas, una por cada informe técnico" },
      { clave: "met", n: "{{cantidad:exceso}}", valor: "+{{cantidad:exceso}} %", lecturas: { rotulo1: "Metrado contractual", rotulo2: "Metrado ejecutado (as-built en BIM)", r1: "Metrado contractual: es la base, 100.", base: "Metrado ejecutado, validado con el as-built modelado en BIM: {{cantidad:100+exceso}} sobre esa base de 100.", diff: "Lo ejecutado superó al contrato en {{cantidad:exceso}} %. El as-built modelado sustentó la diferencia y se aprobaron los adicionales." }, texto: "de metrado ejecutado sobre el contractual, validado con el as-built modelado en BIM", alt: "Dos barras: el metrado contractual y el metrado ejecutado, validado con el as-built modelado en BIM, que es {{cantidad:exceso}} por ciento mayor" },
      { clave: "dre", valor: "{{cantidad:drenaje}}", n: "{{cantidad:drenaje}}", lecturas: { uno: "Punto {k} de {n}, contrastado con el proyecto aprobado." }, texto: "puntos de drenaje de equipos de aire acondicionado, verificados en campo contra el proyecto aprobado", alt: "Matriz de {{cantidad:drenaje}} puntos, uno por cada punto de drenaje verificado" }
    ] },
    { tipo: "figura", titulo: "Lo contratado y lo ejecutado", figura: "balanza", lecturas: { exceso: "{{cantidad:exceso}}" }, rotulo: "Ejecutado sobre el contractual", cifra: "+{{cantidad:exceso}} %", leyenda: ["Metrado contractual", "Metrado ejecutado"] },
    { tipo: "pasos", titulo: "El proceso, paso a paso", pasos: [
      ["Hallazgo en campo", "Se identifica en obra una partida, un metrado o una condición que difiere de lo contratado."],
      ["Evidencia fotográfica", "Se registra con fotografías georreferenciadas, para que cada hallazgo se pueda ubicar y comprobar."],
      ["Contraste con el proyecto", "Se compara lo encontrado con los planos aprobados y se clasifica y cuantifica cada diferencia."],
      ["Metrado en BIM", "Se modela y se mide la partida en el modelo, para dar respaldo a la cantidad."],
      ["APU y presupuesto", "Se costea con análisis de precios unitarios y se arma el presupuesto del adicional."],
      ["Informe técnico", "Se sustenta ante el comitente con un informe que reúne la evidencia, el metrado y el costo."]
    ] },
    { tipo: "ficha", titulo: "Coordinación sobre el modelo", filas: [
      ["Modelo central en la nube", "Modelado a LOD 350 para el modelo central en Autodesk Construction Cloud, como aporte al as-built."],
      ["Interferencias validadas en campo", "Interferencias eléctricas, sanitarias, de HVAC y de pintura, detectadas en el modelo y validadas en obra."]
    ] },
    { tipo: "galeria", titulo: "Registro en obra", nota: "Fotografías de obra del {{titulo}}.", fotos: [
      { src: "pr-fr-2.webp", rotulo: "En obra", pie: "Frente a los paños de vidrio de la fachada.",
        titulo: "En obra, frente a los paños de vidrio", detalle: "{{titulo}}, {{corto:Empresa}}.",
        alt: "Alexander Antúnez con casco y chaleco de {{corto:Empresa}} junto a los paños de vidrio de la fachada, con el Palacio Legislativo y una bandera del Perú al fondo.", encuadre: "60% 40%" },
      { src: "pr-fr-3.webp", rotulo: "Escalera", pie: "Caja de escalera con barandas de vidrio, en acabados.",
        titulo: "Caja de escalera con barandas de vidrio", detalle: "{{titulo}}, {{corto:Empresa}}.",
        alt: "Vista cenital de una caja de escalera de planta poligonal, con barandas de vidrio y piso gris; arriba a la izquierda, personal de obra con chalecos naranjas.", encuadre: "35% 50%" },
      { src: "pr-fr-4.webp", rotulo: "Escalera", pie: "Caja de escalera en ejecución, con andamios y cinta de seguridad.",
        titulo: "Caja de escalera en ejecución", detalle: "{{titulo}}, {{corto:Empresa}}.",
        alt: "Vista cenital de una caja de escalera en ejecución, con andamios, cinta amarilla de seguridad y dos operarios con casco azul trabajando en un descanso.", encuadre: "50% 30%" },
      { src: "pr-fr-5.webp", rotulo: "Fachada", pie: "Trabajos en la fachada desde andamio.",
        titulo: "Trabajos en fachada desde andamio", detalle: "{{titulo}}, {{corto:Empresa}}.",
        alt: "Fachada de la edificación cubierta por andamios, con operarios trabajando en el friso superior y un paño de vidrio en el último nivel.", encuadre: "45% 40%" }
    ] }
  ]
};
