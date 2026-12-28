# Registro de auditorías

Auditor externo: Codex (ChatGPT), invocado con `codex exec` en modo de solo lectura sobre una copia del commit indicado. Las notas y los veredictos son los que devolvió; Claude Code no se califica. «Atendida» significa corregida y pendiente de verificación; «resuelta», verificada por Codex en una revisión posterior.

| Etapa | Iteración | Commit | Veredicto | Etapa | Matriz ponderada |
|---|---|---|---|---|---|
| 1 | 1 | `9ba9ac0` | Rechazada | 6.8 | 6.83 (califica la versión publicada de referencia) |
| 1 | 2 | `badbd3b` | Rechazada | 8.1 | 6.90 (califica la versión publicada de referencia) |
| 1 | 3 | `85a160b` | Rechazada | 8.6 | 6.90 (califica la versión publicada de referencia) |
| 1 | 4 | `7c23777` | Rechazada | 8.8 | 6.91 (califica la versión publicada de referencia) |
| 1 | 5 | `9731230` | Rechazada | 8.9 | 6.91 (califica la versión publicada de referencia) |
| 1 | 6 | `d9399d5` | Rechazada | 9.0 | 6.94 (califica la versión publicada de referencia) |
| 1 | 7 | `6ab8cc5` | Rechazada | 9.2 | 6.94 (califica la versión publicada de referencia) |
| 1 | 8 | `7a75c1a` | Rechazada | 9.3 | 6.96 (califica la versión publicada de referencia) |
| 1 | 9 | `8c939b4` | Rechazada | 9.4 | 7.00 (califica la versión publicada de referencia) |
| 1 | 10 | `c0ce540` | **Aprobada** | 9.6 | 7.00 (califica la versión publicada de referencia) |
| 2 | 1 | `a43919f` | Rechazada | 8.6 | 8.56 (primera nota del rediseño) |
| 2 | 2 | `cdf8ea3` | Rechazada | 9.0 | 8.83 |
| 2 | 3 | `6d0852c` | Rechazada | 9.2 | 8.94 |
| 2 | 4 | `4ce6285` | Rechazada | 9.3 | 9.02 |
| 2 | 5 | `89ebfdb` | Rechazada | 9.3 | 9.10 |
| 2 | 6 | `077ad91` | Rechazada | 8.9 | 8.92 |

## Etapa 1 · Iteración 1

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-01 | alta | El inventario no incluía los datos que arma `main.js` ni comparaba versiones | Atendida: `base`, `comparar` y `prueba` en `tools/inventario.mjs` |
| E1-02 | alta | Faltaban activos (59 de 145), créditos de modelos y pies de ampliación | Atendida: 145 activos clasificados, 10 modelos con crédito y cifras, 82 pies |
| E1-03 | media | Los 20 registros no tenían mapa de migración ni reparto con `registry.py` | Atendida: `docs/MAPA_CONTENIDO.md` y sección 3 del plan |
| E1-04 | media | Anclas antiguas incompletas | Atendida: tabla completa en la sección 2 |
| E1-05 | alta | Sin evidencia de las cinco hojas ni del visor funcionando | Atendida: capturas y `base-mediciones.json` |
| E1-06 | media | GSAP, AC11 y mediciones de referencia sin definir | Atendida: secciones 1, 3 y 5 |
| E1-07 | media | Decisiones del propietario y borradores fuera del contrato | Atendida: sección 4 y validador `tools/sitio/datos.mjs` |
| E1-08 | baja | Navegación móvil recortada, cartel rojo y tarjetas cargadas | Prevista para las etapas 2, 3 y 6 |
| E1-09 | baja | Panel vacío sin WebGL y cifras que parten de cero | Prevista para las etapas 4 y 5 |

## Etapa 1 · Iteración 2

Codex dio por resueltas E1-04, E1-05 y E1-06. Las demás siguieron abiertas:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-01 | alta | El comparador buscaba en una bolsa global: un crédito repetido podía perderse en un modelo, y un dato que solo quedara en el JavaScript pasaba. Faltaban textos que escriben los gráficos | Atendida: cada elemento se busca en su página de destino (los modelos, en su tarjeta y en su ficha), el JavaScript no cuenta como publicado, se añadieron 54 textos de interacción y la prueba tiene siete controles negativos, todos detectados |
| E1-02 | media | 82 pies de ampliación mal contados; se perdía la asociación entre foto y descripción | Atendida: 45 ampliaciones leídas de `data-lb`, con ruta, título, descripción y proyecto |
| E1-03 | media | Tuquillo y Perfil figuraban como migrados sin estarlo | Atendida: estudio, lectura, presentación, modalidades y coordinación viven en `contenido/`; `docs/auditoria/trazabilidad.md` da el destino de los 944 elementos |
| E1-07 | media | Los modelos de proyectos no publicados seguían en el catálogo | Atendida: el catálogo sale de los proyectos publicados; páginas, modelos, imágenes exclusivas y registro quedan fuera de la salida. `node tools/sitio/prueba.mjs` lo comprueba con un privado y un borrador |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 3

