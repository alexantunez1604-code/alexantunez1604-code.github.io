/* Genera src/anatomy/obra.gen.js: el SVG de la figura de Obra en reposo (nivel aplomado, galga a la izquierda).
   Uso: node tools/anatomy/obra/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, GAUGE_RANGE, figureBody } from "../../../src/anatomy/obra.geo.mjs";
import { TOLERANCIA_MM } from "../../../src/anatomy/obra.model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../../src/anatomy/obra.gen.js");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Muro de prueba enchapado sobre una base. Un nivel de burbuja apoyado en vertical controla la verticalidad, y una galga con su hoja de ${TOLERANCIA_MM} mm recorre la junta inferior: el criterio de espesor de juntas.`,
  body: figureBody(0, GAUGE_RANGE[0]),
});

writeFileSync(OUT, `/* generado por tools/anatomy/obra/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
