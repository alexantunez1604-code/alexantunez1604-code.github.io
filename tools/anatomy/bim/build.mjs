/* Genera src/anatomy/bim.gen.js: el SVG de la unión de Gocta 1B armada.
   Antes, si cambia el modelo: node tools/anatomy/bim/extract.mjs
   Uso: node tools/anatomy/bim/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const { default: U } = await import("../../../src/anatomy/union.data.js");
const { WIDTH, HEIGHT, bodyAt } = await import("../../../src/anatomy/bim.geo.mjs");
const OUT = join(ROOT, "src/anatomy/bim.gen.js");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Unión del Módulo 1B de Gocta Andes Lodge, tomada del modelo: podio de concreto, plancha base con ${U.anclaje.length} anclajes, ${U.cartela.length} cartelas ocultas dentro de dos pilares de madera de 7.5 × 20 cm con un relleno de 10 × 20 cm, y ${U.perno.length} pernos pasantes. Al pasar el cursor se despieza.`,
  body: [`<g data-part="union">${bodyAt(0)}</g>`],
});
writeFileSync(OUT, `/* generado por tools/anatomy/bim/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
