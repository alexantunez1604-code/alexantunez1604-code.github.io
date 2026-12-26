/* Datos comunes del sitio. Los proyectos viven en contenido/proyectos/, uno por archivo. */
export const SITIO = {
  url: "https://alexantunez1604-code.github.io",
  nombre: "Alexander Antúnez",
  completo: "Alexander Abel Antúnez Meza",
  cargo: "Coordinador BIM y de obra",
  ciudad: "Lima, Perú",
  correo: "alexantunez1604@gmail.com",
  descripcion: "Coordinador BIM y de obra en Lima, bachiller en Arquitectura por la UNI. Archivo de proyectos: modelado en Revit, coordinación de obra, presupuestos, concursos, investigación y docencia, con datos y pruebas."
};

export const NAV = [["Proyectos", "/proyectos/"], ["Archivo", "/archivo/"], ["Perfil", "/perfil/"], ["Contacto", "/contacto/"]];

/* Vocabulario controlado: un proyecto no puede usar una etiqueta que no esté aquí */
export const DISCIPLINAS = ["Arquitectura", "Diseño", "BIM", "Obra", "Gestión y presupuestos", "Concursos", "Investigación", "Docencia"];
export const TIPOLOGIAS = ["Vivienda", "Hotelería", "Equipamiento", "Comercial", "Paisaje y urbanismo", "Formación"];
export const NATURALEZAS = ["Proyecto propio", "Colaboración profesional", "Experiencia de obra", "Propuesta presentada a concurso", "Investigación", "Modelo de muestra", "Docencia"];

/* Frases largas que varias fichas repiten a propósito. Cualquier otra coincidencia entre un proyecto oculto y lo publicado se rechaza. */
export const TEXTOS_COMPARTIDOS = ["Fotografías del registro de obra, publicadas con autorización."];

/* Experiencias de páginas generales que dependen de un proyecto. Si ese proyecto deja de estar publicado, la compilación
   se detiene: hay que decidir qué ocupa su lugar antes de publicar. */
export const DEPENDENCIAS = [
  ["la-huaraca", "el Método del inicio"], ["pumarrinri-amazon-lodge", "el modelo 3D de la portada"],
  ["alameda-central-uni", "el texto y la figura de Concursos"], ["nuevo-pabellon-faua", "el texto y la figura de Concursos"], ["paisaje-costero-tuquillo", "el texto y la figura de Concursos"],
  ["revit-i-oasis-studio", "el texto de Docencia"], ["creatividad-01-faua-uni", "el texto de Docencia"], ["maestria-esan", "el texto de Docencia"]
];

/* Menciones a un proyecto dentro de textos comunes: «[[slug|texto]]» solo se escribe si ese proyecto está publicado, y
   { antes, lista } arma una enumeración con lo que quede. Un texto común que nombre un proyecto sin marcarlo detiene la compilación. */

/* Enlaces de la versión anterior, de una sola página. Si un destino no está publicado, llevan al archivo */
export const ANCLAS = {
  bim: "/bim/", biblioteca: "/bim/", visor: "/bim/#visor", modalidades: "/bim/#modalidades", "coord-bim": "/bim/#coord-bim",
  obra: "/archivo/?disciplina=obra", presupuestos: "/proyectos/edificio-bicameralidad/", diseno: "/perfil/#criterio",
  concursos: "/archivo/?disciplina=concursos", docencia: "/archivo/?disciplina=docencia",
  ventanas: "/proyectos/", presentacion: "/#metodo", quien: "/perfil/"
};

export const FRENTES = [
  { titulo: "Modelado y coordinación BIM", disciplina: "BIM", lead: "He armado y coordinado modelos desde cero, y me he integrado a modelos ya en marcha.",
    datos: [["Demuestra", "Rigor de modelado y coordinación entre especialidades"], ["Entrega", "Modelos 3D, metrados y expedientes coordinados"], ["Herramientas", "Revit · IFC · Autodesk Construction Cloud"]] },
  { titulo: "Supervisión y coordinación de obra", disciplina: "Obra", lead: "He llevado obras con calidad: acabados, avance, contratistas y detalles resueltos en campo.",
    datos: [["Demuestra", "Obra llevada con calidad: acabados, avance y contratistas"], ["Frentes", "Calidad de acabados · coordinación de partidas · control de avance"], ["Evidencia", "Datos de control y fotografías de obra"]] },
  { titulo: "Presupuestos y adicionales", disciplina: "Gestión y presupuestos", lead: "Gestión y coordinación de proyecto: del hallazgo en campo al adicional sustentado.",
    datos: [["Demuestra", "Sustento de costos, metrados y adicionales"], ["Frentes", "Drywall · acabados · instalaciones sanitarias"], ["Entrega", "Informes técnicos de adicionales, metrados, presupuestos"]] },
  { titulo: "Concursos e investigación", disciplina: "Concursos", lead: "Dos propuestas presentadas a concurso para el campus de la UNI y una investigación sobre el paisaje costero de Tuquillo.",
    datos: [["Demuestra", "Rigor y método, con mirada propia"], ["Formato", "Láminas de concursos · Informe de 42 páginas"]] },
  { titulo: "Docencia", disciplina: "Docencia", lead: "Cátedra universitaria y curso de Revit: lo que enseñé y lo que aprendí enseñando.",
    datos: [["Demuestra", "Capacidad de transmitir lo que hago"], ["Rol", "Docente principal · asistente principal de cátedra"], ["Instituciones", "Oasis Studio · FAUA-UNI · ESAN"]] }
];