Codex dio por resueltas E1-02, E1-03 y E1-07. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-01 | alta | El comparador aceptaba perder el crédito de Gocta 1B dentro de la ficha que comparte con el 1A, y «Proyectos DMD» en una sola de las dos obras. Algunos datos quedaban atribuidos a otra obra | Atendida: cada dato conserva el proyecto del panel del que se extrajo; los modelos se buscan dentro de su bloque, en la biblioteca y en la ficha; los relacionados no prueban contenido propio. Tres controles negativos nuevos |
| E1-10 | media | La ruta, el título y la descripción de una ampliación se comprobaban por separado: intercambiar dos fotografías pasaba | Atendida: ruta, título y descripción se comprueban juntos en el mismo elemento; lo mismo con la ruta y el texto alternativo. Tres controles negativos nuevos |
| E1-11 | alta | El filtro de publicación no cubría referencias transversales: el Método, la portada, los enlaces de coordinación y las anclas antiguas | Atendida: los proyectos declaran `activos` y `modelo3d`; coordinación y anclas se resuelven contra lo publicado; `DEPENDENCIAS` detiene la compilación si falta La Huaraca o Pumarrinri. La prueba corre cuatro simulaciones y revisa que ningún enlace o archivo quede roto |
| E1-12 | baja | El conteo de archivos reservados repetía rutas y el plan citaba tres controles | Atendida: lista sin repeticiones y solo con archivos existentes (15 en el caso de Gocta y Casa Nilo); plan actualizado |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 4

Codex dio por resueltas E1-10, E1-11 y E1-12. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-01 | media | Los textos de las dos propuestas de concurso compartían contexto, y un cargo repetido en dos empleadores se daba por bueno con una sola aparición | Atendida: cada propuesta conserva su proyecto y cada dato laboral se busca dentro de la experiencia de su empleador. Cuatro controles nuevos |
| E1-13 | alta | Al ocultar un proyecto, la trayectoria conservaba su nombre, cantidades y detalles | Atendida: las menciones se marcan `[[slug\|texto]]` y solo se escriben si el proyecto está publicado. Una comprobación automática detiene la compilación si un texto común contiene el título, una cifra o una frase de un proyecto sin marcarla. El mismo riesgo existía en el JavaScript: las lecturas de los gráficos pasaron al archivo de su proyecto y las figuras que ninguna página usa no se compilan. La prueba busca esos textos en toda la salida |
| E1-14 | media | Una miniatura podía abrir la fotografía de otra sin que se detectara | Atendida: la imagen que abre la ampliación forma parte de la asociación comprobada. Un control nuevo |
| E1-15 | baja | El mapa decía que la trazabilidad incluía los activos | Atendida: `trazabilidad.md` tiene la tabla de los 145 activos con su proyecto y las páginas que los usan |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

Los datos laborales que no pertenecen a un solo proyecto (empleador, cargo, periodo y tareas generales) se conservan en Perfil aunque se oculte un proyecto.

## Etapa 1 · Iteración 5

Codex dio por resueltas E1-01, E1-13 y E1-14. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-16 | media | Dentro de una misma ficha se podía perder un total, cambiar un 12 por un 11 o intercambiar valores entre filas sin que se detectara | Atendida: `docs/auditoria/hechos.json` guarda 357 filas completas (rótulo, valor, unidad, lectura y total del gráfico) con su respaldo en la versión de referencia, y `comparar` las exige enteras. Las cuatro alteraciones de Codex y una más son controles negativos |
| E1-17 | media | La guardia de menciones no revisaba proyectos que ya eran privados | Atendida: también se comprueba cada privado y borrador contra los datos comunes finales y las fichas publicadas. Tres pruebas con una mención literal: publicado, privado y borrador |
| E1-15 | baja | Trece activos decían «todas las páginas» sin serlo | Atendida: se enumeran las rutas; el total solo se usa cuando coincide |
| E1-18 | baja | Al ocultar proyectos aparecían «undefined registros», un enlace a una disciplina sin filtro y «Cinco modelos» con tres | Atendida: frentes y grupos vacíos se omiten y las cantidades se cuentan. La prueba lo comprueba en todas las simulaciones |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 6

Codex dio por resueltas E1-15, E1-16 y E1-18. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-17 | media | La guardia no revisaba `SITIO` ni un texto propio copiado en la ficha de otro proyecto | Atendida: `SITIO` entra en la revisión; las coincidencias ya no se descuentan solas, sino con la lista explícita `TEXTOS_COMPARTIDOS` (una frase); y una última barrera revisa las páginas generadas, incluidas las plantillas y los metadatos. Diez pruebas negativas |
| E1-19 | media | En la galería se podían intercambiar fechas entre dos proyectos | Atendida: cada fila guarda a quién pertenece (proyecto de la tarjeta o sección de la ficha) y las tarjetas se comparan enteras |
| E1-20 | baja | El respaldo aceptaba coincidencias parciales («2026» en «Revit 2026») | Atendida: coincidencia de texto completo, con rótulo; categoría «parcial» para lo demás; los once días son una secuencia |
| E1-21 | baja | No se comprobaba el signo de las correlaciones ni el tipo de dibujo | Atendida: forman parte de la fila, con dos controles negativos |
| E1-22 | baja | Encabezado de coordinación sin contenido al ocultar sus proyectos | Atendida: la sección se omite y su ancla lleva a la biblioteca |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 7

Codex dio por resueltas E1-19, E1-20, E1-21 y E1-22. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-17 | media | La guardia no reconocía textos propios con espacio inseparable, en mayúsculas o breves («351 uniones») | Atendida de raíz: las frases de un proyecto que cita Perfil viven en su propia ficha (`menciones`) y `contenido/sitio.mjs` solo las referencia con `[[slug:clave]]`. La guardia compara sin tildes, mayúsculas, espacios especiales ni puntuación, y protege menciones, rótulos de figuras, pares de cifra y texto, y todo texto con cifras. Quince pruebas negativas más, con los ejemplos de Codex |
| E1-23 | baja | Las 60 tarjetas relacionadas quedaban fuera de los hechos | Atendida: son filas propias («en relacionados»), sin contar como prueba del contenido de la ficha. Un control negativo |
| E1-24 | baja | Se comprobaba que los archivos existieran, no que fueran los mismos | Atendida: el inventario guarda la huella de git de los 145 archivos y `comparar` la exige. 144 idénticos; `img/hero-3d.webp` se regeneró a propósito y consta en `excepciones.json`. Un control negativo |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 8

