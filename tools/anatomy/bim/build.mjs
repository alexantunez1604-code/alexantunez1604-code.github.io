/* Genera src/anatomy/bim.gen.js: el SVG de la unión de Gocta 1B armada.
   Antes, si cambia el modelo: node tools/anatomy/bim/extract.mjs
   Uso: node tools/anatomy/bim/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const { default: U } = await import("../../../src/anatomy/union.data.js");
const { WIDTH, HEIGHT, bodyAt, viewAt } = await import("../../../src/anatomy/bim.geo.mjs");
const OUT = join(ROOT, "src/anatomy/bim.gen.js");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Unión CM-02 del Módulo 1B de Gocta Andes Lodge, tomada del modelo y del plano: podio de concreto, platina base con ${U.anclaje.length} varillas de anclaje de 3/4" con doble tuerca, ${U.cartela.length} alas entre las columnas de madera CM2-A (75 × 200) y la central CM2-B (100 × 200), y ${U.perno.length} pernos pasantes de 5/8" con tuerca y arandela. Al pasar el cursor se despieza.`,
  body: [`<g data-part="union">${bodyAt(0)}</g>`],
});
const framed = svg.replace(/viewBox="[^"]*"/, `viewBox="${viewAt(0)}"`);
writeFileSync(OUT, `/* generado por tools/anatomy/bim/build.mjs: no editar a mano */\nexport default ${JSON.stringify(framed)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
