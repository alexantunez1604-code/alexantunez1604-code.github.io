export default {
  slug: "tiendas-3a",
  titulo: "Tiendas 3A",
  subtitulo: "Tienda para {{credito:Cliente}}",
  periodo: { inicio: "2026-02", fin: "2026-03", etiqueta: "Febrero a marzo de 2026" },
  lugar: "La Victoria, Lima",
  disciplinas: ["Obra"],
  tipologia: "Comercial",
  naturaleza: "Experiencia de obra",
  estado: "Ejecutada",
  destacado: null,
  resumen: "Una tienda ejecutada en once días calendario, del levantamiento de medidas a la entrega final.",
  participacion: { cargo: "Coordinador adjunto del residente", alcance: "Veinte operarios a cargo, en seis partidas." },
  creditos: [["Empresa", "Proyectos DMD"], ["Cliente", "Grupo AJE"]],
  datos: [["11", "días calendario de ejecución, en horarios extendidos"], ["20", "operarios a cargo, en seis partidas"]],
  portada: { src: "ob-ti-7.webp", alt: "Fachada de la tienda terminada, con letrero y arco de globos en el ingreso." },
  relacionados: ["monte-alegre", "las-lagunas", "alpes-2"],
  /* frases de este proyecto que se citan en Perfil */
  menciones: {
    tiendas: "{{titulo}} ({{credito:Cliente}}, {{lugar:0}}): coordinador adjunto del residente, con {{dato:operarios}} operarios a cargo; tienda entregada en {{dato:días}} días calendario."
  },
  bloques: [
    { tipo: "dias", titulo: "Once días", dias: "{{dato:días|n}}", rotulo: "Seis partidas, 20 operarios a cargo", partidas: ["Drywall", "Sanitarias", "Eléctricas", "Albañilería", "Pintura", "Enchapes"], nota: "Arriba, los once días calendario hasta la entrega. Abajo, las partidas con operarios a cargo." },
    { tipo: "alcance", titulo: "Alcance", items: ["Coordinación de los 20 operarios de las seis partidas.", "Coordinación con la partida eléctrica.", "Del levantamiento de medidas a la entrega final."], exigio: "Ejecutar en once días calendario, en horarios extendidos, para entregar una tienda funcional y lista para la mudanza de sus productos." },
    { tipo: "galeria", titulo: "Registro en obra", nota: "Fotografías del registro de obra, publicadas con autorización.", fotos: [
      { src: "ob-ti-1.webp", rotulo: "Fachada", pie: "Trabajos en la fachada, con andamio.",
        titulo: "Fachada en obra", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Obreros trabajando en la fachada de la tienda, sobre un andamio." },
      { src: "ob-ti-2.webp", rotulo: "Interior", pie: "Interior de la tienda con el mobiliario en montaje.",
        titulo: "Interior en montaje", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Interior de la tienda con columnas pintadas, góndolas y refrigeradores en montaje." },
      { src: "ob-ti-3.webp", rotulo: "Mobiliario", pie: "Góndolas instaladas en la sala de ventas.",
        titulo: "Góndolas instaladas", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Pasillo de la sala de ventas con góndolas blancas ya instaladas y piso terminado." },
      { src: "ob-ti-4.webp", rotulo: "Mobiliario", pie: "Góndolas de la sala de ventas, vista hacia el ingreso.",
        titulo: "Góndolas, vista del pasillo", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Pasillo entre góndolas vacías, con el ingreso de la tienda al fondo." },
      { src: "ob-ti-5.webp", rotulo: "Entrega", pie: "Pasillo con la mercadería colocada.",
        titulo: "Pasillo con mercadería", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Pasillo de la tienda con la mercadería colocada y piso brillante." },
      { src: "ob-ti-6.webp", rotulo: "Entrega", pie: "Sala de ventas con la mercadería colocada.",
        titulo: "Sala de ventas", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Sala de ventas con productos exhibidos, refrigeradora y pantalla." },
      { src: "ob-ti-7.webp", rotulo: "Entrega", pie: "Fachada terminada, el día de la apertura.",
        titulo: "Fachada terminada", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Fachada de la tienda terminada, con letrero y arco de globos en el ingreso." },
      { src: "ob-ti-8.webp", rotulo: "Entrega", pie: "Fachada terminada, de noche.",
        titulo: "Fachada de noche", detalle: "{{titulo}}, {{lugar:0}}.",
        alt: "Fachada de la tienda de noche, con el letrero iluminado." }
    ] }
  ]
};