export const PRESENTACION = {
  titulo: "Primero que funcione.",
  parrafos: ["Soy bachiller en Arquitectura por la UNI, en proceso de titulación, y he coordinado proyectos BIM y obras en Lima. Empecé en estudios de arquitectura, modelando y desarrollando planimetría; después pasé a la supervisión de calidad y a la coordinación de obra. Por eso leo un proyecto desde los dos lados: cómo se dibuja y cómo se construye.",
    "Pienso con la mano antes que con la computadora: dibujo, corrijo y recién entonces paso a Revit."],
  epigrafe: ["La gracia, más bella aún que la belleza.", "Jean de La Fontaine", "Adonis"]
};

/* Biblioteca BIM: cómo se trabaja y qué se coordinó */
export const MODALIDADES = [
  ["Desde cero","Armé modelos con el detalle que necesita quien construye",["Modelado en Revit de proyectos y de lo construido","Levantamiento 3D de edificaciones existentes","Metrados que salen del propio modelo"]],
  ["Integrándome a un modelo en marcha","Coordiné con los especialistas sobre lo que ya existía",["Detección de incompatibilidades entre especialidades","Propuesta de soluciones constructivas con los especialistas","Formación de practicantes y reducción de retrabajos"]]
];
/* tema, descripción y proyecto donde ocurrió: la fila solo aparece si el proyecto está publicado */
export const COORDINACION = [
  ["Modelo central en la nube","Modelado a LOD 350 para el modelo central en Autodesk Construction Cloud, como aporte al as-built.","edificio-bicameralidad"],
  ["Interferencias validadas en campo","Interferencias eléctricas, sanitarias, de HVAC y de pintura, detectadas en el modelo y validadas en obra.","edificio-bicameralidad"],
  ["As-built de cuatro viviendas","Modelado en Revit de arquitectura, estructuras, sanitarias y eléctricas de las cuatro viviendas de BERMEZ.","las-lagunas"]
];

export const SERVICIOS = {
  lead: "Un servicio de profesional a profesional, o a estudiante: crítica de proyecto, apoyo en tus modelos y consultas a medida sobre tu proyecto.",
  items: [["Crítica de proyecto", "Reviso tu propuesta y te devuelvo observaciones claras sobre partido, proporción, recorrido y resolución."], ["Apoyo en tus modelos", "Te ayudo a ordenar, corregir o avanzar tu modelo en Revit, SketchUp o AutoCAD."], ["Consultas a medida", "Si lo que necesitas no está en la lista, cuéntamelo y acordamos el alcance."], ["Demuestra", "Criterio de proyecto y capacidad de apoyar a otros"], ["Para quién", "Profesionales y estudiantes de arquitectura"], ["Herramientas", "Revit · AutoCAD · SketchUp"]]
};

export const PRINCIPIOS = [
  ["Rigor", "Las decisiones se toman con datos: lo ejecutado se contrasta con el proyecto aprobado y cada diferencia se clasifica y se cuantifica."],
  ["Trazabilidad", "Cada adicional y cada observación se sustentan con evidencia fotográfica georreferenciada y verificación cruzada contra los planos aprobados."],
  ["Control", "Metrados, avance y valorización llevados con hojas de control propias y seguimiento semanal, para que el cliente sepa en todo momento dónde está su obra."]
];

/* polo izquierdo, polo derecho, posición del punto de 0 a 100 */
export const EJES = [["Sobrio", "Expresivo", 100], ["Preciso", "Intuitivo", 9], ["Técnico", "Poético", 51], ["Silencioso", "Manifiesto", 92], ["Luminoso", "Sombrío", 79], ["Orden", "Gesto", 78], ["Futuro", "Tierra", 13], ["Colectivo", "De autor", 87]];

