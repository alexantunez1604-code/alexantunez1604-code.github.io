/* Genera src/anatomy/docencia.gen.js: el proyector en reposo, con la vivienda completa en pantalla.
   Uso: node tools/anatomy/docencia/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, bodyAt } from "../../../src/anatomy/docencia.geo.mjs";
import { PASOS } from "../../../src/anatomy/docencia.model.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../../src/anatomy/docencia.gen.js");
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Proyector de carrusel con ${PASOS} diapositivas, una por sesión, que proyecta la misma vivienda unifamiliar avanzando sesión a sesión.`,
  body: [`<g data-part="aula">${bodyAt(0)}</g>`],
});
writeFileSync(OUT, `/* generado por tools/anatomy/docencia/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
