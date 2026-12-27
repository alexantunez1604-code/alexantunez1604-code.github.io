# Mapa de contenido

Cada registro vive en `contenido/proyectos/<identificador>.mjs` y se publica en `/proyectos/<identificador>/`. El origen es la sección de la versión publicada (`35300b9`). Un guion corto indica un dato no confirmado, que la ficha omite.

| Identificador | Origen | Disciplinas | Naturaleza | Fecha | Créditos | Evidencia | Relacionados |
|---|---|---|---|---|---|---|---|
| `edificio-bicameralidad` | #presupuestos y #coord-bim | Gestión y presupuestos, Obra, BIM | Experiencia de obra | Junio a agosto de 2026 | Empresa: Fractal Construcciones Generales; Comitente: Unidad Ejecutora de la Bicameralidad (UEB) | 4 imágenes; 12, +68.1 %, 197; figura balanza | las-lagunas, monte-alegre, gocta-andes-lodge |
| `monte-alegre` | #obra | Obra | Experiencia de obra | Abril a mayo de 2026 | Empresa: Proyectos DMD | 6 imágenes; 2,981 m²; figura obra | alpes-2, tiendas-3a, las-lagunas |
| `tiendas-3a` | #obra | Obra | Experiencia de obra | Febrero a marzo de 2026 | Empresa: Proyectos DMD; Cliente: Grupo AJE | 8 imágenes | monte-alegre, las-lagunas, alpes-2 |
| `gocta-andes-lodge` | #bim | BIM | Colaboración profesional | 2025 | Proyecto: Bienestudio Arquitectura; Modelado y coordinación BIM: Alexander Antúnez | m-gocta-1b.bim, m-gocta-1a.bim; figura bim | pumarrinri-amazon-lodge, plantilla-estructural-lod-300, hotel-tucan-suites |
| `hotel-tucan-suites` | #bim | BIM | Colaboración profesional | 2025 | Proyecto: Bienestudio Arquitectura; Modelado y coordinación BIM: Alexander Antúnez | m-hotel-tucan.bim | gocta-andes-lodge, pumarrinri-amazon-lodge, mastil-2 |
| `pumarrinri-amazon-lodge` | #bim | BIM | Colaboración profesional | 2025 | Proyecto: Bienestudio Arquitectura; Modelado y coordinación BIM: Alexander Antúnez | m-pumarrinri-mod3a.bim, m-pumarrinri-banos.bim | gocta-andes-lodge, la-huaraca, hotel-tucan-suites |
| `las-lagunas` | #obra y #coord-bim | Obra, BIM | Experiencia de obra | 2024 a 2025 | Empresa: BERMEZ | 9 imágenes | monte-alegre, tiendas-3a, casa-nilo |
| `casa-h` | #bim | Arquitectura, BIM | Proyecto propio | 2024 | Proyecto y modelo: Alexander Antúnez | m-casa-h.bim | casa-violeta, casa-nilo, mastil-2 |
| `mastil-2` | #bim | Arquitectura, BIM | Proyecto propio | 2024 | Proyecto y modelo: Alexander Antúnez; Para: BERMEZ y SRT, en asociación | m-mastil-2.bim | casa-h, casa-nilo, las-lagunas |
| `alpes-2` | #obra | Obra | Experiencia de obra | 2023 a 2024 | Empresa: BRAVEN E.I.R.L. | 24 celdas | monte-alegre, tiendas-3a, las-lagunas |
| `creatividad-01-faua-uni` | #docencia | Docencia | Docencia | Ciclos 2023-1 y 2023-2 | Docente: Augusto Ortiz de Zevallos; Institución: FAUA-UNI | funciones y aprendizaje | maestria-esan, revit-i-oasis-studio, alameda-central-uni |
| `la-huaraca` | #metodo | Diseño, BIM, Obra | Colaboración profesional | Febrero de 2023 | Institución: Escuela de Teatro Puckllay; Equipo: AOZ Arquitectos, coordinado con un equipo independiente privado | 8 imágenes en 5 hojas | pumarrinri-amazon-lodge, gocta-andes-lodge, alameda-central-uni |
| `maestria-esan` | #docencia | Docencia | Docencia | 2023-2, de agosto a diciembre de 2023 | Docente: Augusto Ortiz de Zevallos; Institución: ESAN | funciones y aprendizaje | creatividad-01-faua-uni, revit-i-oasis-studio, edificio-bicameralidad |
| `casa-nilo` | #bim | Arquitectura, BIM | Proyecto propio | 2022 | Proyecto y modelo: Alexander Antúnez; Para: BERMEZ | m-casa-nilo.bim | casa-violeta, casa-h, las-lagunas |
| `casa-violeta` | #bim | Arquitectura, BIM | Proyecto propio | 2022 | Proyecto y modelo: Alexander Antúnez | m-casa-violeta.bim | casa-nilo, casa-h, mastil-2 |
| `alameda-central-uni` | #concursos | Concursos, Arquitectura | Propuesta presentada a concurso | - | - | 4 imágenes | nuevo-pabellon-faua, paisaje-costero-tuquillo, la-huaraca |
| `nuevo-pabellon-faua` | #concursos | Concursos, Arquitectura | Propuesta presentada a concurso | - | - | 3 imágenes | alameda-central-uni, paisaje-costero-tuquillo, casa-violeta |
| `paisaje-costero-tuquillo` | #concursos | Investigación, Concursos | Investigación | - | Presentada a: Concurso de la FAUA-UNI para representar a la facultad en la Medalla del Presidente RIBA 2024, categoría Disertación | 8 correlaciones | alameda-central-uni, nuevo-pabellon-faua, casa-violeta |
| `plantilla-estructural-lod-300` | #bim | BIM | Modelo de muestra | - | Desarrollo: Alexander Antúnez; Para: JJCC Ingenieros | m-plantilla-jjcc.bim | gocta-andes-lodge, casa-h, edificio-bicameralidad |
| `revit-i-oasis-studio` | #docencia | Docencia | Docencia | - | Institución: Oasis Studio | figura docencia; 7 sesiones | creatividad-01-faua-uni, maestria-esan, plantilla-estructural-lod-300 |