export const CUADERNO = [
  { src: "sk-persp.webp", titulo: "Perspectiva a línea", rotulo: "Perspectiva a línea", pie: "Volumen largo y bajo, con vegetación", detalle: "Boceto a línea en perspectiva: un volumen largo y bajo, con vegetación al fondo.", alt: "Boceto a línea en perspectiva de un volumen largo y bajo con vegetación." },
  { src: "sk-elev.webp", titulo: "Elevación estructural", rotulo: "Elevación estructural", pie: "Arcos y cubierta continua, con escala gráfica", detalle: "Marcador sobre papel, con escala gráfica: una estructura de arcos que sostiene una cubierta continua.", alt: "Elevación a marcador de una estructura de arcos que sostiene una cubierta continua, con escala gráfica." },
  { src: "sk-plan.webp", titulo: "Planta de zonificación", rotulo: "Planta de zonificación", pie: "Usos, humedal y áreas verdes en una planta", detalle: "Centro de alto rendimiento, patio de comidas, humedal artificial y áreas verdes, dibujados en una sola planta.", alt: "Planta a marcador con zonificación: centro de alto rendimiento, patio de comidas, humedal artificial y áreas verdes." }
];

export const FORMACION = [
  ["Formación", [["Bachiller en Arquitectura", "Universidad Nacional de Ingeniería, 2019 a 2024. Grado otorgado en agosto de 2024."], ["Titulación en proceso", "Proyecto arquitectónico sensible al paisaje, Tuquillo, Huarmey."], ["Idiomas", "Español nativo. Inglés intermedio."]]],
  ["Certificaciones", [["Residencia y Supervisión de Obras (QA/QC)", "IED Stratton, Colegio de Ingenieros del Perú. 150 horas."], ["Especialista Coordinador BIM", "Autodesk ATC, Revit 2026. 120 horas."], ["Proyectos BIM, nivel coordinador", "Autodesk ATC, Revit 2026."], ["Coordinación, análisis y simulación BIM", "Autodesk ATC, Navisworks Manage 2026."], ["Entorno Común de Datos (ECD)", "Autodesk ATC, BIM 360 Cloud."], ["Herramientas avanzadas de modelamiento", "Autodesk ATC, Revit 2026."]]],
  ["Herramientas", [["Revit", "Avanzado"], ["AutoCAD", "Avanzado"], ["SketchUp", "Avanzado"], ["Navisworks Manage y D5 Render", ""], ["Photoshop, Microsoft Office y Google Drive", "Avanzado"], ["Metodologías", "BIM, Lean Construction y Last Planner."]]]
];

