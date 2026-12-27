# Plan maestro · Archivo tectónico

Documento de trabajo del rediseño. Rama: `rediseno/archivo-tectonico`. La versión publicada (`main`, commit `35300b9`) no se toca hasta que Alexander lo autorice.

## 1. Diagnóstico del repositorio

**Lo que hay.** Una sola página: `index.html` (823 líneas, 99 KB) con seis ventanas ocultas, `src/main.js` (557 líneas) que arma la mitad del contenido desde arreglos internos, y cinco hojas de estilo que se corrigen entre sí (`style`, `v10`, `v12`, `v20`, `v30`; 119 selectores repetidos). Vite 8 compila y GitHub Actions publica `dist` en GitHub Pages en cada envío a `main`.

**Lo que se conserva por su calidad.**

| Pieza | Archivos | Motivo |
|---|---|---|
| Visor BIM | `bim.js`, `bimviewer.js`, `bimreg.js` (generado) | 10 modelos con modos, selección, sistemas, niveles, materiales, fases, despiece, ficha, metrados, calidad y cortes |
| Portada 3D | `hero3d.js`, `pumarrinri-modulo.glb` | Dibuja solo cuando hace falta y tiene respaldo de imagen |
| Método La Huaraca | `portada.js` (`initEtapas`) | Cinco hojas que se apilan sobre una mesa de dibujo |
| Seis figuras isométricas | `src/anatomy/` | Objetos técnicos propios, cargados bajo demanda |
| Cifras dibujadas | `main.js` | 12 informes, +68.1 %, 197 puntos, 2,981 m², 24 departamentos |

**Fallos comprobados.**

| Hallazgo | Comprobación |
|---|---|
| H01, H08 | Los proyectos no existen como entidad: están repartidos en pestañas dentro de pestañas, sin URL propia |
| H02 | Dos barras a la vez al abrir una ventana, más un tercer menú en la portada |
| H04 | Reproducido: en un navegador sin WebGL, `createBimViewer` falla y el visor queda en un panel vacío con «No se pudo cargar el visor 3D»; la ficha no llega a llenarse. Con WebGL el mismo modelo abre bien. La causa es que ficha y visor se inicializan juntos |
| H06 | `main.js` escribe 0 en cada cifra y la cuenta hasta su valor, cada vez que entra en pantalla |
| H09 | El bloque queda fijado durante 5 × 750 px de desplazamiento; además Lenis intercepta la rueda en todo el sitio |

**Inventario.** `node tools/inventario.mjs base 35300b9` lee la versión publicada desde git y guarda en `docs/auditoria/inventario-base.json` 968 elementos de contenido con identificador, tipo y contexto: textos por sección, textos alternativos, pies de ampliación y los datos que `main.js` y `bimreg.js` arman al ejecutarse (trayectoria, ocho ejes con su valor, seis pasos, ocho correlaciones con coeficiente y lectura, siete sesiones, diez modelos con crédito y cifras). También clasifica los 145 activos de `public/`: originales, 72 variantes con su original, miniaturas, diez `.bim`, el `.glb` de portada e iconos, cada uno con su proyecto y su uso.

- `node tools/inventario.mjs comparar dist` busca cada elemento en el sitio compilado y termina con error si falta alguno. Las ausencias aceptadas se escriben con su motivo en `docs/auditoria/excepciones.json`.
- `docs/auditoria/hechos.json` guarda cada fila de datos entera (rótulo, valor y unidad juntos) y su respaldo en la referencia; `comparar` exige que siga igual. Si un dato cambia a propósito, `node tools/inventario.mjs hechos dist` lo actualiza y el cambio queda a la vista en git.
- `node tools/inventario.mjs prueba dist` altera el sitio de veintinueve maneras (quita sesiones, coeficientes, créditos y pies, e intercambia rutas y textos alternativos entre fotografías) y comprueba que todas se detectan.
- `node tools/sitio/prueba.mjs` compila con proyectos ocultos y comprueba que no quedan archivos, enlaces ni textos propios, ni en las páginas ni en el JavaScript, y que una dependencia obligatoria detiene la compilación.
- Cada elemento se busca en la página que le corresponde; un modelo, en su tarjeta de la biblioteca y en la ficha de su proyecto. Lo que solo queda en el JavaScript cuenta como ausente, salvo los textos que un gráfico escribe al consultarlo.

**Mediciones de referencia** (`base-mediciones.json`, compilación exacta de `35300b9`, Chrome sin ventana, servidor local con gzip, siete segundos por página).