Codex dio por resueltas E1-23 y E1-24. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-17 | media | La guardia no reconocía totales, barras ni títulos breves de fotografías («144 puertas», «Casa 1: 320 m²», «Piscina de la casa 1») | Atendida: además de los campos, se dibuja la ficha oculta y se protege todo dato con cifras que muestra. Un barrido copia cada dato de cada ficha a otra página: 112 casos, todos rechazados |
| E1-25 | media | Ocultar solo Bicameralidad detenía la compilación por un encabezado compartido (fallo introducido en la iteración 8) | Atendida: el encabezado está en `TEXTOS_COMPARTIDOS`. La prueba oculta por separado los doce proyectos que pueden ocultarse, en privado y en borrador |
| E1-26 | media | Una errata en el nombre del proyecto de una cita borraba la frase en silencio | Atendida: `revisarCitas` comprueba citas, filas de coordinación, dependencias y anclas contra el catálogo completo. Cuatro pruebas |
| E1-27 | baja | El cajetín del Método figuraba como «en relacionados» | Atendida: tiene su propio dueño; quedan exactamente 60 tarjetas relacionadas |
| E1-28 | baja | La excepción de `hero-3d.webp` valía para cualquier contenido | Atendida: guarda la huella aprobada. Un control negativo |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

## Etapa 1 · Iteración 9

Codex dio por resueltas E1-25, E1-26, E1-27 y E1-28. Quedó abierta una observación:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-17 | media | La guardia aceptaba las lecturas que los gráficos escriben al recorrerlos («Departamento 1 de 24…») | Atendida: se protege lo que rodea al número señalado, con el total ya puesto, así que vale para cualquier número. Además se protege cada frase de un párrafo por separado, los créditos (el comitente de Bicameralidad no lo estaba) y el crédito de los modelos. El barrido copia ahora 372 datos, frases y lecturas; todos se rechazan |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Corresponden a las etapas 2 a 6 |

La primera ejecución de la iteración 10 (`74d62e0`) se cortó por el límite de uso de la cuenta de Codex y no dio veredicto ni nota. Su registro parcial señalaba que el cliente de Tiendas 3A («Grupo AJE») no estaba protegido; se corrigió antes de repetirla, con cuatro pruebas por estado editorial.

## Etapa 1 · Iteración 10 · Aprobada

Codex dio por resuelta E1-17 y aprobó la etapa. Dejó tres observaciones bajas, que no la bloquean:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-29 | baja | El barrido no copia cantidades aisladas («1 mm», «144 ml», «320 m²»), y el informe lo presentaba como exhaustivo | Atendida en la documentación, pendiente de que Codex la verifique: el alcance figura en `tools/sitio/prueba.mjs` y en la sección 4 del plan |
| E1-08 y E1-09 | baja | Navegación, cartel y visor sin WebGL | Pendientes: corresponden a las etapas 2 a 6 |

## Etapa 2 · Iteración 1

Codex dio por resueltas E1-09, E1-18, E1-22 y E1-29, y la parte de E1-08 propia de esta etapa. Validó que la biblioteca BIM se abra desde Archivo, las fichas y el pie, y que las fechas sin confirmar se omitan.

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-01 | alta | Faltaba filtrar por año, y la búsqueda no incluía el periodo | Atendida: filtro «Año» por inclusión en el intervalo, en la dirección, el historial, el contador, la limpieza y el menú de celular |
| E2-02 | media | El índice omitía tipología y estado, y en celular también la naturaleza | Atendida: columnas propias con encabezado; en celular, una línea compacta sin valores vacíos |
| E2-03 | media | El orden por fecha desempataba por título | Atendida: las fechas admiten mes confirmado y se ordena por final e inicio; «Más antiguo» es el inverso exacto |
| E2-04 | media | La imagen al pasar el cursor tapaba filas | Atendida: desde 1280 px tiene una columna reservada; por debajo, las imágenes quedan en Galería |
| E2-05 | media | Un proyecto sin los campos opcionales rompía la compilación | Atendida: los campos ausentes equivalen a vacío antes de validar y dibujar |
| E2-06 | media | El Método y la portada repetían a mano datos de las fichas | Atendida: título, lugar, cifras, encargo, rol, ficha, estado, fecha, pie y créditos salen del registro |
| E2-07 | media | Perfil no enlazaba a Docencia | Atendida: bloque generado desde los registros publicados |
| E2-08 | baja | La documentación no distinguía galería, destacados e inicio | Atendida: plantilla y README; pruebas de un alta ordinaria y dos destacadas |
| E2-09 a E2-14 | baja | Participación en el encabezado, Método en celular, ampliación con teclado, miniaturas BIM, imagen social, copia y rendimiento | Corresponden a las etapas 3 a 6. El ancho de 1366 px ya se agregó a las pruebas |

## Etapa 2 · Iteración 2

