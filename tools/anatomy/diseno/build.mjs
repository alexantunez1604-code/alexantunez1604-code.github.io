/* Genera src/anatomy/diseno.gen.js: el tablero en reposo, con el croquis y sus marcas.
   Uso: node tools/anatomy/diseno/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, bodyAt } from "../../../src/anatomy/diseno.geo.mjs";
import { FORMATOS } from "../../../src/anatomy/diseno.model.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../../src/anatomy/diseno.gen.js");
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Tablero de dibujo con tecnígrafo. Sobre la lámina, un croquis en perspectiva hecho a mano; el cabezal deja encima marcas rojas: ${FORMATOS.map((f) => f.titulo.toLowerCase()).join(", ")}.`,
  body: [`<g data-part="tablero">${bodyAt()}</g>`],
});
writeFileSync(OUT, `/* generado por tools/anatomy/diseno/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
