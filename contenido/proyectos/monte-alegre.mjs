export default {
  slug: "monte-alegre",
  titulo: "Monte Alegre",
  subtitulo: "Enchape de {{cantidad:banos}} baños",
  periodo: { inicio: "2026-04", fin: "2026-05", etiqueta: "Abril a mayo de 2026" },
  lugar: "Surco, Lima",
  disciplinas: ["Obra"],
  tipologia: "Vivienda",
  naturaleza: "Experiencia de obra",
  estado: null,
  destacado: null,
  resumen: "Coordinación y supervisión del {{subtitulo|min}}, con una tolerancia máxima de {{cantidad:tolerancia}} mm en las juntas.",
  participacion: { cargo: "Asistente de Gerencia y Coordinador de Obra", alcance: "Coordinación, supervisión y valorización semanal del enchape." },
  creditos: [["Empresa", "Proyectos DMD"]],
  cantidades: { enchape: 2981, banos: 23, ambientes: 46, departamentos: 9, niveles: 3, tolerancia: 1 },
  datos: [["{{cantidad:enchape}} m²", "de enchape controlados, con valorización semanal"], ["{{cantidad:banos}}", "baños enchapados, {{cantidad:ambientes}} ambientes"], ["{{cantidad:departamentos}}", "departamentos, en {{cantidad:niveles}} niveles"]],
  portada: { src: "ob-ma-1.webp", alt: "Muro revestido en patrón espiga, con el borde superior cortado en zigzag." },
  relacionados: ["alpes-2", "tiendas-3a", "las-lagunas"],
  /* frases de este proyecto que se citan en Perfil */
  menciones: {
    monte: "{{titulo}} ({{lugar:0}}): {{cantidad:banos}} baños y {{cantidad:ambientes}} ambientes enchapados en {{cantidad:departamentos}} departamentos, unos {{cantidad:enchape}} m² controlados con valorización semanal."
  },
  bloques: [
    { tipo: "cifras", titulo: "Lo controlado", cifras: [
      { clave: "ench", valor: "{{cantidad:enchape}} m²", n: "{{cantidad:enchape}}", lecturas: { uno: "{k} m² controlados. Cada celda es 1 m²." }, texto: "de enchape controlados, con valorización semanal", alt: "Cuadrícula de {{cantidad:enchape}} celdas, una por cada metro cuadrado de enchape controlado" }
    ] },
    { tipo: "figura", titulo: "Un milímetro", figura: "obra", lecturas: { galga: "Juntas, con galga de {{cantidad:tolerancia}} mm" }, rotulo: "Tolerancia máxima en juntas", cifra: "{{cantidad:tolerancia}} mm", leyenda: ["Enchape · {{cantidad:banos}} baños", "Nivel de burbuja", "Galga de {{cantidad:tolerancia}} mm"] },
    { tipo: "ficha", titulo: "Criterios", filas: [["Criterio de aprobación", "Variabilidad de verticalidad y de espesor de juntas"], ["Tolerancia de juntas", "{{cantidad:tolerancia}} mm máximo"]] },
    { tipo: "alcance", titulo: "Alcance", items: ["Coordinación y supervisión del {{subtitulo|min}} ({{cantidad:ambientes}} ambientes) en {{cantidad:departamentos}} departamentos y {{cantidad:niveles}} niveles.", "Control de {{cantidad:enchape}} m² con valorización semanal durante cerca de dos meses."], exigio: "Aprobar las partidas de {{cantidad:banos}} baños con criterios de verticalidad y de espesor de juntas, con una tolerancia máxima de {{cantidad:tolerancia}} mm en las juntas." },
    { tipo: "galeria", titulo: "Registro en obra", nota: "Fotografías del registro de obra, publicadas con autorización.", fotos: [
      { src: "ob-ma-5.webp", rotulo: "Juntas", pie: "Revestimiento con crucetas en la esquina: control del espesor de juntas.",
        titulo: "Crucetas en la esquina", detalle: "{{titulo}}, {{lugar:0}}. Control del espesor de juntas.",
        alt: "Esquina de un baño con revestimiento colocado con crucetas entre las piezas." },
      { src: "ob-ma-4.webp", rotulo: "Esquinas", pie: "Encuentro en esquina, con juntas alineadas en ambos planos.",
        titulo: "Encuentro en esquina", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Esquina interior de un baño donde las juntas de los dos muros se encuentran alineadas." },
      { src: "ob-ma-3.webp", rotulo: "Pisos", pie: "Piso de formato grande, con junta fina y continua.",
        titulo: "Piso de formato grande", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Piso de piezas de formato grande con una junta fina y continua." },
      { src: "ob-ma-1.webp", rotulo: "Patrones", pie: "Muro en espiga: arranque del patrón y corte en la parte alta.",
        titulo: "Muro en espiga, arranque", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Muro revestido en patrón espiga, con el borde superior cortado en zigzag." },
      { src: "ob-ma-2.webp", rotulo: "Patrones", pie: "Muro en espiga, con juntas continuas.",
        titulo: "Muro en espiga, detalle", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Detalle de piezas rectangulares colocadas en espiga, con juntas continuas." },
      { src: "ob-ma-6.webp", rotulo: "Pisos", pie: "Piso decorativo con su zócalo, junto al mueble de baño.",
        titulo: "Piso decorativo y zócalo", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Piso decorativo con zócalo del mismo diseño, junto a un mueble de baño." }
    ] }
  ]
};