Codex dio por resueltas E2-01, E2-02, E2-03, E2-04, E2-05, E2-07 y E2-08. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-06 | media | El crédito «Equipo» de La Huaraca estaba escrito dos veces | Atendida: la fila cita el crédito (`{ credito: "Equipo" }`). La prueba exige el nuevo y la ausencia del anterior |
| E2-15 | media | Volver de una ficha al archivo perdía los filtros | Atendida: el enlace de regreso conserva la consulta; seis pruebas de recorrido |
| E2-16 | media | El crédito de los modelos BIM se escribía en `registry.py` y no seguía al del proyecto | Atendida: crédito y nombre del conjunto salen del proyecto. `src/bimreg.js` se regeneró con su guion |
| E2-17 | baja | Tras una búsqueda vacía quedaban dos filas señaladas | Atendida, con prueba |
| E2-09 a E2-14 | baja | Ver iteración 1 | Corresponden a las etapas 3 a 6 |

## Etapa 2 · Iteración 3

Codex dio por resueltas E2-06, E2-15 y E2-17. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-16 | media | Las descripciones de los modelos repetían nombres, años y autorías escritos a mano | Atendida de raíz: fichas y modelos citan esos datos (`{{titulo}}`, `{{periodo}}`, `{{credito:Para}}`). La prueba cambia título, créditos y año de los 20 proyectos, uno por uno, y exige que no quede ningún valor anterior |
| E2-18 | baja | Dos proyectos podían reclamar el mismo modelo | Atendida: la compilación se detiene y nombra a ambos |
| E2-19 | baja | Al recuperar el ancho podía quedar la imagen de un registro oculto | Atendida, con prueba |
| E2-09 a E2-14 | baja | Ver iteraciones 1 y 2 | Corresponden a las etapas 3 a 6 |

## Etapa 2 · Iteración 4

Codex dio por resueltas E2-18 y E2-19. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-16 | media | Mástil 2 repetía «BERMEZ y SRT» en su subtítulo, sin la precisión del crédito | Atendida: el crédito separa el nombre de su precisión (`["Para", "BERMEZ y SRT", "en asociación"]`) y el subtítulo cita el nombre |
| E2-20 | media | Lugares, fechas y empresas repetidos en portada, fichas y coordinación BIM | Atendida con un barrido: se cambia un campo a la vez en los 20 proyectos (116 cambios) y se busca el valor anterior, entero y por partes, en todas las zonas donde aparece el proyecto. Las seis coincidencias que describen otro hecho están listadas en la prueba |
| E2-21 | baja | El registro BIM conservaba etiquetas con años | Atendida: no tenían uso y se retiraron; el registro se regeneró |
| E2-09 a E2-14 | baja | Ver iteraciones 1 a 3 | Corresponden a las etapas 3 a 6 |

## Etapa 2 · Iteración 5

Codex dio por resueltas E2-16 y E2-21. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-20 | media | «Fractal» en cuatro ampliaciones; nombres, lugar y páginas de los cajones de Concursos escritos en el guion | Atendida: el crédito guarda su nombre corto; cajones, sesiones, tolerancia y porcentaje llegan a las figuras desde la ficha |
| E2-22 | media | Cifras breves, multiplicaciones, totales y alternativos repetidos | Atendida: cada cifra vive una vez en «cantidades»; totales y productos se calculan, también en letras; lo enumerado debe coincidir con lo declarado |
| E2-23 | baja | Una parte inexistente devolvía la última | Atendida: detiene la compilación y nombra proyecto y cita |
| E2-24 | baja | La balanza y las barras tenían 68.1 fijo; la lectura del fiel pisaba la cifra | Atendida antes de su etapa: geometría y proporciones salen de la ficha y la cifra principal permanece |
| E2-09 a E2-14 | baja | Ver iteraciones 1 a 3 | Corresponden a las etapas 3 a 6 |

## Etapa 2 · Iteración 6

La nota bajó de 9.3 a 8.9: Codex amplió sus simulaciones. Dio por resueltas E2-20, E2-23 y E2-24. Quedaron abiertas o aparecieron:

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E2-22 | media | «Un milímetro», «Un mes y medio», extremos y número de las casas, «dos semanas» | Atendida: listas con suma, mínimo, máximo y cuenta; medidas en letras calculadas; correlaciones derivadas del coeficiente |
| E2-25 | media | Coordinación de Bicameralidad, lote de Casa Violeta y habitaciones del Módulo 3A escritos en dos archivos | Atendida: campo «frases» y menciones; una prueba rechaza cinco palabras seguidas repetidas entre una ficha y los datos comunes, el registro BIM o las plantillas |
| E2-26 | media | El planero contaba todas las propuestas y mostraba dos fijas | Atendida: los cajones se eligen de la colección y dicen de cuántas son; Proyectos cuenta todas |
| E2-27 | baja | Matriz de puntos con diez filas fijas | Atendida antes de su etapa |
| E2-28 | baja | «Contractual = ejecutado» podía leerse como resultado | Atendida: «Base contractual, antes del adicional» |
| E2-09 a E2-14 | baja | Ver iteraciones 1 a 3 | Corresponden a las etapas 3 a 6 |

## Paquete A · etapas 3 y 4 (sin auditar)
La auditoría 2/7 (`416ea94`) no llegó a hacerse el 26 de diciembre de 2026: Codex alcanzó su límite de uso. La etapa 2 sigue **sin aprobar**. Con autorización del dueño, el trabajo visual avanzó mientras tanto; al renovarse el uso se repite primero la auditoría 2/7 y se vuelve a avanzar solo con aprobación.

