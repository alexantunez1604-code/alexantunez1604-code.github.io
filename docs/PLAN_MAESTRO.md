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

**Inventario.** `docs/auditoria/inventario-base.json` guarda 443 textos, 59 recursos y 57 textos alternativos de la versión publicada, más lo que genera `main.js` (trayectoria, 7 sesiones de Revit, 6 pasos, 8 correlaciones, 8 ejes). `tools/inventario.mjs` lo compara contra el sitio nuevo en cada etapa: nada puede faltar sin quedar justificado en el registro.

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

**Registros (20).** Proyecto y modelos: La Huaraca, Gocta Andes Lodge (1A y 1B), Pumarrinri Amazon Lodge (3A y baños), Hotel Tucán Suites, Plantilla estructural LOD 300, Casa Violeta, Casa Nilo, Casa H, Mástil 2. Obra: Edificio de la Bicameralidad, Las Lagunas, Tiendas 3A, Monte Alegre, Alpes 2. Concursos e investigación: Alameda Central UNI, Nuevo Pabellón FAUA, Paisaje costero de Tuquillo. Docencia: Revit I, Creatividad 01, Maestría en ESAN.

**Navegación.** Una sola cabecera, igual en todas las páginas: marca, Proyectos, Archivo, Perfil, Contacto. En celular, un botón Menú.

**Enlaces antiguos.** `/#bim`, `#biblioteca`, `#visor` → `/bim/`; `#obra`, `#concursos`, `#docencia` → `/archivo/?disciplina=…`; `#presupuestos` → ficha de la Bicameralidad; `#diseno` → `/perfil/#criterio`; `#quien`, `#presentacion` → `/perfil/`; `#ventanas` → `/proyectos/`; `#metodo` y `#contacto` siguen en el inicio.

## 3. Estrategia técnica

- **Se mantienen** Vite 8, three.js, GitHub Pages y el flujo de publicación.
- **Una sola fuente.** Cada registro es un archivo en `contenido/proyectos/`. Un complemento de Vite (`tools/sitio/`) valida los campos y genera como HTML estático la portada, la galería, el archivo, las fichas, los metadatos sociales y el `sitemap.xml`. Agregar un proyecto es agregar un archivo. Un campo desconocido, un recurso inexistente o un dato obligatorio ausente detienen la compilación.
- **HTML completo sin JavaScript.** Todo el contenido llega escrito; los scripts solo añaden interacción.
- **Carga por página.** El visor, la portada 3D y las figuras se piden cuando hacen falta.
- **Lenis se retira** porque intercepta la rueda. El Método pasa a posición `sticky` nativa con un tramo más corto. GSAP se retira si el Método queda idéntico sin él.
- **Estilos** en módulos por componente con un solo juego de variables, sin capas de corrección.

## 4. Riesgos

| Riesgo | Medida |
|---|---|
| Perder contenido al repartirlo | Comparación automática contra el inventario base |
| Atribuir autoría ajena | Campo `naturaleza` y bloque de créditos obligatorios; los modelos de terceros dicen quién proyectó |
| Datos sin confirmar | El campo se omite. Los concursos no llevan año ni resultado; no se escribe ninguna fecha deducida |
| Romper el Método | Captura de las cinco etapas antes y después |
| Rutas en GitHub Pages | Carpetas con `index.html`; recarga directa probada en servidor estático |
| Proyectos sin fotografía (Alpes 2, docencia) | Portada dibujada con sus propios datos, nunca una imagen genérica |

## 5. Etapas y criterios de aceptación

1. **Diagnóstico y arquitectura.** Este documento, inventario y fallos reproducidos.
2. **Navegación, fichas y archivo.** AC01, AC02, AC03, AC04 y AC11: rutas, enlaces antiguos, filtros y contenido completo.
3. **Sistema visual.** Variables, retícula de 12 columnas, jerarquía y reducción de rótulos. AC08.
4. **Portada, fichas y biblioteca BIM.** AC06 y AC07.
5. **La Huaraca.** AC05 y los siete criterios propios de la animación.
6. **Celular, accesibilidad y rendimiento.** AC09 y AC10: 360 a 1920 px, teclado, movimiento reducido, mediciones antes y después.
7. **Auditoría integral.** Meta: 9.5 general y ningún criterio por debajo de 9, otorgados por Codex.
