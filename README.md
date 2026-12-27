# Portafolio · Alexander Antúnez

Sitio web personal de Alexander Abel Antúnez Meza, coordinador BIM y de obra, bachiller en Arquitectura (Lima, Perú): proyectos con ficha propia, archivo con búsqueda y filtros, biblioteca de modelos BIM en 3D, perfil y contacto.

Vite + three.js. Sin servidor: cada ruta se genera como HTML estático.

## Probarlo en tu computadora
1. Instala Node.js 20.19 o superior (nodejs.org).
2. En esta carpeta: `npm install` y luego `npm run dev`.
3. Abre la dirección que muestra (normalmente http://localhost:5173).

## Generar el sitio
- `npm run build` crea la carpeta `dist/` (sitio completo; las rutas parten de la raíz del dominio).
- `npm run preview` sirve `dist/` para revisarlo antes de subir.

## Publicación en GitHub Pages
El sitio está publicado en https://alexantunez1604-code.github.io/ (repositorio `alexantunez1604-code/alexantunez1604-code.github.io`, público). Cada cambio que se sube a la rama `main` dispara `.github/workflows/pages.yml`, que instala dependencias con `npm ci`, compila con `npm run build` y publica `dist/` en unos 30 segundos. Las direcciones para compartir y el mapa del sitio salen de `SITIO` en `contenido/sitio.mjs`: si cambia el dominio, se actualiza ahí.

## Agregar un proyecto
1. Copia `contenido/proyectos/_plantilla.mjs` como `contenido/proyectos/<slug>.mjs` y complétalo.
2. Guarda las imágenes en `public/img` y ejecuta `node tools/img/tamanos.mjs`. Genera las versiones de 640, 900 y 1200 px.
3. `npm run build`. Todo proyecto publicado entra solo en el archivo (índice y galería), sus filtros, contadores y el mapa del sitio. Con `recorrido: ["bim", 3]` entra además en Proyectos, en ese grupo y orden, y con `inicio: 3`, en los cuatro trabajos del inicio. Los grupos están en `RECORRIDO` (`contenido/sitio.mjs`). Los campos opcionales pueden faltar; las fechas admiten mes confirmado (`"2026-02"`). Dentro de una ficha, `{{titulo}}`, `{{lugar}}`, `{{periodo}}` o `{{credito:Estudio}}` repiten ese dato sin volver a escribirlo; `tools/bim/registry.py` usa las mismas citas. Un campo desconocido, una imagen inexistente o un dato obligatorio ausente detienen la compilación con el motivo.

`publicacion: "borrador"` o `"privado"` deja fuera la página, sus imágenes y sus modelos. El repositorio es público: lo reservado no debe subirse a él.

## Comprobaciones
Después de `npm run build`:
- `npm test`: navegación, archivo, visor, Método, contacto y anchos en Chrome, con WebGL, sin WebGL y con movimiento reducido.
- `npm run inventario`: nada de la versión 2.12 se perdió ni cambió de proyecto o de fila. Si un dato cambia a propósito: `node tools/inventario.mjs hechos dist`.
- Citar un proyecto en Perfil: la frase se guarda en `menciones` de su ficha y `contenido/sitio.mjs` la referencia con `[[slug:clave]]`. Copiarla a mano detiene la compilación.
- `npm run privacidad`: lo no publicado queda fuera y un proyecto nuevo aparece en todos los listados.

## Estructura
- `contenido/`  textos y datos: un archivo por proyecto y `sitio.mjs` (perfil, frentes de trabajo, vocabularios, enlaces antiguos)
- `src/plantillas/`  páginas y bloques en HTML · `tools/sitio/`  validación y generación
- `src/css/`  estilos por componente; las variables están en `base.css` · `src/js/`  un archivo por página
- `src/hero3d.js`  modelo 3D de la portada · `src/bim.js` y `src/bimviewer.js`  biblioteca y visor · `src/bimreg.js`  lista de modelos (la genera `tools/bim/registry.py`, no se edita a mano) · `src/anatomy/`  figuras isométricas
- `public/img`  imágenes · `public/models/m-*.bim`  los 10 modelos comprimidos (formato propio `BIM1`) y `pumarrinri-modulo.glb` (portada)
- `docs/`  plan del rediseño, mapa de contenido y registro de auditorías
- `tools/bim/`  de IFC a `.bim`: `tess.py` (geometría), `meta.py` (propiedades, sistemas, niveles), `pack.py` (simplifica y empaqueta), `registry.py` (tarjetas de la ventana). Requiere `pip install ifcopenshell fast-simplification numpy`. Las rutas de los IFC están en `tools/bim/cfg.py`; hay que ajustarlas a la carpeta de modelos del equipo
- `tools/process_sketches.py`  limpia y recolorea bocetos escaneados (fondo de papel → transparencia, paleta fría del sitio). Uso: `python3 tools/process_sketches.py <carpeta_con_los_originales>` (requiere `pip install pillow numpy scipy opencv-python`)

## Créditos de imágenes
Todas las imágenes del sitio provienen del archivo de Alexander Antúnez: renders y modelos de sus propios proyectos, fotografías de obra, láminas de concursos y bocetos. Los trabajos desarrollados para Bienestudio Arquitectura llevan en el sitio el crédito «Proyecto: Bienestudio Arquitectura · Modelado y coordinación BIM: Alexander Antúnez».

## Historial
Ver `CHANGELOG.md`.

## Derechos de autor

© 2026 Alexander Abel Antúnez Meza. Todos los derechos reservados. El código, las imágenes, los modelos 3D y los textos de este repositorio se publican únicamente para que el sitio funcione; no pueden copiarse, modificarse ni reutilizarse sin autorización escrita del autor. Los créditos de cada proyecto figuran en el sitio.