| | LCP | CLS | Bloqueo | Descarga | Alto de página |
|---|---|---|---|---|---|
| Escritorio 1440 × 900 | 996 ms | 0.002 | 649 ms | 1,013 KB | 10,968 px |
| Celular 390 × 844, procesador 4 veces más lento | 1,904 ms | 0 | 1,902 ms | 1,039 KB | 10,509 px |

Son mediciones de laboratorio en un solo equipo: sirven para comparar antes y después, no como dato de campo.

## 2. Arquitectura de información

El proyecto es la entidad central. Las disciplinas pasan a ser filtros.

| Ruta | Contenido |
|---|---|
| `/` | Portada, proyectos seleccionados, Método, acceso al archivo, perfil breve, contacto |
| `/proyectos/` | Galería visual |
| `/proyectos/<slug>/` | Ficha, una por proyecto |
| `/archivo/` | Todo lo público: búsqueda, filtros combinables, orden, galería o índice |
| `/bim/` | Biblioteca de modelos y visor; `/bim/?modelo=<slug>` abre uno |
| `/perfil/` | Biografía, criterio y cuaderno, trayectoria, formación, servicios |
| `/contacto/` | Correo directo y cajetín |
| `/404.html` | Página de error con salida al archivo |

**Registros (20).** El origen, el destino, la clasificación, los créditos y la evidencia de cada uno están en [MAPA_CONTENIDO.md](MAPA_CONTENIDO.md), junto con los contenidos transversales.

**Narrativa.** Del dibujo a la obra. Orden propuesto por Codex en la auditoría 2/7 y aprobado por el dueño (`docs/auditoria/narrativa-codex.json`).

| Página | Qué responde | Cómo |
|---|---|---|
| Inicio | Quién es y por qué mirar su trabajo | Cuatro trabajos distintos, La Huaraca, archivo, perfil con paisaje y contacto |
| Proyectos | Qué trabajos muestran la experiencia que se busca | Doce casos en cinco grupos, según lo que demuestran |
| Archivo | Dónde está un trabajo concreto | Los 20 registros con filtros; la biblioteca BIM, desde el encabezado |
| Biblioteca BIM | Qué contienen los modelos y qué hizo | Tipos de modelo, visor, catálogo por proyecto, modalidades y coordinación |
| Perfil | Qué criterio y experiencia lo respaldan | Principios con su prueba, criterio y dibujos; después trayectoria, docencia, formación y asistencia |
| Ficha | Encargo, participación, proceso y evidencia | Encargo o alcance primero; al final, el caso siguiente de su recorrido o el resultado siguiente de la consulta |

**Navegación.** Una sola cabecera, igual en todas las páginas: marca, Proyectos, Archivo, Perfil, Contacto. En celular, un botón Menú.

**Enlaces antiguos.**

| Ancla | Destino | Nota |
|---|---|---|
| `#inicio`, `#metodo`, `#contacto`, `#paisaje` | misma ancla en el inicio | siguen existiendo |
| `#presentacion` | `/#metodo` | hoy es el arranque de esa sección |
| `#bim`, `#biblioteca` | `/bim/` | |
| `#visor` | `/bim/#visor` | |
| `#modalidades`, `#coord-bim` | `/bim/#modalidades`, `/bim/#coord-bim` | las dos subsecciones pasan completas |
| `#obra`, `#docencia` | `/archivo/?disciplina=obra`, `…=docencia` | |
| `#concursos` | `/archivo/?disciplina=concursos` | la investigación de Tuquillo lleva las dos disciplinas, así que aparece aquí |
| `#presupuestos` | `/proyectos/edificio-bicameralidad/` | |
| `#diseno` | `/perfil/#criterio` | |
| `#quien` | `/perfil/` | |
| `#ventanas` | `/proyectos/` | |

Se resuelven en el inicio, al cargar y en cada cambio de fragmento, con `location.replace`: la entrada antigua no queda en el historial y volver atrás no entra en bucle.

## 3. Estrategia técnica