/* n: empleador, r: cargo, sub: periodo y lugar, pts: lo hecho */
export const TRAYECTORIA = [
 {n:'AOZ Arquitectos',r:'Asistente de proyectos',sub:'2019 a 2023, Lima',pts:['Modelado 3D, planimetría y expedientes arquitectónicos.','Presentaciones y documentación técnica.','Proyectos: FIL Lima 2019, Plaza Túpac Amaru (Cusco), Escuela de Teatro Puckllay, Las Gaviotas de Chorrillos.','Apoyo académico en cátedra universitaria (UNI y ESAN).']},
 {n:'SRT E.I.R.L.',r:'Asistente de proyectos',sub:'2022 a 2023, Lima',pts:['Modelado 3D y planimetría técnica.','Renderizado de fachadas y ambientes interiores.',{antes:'Proyectos: ',lista:['Alpes 1','[[alpes-2|Alpes 2]]','Gumont','[[mastil-2|Mástil 2]]']}]},
 {n:'BRAVEN E.I.R.L.',r:'Supervisor de calidad de acabados (QA/QC)',sub:'2023 a 2024[[alpes-2|, edificio multifamiliar Alpes 2, 11 pisos]]',pts:['Supervisión diaria de acabados arquitectónicos.','Control de puertas, ventanas, enchapes, pintura, luminarias y mueblería fija.','Registro y seguimiento de observaciones, con cuadrillas, contratistas y proveedores.','[[alpes-2|Alpes 2: 24 departamentos controlados y unas 25 actas de observaciones corregidas en dos semanas de trabajo.]]']},
 {n:'BERMEZ',r:'Coordinador de obra',sub:'2024 a 2025[[las-lagunas|, Las Lagunas, La Molina]]',pts:['[[las-lagunas|Coordinación en obra de 4 viviendas de dos pisos y azotea, cada una con piscina.]]','Coordinación de excavaciones, concreto, albañilería, tarrajeo, piscinas e instalaciones sanitarias y eléctricas.','[[las-lagunas|Seguimiento de partidas en campo, con metrados para valorizaciones y control de avance.]]','Coordinación con contratistas para evitar incompatibilidades constructivas.','[[las-lagunas|Modelado as-built en Revit de las cuatro viviendas: arquitectura, estructuras, sanitarias y eléctricas.]]']},
 {n:'Bienestudio Arquitectura',r:'Coordinador de proyectos y expedientes, freelance',sub:'2025 a enero de 2026, Lima',pts:['Coordinación integral de expedientes arquitectónicos orientados a construcción.','Levantamiento de incompatibilidades con especialistas y propuesta de soluciones constructivas.',{antes:'Proyectos: ',lista:['[[gocta-andes-lodge|Gocta Andes Lodge]]','[[pumarrinri-amazon-lodge|Pumarrinri Amazon Lodge]]','[[hotel-tucan-suites|Hotel Tucán Suites]]']},'Formación de practicantes y reducción de retrabajos.']},
 {n:'Proyectos DMD',r:'Coordinador de obra',sub:'febrero a mayo de 2026, Lima',pts:['[[tiendas-3a|Tiendas 3A (Grupo AJE, La Victoria): coordinador adjunto del residente, con 20 operarios a cargo; tienda entregada en 11 días calendario.]]','[[monte-alegre|Monte Alegre (Surco): 23 baños y 46 ambientes enchapados en 9 departamentos, unos 2,981 m² controlados con valorización semanal.]]']},
 {n:'Fractal Construcciones Generales',r:'Coordinador de proyecto',sub:'junio a agosto de 2026[[edificio-bicameralidad|, Edificio de la Bicameralidad (Jr. Abancay)]]',pts:['Operación integral de drywall, acabados e instalaciones sanitarias en obra pública institucional.','[[edificio-bicameralidad|12 informes técnicos de adicionales con evidencia fotográfica georreferenciada.]]','[[edificio-bicameralidad|Diferencia de +68.1 % entre el metrado contractual y el modelado en BIM.]]']},
 {n:'SolBIM',r:'Servicios BIM, negocio propio',sub:'en proceso, recibiendo proyectos',pts:['Servicios de modelado y coordinación BIM, y contenido de Revit.']},
 {n:'Universidad Nacional de Ingeniería',r:'Bachiller en Arquitectura',sub:'2019 a 2024, grado otorgado en agosto de 2024',pts:['Bachiller en Arquitectura por la UNI.','Titulación en proceso: proyecto arquitectónico sensible al paisaje en Tuquillo, Huarmey.']}
];

/* factor, r, lectura, r numérico, parte que explica, interpretación */
export const CORRELACIONES = [
      ['Complejidad','−0.677','negativa fuerte',-0.677,'46 %','Cuantos más elementos distintos hay en la imagen, menos se prefiere. Es el factor que más pesa: explica cerca de la mitad de la variación de la preferencia.'],
      ['Área edificada','−0.673','negativa fuerte',-0.673,'45 %','Cuanto más área construida se ve, menos se prefiere el paisaje. Junto con la complejidad, es uno de los dos factores dominantes.'],
      ['Intervención humana','−0.624','negativa fuerte',-0.624,'39 %','Movimiento de tierras, cercos, sombrillas y estacionamientos, sin contar edificios, también restan preferencia.'],
      ['Imaginabilidad','−0.544','negativa fuerte',-0.544,'30 %','Las vistas que más se recuerdan son las más intervenidas, y son las menos preferidas: lo memorable no es lo preferido. El informe la señala como la medición menos estandarizada del estudio.'],
      ['Terreno natural','+0.31','positiva débil',0.31,'10 %','Es el atributo positivo más asociado a la preferencia, pero explica solo una décima parte. Asociación débil: por sí sola no permite concluir un efecto.'],
      ['Cuerpo de agua','+0.276','positiva débil',0.276,'8 %','Más agua visible, algo más de preferencia. Explica menos del 10 %: asociación débil, no concluyente.'],
      ['Terreno abierto','+0.249','positiva débil',0.249,'6 %','Asociación débil. Importa sobre todo por su relación inversa con el área construida: cuando una sube, la otra baja.'],
      ['Vegetación','+0.054','sin relación',0.054,'0.3 %','Sin relación. En esta playa la vegetación son sobre todo algas en zonas rocosas y ocupa muy poco de la imagen, así que este indicador no mide bien su efecto.']
    ];