El dueño aprobó la muestra (portada, ficha de Gocta y panel del Archivo, `a6a951e`) y pidió llevarla al resto. Cambios, pendientes de verificación externa:
- Tres ejes (columnas 1, 5 y 9), un solo espacio entre secciones y cifras alineadas en todas las páginas.
- E2-09: autoría, cargo o participación y fecha en el encabezado de las 20 fichas.
- E2-12: miniaturas BIM claras, en color al señalarlas o abrirlas; una por fila en celular.
- E2-13: imagen para compartir y texto alternativo propios de cada proyecto (`tools/og.mjs`).
- La matriz de 197 puntos tapaba su texto entre 621 y 900 px; corregida y con prueba.
- Archivo: el panel reemplaza a la miniatura; tipología, naturaleza y estado se leen en él y siguen en la lista para lectores de pantalla.

Quedan para el paquete B: E2-10, E2-11 y E2-14.

## Observaciones del dueño · 26 de diciembre de 2026 (abiertas, para analizar con Codex)
Trabajo en pausa por indicación del dueño hasta que vuelva Codex. Nada de esto está resuelto.

| Id | Observación | Alcance por revisar |
|---|---|---|
| D-01 | Hay varios errores gráficos; por ejemplo, las animaciones son negras | Color de las figuras isométricas frente al resto del sitio, que es claro |
| D-02 | Hay modelos 3D descuadrados dentro de su rótulo | Encuadre, centrado y márgenes de cada figura y cada visor en su tarjeta |
| D-03 | La Huaraca gustaba más con las hojas sueltas | El borrador de pestañas alineadas **no está aprobado**. La versión de hojas sueltas está en `059a9a9`. Se pide la opinión de Codex sobre ambas |
| D-04 | «Tres trabajos del archivo» sigue sin entenderse | Si el planero debe estar en esa sección y qué comunica; cambiar el rótulo no bastó |
| D-05 | No hay una narrativa clara en toda la navegación | Recorrido completo: qué cuenta cada página, en qué orden y cómo lleva a la siguiente |

**Pedido del dueño para la auditoría 2/7:** que Codex ordene la narrativa de la navegación; las demás correcciones se deciden a partir de ese orden. La auditoría pasa de `416ea94` a la versión con el estilo nuevo, que es la que el dueño revisó.

## Etapa 2 · Iteración 7 (`734e8a7`) · RECHAZADA, 8.2

La nota baja de 8.9 a 8.2 y se calcula sobre 95 de los 100 puntos: Codex no calificó Rendimiento por falta de mediciones de esta versión. Criterios: identidad 8.4, composición 8.3, jerarquía 8.4, arquitectura de información 7.6, navegación 7.9, escalabilidad 8.8, interacciones 8.5, adaptabilidad 7.9, contenido 8.9.

Dio por resueltas E2-09, E2-12, E2-13, E2-22, E2-25, E2-26, E2-27 y E2-28. El dictamen completo, con la narrativa página por página, está en `narrativa-codex.json`.

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| D-05 | media | Inicio y Proyectos muestran los mismos seis trabajos en el mismo orden; falta progresión entre páginas | Abierta. Hilo propuesto: «Del dibujo a la obra» |
| D-04 | media | El planero no corresponde al acceso al Archivo | Abierta. Propone llevarlo a Concursos e investigación, con tres enlaces visibles |
| E2-29 | media | El planero usa el ancho visual (`ancho`) para decidir qué láminas cuenta; un cambio de presentación lo rompe | Abierta |
| E2-30 | media | La ficha marca siempre Proyectos y «Siguiente» sigue el orden cronológico, ajeno al recorrido | Abierta |
| D-01 | baja | Seis figuras con tema oscuro; existe la variante clara sin activar | Abierta |
| D-02 | baja | Maquetas recortadas en portada, Proyectos y Biblioteca BIM | Abierta |
| D-03 | — | La Huaraca | Decidida por Codex: hojas sueltas, igual que prefería el dueño. El borrador de pestañas queda descartado |
| E2-10, E2-11, E2-14 | baja | Índice de etapas en celular, ampliación por teclado, copia y mediciones | Abiertas |

Comprobado en el código antes de aceptar: la selección repetida, el filtro por `ancho`, el siguiente cronológico, el tema claro sin activar y el recorte `cover` de las maquetas. No se repitió la simulación de E2-29.

### Entrega 1 · narrativa y navegación (sin auditar)
El dueño aprobó la narrativa el 26 de diciembre de 2026. Cambios, pendientes de verificación externa:

- **D-05.** Inicio con cuatro trabajos; Proyectos con doce casos en cinco grupos, cada uno con su índice, sus datos de frente y su salida al archivo; Archivo con la biblioteca en el encabezado y la consulta activa en palabras; Biblioteca con tipos de modelo explicados antes del visor y catálogo reunido por proyecto; Perfil con criterio y dibujos antes de la trayectoria; fichas con el encargo o el alcance primero.
- **D-04.** El planero pasó a Concursos e investigación, con un enlace visible por cajón. Señalar o enfocar un enlace abre el suyo.
- **E2-29.** Las láminas se clasifican por lo que son (`detalle`), no por su ancho. Probado con láminas anchas, con una sola y sin ninguna.
- **E2-30.** Cada caso vuelve a su grupo y sigue al caso siguiente; los demás registros pertenecen al archivo. Desde una consulta filtrada, «Siguiente» es el resultado siguiente.
- **D-03.** Se retiró el borrador de pestañas; quedan las hojas sueltas. El Método enlaza al proyecto completo y al archivo antes de empezar.
- De D-02 se adelantó lo que tocaba a estas páginas: maquetas completas en las tarjetas y portada sin invadir el nombre a 1440 px. El resto corresponde a la entrega 2.