## Contenido transversal

| Contenido | Origen | Destino | Fuente |
|---|---|---|---|
| Maqueta 3D de portada, con despiece en cuatro niveles | `#inicio` | `/` | `src/hero3d.js` |
| Un proyecto, cinco etapas | `#metodo` | `/#metodo` y ficha de La Huaraca | `src/plantillas/metodo.mjs` |
| Biblioteca, visor, modalidades de trabajo y coordinación sobre el modelo | `#bim` | `/bim/` | `src/bimreg.js`, `contenido/sitio.mjs` |
| Seis figuras isométricas | tarjetas de ventanas | BIM, obra, balanza y docencia en sus fichas; planero en `/proyectos/#concursos-investigacion`, con un enlace por cajón; tablero en `/perfil/#criterio` | `src/anatomy/` |
| Criterio en ocho ejes, cuaderno (tres dibujos) y servicios de diseño | `#diseno` | `/perfil/` | `contenido/sitio.mjs` |
| Presentación, principios, trayectoria (9), formación, certificaciones y herramientas | `#quien` | `/perfil/` | `contenido/sitio.mjs` |
| Panorama «Primero el lugar.» | `#paisaje` | `/#paisaje` | plantilla de inicio |
| Cajetín de encargo | `#contacto` | `/contacto/`; el inicio conserva `#contacto` con acceso directo | plantilla de contacto |

## Qué se escribe y qué se calcula

- **Se escribe** en cada registro: título, resumen, participación, créditos, disciplinas, fechas confirmadas, imágenes y relaciones.
- **Se calcula** con `tools/bim/registry.py` desde cada `.bim`: elementos, tipos, niveles, peso y versión de origen. Queda en `src/bimreg.js`, que no se edita a mano.
- **Se genera** al compilar: páginas, tarjetas, conteos de filtros, metadatos y `sitemap.xml`.

## Estado de la migración

Migrado y comprobado: los 968 elementos y los 145 activos de la referencia. El destino de cada uno está en `docs/auditoria/trazabilidad.md`; las ausencias aceptadas y su motivo, en `docs/auditoria/excepciones.json`. El estudio de Tuquillo está en su registro (bloques `ficha`, `correlaciones` y `lectura`); la presentación de Perfil, las modalidades y la coordinación BIM, en `contenido/sitio.mjs`.