- **Se mantienen** Vite 8, three.js, GitHub Pages y el flujo de publicación.
- **Una sola fuente.** Cada registro es un archivo en `contenido/proyectos/`. Un complemento de Vite (`tools/sitio/`) valida los campos y genera como HTML estático la portada, la galería, el archivo, las fichas, los metadatos sociales y el `sitemap.xml`. Agregar un proyecto es agregar un archivo. Un campo desconocido, un recurso inexistente o un dato obligatorio ausente detienen la compilación.
- **HTML completo sin JavaScript.** Todo el contenido llega escrito; los scripts solo añaden interacción.
- **Carga por página.** El visor, la portada 3D y las figuras se piden cuando hacen falta.
- **Lenis se retira** porque intercepta la rueda. El Método pasa a posición `sticky` nativa con un tramo más corto.
- **GSAP, componente por componente.** Fijación y barrido del Método: `sticky` y un cálculo por cuadro con la misma función `render(s)`; se conserva GSAP si las cinco hojas no quedan iguales. Conteo de cifras: se elimina, el valor final se ve siempre. Dibujos de las cifras (hojas, barras, puntos, celdas): transiciones CSS y un bucle propio para el lienzo. Entrada de portada, revelados, barras de trayectoria y panorama: CSS o nada. Si algún componente pierde calidad, GSAP vuelve solo en la página que lo usa.
- **Datos editoriales y datos medidos.** Título, resumen, créditos, participación, disciplinas y relaciones se escriben en `contenido/proyectos/`. Elementos, tipos, niveles y peso los calcula `tools/bim/registry.py` desde cada `.bim` y los deja en `src/bimreg.js`. Nombres, fechas, lugares y créditos no se escriben ahí: se citan (`{{titulo}}`, `{{lugar:0}}`, `{{credito:Para}}`, `{{cantidad:viviendas}}`…; lista completa en `citar()`, `tools/sitio/datos.mjs`) y salen del proyecto dueño del modelo, que es uno solo. Las fichas usan las mismas citas en sus propios textos. En la etapa 2 ese guion deja de escribir en `index.html`: las tarjetas de modelos las arma solo la plantilla del sitio.
- **Estilos** en módulos por componente con un solo juego de variables, sin capas de corrección.

## 4. Riesgos

| Riesgo | Medida |
|---|---|
| Perder contenido al repartirlo | Comparación automática contra el inventario base |
| Atribuir autoría ajena | `naturaleza` obligatoria en todo registro; créditos obligatorios en las colaboraciones; los modelos de terceros dicen quién proyectó |
| Datos sin confirmar | El campo queda en `null` y la ficha no lo muestra: ni se rellena ni se deduce |
| Decisiones del propietario | El grado es «bachiller en Arquitectura»; ningún cargo laboral en presente; concursos solo como «propuesta presentada a concurso», sin año, rol ni resultado. SolBIM no es un cargo: es un negocio propio, y su texto lo fijó el propietario |
| Publicar material reservado | `publicacion: "borrador"` o `"privado"` sale del conjunto antes de generar páginas, índices, búsqueda, relacionados y `sitemap.xml`. Si otra página copia un texto o un dato con descripción de ese proyecto, la compilación se detiene. No cubre paráfrasis ni cantidades sueltas («1 mm», «320 m²»), que por sí solas no identifican una obra |
| Romper el Método | Captura de las cinco etapas antes y después |
| Rutas en GitHub Pages | Carpetas con `index.html`; recarga directa probada en servidor estático |
| Proyectos sin fotografía (Alpes 2, docencia) | Portada dibujada con sus propios datos, nunca una imagen genérica |

## 5. Etapas y criterios de aceptación

1. **Diagnóstico y arquitectura.** Este documento, el mapa de contenido, el inventario comprobable y los fallos reproducidos.
2. **Navegación, fichas y archivo.** AC01, AC02, AC03 y AC04: rutas, enlaces antiguos, filtros y contenido completo.
3. **Sistema visual.** Variables, retícula de 12 columnas, jerarquía y reducción de rótulos. AC08.
4. **Portada, fichas y biblioteca BIM.** AC06 y AC07.
5. **La Huaraca.** AC05 y los siete criterios propios de la animación.
6. **Celular, accesibilidad y rendimiento.** AC09 y AC10: 360 a 1920 px, teclado, movimiento reducido, mediciones contra la referencia.
7. **Auditoría integral.** Meta: 9.5 general y ningún criterio por debajo de 9, otorgados por Codex.

**Comprobación mínima en cada etapa, desde la 2.** El Método recorre sus cinco hojas, marca los pares DET03 y DET05, acepta la selección directa y suelta la página al salir. El visor abre un modelo con WebGL y conserva ficha, imagen y crédito sin WebGL. El inventario no tiene ausencias sin justificar.

**AC11, progresivo y obligatorio al cierre.** En cada etapa: compilación sin avisos, rutas y recursos sin errores 404, créditos presentes. En la etapa 7 se repite completo: compilación limpia desde el repositorio, todas las rutas, recarga directa, recursos, créditos, publicación y la guía para agregar un proyecto.