### Auditoría 2/8 (commit 590ac26): 8.7, rechazada
Codex da por resueltas D-05, D-04 y E2-29. Bloquea solo E2-30 (media): la imagen lateral del Archivo no guardaba la lista de resultados. Las demás son bajas y pertenecen a las entregas 2 y 3.

Correcciones, pendientes de verificación externa:
- **E2-30.** La lista se guarda junto a su consulta cada vez que cambia el Archivo, no al hacer clic en una fila. La ficha la usa solo si es la de esa consulta; si no, ofrece volver a los resultados. Pruebas desde la imagen lateral con almacenamiento vacío, tras otra consulta y con una lista ajena.
- **E2-31.** «Una de las dos propuestas», y presentación propia del informe cuando no hay láminas.

### Auditoría 2/9 (commit ae1fea3): etapa 2 aprobada, 9.4
E2-30 y E2-31 resueltas. Matriz del producto completo: 9.0 sobre los 95 puntos evaluables (rendimiento sin medir en ese commit). La meta de 9.5 no está alcanzada. Queda E2-32 (baja): la continuación del Archivo sin filtros. Se avanza a la entrega 2.

### Entrega 2 · figuras, 3D y La Huaraca (sin auditar)
- **D-01.** Las seis figuras usan el tema claro (`src/anatomy/claro.css`): papel cálido, aristas de grafito y óxido solo en lo que la figura señala. Conservan piezas, medidas y animación.
- **D-02.** El visor calcula el encuadre con los puntos del modelo, así que cada uno cabe entero. Al terreno recortado para la web se le cierran las caras laterales al dibujarlo; no cuenta como elemento ni cambia los archivos .bim. Las veinte vistas fijas y la portada se regeneraron con `tools/bim/caratulas.mjs`. La escala del despiece y el crédito tienen su propia franja.
- **D-03.** Hojas sueltas definitivas. Boceto y modelo llenan su hoja; el contraste deja ver el entorno del modelo, que antes se perdía. El original completo sigue en la vista ampliada.
- **E2-10.** En vertical hay un índice con las cinco hojas. En pantallas bajas siguen visibles el encargo y el rol; por debajo de 660 px de alto las hojas van una tras otra.
- **E2-32.** Sin filtros, la continuación es la misma desde el índice y la galería.

### Auditoría 3/1 (commit 170f760): 8.9, rechazada
Codex da por resueltas D-01, D-03, E2-10 y E2-32. Rechaza la etapa 3 por E3-01 (alta: Casa H recortada en su ficha), E3-02 (media: figuras con áreas que se pisan) y E3-03 (media: crédito y botones de portada sin columnas propias). Deja como bajas E3-04 a E3-08, E2-11 y E2-14. Durante la corrección, el dueño pidió además alinear arriba los títulos con su texto, ordenar la franja «Archivo completo» y centrar los modelos recortando el terreno.

### Entrega 2, segunda versión (sin auditar)
- **Dueño, títulos.** En todas las páginas, el título y su texto arrancan a la misma altura.
- **Dueño, franja del Archivo.** Encabezado, ocho disciplinas en cuatro columnas y biblioteca BIM, cada bloque bajo su línea.
- **Dueño, modelos.** El visor dibuja terreno, losas exteriores y muros perimetrales solo hasta el entorno del edificio (su planta más un margen de 1,2 a 4 m) y con la base plana. Las cantidades, las fichas y los archivos .bim no cambian. Gocta 1B se abre por la fachada de terrazas; en Casa H el corte pasa junto a la fachada, que el talud tapaba.
- **E3-01, D-02.** Las maquetas usan `contain` y fondo propio en fichas y listas. Prueba en cinco anchos sobre la imagen ya colocada en su marco.
- **E3-02.** Retícula de dos columnas y pie en la tarjeta; se apila según el ancho de la tarjeta. Prueba de las seis figuras en reposo y en movimiento, en tres anchos.
- **E3-03.** Columnas separadas para accesos y crédito. Prueba de 901 a 1180 px, con 600 y 768 px de alto.
- **E3-04.** La imagen fija del visor se ve completa y los controles tienen su fila.
- **E3-05.** El encuadre se calcula para toda la vuelta y se rehace al cambiar el tamaño si nadie movió la vista. `tools/bim/vuelta.mjs` lo comprueba con todos los vértices en 24 posiciones, cuatro tamaños y tras reiniciar.
- **E3-06.** La pestaña Modelo vuelve al empezar un cambio y al fallar. Prueba desde las cuatro pestañas con la descarga bloqueada.
- **E3-07.** Mesa fija desde 960 px; en la entrega, la foto toma el alto o la mitad del ancho disponible. Prueba en seis tamaños.
- **E3-08.** Con movimiento reducido las figuras no se animan; la unión y el planero cambian de estado de una vez.
- **E2-11.** La imagen ampliada tiene botones para acercar y pasar de imagen, flechas, + y −, foco contenido y regreso al origen.
- **E2-14.** Pruebas de copiado con permiso concedido y denegado. Versiones de 900 px de las fotos y de la portada, y lienzo 3D creado con su tamaño final.

### Revisión propia antes del envío 3/2 (no es una auditoría ni una calificación)
A pedido del dueño, el envío a Codex se detuvo para revisar antes las 27 páginas en ocho anchos (360 a 1920 px), las seis figuras en movimiento y el visor. Hallado y corregido:
- **Cierre.** El título de contacto quedaba por debajo de su texto. Prueba en seis páginas y tres anchos.
- **Fichas.** Los datos de cabecera mezclaban dos letras; el rol largo ocupaba cinco líneas en La Huaraca. Prueba: una sola letra por cabecera.
- **Bloque Modelo BIM.** Título y descripción a la izquierda; cifras, crédito y acceso a la derecha.
- **Área construida.** Las barras de Las Lagunas no eran proporcionales a los metros cuadrados. Prueba: misma escala en las cuatro.
- **Tableta.** Tarjetas de dos en dos, galerías y datos de tres en tres, sin huecos.
- **Relacionados.** Las maquetas recuperan su marco.
- **Texto.** Fechas como «2023-2», «as-built» y «La Huaraca» no se parten entre líneas; ninguna línea empieza con «·».
- **404 y pie.** El pie llega al fondo y no se parte a 1024 px.
- **La Huaraca.** El sello de entrega se separa de la banda siguiente y las cifras usan el mismo estilo que el resto.

### Auditoría 3/2 (commit a7612d0): 8.9, rechazada; etapa 3 aprobada
Codex da por resueltas las once observaciones anteriores. Encuentra fallos nuevos de funcionamiento, no de imagen: E4-01, E4-02, E4-03, E5-01 y E6-02 (altas), E6-01 y E6-03 (medias), E6-04, E3-09 y E7-01 (bajas).

Correcciones, pendientes de verificación externa:
- **E4-01.** La envolvente sale solo de los vértices de los triángulos de cada elemento, medidos antes de recortar el entorno.
- **E4-02.** El visor tiene dos vistas del entorno, Recortado y Completo. Elegir en la lista un elemento que queda fuera del recorte abre Completo. `tools/bim/integridad.mjs` lee cada .bim por su cuenta y compara la envolvente de los 10 009 elementos visibles.
- **E4-03.** Cada elección lleva un turno: cancela la descarga anterior y solo la vigente escribe en la página. Mientras carga, no se muestran datos del modelo anterior. Si falla, la ficha estática del modelo pedido se reconstruye. Prueba con cuatro órdenes de respuesta y con Atrás.
- **E5-01.** Al cambiar de modalidad se cancela el cuadro pendiente. Prueba en ambas direcciones, por ancho y por alto, en tres momentos del movimiento; falla con el código anterior.
- **E6-01.** La barra del despiece va antes que los niveles, y estos quedan inertes mientras está cerrada.
- **E6-02.** La pestaña Ficha tiene una lista de elementos con filtros por sistema, nivel y texto (tipo, material o ID). El lienzo gira con las flechas, marca el foco y no lo recibe si está tapado.
- **E6-03.** Los cuatro gráficos y la cuadrícula de departamentos se recorren con flechas, Inicio y Fin.
- **E6-04.** La maqueta 3D de la portada se prepara al mover el cursor sobre ella, o al tocar la maqueta o la barra. Al abrir la página, el bloqueo en escritorio baja de unos 730 a unos 80 ms y la descarga de 1082 a 428 KB.
- **E3-09.** Si la ficha ya abre con la maqueta de su único modelo, el bloque Modelo BIM deja solo explicación, cifras, crédito y acceso.
- **E7-01.** `vuelta.mjs` proyecta todos los vértices. La versión anterior tomaba uno de cada tres, aunque este registro decía lo contrario.

Revisión propia antes del envío: un recorrido con Tab por todas las páginas, en 1440 y 390 px, no deja controles invisibles ni sin nombre. Se reforzó la marca de foco de la barra del despiece.

### Auditoría 3/3 (commit 457c164): 9.1, rechazada
Codex da por resueltas las diez observaciones de 3/2 y mantiene aprobada la etapa 3. Observaciones nuevas: E4-04 (alta); E4-05, E4-06, E5-02, E5-03 y E6-05 (medias); E4-07, E4-08, E6-06, E6-07 y E7-02 (bajas).

Correcciones, pendientes de verificación externa:
- **E4-04.** Una medida que existe nunca se escribe como cero: se añaden decimales hasta el último que guarda el archivo y, si no alcanza, se escribe «< 0.0001 m³». «·» queda solo para lo que no trae la medida. Los volúmenes guardados como cero son positivos en los IFC de origen (entre 0.00001 y 0.00005 m³).
- **E4-05.** «+ N tipos más» es un botón que despliega las filas restantes. `integridad.mjs` abre los diez cuadros y comprueba que el desglose dé el total de cada sistema.
- **E4-06.** La ficha dice cuántas propiedades muestra («70 de 97») y ya no promete todas.
- **E4-07.** El botón del visor responde al instante; tres instrucciones habían quedado dentro de un comentario.
- **E4-08.** La página trae escrita la ficha del primer modelo. Sin JavaScript, cada modelo enlaza a su proyecto y el botón 3D no aparece.
- **E5-02.** La etapa activa sale de la misma progresión que mueve las hojas: cambia cuando la hoja que entra domina la mesa. Una pulsación sobre la hoja que entra no abre la imagen de debajo.
- **E5-03.** Las cinco hojas llegan en secuencia vertical; la mesa superpuesta aparece cuando su programa está en marcha.
- **E6-05.** «Datos del encargo» lleva el foco a Cerrar y deja inerte lo que tapa.
- **E6-06.** En el enchape, las flechas avanzan 1 m² y Re Pág y Av Pág, 100.
- **E6-07.** El visor deja de dibujar al empezar una descarga y mientras se ve la ficha estática.
- **E7-02.** La prueba enfoca y abre las imágenes reales de cada hoja tras cada cambio de modalidad.
- **Portada.** La maqueta 3D se prepara por partes. Tarda más en aparecer y frena menos el primer toque.

Las pruebas nuevas de navegador se ejecutaron también sobre el código anterior y fallaron, como debían, salvo la de E7-02, que revisa algo que ya funcionaba.

### Auditoría 3/4 (commit 5a66551): 9.2, rechazada
Etapas 3 y 5 aprobadas; 4 y 6 rechazadas. Codex da por resueltas las once observaciones de 3/3. Nuevas: E4-09 (alta); E4-10, E4-11, E6-08, E6-09, E6-10 y E6-11 (medias); E6-12 y E7-03 (bajas).

Correcciones, pendientes de verificación externa:
- **E4-09 y E4-10.** `tools/bim/cantidades.py` vuelve a leer los diez IFC de origen, comprueba que cada valor publicado sea el suyo y guarda en los `.bim` al menos cuatro cifras significativas y las sumas exactas por tipo. La geometría no cambia. Ficha, metrados y materiales usan los mismos decimales, con tres cifras significativas como mínimo.
- **E4-11.** Cada tarjeta de modelo lleva de fábrica a su proyecto y se convierte en acceso al visor cuando el programa está listo. Los accesos solo 3D de las fichas no aparecen sin JavaScript.
- **E6-08.** El foco de las imágenes ampliables se dibuja por dentro.
- **E6-09.** Los niveles y sistemas sin elegir ya no pierden opacidad: contorno vacío y texto tachado en el visor, peso y color en la portada.
- **E6-10.** Con teclado, el foco acompaña a la vista en la biblioteca, en «Ver ficha» y en el índice vertical de La Huaraca.
- **E6-11.** La portada tiene «Pausar giro», recuerda la decisión y gira con las flechas.
- **E6-12.** Desplazar la página con el dedo sobre la maqueta ya no la descarga. Las letras se piden junto con el HTML.
- **E7-03.** Capturas del visor a 360, 390 y 844×390. Al revisarlas se corrigió lo que mostraban: el modelo quedaba bajo, la etiqueta de selección lo tapaba y la caja de corte se salía del marco.

### Auditoría 3/5 (commit eaa359e): 9.3, rechazada. Última auditoría
Alex decidió que esta fuera la última. La meta de 9.5 no se alcanzó y la auditoría integral de la etapa 7 no se hizo. Etapas 3 y 5 aprobadas; 4 y 6 rechazadas. Un criterio quedó bajo 9: adaptabilidad y accesibilidad, 8.7. No hubo observaciones críticas ni altas, y el código no se cambió después de este dictamen.

De 3/4 quedan resueltas todas salvo E6-10. Pendientes:
- **E4-12 (media).** En la ficha del visor, el desplegable Cotas repite volumen, área y longitud con cuatro decimales: en piezas muy pequeñas no coincide con la cifra principal.
- **E6-10 (media).** En celular horizontal, al usar teclado, el título del modelo y la ficha enfocados pueden quedar fuera de la pantalla.
- **E6-13 (media).** En celular horizontal, corte en planta: el botón «Giro automático» tapa parte de la flecha inferior.
- **E6-14 (baja).** El visor no libera toda la memoria gráfica de las cajas de corte y las selecciones anteriores.
- **E4-13 (baja).** Al bajar por los metrados desplegados se pierden de vista los encabezados de las columnas.
- Sin observación propia: en un celular lento, la maqueta de portada tarda unos 1.8 s tras el primer toque.

### Pantallas grandes (después de publicar b5e06b6)
Alex señaló dos franjas vacías a los costados en una ventana de unos 2030 px. Causa: el contenido tenía un tope de 1440 px. Las auditorías no lo vieron porque las capturas llegaban solo a 1920 px. Ahora el ancho crece hasta 2240 px, y con él los titulares, las fotografías, el visor y la mesa de La Huaraca; hasta 1500 px no cambia.

Consulta puntual a Codex, pedida por Alex y sin calificación: la observación es válida y la propuesta la resuelve. Se aplicaron sus tres ajustes: nombre de portada limitado por la altura de la ventana, texto secundario un punto mayor desde 1800 px y mesa de La Huaraca más alta en pantallas altas. Una prueba nueva recorre seis páginas en cinco tamaños, de 1560 a 2560 px.

### Nuevo Inicio, según los bocetos de Alex (sin auditoría de Codex)
Siete láminas de 24 × 12 tercios con margen de un tercio: portada, La Huaraca, Bicameralidad, Casa H y Gocta en simetría, Las Lagunas invertida, cinta de modelos con archivo, y paisaje con contacto. Medidas en `src/css/inicio.css`; la cinta, en `src/js/cinta.js`.

- **Por debajo de 960 px** las piezas pasan a una columna. La Huaraca queda fija desde 1200 px de ancho; antes va en secuencia vertical.
- **Entre 960 y 1359 px** las fotos 3 y 5 ceden tercio y medio para que sus textos sigan legibles.
- **Cinta:** avanza sola, se pausa con su botón (y lo recuerda), espera al señalar o al llegar con el teclado, se arrastra y empieza quieta con movimiento reducido.
- **Textos que las láminas no mostraban:** se conservan todos.
- `hechos.json`: solo cambian las imágenes de Casa H y Gocta en el Inicio; ahora son vistas nuevas de los mismos modelos.
- **Ajustes pedidos por Alex después:** barra de despiece minimal otra vez (línea fina, sin marcas), cinta un 60 % más rápida y entrada discreta de los cuatro proyectos seleccionados, una sola vez y sin movimiento si el equipo pide reducirlo.
